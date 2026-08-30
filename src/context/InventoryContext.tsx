import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  Product, 
  ProductWithAnalysis, 
  AlertNotification, 
  DashboardMetrics, 
  MLSettings,
  Category,
  RiskLevel
} from '@/types/inventory';
import { 
  getStoredProducts, 
  saveProducts, 
  getStoredAlerts, 
  saveAlerts, 
  getStoredSettings, 
  saveSettings,
  resetDemoDatabase,
  INITIAL_PRODUCTS
} from '@/services/storageService';
import { predictProductDemand, calculateExpiryRisk } from '@/services/mlEngine';
import { showSuccess, showError } from '@/utils/toast';
import { format } from 'date-fns';

interface InventoryContextType {
  products: ProductWithAnalysis[];
  alerts: AlertNotification[];
  unreadAlertsCount: number;
  metrics: DashboardMetrics;
  settings: MLSettings;
  searchQuery: string;
  selectedCategory: Category | 'All';
  selectedRisk: RiskLevel | 'All';
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: Category | 'All') => void;
  setSelectedRisk: (r: RiskLevel | 'All') => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'status' | 'discountPercentage' | 'originalPrice' | 'salesHistory'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  recordSale: (id: string, quantitySold: number) => void;
  applyDiscount: (id: string, discountPercent: number) => void;
  rescueDonateProduct: (id: string, reason?: string) => void;
  markAlertRead: (id: string) => void;
  clearAllAlerts: () => void;
  updateSettings: (newSettings: MLSettings) => void;
  resetToSampleData: () => void;
  getProductById: (id: string) => ProductWithAnalysis | undefined;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rawProducts, setRawProducts] = useState<Product[]>(() => getStoredProducts());
  const [alerts, setAlerts] = useState<AlertNotification[]>(() => getStoredAlerts());
  const [settings, setSettingsState] = useState<MLSettings>(() => getStoredSettings());

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | 'All'>('All');

  // Sync to localStorage
  useEffect(() => {
    saveProducts(rawProducts);
  }, [rawProducts]);

  useEffect(() => {
    saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Compute ML Predictions and Expiry Risk for every product
  const productsWithAnalysis: ProductWithAnalysis[] = useMemo(() => {
    return rawProducts.map(prod => {
      const prediction = predictProductDemand(prod);
      const risk = calculateExpiryRisk(prod, prediction);
      return {
        ...prod,
        prediction,
        risk,
      };
    });
  }, [rawProducts]);

  // Compute Dashboard Metrics dynamically
  const metrics: DashboardMetrics = useMemo(() => {
    let totalProducts = 0;
    let totalStockUnits = 0;
    let totalInventoryValue = 0;
    let atRiskProductsCount = 0;
    let criticalRiskCount = 0;
    let expiringIn3DaysCount = 0;
    let estimatedWasteUnits = 0;
    let potentialFinancialLoss = 0;
    let potentialFinancialSavings = 0;
    let rescuedProductsCount = 0;
    let totalMoneySaved = 0;

    productsWithAnalysis.forEach(p => {
      if (p.status === 'rescued') {
        rescuedProductsCount += 1;
        totalMoneySaved += (p.savedAmount || 0);
        return;
      }

      totalProducts += 1;
      totalStockUnits += p.quantity;
      totalInventoryValue += (p.quantity * p.unitPrice);

      if (p.risk.riskLevel === 'HIGH' || p.risk.riskLevel === 'CRITICAL') {
        atRiskProductsCount += 1;
      }
      if (p.risk.riskLevel === 'CRITICAL') {
        criticalRiskCount += 1;
      }
      if (p.risk.daysRemaining <= 3 && p.risk.daysRemaining >= 0) {
        expiringIn3DaysCount += 1;
      }

      estimatedWasteUnits += p.risk.expectedLeftover;
      potentialFinancialLoss += p.risk.estimatedFinancialLoss;
      potentialFinancialSavings += p.risk.recommendation.potentialRevenueSaved;
    });

    return {
      totalProducts,
      totalStockUnits,
      totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
      atRiskProductsCount,
      criticalRiskCount,
      expiringIn3DaysCount,
      estimatedWasteUnits,
      potentialFinancialLoss: Number(potentialFinancialLoss.toFixed(2)),
      potentialFinancialSavings: Number(potentialFinancialSavings.toFixed(2)),
      rescuedProductsCount,
      totalMoneySaved: Number(totalMoneySaved.toFixed(2)),
    };
  }, [productsWithAnalysis]);

  const unreadAlertsCount = useMemo(() => {
    return alerts.filter(a => !a.read).length;
  }, [alerts]);

  const addProduct = (
    newProductData: Omit<Product, 'id' | 'createdAt' | 'status' | 'discountPercentage' | 'originalPrice' | 'salesHistory'>
  ) => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const newId = `prod-${Date.now().toString().slice(-6)}`;
    const newProduct: Product = {
      ...newProductData,
      id: newId,
      originalPrice: newProductData.unitPrice,
      discountPercentage: 0,
      status: 'active',
      createdAt: todayStr,
      salesHistory: [
        { date: todayStr, quantity: newProductData.averageDailySales }
      ],
    };

    setRawProducts(prev => [newProduct, ...prev]);
    showSuccess(`Added "${newProduct.name}" to inventory.`);

    // Check if new product triggers risk alert
    const pred = predictProductDemand(newProduct);
    const risk = calculateExpiryRisk(newProduct, pred);
    if (risk.riskLevel === 'HIGH' || risk.riskLevel === 'CRITICAL') {
      const newAlert: AlertNotification = {
        id: `alt-${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        type: risk.riskLevel === 'CRITICAL' ? 'critical_expiry' : 'excess_stock',
        title: `${risk.riskLevel} Risk Detected: ${newProduct.name}`,
        message: risk.recommendation.reason,
        severity: risk.riskLevel === 'CRITICAL' ? 'error' : 'warning',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        return { ...p, ...updates };
      })
    );
    showSuccess('Product details updated.');
  };

  const deleteProduct = (id: string) => {
    const target = rawProducts.find(p => p.id === id);
    setRawProducts(prev => prev.filter(p => p.id !== id));
    setAlerts(prev => prev.filter(a => a.productId !== id));
    showSuccess(`Deleted ${target?.name || 'product'}.`);
  };

  const recordSale = (id: string, quantitySold: number) => {
    if (quantitySold <= 0) {
      showError('Please enter a valid quantity sold (at least 1).');
      return;
    }

    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const newQty = Math.max(0, p.quantity - quantitySold);
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        
        // Update sales history
        const existingHistory = [...(p.salesHistory || [])];
        const todayIndex = existingHistory.findIndex(h => h.date === todayStr);
        if (todayIndex >= 0) {
          existingHistory[todayIndex].quantity += quantitySold;
        } else {
          existingHistory.push({ date: todayStr, quantity: quantitySold });
        }

        const totalSold = existingHistory.reduce((a, b) => a + b.quantity, 0);
        const newAvg = Number((totalSold / existingHistory.length).toFixed(1));

        return {
          ...p,
          quantity: newQty,
          salesHistory: existingHistory,
          averageDailySales: newAvg,
        };
      })
    );

    showSuccess(`Recorded sale of ${quantitySold} units.`);
  };

  const applyDiscount = (id: string, discountPercent: number) => {
    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const basePrice = p.originalPrice || p.unitPrice;
        const discountedPrice = Number((basePrice * (1 - discountPercent / 100)).<dyad-write path="src/context/InventoryContext.tsx" description="Global React Context providing products, ML analysis, sales logger, and rescue actions">
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  Product, 
  ProductWithAnalysis, 
  AlertNotification, 
  DashboardMetrics, 
  MLSettings,
  Category,
  RiskLevel
} from '@/types/inventory';
import { 
  getStoredProducts, 
  saveProducts, 
  getStoredAlerts, 
  saveAlerts, 
  getStoredSettings, 
  saveSettings,
  resetDemoDatabase,
  INITIAL_PRODUCTS
} from '@/services/storageService';
import { predictProductDemand, calculateExpiryRisk } from '@/services/mlEngine';
import { showSuccess, showError } from '@/utils/toast';
import { format } from 'date-fns';

interface InventoryContextType {
  products: ProductWithAnalysis[];
  alerts: AlertNotification[];
  unreadAlertsCount: number;
  metrics: DashboardMetrics;
  settings: MLSettings;
  searchQuery: string;
  selectedCategory: Category | 'All';
  selectedRisk: RiskLevel | 'All';
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: Category | 'All') => void;
  setSelectedRisk: (r: RiskLevel | 'All') => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'status' | 'discountPercentage' | 'originalPrice' | 'salesHistory'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  recordSale: (id: string, quantitySold: number) => void;
  applyDiscount: (id: string, discountPercent: number) => void;
  rescueDonateProduct: (id: string, reason?: string) => void;
  markAlertRead: (id: string) => void;
  clearAllAlerts: () => void;
  updateSettings: (newSettings: MLSettings) => void;
  resetToSampleData: () => void;
  getProductById: (id: string) => ProductWithAnalysis | undefined;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rawProducts, setRawProducts] = useState<Product[]>(() => getStoredProducts());
  const [alerts, setAlerts] = useState<AlertNotification[]>(() => getStoredAlerts());
  const [settings, setSettingsState] = useState<MLSettings>(() => getStoredSettings());

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | 'All'>('All');

  // Sync to localStorage
  useEffect(() => {
    saveProducts(rawProducts);
  }, [rawProducts]);

  useEffect(() => {
    saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Compute ML Predictions and Expiry Risk for every product
  const productsWithAnalysis: ProductWithAnalysis[] = useMemo(() => {
    return rawProducts.map(prod => {
      const prediction = predictProductDemand(prod);
      const risk = calculateExpiryRisk(prod, prediction);
      return {
        ...prod,
        prediction,
        risk,
      };
    });
  }, [rawProducts]);

  // Compute Dashboard Metrics dynamically
  const metrics: DashboardMetrics = useMemo(() => {
    let totalProducts = 0;
    let totalStockUnits = 0;
    let totalInventoryValue = 0;
    let atRiskProductsCount = 0;
    let criticalRiskCount = 0;
    let expiringIn3DaysCount = 0;
    let estimatedWasteUnits = 0;
    let potentialFinancialLoss = 0;
    let potentialFinancialSavings = 0;
    let rescuedProductsCount = 0;
    let totalMoneySaved = 0;

    productsWithAnalysis.forEach(p => {
      if (p.status === 'rescued') {
        rescuedProductsCount += 1;
        totalMoneySaved += (p.savedAmount || 0);
        return;
      }

      totalProducts += 1;
      totalStockUnits += p.quantity;
      totalInventoryValue += (p.quantity * p.unitPrice);

      if (p.risk.riskLevel === 'HIGH' || p.risk.riskLevel === 'CRITICAL') {
        atRiskProductsCount += 1;
      }
      if (p.risk.riskLevel === 'CRITICAL') {
        criticalRiskCount += 1;
      }
      if (p.risk.daysRemaining <= 3 && p.risk.daysRemaining >= 0) {
        expiringIn3DaysCount += 1;
      }

      estimatedWasteUnits += p.risk.expectedLeftover;
      potentialFinancialLoss += p.risk.estimatedFinancialLoss;
      potentialFinancialSavings += p.risk.recommendation.potentialRevenueSaved;
    });

    return {
      totalProducts,
      totalStockUnits,
      totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
      atRiskProductsCount,
      criticalRiskCount,
      expiringIn3DaysCount,
      estimatedWasteUnits,
      potentialFinancialLoss: Number(potentialFinancialLoss.toFixed(2)),
      potentialFinancialSavings: Number(potentialFinancialSavings.toFixed(2)),
      rescuedProductsCount,
      totalMoneySaved: Number(totalMoneySaved.toFixed(2)),
    };
  }, [productsWithAnalysis]);

  const unreadAlertsCount = useMemo(() => {
    return alerts.filter(a => !a.read).length;
  }, [alerts]);

  const addProduct = (
    newProductData: Omit<Product, 'id' | 'createdAt' | 'status' | 'discountPercentage' | 'originalPrice' | 'salesHistory'>
  ) => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const newId = `prod-${Date.now().toString().slice(-6)}`;
    const newProduct: Product = {
      ...newProductData,
      id: newId,
      originalPrice: newProductData.unitPrice,
      discountPercentage: 0,
      status: 'active',
      createdAt: todayStr,
      salesHistory: [
        { date: todayStr, quantity: newProductData.averageDailySales }
      ],
    };

    setRawProducts(prev => [newProduct, ...prev]);
    showSuccess(`Added "${newProduct.name}" to inventory.`);

    // Check if new product triggers risk alert
    const pred = predictProductDemand(newProduct);
    const risk = calculateExpiryRisk(newProduct, pred);
    if (risk.riskLevel === 'HIGH' || risk.riskLevel === 'CRITICAL') {
      const newAlert: AlertNotification = {
        id: `alt-${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        type: risk.riskLevel === 'CRITICAL' ? 'critical_expiry' : 'excess_stock',
        title: `${risk.riskLevel} Risk Detected: ${newProduct.name}`,
        message: risk.recommendation.reason,
        severity: risk.riskLevel === 'CRITICAL' ? 'error' : 'warning',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        return { ...p, ...updates };
      })
    );
    showSuccess('Product details updated.');
  };

  const deleteProduct = (id: string) => {
    const target = rawProducts.find(p => p.id === id);
    setRawProducts(prev => prev.filter(p => p.id !== id));
    setAlerts(prev => prev.filter(a => a.productId !== id));
    showSuccess(`Deleted ${target?.name || 'product'}.`);
  };

  const recordSale = (id: string, quantitySold: number) => {
    if (quantitySold <= 0) {
      showError('Please enter a valid quantity sold (at least 1).');
      return;
    }

    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const newQty = Math.max(0, p.quantity - quantitySold);
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        
        // Update sales history
        const existingHistory = [...(p.salesHistory || [])];
        const todayIndex = existingHistory.findIndex(h => h.date === todayStr);
        if (todayIndex >= 0) {
          existingHistory[todayIndex].quantity += quantitySold;
        } else {
          existingHistory.push({ date: todayStr, quantity: quantitySold });
        }

        const totalSold = existingHistory.reduce((a, b) => a + b.quantity, 0);
        const newAvg = Number((totalSold / existingHistory.length).toFixed(1));

        return {
          ...p,
          quantity: newQty,
          salesHistory: existingHistory,
          averageDailySales: newAvg,
        };
      })
    );

    showSuccess(`Recorded sale of ${quantitySold} units.`);
  };

  const applyDiscount = (id: string, discountPercent: number) => {
    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const basePrice = p.originalPrice || p.unitPrice;
        const discountedPrice = Number((basePrice * (1 - discountPercent / 100)).toFixed(2));
        
        return {
          ...p,
          unitPrice: discountedPrice,
          originalPrice: basePrice,
          discountPercentage: discountPercent,
          status: discountPercent > 0 ? 'discounted' : 'active',
        };
      })
    );

    showSuccess(`Applied ${discountPercent}% discount to product.`);
  };

  const rescueDonateProduct = (id: string, reason: string = 'Donated to community food pantry') => {
    setRawProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const savedAmount = Number((p.quantity * (p.costPrice || p.unitPrice * 0.6)).toFixed(2));
        return {
          ...p,
          status: 'rescued',
          rescuedQuantity: p.quantity,
          savedAmount,
          quantity: 0,
        };
      })
    );

    const target = rawProducts.find(p => p.id === id);
    showSuccess(`Marked ${target?.name || 'product'} as Rescued/Donated (${reason}).`);
  };

  const markAlertRead = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const clearAllAlerts = () => {
    setAlerts([]);
    showSuccess('All notifications cleared.');
  };

  const updateSettings = (newSettings: MLSettings) => {
    setSettingsState(newSettings);
    showSuccess('Risk Engine parameters updated.');
  };

  const resetToSampleData = () => {
    resetDemoDatabase();
    setRawProducts(INITIAL_PRODUCTS);
    setAlerts(getStoredAlerts());
    setSettingsState(getStoredSettings());
    showSuccess('Reset to 20 realistic sample inventory products.');
  };

  const getProductById = (id: string): ProductWithAnalysis | undefined => {
    return productsWithAnalysis.find(p => p.id === id);
  };

  return (
    <InventoryContext.Provider
      value={{
        products: productsWithAnalysis,
        alerts,
        unreadAlertsCount,
        metrics,
        settings,
        searchQuery,
        selectedCategory,
        selectedRisk,
        setSearchQuery,
        setSelectedCategory,
        setSelectedRisk,
        addProduct,
        updateProduct,
        deleteProduct,
        recordSale,
        applyDiscount,
        rescueDonateProduct,
        markAlertRead,
        clearAllAlerts,
        updateSettings,
        resetToSampleData,
        getProductById,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};