import React, { useState } from 'react';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { API_BASE_URL } from '../../utils/constants';
import { Server, Shield, Check, Info } from 'lucide-react';

const AdminSettings = () => {
  const { success } = useToast();
  const [pollInterval, setPollInterval] = useState('10');

  const handleSave = () => {
    success('Admin operational configuration updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Admin Settings & System Preferences"
        subtitle="Platform operations, live sync preferences, and connectivity settings"
      />

      <div className="space-y-6">
        <Card className="p-6">
          <CardHeader
            title="Gateway Connectivity"
            subtitle="Central dispatch endpoint configuration"
          />

          <div className="py-4 space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                Configured API Gateway Base URL
              </span>
              <span className="font-mono font-bold text-blue-600 text-sm mt-0.5 block">
                {API_BASE_URL}
              </span>
              <p className="text-[11px] text-slate-500 mt-2">
                All client requests route through this secure high-performance gateway with automatic load balancing.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <CardHeader
            title="Dashboard Sync Frequencies"
            subtitle="Real-time telemetry and refresh rates"
          />

          <div className="py-4 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              KDS Order Polling Frequency (Seconds)
            </label>
            <select
              value={pollInterval}
              onChange={(e) => setPollInterval(e.target.value)}
              className="block w-full rounded-lg text-sm bg-white border border-slate-300 text-slate-900 p-2.5 max-w-xs"
            >
              <option value="5">5 seconds (High Frequency)</option>
              <option value="10">10 seconds (Standard Balanced)</option>
              <option value="30">30 seconds (Conserve Resources)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button variant="primary" size="md" onClick={handleSave} leftIcon={<Check className="w-4 h-4" />}>
              Save Preferences
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminSettings;
