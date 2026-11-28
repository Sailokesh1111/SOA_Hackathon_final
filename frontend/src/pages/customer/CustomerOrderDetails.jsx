import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import OrderTimeline from '../../components/restaurant/OrderTimeline';
import OrderSummary from '../../components/restaurant/OrderSummary';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { playRealtimeChime } from '../../utils/audio';
import { RefreshCw, ArrowLeft, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';

const CustomerOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { info, success } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const prevStatusRef = useRef(null);

  const fetchOrder = useCallback(async () => {
    try {
      const data = await orderApi.getOrder(id);
      if (prevStatusRef.current && prevStatusRef.current !== data.status) {
        playRealtimeChime('success');
        info(`Order status updated to: ${data.status}`);
      }
      prevStatusRef.current = data.status;
      setOrder(data);
      setError(null);
    } catch (err) {
      console.error('Failed to load order:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id, info]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Gentle polling every 8 seconds if active and autoRefresh enabled
  useEffect(() => {
    if (!autoRefresh) return;
    if (order && (order.status === 'DELIVERED' || order.status === 'CANCELLED')) return;

    const interval = setInterval(() => {
      fetchOrder();
    }, 8000);

    return () => clearInterval(interval);
  }, [autoRefresh, order, fetchOrder]);

  if (loading) {
    return <LoadingSpinner fullPage message="Fetching live order status..." />;
  }

  if (error || !order) {
    return (
      <div className="py-6">
        <ErrorState
          title="Order not found"
          message="Could not load the requested order details."
          onRetry={fetchOrder}
        />
      </div>
    );
  }

  const orderId = order.orderId || order.id;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={`Order #${orderId}`}
        subtitle={`Submitted on ${formatDate(order.createdAt)}`}
        backUrl="/customer/orders"
      >
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-500 font-medium select-none">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Tracking (8s)
            </span>
          </label>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrder}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </PageHeader>

      {/* Live Timeline Card */}
      <Card className="p-6 border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Execution Status Tracker</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live progression updated by the kitchen display system
            </p>
          </div>
          <OrderStatusBadge status={order.status} size="lg" />
        </div>

        <div className="pt-6">
          <OrderTimeline currentStatus={order.status} />
        </div>
      </Card>

      {/* Details & Line Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Line Items Breakdown */}
        <div className="lg:col-span-7">
          <Card className="p-6">
            <CardHeader
              title="Items in Order"
              subtitle={`${order.items?.length || 0} line item(s) recorded`}
            />

            <div className="py-3 divide-y divide-slate-100">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">
                      {item.quantity}x {item.itemName || `Item #${item.itemId}`}
                    </span>
                    <span className="text-slate-400 block text-[11px]">
                      Unit Price: {formatCurrency(item.unitPrice)}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">
                    {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-900">
              <span>Total Paid / Due</span>
              <span className="font-mono text-blue-600">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </Card>
        </div>

        {/* Order Meta Information */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-5">
            <CardHeader title="Order & Receipt Summary" subtitle="Verified live order ticket" />
            <div className="py-3 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Order Reference:</span>
                <span className="font-mono font-semibold text-slate-800">#{orderId}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Customer User ID:</span>
                <span className="font-mono font-semibold text-slate-800">#{order.userId}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Order Type:</span>
                <span className="font-semibold text-slate-800">
                  {order.diningType || 'Dine-In'}
                  {order.orderType === 'DINE_IN' && order.tableNumber ? ` • Table #${order.tableNumber}` : ''}
                </span>
              </div>
              {(order.kitchenNotes || order.notes) && (
                <div className="pt-1 text-slate-500">
                  <span className="block mb-1">Kitchen Notes:</span>
                  <span className="block p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    {order.kitchenNotes || order.notes}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Placed At:</span>
                <span className="font-semibold text-slate-800">{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Current State:</span>
                <span className="font-bold text-blue-600">{order.status}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerOrderDetails;
