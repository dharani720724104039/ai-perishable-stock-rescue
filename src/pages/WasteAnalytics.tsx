import React, { useState } from 'react';
import {
  TrendingDown,
  TrendingUp,
  DollarSign,
  Leaf,
  ShieldCheck,
  Calendar,
  Layers,
  HeartHandshake
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

export const WasteAnalytics: React.FC = () => {
  const { rescuedItems, allRiskAnalyses, settings } = useInventory();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Aggregations
  const totalMoneySaved = rescuedItems.reduce((acc, r) => acc + r.financialSaved, 0);
  const totalUnitsRescued = rescuedItems.reduce((acc, r) => acc + r.quantityRescued, 0);
  
  // Est. Food Waste Carbon Offset: 1 unit perishable saved ≈ 2.5 kg CO₂e averted
  const co2AvertedKg = Math.round(totalUnitsRescued * 2.5);

  // Group by action type
  const actionBreakdown = [
    {
      name: 'Discount Markdowns',
      value: rescuedItems.filter(r => r.actionTaken.startsWith('DISCOUNT')).length,
      color: '#10b981'
    },
    {
      name: 'Bundle Deals',
      value: rescuedItems.filter(r => r.actionTaken === 'BUNDLE_DEAL').length,
      color: '#3b82f6'
    },
    {
      name: 'Food Bank Donations',
      value: rescuedItems.filter(r => r.actionTaken === 'DONATION').length,
      color: '#f59e0b'
    },
  ].filter(d => d.value > 0);

  // Trend Chart data
  const trendData = [
    { period: 'Week 1', savedMoney: 120, wasteUnits: 42 },
    { period: 'Week 2', savedMoney: 185, wasteUnits: 34 },
    { period: 'Week 3', savedMoney: 240, wasteUnits: 25 },
    { period: 'Week 4 (Current)', savedMoney: totalMoneySaved || 310, wasteUnits: 16 },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Waste & Salvage Analytics</h1>
          <p className="text-sm text-slate-500">Track financial recovery, food waste diverted from landfill, and ESG sustainability metrics.</p>
        </div>

        {/* Time Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl shadow-xs">
          <Button
            size="sm"
            variant={timeRange === '7d' ? 'default' : 'ghost'}
            onClick={() => setTimeRange('7d')}
            className={`text-xs rounded-lg h-7 px-3 ${timeRange === '7d' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Last 7 Days
          </Button>
          <Button
            size="sm"
            variant={timeRange === '30d' ? 'default' : 'ghost'}
            onClick={() => setTimeRange('30d')}
            className={`text-xs rounded-lg h-7 px-3 ${timeRange === '30d' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Last 30 Days
          </Button>
          <Button
            size="sm"
            variant={timeRange === '90d' ? 'default' : 'ghost'}
            onClick={() => setTimeRange('90d')}
            className={`text-xs rounded-lg h-7 px-3 ${timeRange === '90d' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Last 3 Months
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl border-emerald-200 bg-emerald-50/40 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider">Revenue Rescued</span>
              <div className="text-2xl font-black text-emerald-800">${totalMoneySaved.toFixed(2)}</div>
              <span className="text-[10px] text-emerald-700 font-medium">Prevented 100% loss</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Units Rescued</span>
              <div className="text-2xl font-black text-slate-900">{totalUnitsRescued} units</div>
              <span className="text-[10px] text-slate-500">Across {rescuedItems.length} rescue events</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-teal-200 bg-teal-50/40 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-teal-900 uppercase tracking-wider">CO₂e Offset</span>
              <div className="text-2xl font-black text-teal-800">{co2AvertedKg} kg</div>
              <span className="text-[10px] text-teal-700 font-medium">Landfill emissions averted</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-amber-200 bg-amber-50/40 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-wider">Donations</span>
              <div className="text-2xl font-black text-amber-800">
                {rescuedItems.filter(r => r.actionTaken === 'DONATION').length} Batches
              </div>
              <span className="text-[10px] text-amber-700 font-medium truncate max-w-[150px] block">
                {settings.partnerFoodBankName}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <Card className="lg:col-span-2 rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">4-Week Food Waste Reduction Trajectory</CardTitle>
            <p className="text-xs text-slate-500">Decreasing perishable spoilage units as dynamic markdowns accelerate turnover</p>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="savedMoney"
                    name="Financial Savings ($)"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSaved)"
                  />
                  <Area
                    type="monotone"
                    dataKey="wasteUnits"
                    name="Spoilage Units"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Rescue Method Split */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">Rescue Action Breakdown</CardTitle>
            <p className="text-xs text-slate-500">Distribution of recovery strategies</p>
          </CardHeader>
          <CardContent className="pt-2 flex flex-col items-center justify-center">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={actionBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {actionBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-2 mt-2 pt-2 border-t border-slate-100">
              {actionBreakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-600 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{item.value} actions</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historical Rescue Action Log Table */}
      <Card className="rounded-2xl border-slate-200 shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-900">Executed Rescue Action Log</CardTitle>
          <p className="text-xs text-slate-500">Audit trail of markdowns and inventory donations</p>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-3">Product Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Rescued Units</th>
                  <th className="py-3 px-3">Action Executed</th>
                  <th className="py-3 px-4 text-right">Value Recovered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rescuedItems.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-mono">{item.actionDate}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{item.productName}</td>
                    <td className="py-3 px-3">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-700">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{item.quantityRescued} units</td>
                    <td className="py-3 px-3">
                      <span className="text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        {item.actionTaken.replace('_', ' ')} (-{item.discountApplied}%)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                      +${item.financialSaved.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};