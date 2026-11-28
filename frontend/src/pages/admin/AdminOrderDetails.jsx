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
import { RefreshCw, Check, AlertCircle, ShieldAlert } from 'lucide-react';

const AdminOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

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
    setStatusMessage('');
    try {
      const updated = await orderApi.updateOrderStatus(id, selectedStatus);
      setOrder(updated);
      success(`Order status updated to ${selectedStatus}.`);
    } catch (err) {
      console.error('Failed to update order status', err);
      const isForbidden = err.response?.status === 403;
      const msg = isForbidden
        ? 'Kitchen Station Notice: Live ticket status transitions are managed directly from the Kitchen Display Screen (KDS).'
        : (err.response?.data?.message || 'Failed to update order status.');
      setStatusMessage(msg);
      error(msg);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Fetching order details..." />;
  }

  if (!order) {
    return (
      <div className="py-6">
        <ErrorState
          title="Order Not Found"
          message="Could not retrieve order details from the backend."
          onRetry={() => navigate('/admin/orders')}
        />
      </div>
    );
  }

  const orderId = order.orderId || order.id;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={`Order Details #${orderId}`}
        subtitle={`Placed on ${formatDate(order.createdAt)}`}
        backUrl="/admin/orders"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrder}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh
        </Button>
      </PageHeader>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Tracker Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Current Lifecycle Position</h3>
            <p className="text-xs text-slate-500 mt-0.5">Kitchen Fulfillment Lifecycle</p>
          </div>
          <OrderStatusBadge status={order.status} size="lg" />
        </div>

        <div className="pt-6">
          <OrderTimeline currentStatus={order.status} />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items Table */}
        <div className="lg:col-span-7">
          <Card className="p-6">
            <CardHeader
              title="Line Items"
              subtitle={`${order.items?.length || 0} distinct items`}
            />

            <div className="divide-y divide-slate-100 py-3">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">
                      {item.quantity}x {item.itemName || `Item #${item.itemId}`}
                    </span>
                    <span className="text-slate-400 block text-[11px]">
                      Unit: {formatCurrency(item.unitPrice)}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">
                    {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-900">
              <span>Total Value</span>
              <span className="font-mono text-blue-600">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </Card>
        </div>

        {/* Status Transition Control & Metadata */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-5">
            <CardHeader
              title="Status Transition"
              subtitle="Update status directly (Staff Policy Applied)"
            />

            <div className="py-4 space-y-3">
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                options={[
                  { value: 'PLACED', label: 'PLACED (Order Placed)' },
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
                Apply Status Transition
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <CardHeader title="Metadata" subtitle="Gateway Audit Fields" />
            <div className="py-3 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-mono font-bold text-slate-900">#{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">User / Customer ID:</span>
                <span className="font-mono font-bold text-slate-900">#{order.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Timestamp:</span>
                <span>{formatDate(order.createdAt)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetails;
