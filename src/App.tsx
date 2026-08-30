import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { InventoryProvider } from './context/InventoryContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { ProductDetail } from './pages/ProductDetail';
import { RiskEngine } from './pages/RiskEngine';
import { WasteAnalytics } from './pages/WasteAnalytics';
import { Alerts } from './pages/Alerts';
import { BackendSpecs } from './pages/BackendSpecs';
import { Settings } from './pages/Settings';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <InventoryProvider>
          <Toaster />
          <Sonner position="top-right" richColors />
          <BrowserRouter>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/risk-engine" element={<RiskEngine />} />
                <Route path="/analytics" element={<WasteAnalytics />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/backend-specs" element={<BackendSpecs />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </BrowserRouter>
        </InventoryProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;