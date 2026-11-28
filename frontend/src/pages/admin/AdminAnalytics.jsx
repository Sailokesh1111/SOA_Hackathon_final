import React, { useState, useEffect, useCallback } from 'react';
import { menuApi } from '../../api/menuApi';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import OrderStatusChart from '../../components/charts/OrderStatusChart';
import MenuAvailabilityChart from '../../components/charts/MenuAvailabilityChart';
import OrderChart from '../../components/charts/OrderChart';
import RevenueChart from '../../components/charts/RevenueChart';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { RefreshCw, BarChart2, Info } from 'lucide-react';

const AdminAnalytics = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, ordersRes] = await Promise.all([
        menuApi.getMenu().catch((err) => []),
        orderApi.getAllOrders().catch((err) => []),
      ]);
      setMenuItems(Array.isArray(menuRes) ? menuRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (err) {
      console.error('Failed to load analytics data', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <LoadingSpinner fullPage message="Aggregating backend metrics..." />;
  }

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
        title="Restaurant Analytics & Reports"
        subtitle="Live sales metrics, kitchen order distribution, and menu inventory availability"
      >
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Data Sync</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Total Orders</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">{orders.length}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider block">Completed</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">
            {orders.filter((o) => o.status === 'DELIVERED').length}
          </span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-[#D45D79] uppercase tracking-wider block">Active in Kitchen</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">
            {orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length}
          </span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-sky-600 uppercase tracking-wider block">Menu Items</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">{menuItems.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <OrderStatusChart orders={orders} />
        <MenuAvailabilityChart menuItems={menuItems} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <OrderChart orders={orders} />
        <RevenueChart orders={orders} />
      </div>
    </div>
  );
};

export default AdminAnalytics;
