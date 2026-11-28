import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import OrderStatusBadge from './OrderStatusBadge';
import Button from '../ui/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ChevronRight, PackageCheck } from 'lucide-react';

const OrderCard = ({ order, rolePrefix = 'customer' }) => {
  const navigate = useNavigate();
  const items = order.items || [];
  const itemCount = items.reduce((acc, item) => acc + (item.quantity || 1), 0);

  return (
    <Card hoverEffect className="p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
            <PackageCheck className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                Order #{order.orderId || order.id}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                • {formatDate(order.createdAt)}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} • {order.diningType || 'Dine-In'}
              {order.orderType === 'DINE_IN' && order.tableNumber ? ` (Table #${order.tableNumber})` : ''}
            </p>
          </div>
        </div>

        <div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Items Preview */}
      <div className="py-3 text-xs text-slate-600 space-y-1">
        {items.slice(0, 2).map((item, idx) => (
          <div key={idx} className="flex justify-between items-center">
            <span className="truncate max-w-[200px] sm:max-w-xs">
              {item.quantity}x {item.itemName || `Item #${item.itemId}`}
            </span>
            <span className="text-slate-500 font-mono">
              {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
            </span>
          </div>
        ))}
        {items.length > 2 && (
          <p className="text-[11px] text-slate-400 italic pt-0.5">
            +{items.length - 2} more item(s)...
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400 block">Total</span>
          <span className="text-sm font-bold text-slate-900">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/${rolePrefix}/orders/${order.orderId || order.id}`)}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
        >
          View Details
        </Button>
      </div>
    </Card>
  );
};

export default OrderCard;
