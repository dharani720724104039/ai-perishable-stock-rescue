import { Product, MLPrediction, RiskAnalysis, RiskLevel, Recommendation, ActionType } from '@/types/inventory';
import { differenceInCalendarDays, parseISO, isValid } from 'date-fns';

/**
 * Linear regression slope and intercept calculator for sales trend analysis
 */
function calculateLinearRegression(values: number[]): { slope: number; intercept: number } {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  if (n === 1) return { slope: 0, intercept: values[0] };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }

  const denominator = n * sumXX - sumX * sumX;
  if (denominator === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Predicts short-term daily demand using historical sales with linear regression
 * and weighted moving average to prevent over-optimism.
 */
export function predictProductDemand(product: Product): MLPrediction {
  const sales = product.salesHistory && product.salesHistory.length > 0 
    ? product.salesHistory.map(s => s.quantity)
    : [product.averageDailySales || 1];

  const historicalAvg = sales.reduce((acc, v) => acc + v, 0) / sales.length;
  const { slope, intercept } = calculateLinearRegression(sales);

  // Next-day forecast using regression
  const nextPoint = sales.length;
  const regressionForecast = Math.max(0, intercept + slope * nextPoint);

  // Exponential decay weighted average (gives 60% weight to recent trend, 40% to overall average)
  const weightedDemand = (regressionForecast * 0.6) + (historicalAvg * 0.4);
  const predictedDailyDemand = Math.max(0.1, Number(weightedDemand.toFixed(1)));

  let trend: 'increasing' | 'stable' | 'decreasing' = 'stable';
  if (slope > 0.3) trend = 'increasing';
  else if (slope < -0.3) trend = 'decreasing';

  // Confidence estimation based on sample size and variance
  const variance = sales.reduce((acc, v) => acc + Math.pow(v - historicalAvg, 2), 0) / sales.length;
  const standardDev = Math.sqrt(variance);
  const coefficientOfVariation = historicalAvg > 0 ? (standardDev / historicalAvg) : 1;
  const confidenceScore = Math.min(95, Math.max(55, Math.round((1 - Math.min(1, coefficientOfVariation * 0.5)) * 100)));

  const daysToZeroStock = predictedDailyDemand > 0 
    ? Number((product.quantity / predictedDailyDemand).toFixed(1)) 
    : 999;

  return {
    predictedDailyDemand,
    confidenceScore,
    trend,
    historicalAvg: Number(historicalAvg.toFixed(1)),
    daysToZeroStock,
    predictionDate: new Date().toISOString()
  };
}

/**
 * Calculates Expiry Risk based on predicted demand vs days until expiration
 */
export function calculateExpiryRisk(product: Product, prediction: MLPrediction): RiskAnalysis {
  const today = new Date();
  let daysRemaining = 0;

  try {
    const expiry = parseISO(product.expiryDate);
    if (isValid(expiry)) {
      daysRemaining = differenceInCalendarDays(expiry, today);
    }
  } catch {
    daysRemaining = 1;
  }

  // Effective days buffer (cannot be negative for calculations)
  const effectiveDays = Math.max(0.25, daysRemaining);

  // Expected sales before product expires
  const expectedSalesBeforeExpiry = Math.round(prediction.predictedDailyDemand * effectiveDays);

  // Expected leftover units that will turn to waste if no action is taken
  const expectedLeftover = Math.max(0, product.quantity - expectedSalesBeforeExpiry);

  // Potential loss in dollars
  const unitCostOrPrice = product.unitPrice || 1;
  const estimatedFinancialLoss = Number((expectedLeftover * unitCostOrPrice).toFixed(2));
  const totalValue = product.quantity * unitCostOrPrice;
  const lossPercentage = totalValue > 0 ? Math.round((estimatedFinancialLoss / totalValue) * 100) : 0;

  // Compute composite risk score (0 to 100)
  // Factors: leftover ratio (50%), urgency / days remaining (35%), unit value weight (15%)
  const leftoverRatio = product.quantity > 0 ? expectedLeftover / product.quantity : 0;
  
  let timeUrgencyFactor = 0;
  if (daysRemaining <= 1) timeUrgencyFactor = 1.0;
  else if (daysRemaining <= 3) timeUrgencyFactor = 0.85;
  else if (daysRemaining <= 5) timeUrgencyFactor = 0.60;
  else if (daysRemaining <= 7) timeUrgencyFactor = 0.40;
  else if (daysRemaining <= 14) timeUrgencyFactor = 0.20;
  else timeUrgencyFactor = 0.05;

  const valueFactor = Math.min(1.0, (product.unitPrice * product.quantity) / 250);

  const rawScore = (leftoverRatio * 55) + (timeUrgencyFactor * 35) + (valueFactor * 10);
  const riskScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  // Categorize Risk Level
  let riskLevel: RiskLevel = 'LOW';
  if (daysRemaining <= 0 || (daysRemaining <= 1 && expectedLeftover > 0) || riskScore >= 80) {
    riskLevel = 'CRITICAL';
  } else if (riskScore >= 55 || (daysRemaining <= 3 && expectedLeftover > 5)) {
    riskLevel = 'HIGH';
  } else if (riskScore >= 28 || expectedLeftover > 0) {
    riskLevel = 'MEDIUM';
  } else {
    riskLevel = 'LOW';
  }

  // Generate explainable recommendation
  const recommendation = generateAIRecommendation(product, daysRemaining, expectedLeftover, riskLevel, prediction);

  return {
    riskScore,
    riskLevel,
    daysRemaining,
    expectedSalesBeforeExpiry,
    expectedLeftover,
    estimatedFinancialLoss,
    lossPercentage,
    recommendation
  };
}

/**
 * Generates transparent AI recommendations tailored to risk level and shelf-life
 */
function generateAIRecommendation(
  product: Product,
  daysRemaining: number,
  expectedLeftover: number,
  riskLevel: RiskLevel,
  prediction: MLPrediction
): Recommendation {
  const currentPrice = product.unitPrice;

  if (riskLevel === 'CRITICAL') {
    if (daysRemaining <= 1) {
      const discount = 50;
      const potentialSaved = Number((expectedLeftover * currentPrice * (1 - discount / 100)).toFixed(2));
      return {
        id: `rec-${product.id}`,
        type: 'FLASH_SALE',
        title: 'Emergency Flash Sale (50% Off) or Food Bank Donation',
        discountPercent: discount,
        reason: `${product.name} expires within ${daysRemaining <= 0 ? 'today' : '24 hours'}. At the current rate of ${prediction.predictedDailyDemand} ${product.unit}/day, ~${expectedLeftover} units ($${(expectedLeftover * currentPrice).toFixed(2)}) will be total waste.`,
        actionRequired: 'Apply 50% instant clearance markdown or trigger local food rescue partner pickup.',
        potentialRevenueSaved: potentialSaved,
        urgency: 'critical',
        applied: product.discountPercentage >= 40
      };
    } else {
      const discount = 35;
      const potentialSaved = Number((expectedLeftover * currentPrice * (1 - discount / 100)).toFixed(2));
      return {
        id: `rec-${product.id}`,
        type: 'DISCOUNT_35',
        title: 'Deep Markdown (35% Off) & Front Aisle Placement',
        discountPercent: discount,
        reason: `High risk: ~${expectedLeftover} of ${product.quantity} ${product.unit} will not sell before ${product.expiryDate} based on predicted demand (${prediction.predictedDailyDemand}/day).`,
        actionRequired: 'Apply 35% clearance sticker and relocate to entrance display.',
        potentialRevenueSaved: potentialSaved,
        urgency: 'critical',
        applied: product.discountPercentage >= 30
      };
    }
  }

  if (riskLevel === 'HIGH') {
    const discount = 20;
    const potentialSaved = Number((expectedLeftover * currentPrice * 0.8).toFixed(2));
    return {
      id: `rec-${product.id}`,
      type: 'DISCOUNT_20',
      title: 'Apply 20% Promotional Discount & POS Spotlight',
      discountPercent: discount,
      reason: `Moderate sales velocity (${prediction.predictedDailyDemand} ${product.unit}/day) leaves an estimated ${expectedLeftover} unsold units across ${daysRemaining} remaining days.`,
      actionRequired: 'Set 20% markdown tag on shelf and notify checkout cashiers.',
      potentialRevenueSaved: potentialSaved,
      urgency: 'high',
      applied: product.discountPercentage >= 20
    };
  }

  if (riskLevel === 'MEDIUM') {
    const discount = 10;
    const potentialSaved = Number((expectedLeftover * currentPrice * 0.9).toFixed(2));
    return {
      id: `rec-${product.id}`,
      type: 'PRIORITY_DISPLAY',
      title: 'Promotional Feature or 2-for-1 Bundle',
      discountPercent: discount,
      reason: `Slight mismatch between stock (${product.quantity}) and expected turnover (${prediction.predictedDailyDemand * daysRemaining} units). Early action prevents steep markdowns.`,
      actionRequired: 'Position at eye-level shelf and introduce bundle savings.',
      potentialRevenueSaved: potentialSaved,
      urgency: 'medium',
      applied: product.discountPercentage >= 10
    };
  }

  // LOW RISK
  return {
    id: `rec-${product.id}`,
    type: 'NO_ACTION',
    title: 'Maintain Standard Pricing',
    discountPercent: 0,
    reason: `Sales velocity (${prediction.predictedDailyDemand} ${product.unit}/day) is healthy. Stock is on track to fully deplete ${daysRemaining - Math.round(product.quantity / (prediction.predictedDailyDemand || 1))} days before expiry.`,
    actionRequired: 'No price change required. Continue regular replenishment schedule.',
    potentialRevenueSaved: 0,
    urgency: 'low',
    applied: false
  };
}