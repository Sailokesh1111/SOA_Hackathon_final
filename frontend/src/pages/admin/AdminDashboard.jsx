import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuApi } from '../../api/menuApi';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import OrderStatusChart from '../../components/charts/OrderStatusChart';
import MenuAvailabilityChart from '../../components/charts/MenuAvailabilityChart';
import { CardSkeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import {
  UtensilsCrossed,
  CheckCircle,
  ClipboardList,
  Flame,
  Plus,
  RefreshCw,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, ordersRes] = await Promise.all([
        menuApi.getMenu().catch((err) => {
          console.warn('Admin menu fetch error', err);
          return [];
        }),
        orderApi.getAllOrders().catch((err) => {
          console.warn('Admin orders fetch error', err);
          return [];
        }),
      ]);
      setMenuItems(Array.isArray(menuRes) ? menuRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    const handleSync = () => {
      fetchData();
    };

    window.addEventListener('bistro_orders_changed', handleSync);
    window.addEventListener('storage', handleSync);
    const interval = setInterval(fetchData, 8000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('bistro_orders_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [fetchData]);

  // KPIs strictly from backend
  const totalMenuItems = menuItems.length;
  const availableItems = menuItems.filter(
    (i) => i.availabilityStatus === 'AVAILABLE'
  ).length;
  const totalOrders = orders.length;
  const activeOrders = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;

  if (error) {
    return (
      <div className="py-6">
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Center"
        subtitle="Live microservices monitoring, menu catalog control, and order fulfillment audits"
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Data
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/menu/add')}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Menu Item
          </Button>
        </div>
      </PageHeader>

      {/* KPI Stat Cards */}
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
              <span className="text-xs text-slate-500 font-medium">Total Menu Items</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{totalMenuItems}</p>
              <span className="text-[11px] text-slate-400">Curated catalog items</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Available Items</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{availableItems}</p>
              <span className="text-[11px] text-emerald-600 font-medium">
                {totalMenuItems ? Math.round((availableItems / totalMenuItems) * 100) : 0}% in stock
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Total Orders Placed</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{totalOrders}</p>
              <span className="text-[11px] text-slate-400">All-time orders executed</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Active Kitchen Orders</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{activeOrders}</p>
              <span className="text-[11px] text-amber-600 font-medium">Active table service</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
          </Card>
        </div>
      )}

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <OrderStatusChart orders={orders} />
        </div>
        <div className="lg:col-span-5">
          <MenuAvailabilityChart menuItems={menuItems} />
        </div>
      </div>

      {/* Recent Orders Overview */}
      <Card className="p-5">
        <CardHeader
          title="Recent Orders"
          subtitle="Live incoming customer orders and kitchen fulfillment ledger"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin/orders')}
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
                <th className="px-4 py-2.5">Customer ID</th>
                <th className="px-4 py-2.5">Items</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No orders registered in the system yet.
                  </td>
                </tr>
              ) : (
                orders.slice(0, 5).map((order) => (
                  <tr key={order.orderId || order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900 font-mono">
                      #{order.orderId || order.id}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">
                      User #{order.userId}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {order.items?.length || 0} item(s)
                    </td>
                    <td className="px-4 py-3 font-bold font-mono text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => navigate(`/admin/orders/${order.orderId || order.id}`)}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Inspect
                      </button>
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

export default AdminDashboard;
