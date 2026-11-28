import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import OrderStatusBadge from './OrderStatusBadge';
import { formatTimeAgo, formatDate } from '../../utils/formatters';
import {
  Clock,
  CheckCircle,
  Flame,
  BellRing,
  CheckCheck,
  ChevronRight,
  UtensilsCrossed,
  FileText,
} from 'lucide-react';

const KitchenOrderCard = ({
  order,
  onStatusChange,
  isUpdating = false,
  onViewDetails,
}) => {
  const items = order.items || [];
  const status = order.status;
  const [, setTick] = useState(0);

  // Live timer tick every 10 seconds for relative time precision
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(timer);
  }, []);

  const getActionConfig = () => {
    switch (status) {
      case 'PLACED':
        return {
          label: 'Accept Order',
          nextStatus: 'CONFIRMED',
          variant: 'primary',
          icon: <CheckCircle className="w-3.5 h-3.5" />,
        };
      case 'CONFIRMED':
        return {
          label: 'Start Preparing',
          nextStatus: 'PREPARING',
          variant: 'warning',
          icon: <Flame className="w-3.5 h-3.5" />,
        };
      case 'PREPARING':
        return {
          label: 'Mark Ready',
          nextStatus: 'READY',
          variant: 'success',
          icon: <BellRing className="w-3.5 h-3.5" />,
        };
      case 'READY': {
        const readyLabel =
          order.orderType === 'TAKEAWAY'
            ? 'Hand Over'
            : order.orderType === 'DELIVERY'
            ? 'Dispatch Delivery'
            : 'Serve to Table';
        return {
          label: readyLabel,
          nextStatus: 'DELIVERED',
          variant: 'primary',
          icon: <CheckCheck className="w-3.5 h-3.5" />,
        };
      }
      default:
        return null;
    }
  };

  const action = getActionConfig();

  return (
    <Card className="p-4 flex flex-col justify-between border-slate-200 hover:border-slate-300 transition-all shadow-xs">
      <div>
        {/* Top line: ID, elapsed time & Status */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-slate-900">
                #{order.orderId || order.id}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                (Cust #{order.userId})
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{formatTimeAgo(order.createdAt) || formatDate(order.createdAt)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                <UtensilsCrossed className="w-2.5 h-2.5" />
                {order.diningType || 'Dine-In'}
                {order.orderType === 'DINE_IN' && order.tableNumber ? ` • Table #${order.tableNumber}` : ''}
              </span>
            </div>
          </div>
          <OrderStatusBadge status={status} size="sm" />
        </div>

        {/* Item List with high contrast quantities */}
        <div className="py-3 space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-start justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-800 font-bold flex items-center justify-center text-[11px]">
                  {item.quantity}x
                </span>
                <span className="font-medium text-slate-800 line-clamp-1">
                  {item.itemName || `Item #${item.itemId}`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {(order.kitchenNotes || order.notes) && (
          <div className="mb-3 p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{order.kitchenNotes || order.notes}</span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        {onViewDetails && (
          <button
            type="button"
            onClick={() => onViewDetails(order)}
            className="text-[11px] font-medium text-slate-500 hover:text-slate-800 flex items-center gap-0.5"
          >
            <span>Details</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}

        {action ? (
          <Button
            size="sm"
            variant={action.variant}
            className="ml-auto"
            isLoading={isUpdating}
            onClick={() => onStatusChange(order.orderId || order.id, action.nextStatus)}
            leftIcon={action.icon}
          >
            {action.label}
          </Button>
        ) : (
          <span className="text-[11px] font-medium text-slate-400 italic ml-auto">
            Completed
          </span>
        )}
      </div>
    </Card>
  );
};

export default KitchenOrderCard;
