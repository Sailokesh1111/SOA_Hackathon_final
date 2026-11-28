import React, { useState } from 'react';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { Bell, Volume2, Check } from 'lucide-react';

const StaffSettings = () => {
  const { success } = useToast();
  const [audioChime, setAudioChime] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);

  const handleSave = () => {
    success('KDS workstation preferences updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Kitchen Workstation Settings"
        subtitle="Configure KDS visual cues and audio alerts"
      />

      <div className="space-y-6">
        <Card className="p-6">
          <CardHeader
            title="Display &amp; Notification Controls"
            subtitle="Audio/visual signals for incoming orders"
          />

          <div className="py-4 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  New Order Alert Chime
                </span>
                <span className="text-[11px] text-slate-500">
                  Emit audio chime when a customer places a new ticket on the queue
                </span>
              </div>
              <input
                type="checkbox"
                checked={audioChime}
                onChange={(e) => setAudioChime(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>

            <div className="border-t border-slate-100" />

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Automatic Ticket Acceptance
                </span>
                <span className="text-[11px] text-slate-500">
                  Automatically move Placed tickets to Confirmed upon arrival
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button variant="primary" size="md" onClick={handleSave} leftIcon={<Check className="w-4 h-4" />}>
              Save Workstation Config
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StaffSettings;
