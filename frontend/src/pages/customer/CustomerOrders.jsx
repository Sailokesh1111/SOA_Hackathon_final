import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import OrderCard from '../../components/restaurant/OrderCard';
import Tabs from '../../components/ui/Tabs';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { Clock, RefreshCw, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CustomerOrders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL'); // ALL, ACTIVE, COMPLETED, CANCELLED

  const fetchOrders = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await orderApi.getUserOrders(user.userId);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeFilter === 'ACTIVE') {
        return order.status !== 'DELIVERED' && order.status !== 'CANCELLED';
      }
      if (activeFilter === 'COMPLETED') {
        return order.status === 'DELIVERED';
      }
      if (activeFilter === 'CANCELLED') {
        return order.status === 'CANCELLED';
      }
      return true;
    });
  }, [orders, activeFilter]);

  const activeCount = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;
  const completedCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const cancelledCount = orders.filter((o) => o.status === 'CANCELLED').length;

  const tabs = [
    { id: 'ALL', label: 'All Orders', count: orders.length },
    { id: 'ACTIVE', label: 'Active', count: activeCount },
    { id: 'COMPLETED', label: 'Completed', count: completedCount },
    { id: 'CANCELLED', label: 'Cancelled', count: cancelledCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders"
        subtitle="Track live preparation progress and review your past dining orders"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrders}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh
        </Button>
      </PageHeader>

      <Tabs tabs={tabs} activeTab={activeFilter} onChange={setActiveFilter} />

      {loading ? (
        <LoadingSpinner fullPage message="Fetching your order history..." />
      ) : error ? (
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchOrders}
        />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-8 h-8" />}
          title="No orders was placed yet"
          description={
            activeFilter === 'ALL'
              ? 'You have not placed any dining orders yet.'
              : `No orders in "${activeFilter.toLowerCase()}" status.`
          }
          actionLabel="Browse Menu"
          onAction={() => navigate('/customer/menu')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOrders.map((order) => (
            <OrderCard key={order.orderId || order.id} order={order} rolePrefix="customer" />
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;
