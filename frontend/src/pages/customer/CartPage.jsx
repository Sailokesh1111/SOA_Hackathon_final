import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { formatCurrency } from '../../utils/formatters';
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  UtensilsCrossed,
} from 'lucide-react';

const CartPage = () => {
  const { items, updateQuantity, removeItem, clearCart, subtotal, total, itemCount } =
    useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Shopping Cart" subtitle="Review your selected dishes" />
        <EmptyState
          icon={<ShoppingCart className="w-8 h-8" />}
          title="Your cart is empty"
          description="Looks like you haven't added any dishes to your order yet."
          actionLabel="Browse Menu"
          onAction={() => navigate('/customer/menu')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Shopping Cart (${itemCount} items)`}
        subtitle="Review your meal selections and proceed to checkout"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={clearCart}
          leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-500" />}
        >
          Clear Cart
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
                  <UtensilsCrossed className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                  <p className="text-xs text-slate-400 font-mono">
                    {formatCurrency(item.price)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5">
                {/* Quantity Controls */}
                <div className="flex items-center gap-2 border border-slate-200 rounded-lg p-1 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded bg-white shadow-2xs flex items-center justify-center text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-bold w-6 text-center text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded bg-white shadow-2xs flex items-center justify-center text-slate-600 hover:text-slate-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right min-w-[70px]">
                  <span className="text-sm font-bold text-slate-900 font-mono block">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>

        {/* Order Summary Checkout Card */}
        <div className="lg:col-span-4">
          <Card className="p-6 sticky top-24">
            <CardHeader title="Order Summary" subtitle="Estimated price breakdown" />

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-mono font-semibold text-slate-800">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Kitchen Service Fee</span>
                <span className="font-mono text-emerald-600 font-semibold">$0.00</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax</span>
                <span className="font-mono text-slate-800 font-semibold">$0.00</span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="font-mono text-blue-600">{formatCurrency(total)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full mt-4"
              onClick={() => navigate('/customer/checkout')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Proceed to Checkout
            </Button>

            <p className="text-[11px] text-slate-400 text-center mt-3">
              Orders are dispatched immediately to the kitchen execution display.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
