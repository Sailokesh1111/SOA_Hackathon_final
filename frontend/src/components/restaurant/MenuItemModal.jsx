import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { Minus, Plus, ShoppingCart, Utensils } from 'lucide-react';

const MenuItemModal = ({ item, isOpen, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { success } = useToast();

  if (!item) return null;

  const isAvailable = item.availabilityStatus === 'AVAILABLE';

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(item, quantity);
    success(`Added ${quantity}x ${item.name} to cart`);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item.name} maxWidth="max-w-md">
      <div className="space-y-4">
        {/* Placeholder banner */}
        <div className="h-40 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
          <Utensils className="w-10 h-10" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-slate-900">
            {formatCurrency(item.price)}
          </span>
          {isAvailable ? (
            <Badge variant="success" size="sm" dot>
              Available
            </Badge>
          ) : (
            <Badge variant="danger" size="sm" dot>
              Unavailable
            </Badge>
          )}
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          {item.description || 'Prepared fresh with high-quality ingredients.'}
        </p>

        {isAvailable && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Quantity</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-semibold w-6 text-center text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            leftIcon={<ShoppingCart className="w-4 h-4" />}
          >
            {isAvailable ? `Add ${formatCurrency(item.price * quantity)}` : 'Unavailable'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default MenuItemModal;
