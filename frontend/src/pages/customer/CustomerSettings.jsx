import React, { useState } from 'react';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { Bell, Palette, Globe, Shield, Check } from 'lucide-react';

const CustomerSettings = () => {
  const { success } = useToast();
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [emailReceipts, setEmailReceipts] = useState(true);

  const handleSave = () => {
    success('Settings preferences updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Settings & Preferences"
        subtitle="Manage client notifications, interface preferences, and security options"
      />

      <div className="space-y-6">
        <Card className="p-6">
          <CardHeader
            title="Notification Preferences"
            subtitle="Configure real-time kitchen status notifications"
          />

          <div className="py-4 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Kitchen Progress Alerts
                </span>
                <span className="text-[11px] text-slate-500">
                  Notify when your order status updates to Preparing, Ready, or Delivered
                </span>
              </div>
              <input
                type="checkbox"
                checked={orderAlerts}
                onChange={(e) => setOrderAlerts(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>

            <div className="border-t border-slate-100" />

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Email Order Receipts
                </span>
                <span className="text-[11px] text-slate-500">
                  Receive invoice summaries upon successful order placement
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailReceipts}
                onChange={(e) => setEmailReceipts(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>
          </div>
        </Card>

        <Card className="p-6">
          <CardHeader
            title="Interface & Theme"
            subtitle="System visual presentation mode"
          />

          <div className="py-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800 block">Light SaaS Theme (Active)</span>
                <span className="text-[11px] text-slate-400">Strictly locked for enterprise clarity</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                Default
              </span>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button variant="primary" size="md" onClick={handleSave} leftIcon={<Check className="w-4 h-4" />}>
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CustomerSettings;
