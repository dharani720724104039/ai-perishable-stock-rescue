import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  ShieldAlert,
  AlertTriangle,
  Flame,
  DollarSign,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { products, allRiskAnalyses, rescuedItems, executeRescueAction, settings } = useInventory();

  // Metrics computation
  const totalProductsCount = products.length;
  const totalStockUnits = products.reduce((acc, p) => acc + p.quantity, 0);
  
  const criticalItems = allRiskAnalyses.filter(r => r.riskLevel === 'CRITICAL');
  const highItems = allRiskAnalyses.filter(r => r.riskLevel === 'HIGH');
  const mediumItems = allRiskAnalyses.filter(r => r.riskLevel === 'MEDIUM');
  const lowItems = allRiskAnalyses.filter(r => r.riskLevel === 'LOW');

  const totalAtRiskCount = criticalItems.length + highItems.length;
  
  // Total expected leftover units across all products
  const estimatedWasteUnits = allRiskAnalyses.reduce((acc, r) => acc + r.expectedLeftover, 0);
  const potentialTotalLoss = allRiskAnalyses.reduce((acc, r) => acc + r.potentialLoss, 0);
  const potentialSavings = allRiskAnalyses.reduce((acc, r) => acc + r.potentialSavingsWithRescue, 0);

  // Total already rescued historical
  const historicalRescuedValue = rescuedItems.reduce((acc, r) => acc + r.financialSaved, 0);
  const historicalRescuedUnits = rescuedItems.reduce((acc, r) => acc + r.quantityRescued, 0);

  // Chart 1: Products Expiring in Next 7 Days
  const next7DaysData = [0, 1, 2, 3, 4, 5, 6, 7].map(dayOffset => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = dayOffset === 0 ? 'Today' : dayOffset === 1 ? 'Tomorrow' : `+${dayOffset}d`;

    const matchingAnalyses = allRiskAnalyses.filter(r => r.daysRemaining === dayOffset);
    const stockExpiring = matchingAnalyses.reduce((acc, r) => {
      const p = products.find(prod => prod.id === r.productId);
      return acc + (p?.quantity || 0);
    }, 0);
    const valueExpiring = matchingAnalyses.reduce((acc, r) => r.potentialLoss + acc, 0);

    return {
      day: dayLabel,
      date: dateStr,
      items: matchingAnalyses.length,
      stockExpiring,
      valueExpiring: Math.round(valueExpiring),
    };
  });

  // Chart 2: Category Breakdown
  const categoryMap: Record<string, { count: number; stock: number; loss: number }> = {};
  products.forEach(p => {
    const risk = allRiskAnalyses.find(r => r.productId === p.id);
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = { count: 0, stock: 0, loss: 0 };
    }
    categoryMap[p.category].count += 1;
    categoryMap[p.category].stock += p.quantity;
    categoryMap[p.category].loss += risk?.potentialLoss || 0;
  });

  const categoryChartData = Object.keys(categoryMap).map(cat => ({
    name: cat,
    stock: categoryMap[cat].stock,
    loss: Math.round(categoryMap[cat].loss),
  }));

  // Chart 3: Risk Distribution
  const riskPieData = [
    { name: 'Critical', value: criticalItems.length, color: '#ef4444' },
    { name: 'High Risk', value: highItems.length, color: '#f59e0b' },
    { name: 'Medium Risk', value: mediumItems.length, color: '#eab308' },
    { name: 'Healthy<dyad-write path="src/pages/Dashboard.tsx" description="Executive summary dashboard with real-time risk gauges, expiring radar, categories, and AI quick actions">
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  ShieldAlert,
  AlertTriangle,
  Flame,
  DollarSign,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { products, allRiskAnalyses, rescuedItems, executeRescueAction, settings } = useInventory();

  // Metrics computation
  const totalProductsCount = products.length;
  const totalStockUnits = products.reduce((acc, p) => acc + p.quantity, 0);
  
  const criticalItems = allRiskAnalyses.filter(r => r.riskLevel === 'CRITICAL');
  const highItems = allRiskAnalyses.filter(r => r.riskLevel === 'HIGH');
  const mediumItems = allRiskAnalyses.filter(r => r.riskLevel === 'MEDIUM');
  const lowItems = allRiskAnalyses.filter(r => r.riskLevel === 'LOW');

  const totalAtRiskCount = criticalItems.length + highItems.length;
  
  // Total expected leftover units across all products
  const estimatedWasteUnits = allRiskAnalyses.reduce((acc, r) => acc + r.expectedLeftover, 0);
  const potentialTotalLoss = allRiskAnalyses.reduce((acc, r) => acc + r.potentialLoss, 0);
  const potentialSavings = allRiskAnalyses.reduce((acc, r) => acc + r.potentialSavingsWithRescue, 0);

  // Total already rescued historical
  const historicalRescuedValue = rescuedItems.reduce((acc, r) => acc + r.financialSaved, 0);
  const historicalRescuedUnits = rescuedItems.reduce((acc, r) => acc + r.quantityRescued, 0);

  // Chart 1: Products Expiring in Next 7 Days
  const next7DaysData = [0, 1, 2, 3, 4, 5, 6, 7].map(dayOffset => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = dayOffset === 0 ? 'Today' : dayOffset === 1 ? 'Tomorrow' : `+${dayOffset}d`;

    const matchingAnalyses = allRiskAnalyses.filter(r => r.daysRemaining === dayOffset);
    const stockExpiring = matchingAnalyses.reduce((acc, r) => {
      const p = products.find(prod => prod.id === r.productId);
      return acc + (p?.quantity || 0);
    }, 0);
    const valueExpiring = matchingAnalyses.reduce((acc, r) => r.potentialLoss + acc, 0);

    return {
      day: dayLabel,
      date: dateStr,
      items: matchingAnalyses.length,
      stockExpiring,
      valueExpiring: Math.round(valueExpiring),
    };
  });

  // Chart 2: Category Breakdown
  const categoryMap: Record<string, { count: number; stock: number; loss: number }> = {};
  products.forEach(p => {
    const risk = allRiskAnalyses.find(r => r.productId === p.id);
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = { count: 0, stock: 0, loss: 0 };
    }
    categoryMap[p.category].count += 1;
    categoryMap[p.category].stock += p.quantity;
    categoryMap[p.category].loss += risk?.potentialLoss || 0;
  });

  const categoryChartData = Object.keys(categoryMap).map(cat => ({
    name: cat,
    stock: categoryMap[cat].stock,
    loss: Math.round(categoryMap[cat].loss),
  }));

  // Chart 3: Risk Distribution
  const riskPieData = [
    { name: 'Critical', value: criticalItems.length, color: '#ef4444' },
    { name: 'High Risk', value: highItems.length, color: '#f59e0b' },
    { name: 'Medium Risk', value: mediumItems.length, color: '#eab308' },
    { name: 'Healthy / Low', value: lowItems.length, color: '#10b981' },
  ].filter(d => d.value > 0);

  // Top 4 critical action items needing immediate store manager action
  const topActionItems = allRiskAnalyses
    .filter(r => r.riskLevel === 'CRITICAL' || r.riskLevel === 'HIGH')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 4);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 rounded-2xl shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            AI Demand & Risk Engine Online
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Perishable Stock Intelligence</h2>
          <p className="text-slate-300 text-sm max-w-xl">
            Live machine-learning projections matching sales velocity against product shelf-life to prevent food waste and reclaim revenue.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => navigate('/risk-engine')}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl h-10 px-4 gap-2"
          >
            Review Recommendations
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Top 7 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        {/* Card 1: Total Products */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Items</span>
              <Boxes className="w-4 h-4 text-slate-400" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-900">{totalProductsCount}</span>
              <span className="text-xs text-slate-500 ml-1">SKUs</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Across {Object.keys(categoryMap).length} categories</p>
          </CardContent>
        </Card>

        {/* Card 2: Total Units */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Stock</span>
              <Layers className="w-4 h-4 text-slate-400" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-900">{totalStockUnits}</span>
              <span className="text-xs text-slate-500 ml-1">units</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">In store inventory</p>
          </CardContent>
        </Card>

        {/* Card 3: At-Risk Products */}
        <Card className="rounded-2xl border-amber-200 bg-amber-50/40 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-wider">At-Risk</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-amber-700">{totalAtRiskCount}</span>
              <span className="text-xs text-amber-600 ml-1">items</span>
            </div>
            <p className="text-[10px] text-amber-600/90 mt-1 font-medium">{criticalItems.length} critical, {highItems.length} high</p>
          </CardContent>
        </Card>

        {/* Card 4: Expiring <= 2 Days */}
        <Card className="rounded-2xl border-red-200 bg-red-50/40 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-red-900 uppercase tracking-wider">Expiring ≤ 2d</span>
              <Flame className="w-4 h-4 text-red-600" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-red-700">
                {allRiskAnalyses.filter(r => r.daysRemaining <= 2).length}
              </span>
              <span className="text-xs text-red-600 ml-1">SKUs</span>
            </div>
            <p className="text-[10px] text-red-600 font-medium mt-1">Requires immediate flash action</p>
          </CardContent>
        </Card>

        {/* Card 5: Estimated Waste Units */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Projected Waste</span>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-800">{estimatedWasteUnits}</span>
              <span className="text-xs text-slate-500 ml-1">units</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">If no markdown is applied</p>
          </CardContent>
        </Card>

        {/* Card 6: Potential Financial Loss */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Potential Loss</span>
              <DollarSign className="w-4 h-4 text-red-500" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-red-600">${potentialTotalLoss.toFixed(0)}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">At retail unit value</p>
          </CardContent>
        </Card>

        {/* Card 7: Potential Savings */}
        <Card className="rounded-2xl border-emerald-200 bg-emerald-50/50 shadow-xs hover:shadow-sm transition">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider">Potential Savings</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-emerald-700">${potentialSavings.toFixed(0)}</span>
            </div>
            <p className="text-[10px] text-emerald-700/80 mt-1 font-semibold">Via AI markdown actions</p>
          </CardContent>
        </Card>
      </div>

      {/* Urgent AI Action Feed */}
      {topActionItems.length > 0 && (
        <Card className="rounded-2xl border-red-200/80 bg-gradient-to-b from-red-50/30 to-white shadow-xs">
          <CardHeader className="pb-3 border-b border-red-100/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-red-100 text-red-700">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">Urgent AI Action Recommendations</CardTitle>
                  <p className="text-xs text-slate-500">Products requiring price markdowns or shelf repositioning before expiry.</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/risk-engine')}
                className="text-xs text-slate-600 hover:text-slate-900 gap-1 rounded-xl"
              >
                View all {allRiskAnalyses.length} analyses
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {topActionItems.map(risk => {
                const product = products.find(p => p.id === risk.productId);
                if (!product) return null;

                return (
                  <div
                    key={risk.productId}
                    className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs hover:border-emerald-300 transition flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 hover:text-emerald-700 cursor-pointer" onClick={() => navigate(`/product/${product.id}`)}>
                            {product.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] font-medium text-slate-500">{product.category}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11px] font-semibold text-slate-700">{product.quantity} {product.unit} in stock</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11px] font-semibold text-red-600">
                              {risk.daysRemaining <= 0 ? 'Expired' : `${risk.daysRemaining}d left (${product.expiryDate})`}
                            </span>
                          </div>
                        </div>
                        <RiskBadge level={risk.riskLevel} score={risk.riskScore} showScore />
                      </div>

                      {/* AI Reasoning explanation */}
                      <p className="text-xs text-slate-600 mt-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-sans leading-relaxed">
                        <strong className="text-slate-800">AI Diagnosis: </strong>
                        {risk.explanation}
                      </p>
                    </div>

                    {/* Action execution bar */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-slate-500">
                        Loss at stake: <span className="font-bold text-red-600">${risk.potentialLoss}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/product/${product.id}`)}
                          className="h-8 text-xs rounded-xl border-slate-200"
                        >
                          Deep Dive
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => executeRescueAction(product.id, risk.recommendedAction)}
                          className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs font-semibold gap-1.5"
                        >
                          <Sparkles className="w-3 h-3" />
                          Apply {risk.suggestedDiscount > 0 ? `${risk.suggestedDiscount}% Markdown` : 'Action'}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Expiry Timeline Radar (7 Days) */}
        <Card className="lg:col-span-2 rounded-2xl border-slate-200/80 shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">7-Day Expiry Radar</CardTitle>
                <p className="text-xs text-slate-500">Quantity of perishable stock expiring by day</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span> Stock Units
                </span>
                <span className="flex items-center gap-1.5 ml-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-400"></span> Loss Value ($)
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={next7DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value: any, name: any) => [
                      name === 'valueExpiring' ? `$${value}` : `${value} units`,
                      name === 'valueExpiring' ? 'Value At Risk' : 'Expiring Units'
                    ]}
                    labelFormatter={(label, payload) => {
                      const item = payload[0]?.payload;
                      return `${label} (${item?.date || ''})`;
                    }}
                  />
                  <Bar dataKey="stockExpiring" name="stockExpiring" fill="#059669" radius={[6, 6, 0, 0]} barSize={28} />
                  <Bar dataKey="valueExpiring" name="valueExpiring" fill="#f87171" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Risk Distribution Pie */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">Risk Profile Split</CardTitle>
            <p className="text-xs text-slate-500">Live classification of total product catalog</p>
          </CardHeader>
          <CardContent className="pt-2 flex flex-col items-center justify-center">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} SKUs`, 'Count']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100">
              {riskPieData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600 font-medium">{item.name}:</span>
                  <span className="font-bold text-slate-900 ml-auto">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock by Category Chart */}
      <Card className="rounded-2xl border-slate-200/80 shadow-xs">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-slate-900">Inventory Distribution by Perishable Category</CardTitle>
              <p className="text-xs text-slate-500">Stock volume and associated financial risk across departments</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(value: any, name: any) => [
                    name === 'loss' ? `$${value}` : `${value} units`,
                    name === 'loss' ? 'Value at Risk' : 'Current Stock'
                  ]}
                />
                <Bar dataKey="stock" name="stock" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="loss" name="loss" fill="#fb923c" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};