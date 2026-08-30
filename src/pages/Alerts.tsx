import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Flame,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export const Alerts: React.FC = () => {
  const navigate = useNavigate();
  const { alerts, markAlertAsRead, dismissAllAlerts } = useInventory();

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">System Expiry & Risk Alerts</h1>
          <p className="text-sm text-slate-500">Autonomous notifications triggered by critical expiry countdowns and demand velocity drops.</p>
        </div>

        {alerts.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={dismissAllAlerts}
            className="text-xs rounded-xl h-9 gap-1.5 text-slate-600 border-slate-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All Alerts
          </Button>
        )}
      </div>

      {alerts.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">No active alerts</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            All perishable inventory is currently rotating at a healthy velocity within safe expiry thresholds.
          </p>
          <Button
            onClick={() => navigate('/inventory')}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl h-9"
          >
            View Inventory
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => (
            <Card
              key={alert.id}
              className={`rounded-2xl border transition shadow-xs ${
                alert.isRead
                  ? 'border-slate-200/80 bg-white opacity-70'
                  : alert.severity === 'high'
                  ? 'border-red-200 bg-red-50/40'
                  : 'border-amber-200 bg-amber-50/40'
              }`}
            >
              <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      alert.severity === 'high' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {alert.severity === 'high' ? <Flame className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{alert.productName}</h4>
                      <span className="text-[10px] font-mono text-slate-400">{alert.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">{alert.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {alert.productId && (
                    <Button
                      size="sm"
                      onClick={() => navigate(`/product/${alert.productId}`)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl h-8 gap-1.5 shadow-xs font-semibold"
                    >
                      <span>Take Action</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  {!alert.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markAlertAsRead(alert.id)}
                      className="text-xs text-slate-500 hover:text-slate-900 h-8 rounded-xl"
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};