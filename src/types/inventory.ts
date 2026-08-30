export type Category =
  | 'Dairy'
  | 'Fruits'
  | 'Vegetables'
  | 'Meat & Poultry'
  | 'Bakery'
  | 'Beverages'
  | 'Deli & Prepared'
  | 'Other';

export type StorageType = 'Refrigerated' | 'Frozen' | 'Ambient' | 'Chilled Display';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ActionType =
  | 'DISCOUNT_10'
  | 'DISCOUNT_20'
  | 'DISCOUNT_35'
  | 'DISCOUNT_50'
  | 'FLASH_SALE'
  | 'BUNDLE_DEAL'
  | 'DONATION'
  | 'PRIORITY_DISPLAY'
  | 'NO_ACTION';

export interface DailySale {
  date: string;
  quantity: number;
}

export interface Recommendation {
  id: string;
  type: ActionType;
  title: string;
  discountPercent: number;
  reason: string;
  actionRequired: string;
  potentialRevenueSaved: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  applied: boolean;
}

export interface MLPrediction {
  predictedDailyDemand: number;
  confidenceScore: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  historicalAvg: number;
  daysToZeroStock: number;
  predictionDate: string;
}

export interface RiskAnalysis {
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  daysRemaining: number;
  expectedSalesBeforeExpiry: number;
  expectedLeftover: number;
  estimatedFinancialLoss: number;
  lossPercentage: number;
  recommendation: Recommendation;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  unitPrice: number;
  originalPrice: number;
  discountPercentage: number;
  costPrice: number;
  purchaseDate: string;
  expiryDate: string;
  supplier: string;
  storageType: StorageType;
  salesHistory: DailySale[];
  averageDailySales: number;
  imageUrl?: string;
  location: string;
  status: 'active' | 'discounted' | 'rescued' | 'expired';
  rescuedQuantity?: number;
  savedAmount?: number;
  createdAt: string;
}

export interface ProductWithAnalysis extends Product {
  prediction: MLPrediction;
  risk: RiskAnalysis;
}

export interface AlertNotification {
  id: string;
  productId: string;
  productName: string;
  type: 'critical_expiry' | 'excess_stock' | 'sales_slump' | 'rescue_success';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  read: boolean;
  actionTaken?: boolean;
}

export interface DashboardMetrics {
  totalProducts: number;
  totalStockUnits: number;
  totalInventoryValue: number;
  atRiskProductsCount: number;
  criticalRiskCount: number;
  expiringIn3DaysCount: number;
  estimatedWasteUnits: number;
  potentialFinancialLoss: number;
  potentialFinancialSavings: number;
  rescuedProductsCount: number;
  totalMoneySaved: number;
}

export interface MLSettings {
  highRiskThreshold: number;
  criticalRiskThreshold: number;
  maxDiscountAllowed: number;
  autoRecommendDonationDays: number;
  weekendSalesMultiplier: number;
}