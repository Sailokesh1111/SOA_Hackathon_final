import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuApi } from '../../api/menuApi';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import { Minus, Plus, ShoppingCart, Utensils, ShieldAlert } from 'lucide-react';

const MenuDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { success } = useToast();

  const [item, setItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await menuApi.getMenuItem(id);
        setItem(data);
      } catch (err) {
        console.error('Failed to fetch menu item details', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleAddToCart = () => {
    if (!item || item.availabilityStatus !== 'AVAILABLE') return;
    addItem(item, quantity);
    success(`Added ${quantity}x ${item.name} to your cart.`);
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading menu item details..." />;
  }

  if (error || !item) {
    return (
      <div className="py-6">
        <ErrorState
          title="Menu item not found"
          message="The requested menu item does not exist or is currently unavailable."
          onRetry={() => navigate('/customer/menu')}
        />
      </div>
    );
  }

  const isAvailable = item.availabilityStatus === 'AVAILABLE';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title={item.name}
        subtitle="Detailed ingredient and ordering profile"
        backUrl="/customer/menu"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left: Culinary Dish Photography */}
        <div className="md:col-span-6">
          <Card padding="p-0" className="overflow-hidden border-stone-200 shadow-md">
            <div className="relative h-80 sm:h-96 bg-stone-900">
              <img
                src={item.imageUrl}
                alt={item.name}
                className={`w-full h-full object-cover ${!isAvailable ? 'grayscale opacity-75' : ''}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
              <div className="absolute top-4 left-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-100 bg-black/65 backdrop-blur-md px-3 py-1 rounded-full border border-amber-300/30">
                  {item.category || "Chef's Selection"}
                </span>
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="text-xs font-mono text-stone-200 bg-black/60 px-3 py-1 rounded-full border border-white/10">
                  Course #{item.id}
                </span>
                <span className="text-xs font-medium text-amber-200">
                  Prepared Fresh to Order
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Info & Add to Cart */}
        <div className="md:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-slate-900">{item.name}</h2>
              {isAvailable ? (
                <Badge variant="success" size="md" dot>
                  Available
                </Badge>
              ) : (
                <Badge variant="danger" size="md" dot>
                  Unavailable
                </Badge>
              )}
            </div>

            <p className="text-2xl font-extrabold text-blue-600 font-mono">
              {formatCurrency(item.price)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Description
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {item.description ||
                'Prepared fresh to order using finest kitchen provisions.'}
            </p>
          </div>

          {/* Quantity and Action */}
          {isAvailable ? (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-base font-bold w-8 text-center text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleAddToCart}
                leftIcon={<ShoppingCart className="w-5 h-5" />}
              >
                Add {quantity} to Cart • {formatCurrency(item.price * quantity)}
              </Button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>This dish is temporarily out of stock in the kitchen inventory.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuDetails;
