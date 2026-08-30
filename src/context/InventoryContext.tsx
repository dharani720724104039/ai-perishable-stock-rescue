import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  SaleRecord,
  RiskAnalysis,
  MLPrediction,
  RescuedItemRecord,
  SystemAlert,
  StoreSettings,
  RescueActionType
} from '../types/inventory';
import {
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_RESCUED_ITEMS,
  INITIAL_ALERTS,
  generateDemoSalesHistory
} from '../data/mockData';
import { computeRiskAnalysis, calculateDemandPrediction } from '../lib/mlEngine';
import { showSuccess, showError } from '../utils/toast';

interface InventoryContextType {
  products: Product[];
  sales: SaleRecord[];
  rescuedItems: RescuedItemRecord[];
  alerts: SystemAlert[];
  settings: StoreSettings;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  recordSale: (productId: string, quantity: number, discountApplied?: number) => void;
  executeRescueAction: (productId: string, actionType: RescueActionType, customDiscount?: number) => void;
  getProductRisk: (productId: string) => RiskAnalysis | undefined;
  getProductPrediction: (productId: string) => MLPrediction | undefined;
  markAlertAsRead: (id: string) => void;
  dismissAllAlerts: () => void;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  resetToDemoData: () => void;
  allRiskAnalyses: RiskAnalysis[];
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'ai_rescue_products_v1',
  SALES: 'ai_rescue_sales_v1',
  RESCUED: 'ai_rescue_rescued_v1',
  ALERTS: 'ai_rescue_alerts_v1',
  SETTINGS: 'ai_rescue_settings_v1',
};

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [sales, setSales] = useState<SaleRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALES);
    return saved ? JSON.parse(saved) : generateDemoSalesHistory();
  });

  const [rescuedItems, setRescuedItems] = useState<RescuedItemRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RESCUED);
    return saved ? JSON.parse(saved) : INITIAL_RESCUED_ITEMS;
  });

  const [alerts, setAlerts] = useState<SystemAlert[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ALERTS);
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESCUED, JSON.stringify(rescuedItems));
  }, [rescuedItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Compute live risk analysis for all products
  const allRiskAnalyses = products.map(p => computeRiskAnalysis(p, sales));

  const addProduct = (newProdData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString().split('T')[0];
    const newProduct: Product = {
      ...newProdData,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    setProducts(prev => [newProduct, ...prev]);

    // Generate initial synthetic sales records for ML model bootstrap
    const dummySales: SaleRecord[] = [];
    for (let i = 7; i >= 1; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dummySales.push({
        id: `sale-${newProduct.id}-${i}`,
        productId: newProduct.id,
        quantitySold: Math.max(1, Math.round(newProduct.avgDailySales * (0.8 + Math.random() * 0.4))),
        saleDate: d.toISOString().split('T')[0],
        unitPriceAtSale: newProduct.unitPrice,
        discountApplied: 0,
      });
    }
    setSales(prev => [...dummySales, ...prev]);
    showSuccess(`Product "${newProduct.name}" added to inventory.`);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : p))
    );
    showSuccess('Product details updated successfully.');
  };

  const deleteProduct = (id: string) => {
    const prod = products.find(p => p.id === id);
    setProducts(prev => prev.filter(p => p.id !== id));
    setSales(prev => prev.filter(s => s.productId !== id));
    showSuccess(`Product "${prod?.name || id}" removed.`);
  };

  const recordSale = (productId: string, quantity: number, discountApplied: number = 0) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) {
      showError('Product not found.');
      return;
    }

    if (quantity > prod.quantity) {
      showError(`Cannot sell ${quantity} units: only ${prod.quantity} remaining in stock.`);
      return;
    }

    // Deduct stock
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, quantity: Math.max(0, p.quantity - quantity) } : p))
    );

    // Record sale
    const newSale: SaleRecord = {
      id: `sale-${Date.now()}`,
      productId,
      quantitySold: quantity,
      saleDate: new Date().toISOString().split('T')[0],
      unitPriceAtSale: prod.unitPrice * (1 - discountApplied / 100),
      discountApplied,
    };
    setSales(prev => [newSale, ...prev]);

    showSuccess(`Logged sale of ${quantity} ${prod.unit} for ${prod.name}.`);
  };

  const executeRescueAction = (productId: string, actionType: RescueActionType, customDiscount?: number) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const risk = computeRiskAnalysis(prod, sales);
    let discount = customDiscount !== undefined ? customDiscount : risk.suggestedDiscount;

    if (actionType === 'DISCOUNT_15') discount = 15;
    if (actionType === 'DISCOUNT_30') discount = 30;
    if (actionType === 'DISCOUNT_50') discount = 50;
    if (actionType === 'DONATION') discount = 100;

    // Apply active discount to product
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, activeDiscount: discount } : p))
    );

    // Log Rescue Record
    const savedAmount = actionType === 'DONATION'
      ? Number((prod.quantity * prod.costPrice).toFixed(2))
      : Number((prod.quantity * prod.unitPrice * (discount / 100)).toFixed(2));

    const rescueRecord: RescuedItemRecord = {
      id: `resc-${Date.now()}`,
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      quantityRescued: prod.quantity,
      actionTaken: actionType,
      actionDate: new Date().toISOString().split('T')[0],
      financialSaved: savedAmount > 0 ? savedAmount : Number((prod.quantity * prod.unitPrice * 0.3).toFixed(2)),
      discountApplied: discount,
    };

    setRescuedItems(prev => [rescueRecord, ...prev]);
    showSuccess(`Action executed: ${actionType.replace('_', ' ')} applied to ${prod.name}!`);
  };

  const getProductRisk = (productId: string): RiskAnalysis | undefined => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return undefined;
    return computeRiskAnalysis(prod, sales);
  };

  const getProductPrediction = (productId: string): MLPrediction | undefined => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return undefined;
    return calculateDemandPrediction(prod, sales);
  };

  const markAlertAsRead = (id: string) => {
    setAlerts(prev => prev.map(a => (a.id === id ? { ...a, isRead: true } : a)));
  };

  const dismissAllAlerts = () => {
    setAlerts([]);
    showSuccess('All alerts cleared.');
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    showSuccess('Settings updated.');
  };

  const resetToDemoData = () => {
    localStorage.clear();
    setProducts(INITIAL_PRODUCTS);
    setSales(generateDemoSalesHistory());
    setRescuedItems(INITIAL_RESCUED_ITEMS);
    setAlerts(INITIAL_ALERTS);
    setSettings(INITIAL_SETTINGS);
    showSuccess('Application state reset to rich demo dataset.');
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        sales,
        rescuedItems,
        alerts,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        recordSale,
        executeRescueAction,
        getProductRisk,
        getProductPrediction,
        markAlertAsRead,
        dismissAllAlerts,
        updateSettings,
        resetToDemoData,
        allRiskAnalyses,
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