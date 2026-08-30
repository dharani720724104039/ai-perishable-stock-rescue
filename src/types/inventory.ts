export type Category = 
  | 'Dairy'
  | 'Fruits'
  | 'Vegetables'
  | 'Meat & Poultry'
  | 'Bakery'
  | 'Beverages'
  | 'Prepared Foods'
  | 'Seafood';

export type StorageType = 'Refrigerated' | 'Frozen' | 'Ambient / Room Temp' | 'Cool & Dry';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type RescueActionType = 
  | 'DISCOUNT_15'
  | 'DISCOUNT_30'
  | 'DISCOUNT_50'
  | 'BUNDLE_DEAL'
  | 'DONATION'
  | 'RETURN_SUPPLIER'
  | 'NO_ACTION';

export interface Product {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string; // e.g. 'units', 'kg', 'liters', 'packs'
  unitPrice: number; // in USD
  costPrice: number; // cost to store
  purchaseDate: string; // ISO date YYYY-MM-DD
  expiryDate: string; // ISO date YYYY-MM-DD
  supplier: string;
  storageType: StorageType;
  avgDailySales: number;
  location: string; // e.g., Aisle 4, Chiller B
  barcode?: string;
  activeDiscount?: number; // percentage, e.g. 20
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleRecord {
  id: string;
  productId: string;
  quantitySold: number;
  saleDate: string; // YYYY-MM-DD
  unitPriceAtSale: number;
  discountApplied: number;
}

export interface MLPrediction {
  productId: string;
  predictedDailyDemand: number;
  trendSlope: number; // positive = growing demand, negative = declining
  r2Score: number; // model fit quality (0 to 1)
  confidenceInterval: [number, number]; // [lower, upper]
  modelType: 'Linear Regression + OLS' | 'Weighted Moving Average';
  forecastDays: number;
  predictionDate: string;
}

export interface RiskAnalysis {
  productId: string;
  daysRemaining: number;
  isExpired: boolean;
  expectedSalesBeforeExpiry: number;
  expectedLeftover: number;
  riskScore: number; // 0 - 100
  riskLevel: RiskLevel;
  potentialLoss: number; // USD
  potentialSavingsWithRescue: number; // USD
  recommendedAction: RescueActionType;
  recommendationLabel: string;
  explanation: string;
  suggestedDiscount: number; // e.g. 25 (%)
  lastCalculated: string;
}

export interface RescuedItemRecord {
  id: string;
  productId: string;
  productName: string;
  category: Category;
  quantityRescued: number;
  actionTaken: RescueActionType;
  actionDate: string;
  financialSaved: number;
  discountApplied: number;
}

export interface SystemAlert {
  id: string;
  productId?: string;
  productName: string;
  type: 'CRITICAL_EXPIRY' | 'HIGH_OVERSTOCK' | 'VELOCITY_DROP' | 'ACTION_REQUIRED';
  severity: 'high' | 'warning' | 'info';
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface StoreSettings {
  storeName: string;
  currency: string;
  currencySymbol: string;
  criticalRiskDaysThreshold: number;
  highRiskDaysThreshold: number;
  autoDiscountRecommendations: boolean;
  partnerFoodBankName: string;
}