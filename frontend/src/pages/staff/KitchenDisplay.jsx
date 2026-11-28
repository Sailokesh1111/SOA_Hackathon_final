import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import KitchenOrderCard from '../../components/restaurant/KitchenOrderCard';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { playRealtimeChime } from '../../utils/audio';
import {
  ChefHat,
  RefreshCw,
  BellRing,
  CheckCircle,
  Flame,
  Clock,
  Sparkles,
} from 'lucide-react';

const KitchenDisplay = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [autoPoll, setAutoPoll] = useState(true);
  const prevOrderCountRef = useRef(0);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await orderApi.getAllOrders();
      const list = Array.isArray(data) ? data : [];
      // Alert kitchen staff if new orders arrive
      if (prevOrderCountRef.current > 0 && list.length > prevOrderCountRef.current) {
        playRealtimeChime('ticket');
      }
      prevOrderCountRef.current = list.length;
      setOrders(list);
      setFetchError(null);
    } catch (err) {
      console.error('KDS failed to fetch orders', err);
      setFetchError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const handleRealtimeSync = () => {
      fetchOrders();
    };

    window.addEventListener('bistro_orders_changed', handleRealtimeSync);
    window.addEventListener('storage', handleRealtimeSync);

    return () => {
      window.removeEventListener('bistro_orders_changed', handleRealtimeSync);
      window.removeEventListener('storage', handleRealtimeSync);
    };
  }, [fetchOrders]);

  // Polling every 4 seconds for real-time kitchen updates
  useEffect(() => {
    if (!autoPoll) return;
    const interval = setInterval(() => {
      fetchOrders();
    }, 4000);
    return () => clearInterval(interval);
  }, [autoPoll, fetchOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const updatedOrder = await orderApi.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          (o.orderId || o.id) === orderId ? updatedOrder : o
        )
      );
      playRealtimeChime('ticket');
      success(`Order #${orderId} advanced to ${nextStatus}.`);
    } catch (err) {
      console.error('Failed to update status', err);
      error(
        err.response?.data?.message || 'Failed to update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Group into KDS Columns
  const newOrders = orders.filter((o) => o.status === 'PLACED');
  const confirmedOrders = orders.filter((o) => o.status === 'CONFIRMED');
  const preparingOrders = orders.filter((o) => o.status === 'PREPARING');
  const readyOrders = orders.filter((o) => o.status === 'READY');

  const columns = [
    {
      id: 'NEW',
      title: 'New Orders',
      icon: <Clock className="w-4 h-4 text-blue-600" />,
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      items: newOrders,
    },
    {
      id: 'CONFIRMED',
      title: 'Confirmed',
      icon: <CheckCircle className="w-4 h-4 text-sky-600" />,
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      items: confirmedOrders,
    },
    {
      id: 'PREPARING',
      title: 'Preparing',
      icon: <Flame className="w-4 h-4 text-amber-600" />,
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      items: preparingOrders,
    },
    {
      id: 'READY',
      title: 'Ready for Pickup',
      icon: <BellRing className="w-4 h-4 text-emerald-600" />,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      items: readyOrders,
    },
  ];

  if (fetchError && !orders.length) {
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
        title="Kitchen Display System (KDS)"
        subtitle="Live culinary station execution board • Real-time order fulfillment & prep tracking"
      >
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-500 font-medium select-none">
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync (6s)
            </span>
          </label>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrders}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Board
          </Button>
        </div>
      </PageHeader>

      {/* 4-Column KDS Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
        {columns.map((col) => (
          <div
            key={col.id}
            className="bg-slate-100/70 rounded-2xl border border-slate-200 p-3.5 flex flex-col min-h-[500px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                {col.icon}
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {col.title}
                </h3>
              </div>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${col.badgeColor}`}
              >
                {col.items.length}
              </span>
            </div>

            {/* Column Order Cards */}
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh] pr-0.5">
              {col.items.length === 0 ? (
                <div className="h-40 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400 text-center p-4">
                  No orders in {col.title.toLowerCase()}
                </div>
              ) : (
                col.items.map((order) => {
                  const id = order.orderId || order.id;
                  return (
                    <KitchenOrderCard
                      key={id}
                      order={order}
                      isUpdating={updatingId === id}
                      onStatusChange={handleStatusChange}
                      onViewDetails={() => navigate(`/staff/orders/${id}`)}
                    />
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KitchenDisplay;
