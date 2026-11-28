import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { menuApi } from '../../api/menuApi';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/restaurant/OrderStatusBadge';
import OrderTimeline from '../../components/restaurant/OrderTimeline';
import MenuCard from '../../components/restaurant/MenuCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import {
  UtensilsCrossed,
  Clock,
  CheckCircle2,
  Activity,
  ArrowRight,
  ShoppingBag,
  Compass,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

const CustomerDashboard = () => {
  const { user } = useAuth();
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
          console.warn('Menu fetch failed', err);
          return [];
        }),
        user?.userId
          ? orderApi.getUserOrders(user.userId).catch((err) => {
              console.warn('Orders fetch failed', err);
              return [];
            })
          : Promise.resolve([]),
      ]);
      setMenuItems(Array.isArray(menuRes) ? menuRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchData();

    const handleSync = () => {
      fetchData();
    };

    window.addEventListener('bistro_orders_changed', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('bistro_orders_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [fetchData]);

  // Derived stats from real data
  const availableCount = menuItems.filter(
    (i) => i.availabilityStatus === 'AVAILABLE'
  ).length;

  const activeOrders = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  );

  const completedOrders = orders.filter((o) => o.status === 'DELIVERED');

  const latestActiveOrder = activeOrders.length > 0 ? activeOrders[0] : null;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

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
      {/* Top Welcome */}
      <PageHeader
        title={`${getGreeting()}, ${user?.name || 'Customer'}`}
        subtitle="Manage your table orders, browse our fresh dining menu, and track preparation progress."
      >
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/customer/menu')}
          leftIcon={<Compass className="w-4 h-4" />}
        >
          Browse Menu
        </Button>
      </PageHeader>

      {/* KPI Stats Cards */}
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
              <span className="text-xs text-slate-500 font-medium">Available Menu</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{availableCount}</p>
              <span className="text-[11px] text-slate-400">Total items: {menuItems.length}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Active Orders</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{activeOrders.length}</p>
              <span className="text-[11px] text-amber-600 font-medium">In kitchen queue</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Orders Completed</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{completedOrders.length}</p>
              <span className="text-[11px] text-green-600 font-medium">Fulfilled</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-medium">Current Status</span>
              <p className="text-sm font-bold text-slate-900 mt-2 truncate max-w-[120px]">
                {latestActiveOrder ? latestActiveOrder.status : 'No Active Order'}
              </p>
              <span className="text-[11px] text-slate-400">Pipeline check</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </Card>
        </div>
      )}

      {/* Active Order Spotlight */}
      {latestActiveOrder && (
        <Card className="p-6 border-blue-200 bg-gradient-to-r from-blue-50/40 via-white to-slate-50">
          <CardHeader
            title={`Active Order #${latestActiveOrder.orderId || latestActiveOrder.id}`}
            subtitle={`Submitted ${formatDate(latestActiveOrder.createdAt)} • Total: ${formatCurrency(latestActiveOrder.totalAmount)}`}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/customer/orders/${latestActiveOrder.orderId || latestActiveOrder.id}`)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Track Live
              </Button>
            }
          />
          <div className="pt-4">
            <OrderTimeline currentStatus={latestActiveOrder.status} />
          </div>
        </Card>
      )}

      {/* Main Grid: Recent Orders & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Section */}
        <div className="lg:col-span-8">
          <Card className="p-5 h-full flex flex-col justify-between">
            <div>
              <CardHeader
                title="Recent Orders"
                subtitle="Your latest order placement history"
                action={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/customer/orders')}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    View All
                  </Button>
                }
              />
              <div className="divide-y divide-slate-100 pt-2">
                {orders.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <Clock className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-800">No orders was placed yet</p>
                    <p className="text-xs text-slate-400">Explore the menu to create your first dining order!</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 text-xs"
                      onClick={() => navigate('/customer/menu')}
                      leftIcon={<UtensilsCrossed className="w-3.5 h-3.5" />}
                    >
                      Browse Menu Catalog
                    </Button>
                  </div>
                ) : (
                  orders.slice(0, 3).map((order) => (
                    <div
                      key={order.orderId || order.id}
                      onClick={() => navigate(`/customer/orders/${order.orderId || order.id}`)}
                      className="py-3.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg cursor-pointer transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            #{order.orderId || order.id}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 mt-0.5 block">
                          {order.items?.length || 0} item(s) •{' '}
                          <strong className="text-slate-700 font-mono">
                            {formatCurrency(order.totalAmount)}
                          </strong>
                        </span>
                      </div>
                      <OrderStatusBadge status={order.status} size="sm" />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="pt-4 mt-4 border-t border-slate-100 grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => navigate('/customer/menu')}
              >
                Browse Menu
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  if (latestActiveOrder) {
                    navigate(`/customer/orders/${latestActiveOrder.orderId || latestActiveOrder.id}`);
                  } else {
                    navigate('/customer/orders');
                  }
                }}
              >
                Track Order
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => navigate('/customer/orders')}
              >
                View Orders
              </Button>
            </div>
          </Card>
        </div>

        {/* Quick Menu Preview */}
        <div className="lg:col-span-4">
          <Card className="p-5 h-full">
            <CardHeader
              title="Popular Menu"
              subtitle="Fresh items available today"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/customer/menu')}
                >
                  More
                </Button>
              }
            />
            <div className="divide-y divide-slate-100 pt-2 space-y-2">
              {menuItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No menu items available in catalog yet.
                </div>
              ) : (
                menuItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/customer/menu/${item.id}`)}
                    className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 px-2 rounded-lg transition-colors"
                  >
                    <div className="pr-2">
                      <p className="text-xs font-semibold text-slate-900 line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{item.description}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-mono flex-shrink-0">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
