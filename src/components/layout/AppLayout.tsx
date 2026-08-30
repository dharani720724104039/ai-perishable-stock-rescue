import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  ShieldAlert,
  TrendingDown,
  Bell,
  SlidersHorizontal,
  Code2,
  PlusCircle,
  Sparkles,
  RefreshCw,
  Menu,
  X,
  Store,
  ChevronRight
} from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { alerts, allRiskAnalyses, settings, resetToDemoData } = useInventory();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadAlertsCount = alerts.filter(a => !a.isRead).length;
  const criticalCount = allRiskAnalyses.filter(r => r.riskLevel === 'CRITICAL').length;
  const highCount = allRiskAnalyses.filter(r => r.riskLevel === 'HIGH').length;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, badge: null },
    { name: 'Inventory', path: '/inventory', icon: Boxes, badge: null },
    {
      name: 'Risk & Predictions',
      path: '/risk-engine',
      icon: ShieldAlert,
      badge: (criticalCount + highCount) > 0 ? `${criticalCount + highCount}` : null,
      badgeColor: criticalCount > 0 ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
    },
    { name: 'Waste Analytics', path: '/analytics', icon: TrendingDown, badge: null },
    {
      name: 'Alerts',
      path: '/alerts',
      icon: Bell,
      badge: unreadAlertsCount > 0 ? `${unreadAlertsCount}` : null,
      badgeColor: 'bg-emerald-500 text-white'
    },
    { name: 'Backend & ML Specs', path: '/backend-specs', icon: Code2, badge: 'FastAPI' },
    { name: 'Settings', path: '/settings', icon: SlidersHorizontal, badge: null },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row antialiased">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
            AI
          </div>
          <div>
            <span className="font-bold text-slate-900 leading-none block text-sm">StockRescue</span>
            <span className="text-[10px] text-emerald-600 font-semibold tracking-wider uppercase">AI Perishable Hub</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out
          md:translate-x-0 md:static md:h-screen md:sticky md:top-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="p-5 flex flex-col flex-1">
          {/* Logo / Brand Header */}
          <div className="flex items-center justify-between pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-600/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-sm tracking-tight">Stock Rescue AI</h1>
                <p className="text-[11px] text-slate-500 font-medium">Perishable Waste Loss System</p>
              </div>
            </div>
          </div>

          {/* Quick Store Indicator */}
          <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-2.5">
            <Store className="w-4 h-4 text-slate-500 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800 truncate">{settings.storeName}</p>
              <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                ML Engine Active
              </p>
            </div>
          </div>

          {/* Nav List */}
          <nav className="mt-6 space-y-1.5 flex-1">
            {navItems.map(item => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all
                    ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-xs border border-emerald-200/60'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.badgeColor || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Quick Action: Add Item Button */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <Button
              onClick={() => {
                setMobileOpen(false);
                navigate('/inventory?action=add');
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm gap-2 font-semibold text-xs py-2 h-9 rounded-xl"
            >
              <PlusCircle className="w-4 h-4" />
              Add Perishable Item
            </Button>
          </div>
        </div>

        {/* Bottom Panel */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            <span>Regression v2.4 (OLS)</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetToDemoData}
            title="Reset sample data"
            className="text-[11px] text-slate-500 hover:text-slate-800 h-7 px-2 gap-1 rounded-lg"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Data
          </Button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/30 z-30 md:hidden backdrop-blur-xs"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto flex flex-col">
        {/* Top Header Bar for Desktop */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>AI Perishable Stock Rescue</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-semibold text-slate-800 capitalize">
              {location.pathname === '/' ? 'Dashboard Overview' : location.pathname.replace('/', '').replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {criticalCount > 0 && (
              <div
                onClick={() => navigate('/risk-engine')}
                className="cursor-pointer flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 transition"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <span>{criticalCount} Critical Expiring Item{criticalCount > 1 ? 's' : ''}</span>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/alerts')}
              className="relative text-xs rounded-xl h-8 gap-1.5 border-slate-200"
            >
              <Bell className="w-3.5 h-3.5 text-slate-600" />
              <span>Alerts</span>
              {unreadAlertsCount > 0 && (
                <Badge className="h-4 min-w-4 px-1 text-[10px] bg-red-500 text-white rounded-full">
                  {unreadAlertsCount}
                </Badge>
              )}
            </Button>

            <Button
              onClick={() => navigate('/inventory?action=add')}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl h-8 gap-1.5 shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Product
            </Button>
          </div>
        </header>

        {/* Page Inner Container */}
        <div className="p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};