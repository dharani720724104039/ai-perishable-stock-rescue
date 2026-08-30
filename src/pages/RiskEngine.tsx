import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Sparkles,
  TrendingDown,
  ArrowRight,
  Filter,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  Zap,
  Info
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { RiskLevel } from '../types/inventory';

export const RiskEngine: React.FC = () => {
  const navigate = useNavigate();
  const { products, allRiskAnalyses, executeRescueAction } = useInventory();
  const [filterLevel, setFilterLevel] = useState<string>('ALL');

  const filteredAnalyses = allRiskAnalyses.filter(r => {
    if (filterLevel === 'ALL') return true;
    return r.riskLevel === filterLevel;
  }).sort((a, b) => b.riskScore - a.riskScore);

  const criticalCount = allRiskAnalyses.filter(r => r.riskLevel === 'CRITICAL').length;
  const highCount = allRiskAnalyses.filter(r => r.riskLevel === 'HIGH').length;
  const mediumCount = allRiskAnalyses.filter(r => r.riskLevel === 'MEDIUM').length;
  const lowCount = allRiskAnalyses.filter(r => r.riskLevel === 'LOW').length;

  const totalSalvageable = allRiskAnalyses.reduce((acc, r) => acc + r.potentialSavingsWithRescue, 0);

  // Apply all recommended discounts with 1-click
  const handleBatchRescue = () => {
    const atRisk = allRiskAnalyses.filter(r => r.riskLevel === 'CRITICAL' || r.riskLevel === 'HIGH');
    atRisk.forEach(r => {
      executeRescueAction(r.productId, r.recommendedAction, r.suggestedDiscount);
    });
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AI Risk Scoring & Demand Forecaster</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              OLS Regression
            </span>
          </div>
          <p className="text-sm text-slate-500">
            Real-time calculation: <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-700">Leftover = Stock - (Predicted Demand × Days Remaining)</code>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleBatchRescue}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl h-10 px-4 gap-2 shadow-xs"
          >
            <Zap className="w-4 h-4" />
            Apply All AI Recommendations
          </Button>
        </div>
      </div>

      {/* Summary Matrix Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <button
          onClick={() => setFilterLevel('ALL')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            filterLevel === 'ALL' ? 'border-slate-800 bg-slate-900 text-white shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${filterLevel === 'ALL' ? 'text-slate-400' : 'text-slate-500'}`}>
            All Evaluated
          </span>
          <span className="text-2xl font-black">{allRiskAnalyses.length}</span>
          <span className={`text-[10px] block mt-0.5 ${filterLevel === 'ALL' ? 'text-slate-400' : 'text-slate-400'}`}>Total SKUs</span>
        </button>

        <button
          onClick={() => setFilterLevel('CRITICAL')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            filterLevel === 'CRITICAL' ? 'border-red-600 bg-red-600 text-white shadow-xs' : 'border-red-200 bg-red-50/50 hover:bg-red-50 text-red-900'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${filterLevel === 'CRITICAL' ? 'text-red-200' : 'text-red-600'}`}>
            Critical Risk
          </span>
          <span className="text-2xl font-black">{criticalCount}</span>
          <span className={`text-[10px] block mt-0.5 ${filterLevel === 'CRITICAL' ? 'text-red-200' : 'text-red-600'}`}>≤ 1-2 days left</span>
        </button>

        <button
          onClick={() => setFilterLevel('HIGH')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            filterLevel === 'HIGH' ? 'border-amber-600 bg-amber-600 text-white shadow-xs' : 'border-amber-200 bg-amber-50/50 hover:bg-amber-50 text-amber-900'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${filterLevel === 'HIGH' ? 'text-amber-200' : 'text-amber-700'}`}>
            High Risk
          </span>
          <span className="text-2xl font-black">{highCount}</span>
          <span className={`text-[10px] block mt-0.5 ${filterLevel === 'HIGH' ? 'text-amber-200' : 'text-amber-700'}`}>≤ 3-4 days left</span>
        </button>

        <button
          onClick={() => setFilterLevel('MEDIUM')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            filterLevel === 'MEDIUM' ? 'border-yellow-500 bg-yellow-500 text-slate-900 shadow-xs' : 'border-yellow-200 bg-yellow-50/50 hover:bg-yellow-50 text-yellow-900'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${filterLevel === 'MEDIUM' ? 'text-slate-800' : 'text-yellow-700'}`}>
            Medium Risk
          </span>
          <span className="text-2xl font-black">{mediumCount}</span>
          <span className={`text-[10px] block mt-0.5 ${filterLevel === 'MEDIUM' ? 'text-slate-800' : 'text-yellow-700'}`}>Bundle candidate</span>
        </button>

        <button
          onClick={() => setFilterLevel('LOW')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            filterLevel === 'LOW' ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs' : 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${filterLevel === 'LOW' ? 'text-emerald-200' : 'text-emerald-700'}`}>
            Healthy / Low
          </span>
          <span className="text-2xl font-black">{lowCount}</span>
          <span className={`text-[10px] block mt-0.5 ${filterLevel === 'LOW' ? 'text-emerald-200' : 'text-emerald-700'}`}>Sufficient velocity</span>
        </button>
      </div>

      {/* Detailed Analysis Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Product Risk Decomposition</h3>
            <p className="text-xs text-slate-500">Live scoring based on sales regression and remaining shelf window</p>
          </div>
          <div className="text-xs text-slate-600">
            Total Salvageable Value: <strong className="text-emerald-700 font-mono">${totalSalvageable.toFixed(2)}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-3">Current Stock</th>
                <th className="py-3 px-3">Shelf Life</th>
                <th className="py-3 px-3">Expected Sales</th>
                <th className="py-3 px-3">Unsold Leftover</th>
                <th className="py-3 px-3">Potential Loss</th>
                <th className="py-3 px-3">Risk Assessment</th>
                <th className="py-3 px-3">Recommended Action</th>
                <th className="py-3 px-4 text-right">Execute</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAnalyses.map(risk => {
                const p = products.find(prod => prod.id === risk.productId);
                if (!p) return null;

                return (
                  <tr key={risk.productId} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div
                        className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer"
                        onClick={() => navigate(`/product/${p.id}`)}
                      >
                        {p.name}
                      </div>
                      <span className="text-[10px] text-slate-400">{p.category} • ${p.unitPrice.toFixed(2)}</span>
                    </td>

                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {p.quantity} {p.unit}
                    </td>

                    <td className="py-3 px-3 font-mono font-medium">
                      <span className={risk.daysRemaining <= 1 ? 'text-red-700 font-bold' : risk.daysRemaining <= 3 ? 'text-amber-700 font-bold' : 'text-slate-700'}>
                        {risk.daysRemaining <= 0 ? '0d (Expired)' : `${risk.daysRemaining} days`}
                      </span>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-700">
                      ~{risk.expectedSalesBeforeExpiry} {p.unit}
                    </td>

                    <td className="py-3 px-3 font-mono">
                      {risk.expectedLeftover > 0 ? (
                        <span className="text-red-600 font-bold">-{risk.expectedLeftover} {p.unit}</span>
                      ) : (
                        <span className="text-emerald-600 font-bold">0 (Clean)</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono font-semibold text-red-600">
                      ${risk.potentialLoss}
                    </td>

                    <td className="py-3 px-3">
                      <RiskBadge level={risk.riskLevel} score={risk.riskScore} showScore size="sm" />
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[11px] font-medium text-slate-800 line-clamp-1">
                        {risk.recommendationLabel}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        onClick={() => executeRescueAction(p.id, risk.recommendedAction, risk.suggestedDiscount)}
                        className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs font-semibold px-2.5"
                      >
                        Apply
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};