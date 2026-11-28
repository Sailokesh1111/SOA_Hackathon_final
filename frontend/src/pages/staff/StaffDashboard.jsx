import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import { CardSkeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import {
  ChefHat,
  BellRing,
  Flame,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../utils/formatters';

const StaffDashboard = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await orderApi.getAllOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load orders for staff', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const newOrders = orders.filter((o) => o.status === 'PLACED');
  const preparingOrders = orders.filter(
    (o) => o.status === 'PREPARING' || o.status === 'CONFIRMED'
  );
  const readyOrders = orders.filter((o) => o.status === 'READY');
  const completedOrders = orders.filter((o) => o.status === 'DELIVERED');

  if (error) {
    return (
      <div className="py-6">
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchOrders}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Operations Dashboard"
        subtitle="Live prep queue and meal fulfillment management"
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrders}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/staff/kitchen')}
            leftIcon={<ChefHat className="w-4 h-4" />}
          >
            Open KDS Screen
          </Button>
        </div>
      </PageHeader>

      {/* Top Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">New Orders</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{newOrders.length}</p>
              <span className="text-[11px] text-blue-600 font-medium">Needs Acceptance</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">In Kitchen Prep</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{preparingOrders.length}</p>
              <span className="text-[11px] text-amber-600 font-medium">Cooking in progress</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Plated &amp; Ready</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{readyOrders.length}</p>
              <span className="text-[11px] text-emerald-600 font-medium">Awaiting pickup</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Completed Today</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{completedOrders.length}</p>
              <span className="text-[11px] text-slate-400">Fulfilled</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </Card>
        </div>
      )}

      {/* Quick KDS Launch Banner */}
      <Card className="p-6 bg-gradient-to-r from-blue-50/50 via-white to-sky-50/30 border-blue-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Kitchen Display System (KDS)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 max-w-xl">
                Multi-column Kanban display designed for kitchen line cooks. Instantly accept, advance, and complete orders.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/staff/kitchen')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Launch Display Screen
          </Button>
        </div>
      </Card>

      {/* Active Kitchen Queue Table */}
      <Card className="p-5">
        <CardHeader
          title="Active Kitchen Queue"
          subtitle="Orders requiring attention"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/staff/orders')}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              All Orders
            </Button>
          }
        />

        <div className="overflow-x-auto pt-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-4 py-2.5">Order ID</th>
                <th className="px-4 py-2.5">Items to Prepare</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Submitted</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No active orders in the kitchen queue right now.
                  </td>
                </tr>
              ) : (
                orders
                  .filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
                  .slice(0, 6)
                  .map((order) => (
                    <tr key={order.orderId || order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-bold font-mono text-slate-900">
                        #{order.orderId || order.id}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {(order.items || []).map((i) => `${i.quantity}x ${i.itemName}`).join(', ') || 'N/A'}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/staff/orders/${order.orderId || order.id}`)}
                        >
                          View Ticket
                        </Button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default StaffDashboard;
