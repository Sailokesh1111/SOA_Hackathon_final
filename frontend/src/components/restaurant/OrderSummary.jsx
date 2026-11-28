import React from 'react';
import Card, { CardHeader } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';

const OrderSummary = ({ items = [], totalAmount, subtotal, showBreakdown = true }) => {
  const calculatedSubtotal =
    subtotal !== undefined
      ? subtotal
      : items.reduce((acc, item) => acc + (item.subtotal || item.price * item.quantity || 0), 0);

  const displayTotal = totalAmount !== undefined ? totalAmount : calculatedSubtotal;

  return (
    <Card className="p-5">
      <CardHeader title="Order Summary" subtitle={`${items.length} unique item(s)`} />

      <div className="py-3 divide-y divide-slate-100">
        {items.map((item, idx) => (
          <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-slate-800">
                {item.quantity}x {item.name || item.itemName || `Item #${item.itemId || item.id}`}
              </span>
              {(item.unitPrice || item.price) && (
                <span className="text-slate-400 block text-[11px]">
                  {formatCurrency(item.unitPrice || item.price)} each
                </span>
              )}
            </div>
            <span className="font-semibold text-slate-900 font-mono">
              {formatCurrency(
                item.subtotal ||
                  (item.unitPrice ? item.unitPrice * item.quantity : item.price * item.quantity)
              )}
            </span>
          </div>
        ))}
      </div>

      {showBreakdown && (
        <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-mono text-slate-700">{formatCurrency(calculatedSubtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Taxes & Handling</span>
            <span className="font-mono text-slate-700">$0.00</span>
          </div>
          <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
            <span>Total</span>
            <span className="font-mono text-blue-600">{formatCurrency(displayTotal)}</span>
          </div>
        </div>
      )}
    </Card>
  );
};

export default OrderSummary;
