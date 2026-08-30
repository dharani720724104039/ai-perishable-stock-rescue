import { Product, AlertNotification, MLSettings } from '@/types/inventory';
import { addDays, format, subDays } from 'date-fns';

const PRODUCTS_KEY = 'ai_perishable_products_v2';
const ALERTS_KEY = 'ai_perishable_alerts_v2';
const SETTINGS_KEY = 'ai_perishable_settings_v2';

const today = new Date();

const DEFAULT_SETTINGS: MLSettings = {
  highRiskThreshold: 55,
  criticalRiskThreshold: 80,
  maxDiscountAllowed: 50,
  autoRecommendDonationDays: 1,
  weekendSalesMultiplier: 1.25,
};

function generateSalesHistory(avg: number, days = 7): { date: string; quantity: number }[] {
  return Array.from({ length: days }).map((_, i) => {
    const d = subDays(today, days - i);
    // Add realistic random fluctuation (+- 35%)
    const variation = (Math.sin(i * 1.5) * 0.25) + (Math.random() * 0.3 - 0.15);
    const quantity = Math.max(1, Math.round(avg * (1 + variation)));
    return {
      date: format(d, 'yyyy-MM-dd'),
      quantity,
    };
  });
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    sku: 'DAI-MLK-01',
    name: 'Whole Organic Milk 1L',
    category: 'Dairy',
    quantity: 58,
    unit: 'bottles',
    unitPrice: 3.89,
    originalPrice: 3.89,
    discountPercentage: 0,
    costPrice: 2.20,
    purchaseDate: format(subDays(today, 5), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'), // 2 days left -> High risk!
    supplier: 'Meadow Gold Farms',
    storageType: 'Refrigerated',
    averageDailySales: 12,
    salesHistory: generateSalesHistory(12, 7),
    location: 'Aisle 1 - Fridge 2A',
    status: 'active',
    createdAt: format(subDays(today, 5), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-002',
    sku: 'BAK-CRO-02',
    name: 'Artisan Butter Croissants 4pk',
    category: 'Bakery',
    quantity: 32,
    unit: 'packs',
    unitPrice: 5.49,
    originalPrice: 5.49,
    discountPercentage: 0,
    costPrice: 2.60,
    purchaseDate: format(subDays(today, 2), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 1), 'yyyy-MM-dd'), // 1 day left -> Critical!
    supplier: 'La Petite Boulangerie',
    storageType: 'Ambient',
    averageDailySales: 8,
    salesHistory: generateSalesHistory(7, 7),
    location: 'Bakery Table 3',
    status: 'active',
    createdAt: format(subDays(today, 2), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-003',
    sku: 'MEA-BEEF-03',
    name: 'Grass-Fed Ribeye Steak 400g',
    category: 'Meat & Poultry',
    quantity: 18,
    unit: 'cuts',
    unitPrice: 16.99,
    originalPrice: 16.99,
    discountPercentage: 0,
    costPrice: 11.50,
    purchaseDate: format(subDays(today, 4), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'), // 2 days left, expensive -> High/Critical!
    supplier: 'Prime Cut Angus',
    storageType: 'Chilled Display',
    averageDailySales: 4,
    salesHistory: generateSalesHistory(4, 7),
    location: 'Butcher Counter Bay 1',
    status: 'active',
    createdAt: format(subDays(today, 4), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-004',
    sku: 'FRU-BER-04',
    name: 'Fresh Strawberries 250g',
    category: 'Fruits',
    quantity: 45,
    unit: 'punnets',
    unitPrice: 4.29,
    originalPrice: 4.29,
    discountPercentage: 0,
    costPrice: 2.10,
    purchaseDate: format(subDays(today, 3), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'), // 2 days left
    supplier: 'BerryFields Cooperative',
    storageType: 'Refrigerated',
    averageDailySales: 11,
    salesHistory: generateSalesHistory(10, 7),
    location: 'Produce Island 4',
    status: 'active',
    createdAt: format(subDays(today, 3), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-005',
    sku: 'DAI-YOG-05',
    name: 'Greek Yogurt Vanilla 500g',
    category: 'Dairy',
    quantity: 65,
    unit: 'tubs',
    unitPrice: 4.79,
    originalPrice: 4.79,
    discountPercentage: 0,
    costPrice: 2.80,
    purchaseDate: format(subDays(today, 6), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'), // 3 days left
    supplier: 'Olympus Dairy Co.',
    storageType: 'Refrigerated',
    averageDailySales: 13,
    salesHistory: generateSalesHistory(12, 7),
    location: 'Aisle 1 - Fridge 3B',
    status: 'active',
    createdAt: format(subDays(today, 6), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-006',
    sku: 'VEG-SPN-06',
    name: 'Organic Baby Spinach 150g',
    category: 'Vegetables',
    quantity: 40,
    unit: 'bags',
    unitPrice: 3.19,
    originalPrice: 3.19,
    discountPercentage: 0,
    costPrice: 1.40,
    purchaseDate: format(subDays(today, 3), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'),
    supplier: 'Valley Greens Organic',
    storageType: 'Chilled Display',
    averageDailySales: 10,
    salesHistory: generateSalesHistory(9, 7),
    location: 'Produce Wall 2',
    status: 'active',
    createdAt: format(subDays(today, 3), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-007',
    sku: 'DEL-HUM-07',
    name: 'Artisan Garlic Hummus 200g',
    category: 'Deli & Prepared',
    quantity: 26,
    unit: 'pots',
    unitPrice: 4.10,
    originalPrice: 4.10,
    discountPercentage: 0,
    costPrice: 2.00,
    purchaseDate: format(subDays(today, 5), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 4), 'yyyy-MM-dd'),
    supplier: 'Mediterranean Fresh Deli',
    storageType: 'Refrigerated',
    averageDailySales: 5,
    salesHistory: generateSalesHistory(5, 7),
    location: 'Deli Gourmet Fridge',
    status: 'active',
    createdAt: format(subDays(today, 5), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-008',
    sku: 'BEV-OJ-08',
    name: 'Cold-Pressed Orange Juice 1L',
    category: 'Beverages',
    quantity: 34,
    unit: 'bottles',
    unitPrice: 6.49,
    originalPrice: 6.49,
    discountPercentage: 0,
    costPrice: 3.70,
    purchaseDate: format(subDays(today, 4), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    supplier: 'SunGrove Juices',
    storageType: 'Refrigerated',
    averageDailySales: 6,
    salesHistory: generateSalesHistory(6, 7),
    location: 'Juice Chiller 1',
    status: 'active',
    createdAt: format(subDays(today, 4), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-009',
    sku: 'MEA-CHK-09',
    name: 'Free-Range Chicken Breast 500g',
    category: 'Meat & Poultry',
    quantity: 28,
    unit: 'packs',
    unitPrice: 9.80,
    originalPrice: 9.80,
    discountPercentage: 0,
    costPrice: 6.10,
    purchaseDate: format(subDays(today, 3), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    supplier: 'Highland Poultry',
    storageType: 'Chilled Display',
    averageDailySales: 8,
    salesHistory: generateSalesHistory(8, 7),
    location: 'Meat Counter Bay 3',
    status: 'active',
    createdAt: format(subDays(today, 3), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-010',
    sku: 'FRU-AVO-10',
    name: 'Ripe Ready Hass Avocados 2pk',
    category: 'Fruits',
    quantity: 50,
    unit: 'packs',
    unitPrice: 4.99,
    originalPrice: 4.99,
    discountPercentage: 0,
    costPrice: 2.80,
    purchaseDate: format(subDays(today, 3), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    supplier: 'Tropics Direct',
    storageType: 'Ambient',
    averageDailySales: 12,
    salesHistory: generateSalesHistory(12, 7),
    location: 'Produce Central Table',
    status: 'active',
    createdAt: format(subDays(today, 3), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-011',
    sku: 'BAK-SRD-11',
    name: 'San Francisco Sourdough Loaf',
    category: 'Bakery',
    quantity: 14,
    unit: 'loaves',
    unitPrice: 5.95,
    originalPrice: 5.95,
    discountPercentage: 0,
    costPrice: 2.20,
    purchaseDate: format(subDays(today, 1), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'),
    supplier: 'La Petite Boulangerie',
    storageType: 'Ambient',
    averageDailySales: 6,
    salesHistory: generateSalesHistory(6, 7),
    location: 'Bakery Wall 1',
    status: 'active',
    createdAt: format(subDays(today, 1), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-012',
    sku: 'DAI-CHE-12',
    name: 'Fresh Mozzarella Ball 250g',
    category: 'Dairy',
    quantity: 24,
    unit: 'packs',
    unitPrice: 5.20,
    originalPrice: 5.20,
    discountPercentage: 0,
    costPrice: 3.10,
    purchaseDate: format(subDays(today, 8), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 5), 'yyyy-MM-dd'),
    supplier: 'Casa Bella Cheese Co.',
    storageType: 'Refrigerated',
    averageDailySales: 5,
    salesHistory: generateSalesHistory(5, 7),
    location: 'Specialty Cheese Case',
    status: 'active',
    createdAt: format(subDays(today, 8), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-013',
    sku: 'VEG-MUS-13',
    name: 'Brown Button Mushrooms 200g',
    category: 'Vegetables',
    quantity: 22,
    unit: 'punnets',
    unitPrice: 2.99,
    originalPrice: 2.99,
    discountPercentage: 0,
    costPrice: 1.30,
    purchaseDate: format(subDays(today, 4), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    supplier: 'Valley Greens Organic',
    storageType: 'Chilled Display',
    averageDailySales: 7,
    salesHistory: generateSalesHistory(7, 7),
    location: 'Produce Wall 3',
    status: 'active',
    createdAt: format(subDays(today, 4), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-014',
    sku: 'DEL-SLM-14',
    name: 'Smoked Atlantic Salmon 150g',
    category: 'Deli & Prepared',
    quantity: 20,
    unit: 'packs',
    unitPrice: 8.95,
    originalPrice: 8.95,
    discountPercentage: 0,
    costPrice: 5.40,
    purchaseDate: format(subDays(today, 7), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 6), 'yyyy-MM-dd'),
    supplier: 'Nordic Sea Harvest',
    storageType: 'Refrigerated',
    averageDailySales: 3,
    salesHistory: generateSalesHistory(3, 7),
    location: 'Seafood Deli Counter',
    status: 'active',
    createdAt: format(subDays(today, 7), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-015',
    sku: 'BEV-KOM-15',
    name: 'Ginger Lemon Kombucha 330ml',
    category: 'Beverages',
    quantity: 45,
    unit: 'bottles',
    unitPrice: 3.99,
    originalPrice: 3.99,
    discountPercentage: 0,
    costPrice: 2.10,
    purchaseDate: format(subDays(today, 12), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 14), 'yyyy-MM-dd'), // Low risk (14 days)
    supplier: 'Wild Root Ferments',
    storageType: 'Refrigerated',
    averageDailySales: 8,
    salesHistory: generateSalesHistory(8, 7),
    location: 'Beverage Aisle 2',
    status: 'active',
    createdAt: format(subDays(today, 12), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-016',
    sku: 'DAI-BUT-16',
    name: 'Salted Butter Block 250g',
    category: 'Dairy',
    quantity: 80,
    unit: 'blocks',
    unitPrice: 4.49,
    originalPrice: 4.49,
    discountPercentage: 0,
    costPrice: 2.70,
    purchaseDate: format(subDays(today, 15), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 25), 'yyyy-MM-dd'), // Low risk
    supplier: 'Meadow Gold Farms',
    storageType: 'Refrigerated',
    averageDailySales: 6,
    salesHistory: generateSalesHistory(6, 7),
    location: 'Aisle 1 - Fridge 1A',
    status: 'active',
    createdAt: format(subDays(today, 15), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-017',
    sku: 'FRU-APP-17',
    name: 'Honeycrisp Apples 1kg Bag',
    category: 'Fruits',
    quantity: 35,
    unit: 'bags',
    unitPrice: 5.75,
    originalPrice: 5.75,
    discountPercentage: 0,
    costPrice: 3.10,
    purchaseDate: format(subDays(today, 5), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 8), 'yyyy-MM-dd'),
    supplier: 'Orchard Crest Farms',
    storageType: 'Ambient',
    averageDailySales: 6,
    salesHistory: generateSalesHistory(6, 7),
    location: 'Produce Island 1',
    status: 'active',
    createdAt: format(subDays(today, 5), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-018',
    sku: 'BAK-MFF-18',
    name: 'Blueberry Streusel Muffins 2pk',
    category: 'Bakery',
    quantity: 20,
    unit: 'packs',
    unitPrice: 4.50,
    originalPrice: 4.50,
    discountPercentage: 20,
    costPrice: 1.80,
    purchaseDate: format(subDays(today, 2), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'),
    supplier: 'La Petite Boulangerie',
    storageType: 'Ambient',
    averageDailySales: 6,
    salesHistory: generateSalesHistory(7, 7),
    location: 'Bakery Table 2',
    status: 'discounted',
    createdAt: format(subDays(today, 2), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-019',
    sku: 'MEA-SAU-19',
    name: 'Gourmet Italian Pork Sausages 400g',
    category: 'Meat & Poultry',
    quantity: 15,
    unit: 'packs',
    unitPrice: 7.50,
    originalPrice: 7.50,
    discountPercentage: 0,
    costPrice: 4.20,
    purchaseDate: format(subDays(today, 4), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 4), 'yyyy-MM-dd'),
    supplier: 'Prime Cut Angus',
    storageType: 'Chilled Display',
    averageDailySales: 3,
    salesHistory: generateSalesHistory(3, 7),
    location: 'Meat Counter Bay 2',
    status: 'active',
    createdAt: format(subDays(today, 4), 'yyyy-MM-dd'),
  },
  {
    id: 'prod-020',
    sku: 'DEL-PAS-20',
    name: 'Fresh Egg Fettuccine 300g',
    category: 'Deli & Prepared',
    quantity: 16,
    unit: 'packs',
    unitPrice: 4.80,
    originalPrice: 4.80,
    discountPercentage: 0,
    costPrice: 2.30,
    purchaseDate: format(subDays(today, 6), 'yyyy-MM-dd'),
    expiryDate: format(addDays(today, 5), 'yyyy-MM-dd'),
    supplier: 'Nonna Pasta Lab',
    storageType: 'Refrigerated',
    averageDailySales: 3,
    salesHistory: generateSalesHistory(3, 7),
    location: 'Deli Fresh Pasta Case',
    status: 'active',
    createdAt: format(subDays(today, 6), 'yyyy-MM-dd'),
  }
];

export const INITIAL_ALERTS: AlertNotification[] = [
  {
    id: 'alt-001',
    productId: 'prod-002',
    productName: 'Artisan Butter Croissants 4pk',
    type: 'critical_expiry',
    title: 'Critical Expiry: 1 Day Left',
    message: '32 units of Artisan Butter Croissants expire tomorrow. Recommended immediate 50% flash clearance.',
    severity: 'error',
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    read: false,
  },
  {
    id: 'alt-002',
    productId: 'prod-001',
    productName: 'Whole Organic Milk 1L',
    type: 'excess_stock',
    title: 'High Waste Risk: 58 Units in Stock',
    message: 'Predicted daily demand is 12 bottles/day with only 2 days left. Estimated ~34 unsold units ($132.26 loss).',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    read: false,
  },
  {
    id: 'alt-003',
    productId: 'prod-003',
    productName: 'Grass-Fed Ribeye Steak 400g',
    type: 'critical_expiry',
    title: 'High-Value Meat At Risk',
    message: '18 premium cuts expire in 2 days. Potential loss is $169.90. Apply 35% discount immediately.',
    severity: 'error',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    read: false,
  },
  {
    id: 'alt-004',
    productId: 'prod-018',
    productName: 'Blueberry Streusel Muffins 2pk',
    type: 'rescue_success',
    title: 'Discount Promo Activated',
    message: '20% discount applied successfully. Sales velocity increased by 38% today.',
    severity: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    read: true,
  }
];

export function getStoredProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Failed to save products to localStorage', err);
  }
}

export function getStoredAlerts(): AlertNotification[] {
  try {
    const raw = localStorage.getItem(ALERTS_KEY);
    if (!raw) {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(INITIAL_ALERTS));
      return INITIAL_ALERTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ALERTS;
  }
}

export function saveAlerts(alerts: AlertNotification[]): void {
  try {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  } catch (err) {
    console.error('Failed to save alerts to localStorage', err);
  }
}

export function getStoredSettings(): MLSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: MLSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage', err);
  }
}

export function resetDemoDatabase(): void {
  localStorage.removeItem(PRODUCTS_KEY);
  localStorage.removeItem(ALERTS_KEY);
  localStorage.removeItem(SETTINGS_KEY);
}