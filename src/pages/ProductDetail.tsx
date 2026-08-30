import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Sparkles,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Package,
  Layers,
  Building,
  MapPin,
  CheckCircle2,
  AlertOctagon,
  Percent,
  Sliders,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Slider } from '../ui/slider';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, sales, getProductRisk, getProductPrediction, executeRescueAction } = useInventory();

  const product = products.find(p => p.id === id);
  const risk = id ? getProductRisk(id) : undefined;
  const prediction = id ? getProductPrediction(id) : undefined;

  // What-if simulator state
  const [simDiscount, setSimDiscount] = useState<number>(risk?.suggestedDiscount || 20);

  if (!product || !risk || !prediction) {
    return (
      <div className="text-center py-20">
        <h2 className="text-lg font-bold text-slate-800">Product Not Found</h2>
        <Button onClick={() => navigate('/inventory')} variant="link" className="mt-2 text-emerald-600">
          Return to Inventory
        </Button>
      </div>
    );
  }

  // Filter 14-day sales history for this specific SKU
  const productSales = sales
    .filter(s => s.productId === product.id)
    .sort((a, b) => new Date(a.saleDate).getTime() - new Date(b.saleDate).getTime());

  // Chart data: 14 days historical + next 3 days ML prediction
  const chartData = [
    ...productSales.map(s => ({
      date: s.saleDate.slice(5),
      actualSales: s.quantitySold,
      predictedSales: null,
      type: 'historical'
    })),
    ...[1, 2, 3].map(dayOffset => {
      const d = new Date();
      d.setDate(d.getDate() + dayOffset);
      return {
        date: d.toISOString().slice(5, 10),
        actualSales: null,
        predictedSales: prediction.predictedDailyDemand,
        type: 'forecast'
      };
    })
  ];

  // What-if calculation:
  // Assuming each +10% markdown stimulates +25% sales demand velocity
  const simulatedElasticityDemand = prediction.predictedDailyDemand * (1 + (simDiscount / 10) * 0.25);
  const simulatedExpectedSales = Math.round(simulatedElasticityDemand * Math.max(0, risk.daysRemaining));
  const simulatedLeftover = Math.max(0, product.quantity - simulatedExpectedSales);
  const simulatedRevenue = ((product.quantity - simulatedLeftover) * product.unitPrice * (1 - simDiscount / 100));

  return (
    <div className="space-y-6 pb-16">
      {/* Back button & Title Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="h-9 w-9 p-0 rounded-xl border-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{product.name}</h1>
              <RiskBadge level={risk.riskLevel} score={risk.riskScore} showScore />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Category: <span className="font-semibold text-slate-700">{product.category}</span> • ID: <span className="font-mono">{product.id}</span>
            </p>
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => executeRescueAction(product.id, risk.recommendedAction, simDiscount)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl h-10 px-4 gap-2 shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            Apply {simDiscount > 0 ? `${simDiscount}% Discount` : 'Action'}
          </Button>
        </div>
      </div>

      {/* Countdown & Key Risk Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Metric 1: Shelf Life Countdown */}
        <Card className={`rounded-2xl border ${risk.daysRemaining <= 1 ? 'border-red-300 bg-red-50/50' : 'border-slate-200'} shadow-xs`}>
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${risk.daysRemaining <= 1 ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Days to Expiry</span>
              <div className="text-2xl font-black text-slate-900">
                {risk.daysRemaining <= 0 ? 'Expired Today' : `${risk.daysRemaining} Days`}
              </div>
              <span className="text-[11px] text-slate-500">Expires: {product.expiryDate}</span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Current In-Stock */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Stock Available</span>
              <div className="text-2xl font-black text-slate-900">
                {product.quantity} <span className="text-xs font-normal text-slate-500">{product.unit}</span>
              </div>
              <span className="text-[11px] text-slate-500">Retail: ${product.unitPrice.toFixed(2)}/unit</span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Predicted Unsold Leftover */}
        <Card className="rounded-2xl border-red-200 bg-red-50/30 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-red-900 uppercase tracking-wider">Projected Unsold</span>
              <div className="text-2xl font-black text-red-700">
                {risk.expectedLeftover} <span className="text-xs font-normal text-red-600">{product.unit}</span>
              </div>
              <span className="text-[11px] text-red-600">
                {risk.expectedSalesBeforeExpiry} units likely to sell
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: Financial Value at Risk */}
        <Card className="rounded-2xl border-slate-200 shadow-xs">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Value at Risk</span>
              <div className="text-2xl font-black text-slate-900">${risk.potentialLoss}</div>
              <span className="text-[11px] text-emerald-600 font-semibold">
                +${risk.potentialSavingsWithRescue} salvageable
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Recommendation Banner */}
      <Card className="rounded-2xl border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-white shadow-xs">
        <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span className="text-xs font-black text-emerald-900 uppercase tracking-wide">
                Machine Learning Recommendation
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">{risk.recommendationLabel}</h3>
            <p className="text-xs text-slate-700 max-w-3xl leading-relaxed">{risk.explanation}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              onClick={() => executeRescueAction(product.id, risk.recommendedAction, risk.suggestedDiscount)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl h-9 px-4 shadow-xs"
            >
              Apply Recommended Strategy
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts & ML Diagnostics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart: Historical Sales vs AI Demand Projection */}
        <Card className="lg:col-span-2 rounded-2xl border-slate-200 shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">Sales Velocity & AI Demand Projection</CardTitle>
                <p className="text-xs text-slate-500">14-day observed point-of-sale records with OLS Linear Regression forecast</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span> Actual Sales
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span> Predicted Demand
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value: any, name: any) => [
                      value ? `${value} units` : '-',
                      name === 'actualSales' ? 'Actual POS Sales' : 'Forecasted Demand'
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="actualSales"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                  />
                  <Area
                    type="monotone"
                    dataKey="predictedSales"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#colorForecast)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Machine Learning Specs Card */}
        <Card className="rounded-2xl border-slate-200 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">Model Diagnostics</CardTitle>
            <p className="text-xs text-slate-500">Statistical parameters of the demand prediction</p>
          </CardHeader>
          <CardContent className="space-y-3 pt-2 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Model Architecture:</span>
              <span className="font-bold text-slate-900">{prediction.modelType}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Predicted Daily Demand:</span>
              <span className="font-mono font-bold text-emerald-700">{prediction.predictedDailyDemand} {product.unit}/day</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Model Fit (R² Score):</span>
              <span className="font-mono font-bold text-slate-900">{prediction.r2Score} ({Math.round(prediction.r2Score * 100)}% variance explained)</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Demand Trend Slope:</span>
              <span className={`font-mono font-bold ${prediction.trendSlope >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {prediction.trendSlope >= 0 ? `+${prediction.trendSlope}` : prediction.trendSlope} /day
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">95% Confidence Band:</span>
              <span className="font-mono text-slate-700">[{prediction.confidenceInterval[0]} — {prediction.confidenceInterval[1]}]</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* What-If Markdown Simulator */}
      <Card className="rounded-2xl border-slate-200 shadow-xs">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-600" />
            <div>
              <CardTitle className="text-base font-bold text-slate-900">What-If Markdown Simulator</CardTitle>
              <p className="text-xs text-slate-500">Test how price discounting stimulates velocity and clears leftover stock</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-6">
          {/* Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700">Simulate Promotional Discount:</span>
              <span className="font-bold font-mono text-emerald-700 text-sm">{simDiscount}% OFF</span>
            </div>
            <Slider
              value={[simDiscount]}
              min={0}
              max={70}
              step={5}
              onValueChange={val => setSimDiscount(val[0])}
              className="py-2"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0% (Regular)</span>
              <span>15%</span>
              <span>30%</span>
              <span>50%</span>
              <span>70% (Flash)</span>
            </div>
          </div>

          {/* Simulation Outcome Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Simulated Daily Velocity</span>
              <div className="text-lg font-black text-slate-900 mt-1">
                {simulatedElasticityDemand.toFixed(1)} {product.unit}/day
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold">
                +{(simDiscount * 2.5).toFixed(0)}% demand lift
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Projected Leftover Unsold</span>
              <div className="text-lg font-black text-slate-900 mt-1">
                {simulatedLeftover} {product.unit}
              </div>
              <span className={`text-[10px] font-semibold ${simulatedLeftover === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {simulatedLeftover === 0 ? '✓ 100% Stock Cleared!' : `${product.quantity - simulatedLeftover} units sold`}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Projected Salvaged Revenue</span>
              <div className="text-lg font-black text-emerald-700 mt-1">
                ${simulatedRevenue.toFixed(2)}
              </div>
              <span className="text-[10px] text-slate-500">
                vs $0 if stock expires unsaved
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metadata Specifications */}
      <Card className="rounded-2xl border-slate-200 shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-900">Product Specifications & Logistics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
          <div>
            <span className="text-slate-400 block font-medium">Location on Floor:</span>
            <span className="font-semibold text-slate-800">{product.location}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Storage Requirement:</span>
            <span className="font-semibold text-slate-800">{product.storageType}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Supplier / Vendor:</span>
            <span className="font-semibold text-slate-800">{product.supplier}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Date Received:</span>
            <span className="font-semibold text-slate-800">{product.purchaseDate}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};