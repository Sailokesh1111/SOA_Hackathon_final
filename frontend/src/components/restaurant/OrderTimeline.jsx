import React from 'react';
import { ORDER_STATUS_ORDER } from '../../utils/constants';
import { formatStatus } from '../../utils/formatters';
import {
  FileText,
  CheckCircle,
  Flame,
  BellRing,
  UtensilsCrossed,
  CheckCheck,
  XCircle,
} from 'lucide-react';

const STEP_ICONS = {
  PLACED: FileText,
  CONFIRMED: CheckCircle,
  PREPARING: Flame,
  READY: BellRing,
  DELIVERED: CheckCheck,
};

const OrderTimeline = ({ currentStatus = 'PLACED', className = '' }) => {
  if (currentStatus === 'CANCELLED') {
    return (
      <div className={`p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 ${className}`}>
        <XCircle className="w-5 h-5 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-semibold">Order Cancelled</h4>
          <p className="text-xs text-red-600 mt-0.5">
            This order has been cancelled and will not be prepared.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_STATUS_ORDER.indexOf(currentStatus);
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <div className={`w-full py-4 ${className}`}>
      {/* Horizontal timeline on tablet/desktop */}
      <div className="relative">
        {/* Background track line */}
        <div className="absolute top-5 left-6 right-6 h-1 bg-slate-200 -z-0" />

        {/* Active progress fill */}
        <div
          className="absolute top-5 left-6 h-1 bg-blue-600 transition-all duration-500 ease-out -z-0"
          style={{
            width: `${(activeIndex / (ORDER_STATUS_ORDER.length - 1)) * 100}%`,
            maxWidth: 'calc(100% - 3rem)',
          }}
        />

        {/* Steps container */}
        <div className="relative z-10 flex justify-between items-start">
          {ORDER_STATUS_ORDER.map((status, index) => {
            const isCompleted = index < activeIndex;
            const isCurrent = index === activeIndex;
            const Icon = STEP_ICONS[status] || FileText;

            return (
              <div
                key={status}
                className="flex flex-col items-center text-center max-w-[5rem]"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-sm scale-110'
                      : isCompleted
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-400 border-2 border-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <span
                  className={`mt-2.5 text-[11px] font-semibold leading-tight ${
                    isCurrent
                      ? 'text-blue-600'
                      : isCompleted
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {formatStatus(status)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderTimeline;
