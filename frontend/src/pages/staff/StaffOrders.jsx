import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Search, RefreshCw, Eye } from 'lucide-react';

const StaffOrders = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await orderApi.getAllOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load orders for staff', err);
      setFetchError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const handleSync = () => {
      fetchOrders();
    };

    window.addEventListener('bistro_orders_changed', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('bistro_orders_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const idStr = String(order.orderId || order.id || '');
      const userStr = String(order.userId || '');
      const matchesSearch = idStr.includes(searchQuery) || userStr.includes(searchQuery);
      const matchesStatus =
        statusFilter === 'ALL' ? true : order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Orders Archive"
        subtitle="Manage active preparation tickets and view historical fulfillment"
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

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="w-full sm:flex-1">
          <Input
            placeholder="Search by Order ID or Customer ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="w-full sm:w-56">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'PLACED', label: 'PLACED (Order Placed)' },
              { value: 'CONFIRMED', label: 'CONFIRMED (Accepted)' },
              { value: 'PREPARING', label: 'PREPARING (Cooking)' },
              { value: 'READY', label: 'READY (Plated)' },
              { value: 'DELIVERED', label: 'SERVED (At Table)' },
              { value: 'CANCELLED', label: 'CANCELLED' },
            ]}
          />
        </div>
      </div>

      {fetchError && !loading && (
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchOrders}
        />
      )}

      {/* Table */}
      {!fetchError && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase border-b border-slate-200 tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Order ID</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Items</th>
                  <th className="px-6 py-3.5">Total Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Date Placed</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      <LoadingSpinner message="Loading live kitchen orders..." />
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-xs">
                      No matching orders found.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const id = order.orderId || order.id;
                    const itemsCount = (order.items || []).reduce(
                      (acc, i) => acc + (i.quantity || 1),
                      0
                    );

                    return (
                      <tr key={id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">
                          #{id}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-600">
                          Cust #{order.userId}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {itemsCount} item(s)
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-6 py-4">
                          <OrderStatusBadge status={order.status} size="sm" />
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/staff/orders/${id}`)}
                            leftIcon={<Eye className="w-3.5 h-3.5" />}
                          >
                            Update
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default StaffOrders;
