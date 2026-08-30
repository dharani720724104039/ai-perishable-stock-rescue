import React, { useState } from 'react';
import {
  SlidersHorizontal,
  Store,
  ShieldAlert,
  HeartHandshake,
  Percent,
  DollarSign,
  Save,
  RefreshCw
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';

export const Settings: React.FC = () => {
  const { settings, updateSettings, resetToDemoData } = useInventory();
  const [form, setForm] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6 pb-16 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">System & Store Preferences</h1>
        <p className="text-sm text-slate-500">Configure store metadata, risk urgency thresholds, and food bank integration partner.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Store Information */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-4 h-4 text-emerald-600" />
              Store Identity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Store / Branch Name</label>
                <Input
                  value={form.storeName}
                  onChange={e => setForm({ ...form, storeName: e.target.value })}
                  className="rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Currency Symbol</label>
                <Input
                  value={form.currencySymbol}
                  onChange={e => setForm({ ...form, currencySymbol: e.target.value })}
                  className="rounded-xl text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Risk Scoring Thresholds */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Risk Threshold Tuning
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Critical Risk Urgency Window (Days)</label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={form.criticalRiskDaysThreshold}
                  onChange={e => setForm({ ...form, criticalRiskDaysThreshold: parseInt(e.target.value) || 2 })}
                  className="rounded-xl text-xs"
                />
                <span className="text-[10px] text-slate-400">Triggers 30-50% markdown alert</span>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">High Risk Urgency Window (Days)</label>
                <Input
                  type="number"
                  min="2"
                  max="10"
                  value={form.highRiskDaysThreshold}
                  onChange={e => setForm({ ...form, highRiskDaysThreshold: parseInt(e.target.value) || 4 })}
                  className="rounded-xl text-xs"
                />
                <span className="text-[10px] text-slate-400">Triggers 15-20% early promo warning</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Food Bank & Redistribution */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-teal-600" />
              Food Rescue Community Partner
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Partner Food Bank / Charity Name</label>
              <Input
                value={form.partnerFoodBankName}
                onChange={e => setForm({ ...form, partnerFoodBankName: e.target.value })}
                className="rounded-xl text-xs"
              />
              <span className="text-[10px] text-slate-400">Assigned for unsold stock scheduled for tax-deductible donation</span>
            </div>
          </CardContent>
        </Card>

        {/* Submit Bar */}
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={resetToDemoData}
            className="text-xs rounded-xl text-slate-500 hover:text-red-600 gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset All Sample Data
          </Button>

          <Button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl h-10 px-5 gap-2 shadow-xs"
          >
            <Save className="w-4 h-4" />
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
};