import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { orderApi } from '../../api/orderApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import OrderSummary from '../../components/restaurant/OrderSummary';
import { formatCurrency } from '../../utils/formatters';
import { playRealtimeChime } from '../../utils/audio';
import {
  CheckCircle2,
  ShieldCheck,
  User,
  Mail,
  AlertCircle,
  ShoppingBag,
  UtensilsCrossed,
  FileText
} from 'lucide-react';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [tableNumber, setTableNumber] = useState('4');
  const [kitchenNotes, setKitchenNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Table Checkout" subtitle="Review your selected items and confirm table order" />
        <Card className="p-8 text-center max-w-md mx-auto">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">Your order is empty</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Add items from our dining menu before ordering.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/customer/menu')}>
            Browse Menu
          </Button>
        </Card>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setErrorMessage('');
    setLoading(true);

    try {
      const orderPayload = {
        userId: user?.userId || user?.id,
        tableNumber: parseInt(tableNumber, 10) || 4,
        notes: kitchenNotes.trim(),
        items: items.map((item) => ({
          id: item.id || item.itemId,
          itemId: item.id || item.itemId,
          menuItemId: item.id || item.itemId,
          name: item.name || item.itemName,
          price: item.price || item.unitPrice,
          quantity: item.quantity,
        })),
      };

      const createdOrder = await orderApi.createOrder(orderPayload);
      clearCart();
      playRealtimeChime('orderPlaced');
      success(`Order placed for Table #${tableNumber}! Dispatched to Kitchen Display.`);

      const orderId = createdOrder.orderId || createdOrder.id;
      navigate(`/customer/orders/${orderId}`);
    } catch (err) {
      console.error('Failed to submit order', err);
      const msg =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Failed to reach network gateway. Please check your internet connection.'
          : 'Unable to place order. Please review your cart and try again.');
      setErrorMessage(msg);
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Dine-In Table Order"
        subtitle="Confirm your table number and fire order directly to kitchen prep stations"
        backUrl="/customer/cart"
      />

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3 text-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold">Order Submission Failed</h4>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Customer Information & Table Selection */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Table Assignment Card */}
          <Card className="p-6 border-slate-200">
            <CardHeader
              title="Table Assignment & Dining Details"
              subtitle="Where our floor runners will serve your freshly prepared dishes"
            />

            <div className="py-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <UtensilsCrossed className="w-4 h-4 text-[#D45D79]" />
                  <span>Select Your Dining Table Number</span>
                </label>
                <select
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#D45D79]/40 focus:border-[#D45D79]"
                >
                  {[...Array(25)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      Table #{i + 1} (Dine-In)
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-400">
                  Matches your tabletop QR stand. Dishes will be served directly to this table.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <span>Kitchen &amp; Dietary Notes (Optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Peanut allergy, extra lemon on side, crispy crust..."
                  value={kitchenNotes}
                  onChange={(e) => setKitchenNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#D45D79]/40 focus:border-[#D45D79]"
                />
              </div>
            </div>
          </Card>

          {/* Account Details */}
          <Card className="p-6 border-slate-200">
            <CardHeader
              title="Guest Profile"
              subtitle="Authenticated profile for this dining session"
            />

            <div className="py-3 space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <User className="w-4 h-4 text-[#D45D79]" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Guest Name</span>
                  <span className="font-semibold text-slate-800">{user?.name || 'Customer'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <Mail className="w-4 h-4 text-[#D45D79]" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Notification Email</span>
                  <span className="font-semibold text-slate-800">{user?.email || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Real-Time Kitchen Sync: Once placed, line cooks see your ticket instantly on KDS.</span>
            </div>
          </Card>

        </div>

        {/* Order Summary & Place Order */}
        <div className="lg:col-span-5 space-y-6">
          <OrderSummary items={items} totalAmount={total} />

          <Button
            variant="primary"
            size="lg"
            className="w-full shadow-md bg-[#D45D79] hover:bg-[#b84763]"
            isLoading={loading}
            onClick={handlePlaceOrder}
            leftIcon={<CheckCircle2 className="w-5 h-5" />}
          >
            Send to Kitchen ({formatCurrency(total)})
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
