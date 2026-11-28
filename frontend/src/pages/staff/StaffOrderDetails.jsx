import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import OrderTimeline from '../../components/restaurant/OrderTimeline';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { RefreshCw, Check, ChefHat } from 'lucide-react';

const StaffOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const data = await orderApi.getOrder(id);
      setOrder(data);
      setSelectedStatus(data.status);
    } catch (err) {
      console.error('Failed to load order', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!selectedStatus || selectedStatus === order?.status) return;
    setUpdating(true);
    try {
      const updated = await orderApi.updateOrderStatus(id, selectedStatus);
      setOrder(updated);
      success(`Order #${id} status moved to ${selectedStatus}.`);
    } catch (err) {
      console.error('Failed to update status', err);
      error(
        err.response?.data?.message || 'Failed to update order status via API Gateway.'
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading kitchen ticket details..." />;
  }

  if (!order) {
    return (
      <div className="py-6">
        <ErrorState
          title="Ticket Not Found"
          message="Could not retrieve order details from the backend."
          onRetry={() => navigate('/staff/orders')}
        />
      </div>
    );
  }

  const orderId = order.orderId || order.id;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={`Kitchen Ticket #${orderId}`}
        subtitle={`Submitted at ${formatDate(order.createdAt)}`}
        backUrl="/staff/orders"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrder}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh Ticket
        </Button>
      </PageHeader>

      {/* Timeline Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Preparation Stage</h3>
            <p className="text-xs text-slate-500 mt-0.5">Real-time status synced with customer tracker</p>
          </div>
          <OrderStatusBadge status={order.status} size="lg" />
        </div>

        <div className="pt-6">
          <OrderTimeline currentStatus={order.status} />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items to Prepare */}
        <div className="lg:col-span-7">
          <Card className="p-6">
            <CardHeader
              title="Dishes &amp; Line Items"
              subtitle="Prep checklist for kitchen line"
            />

            <div className="divide-y divide-slate-100 py-3">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-xs">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">
                        {item.itemName || `Item #${item.itemId}`}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        ID: #{item.itemId}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-slate-600 font-semibold">
                    {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-900">
              <span>Ticket Total</span>
              <span className="font-mono text-blue-600">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </Card>
        </div>

        {/* Status Transition Control */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-5">
            <CardHeader
              title="Kitchen Status Control"
              subtitle="Authorized Staff Mutation"
            />

            <div className="py-4 space-y-3">
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                options={[
                  { value: 'PLACED', label: 'PLACED (Incoming)' },
                  { value: 'CONFIRMED', label: 'CONFIRMED (Accepted)' },
                  { value: 'PREPARING', label: 'PREPARING (Cooking)' },
                  { value: 'READY', label: 'READY (Plated)' },
                  { value: 'DELIVERED', label: 'SERVED (At Table)' },
                  { value: 'CANCELLED', label: 'CANCELLED' },
                ]}
              />

              <Button
                variant="primary"
                size="sm"
                className="w-full"
                isLoading={updating}
                disabled={selectedStatus === order.status}
                onClick={handleUpdateStatus}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Update Order Status
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <CardHeader title="Order Meta" subtitle="Ticket reference" />
            <div className="py-3 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-mono font-bold text-slate-900">#{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer ID:</span>
                <span className="font-mono font-bold text-slate-900">User #{order.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Order Type:</span>
                <span className="font-semibold text-slate-900">
                  {order.diningType || 'Dine-In'}
                  {order.orderType === 'DINE_IN' && order.tableNumber ? ` • Table #${order.tableNumber}` : ''}
                </span>
              </div>
              {(order.kitchenNotes || order.notes) && (
                <div className="pt-1">
                  <span className="text-slate-400 block mb-1">Kitchen Notes:</span>
                  <span className="block p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    {order.kitchenNotes || order.notes}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Received Time:</span>
                <span>{formatDate(order.createdAt)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StaffOrderDetails;
