import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import { ShoppingCart, Eye, Sparkles } from 'lucide-react';

const MenuCard = ({ item, onSelect, showActions = true, isAdmin = false, onEdit, onDelete, onToggleAvailability }) => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { success } = useToast();

  const isAvailable = item.availabilityStatus === 'AVAILABLE';

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!isAvailable) return;
    addItem(item, 1);
    success(`Added ${item.name} to your table selection`);
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(item);
    } else {
      navigate(`/customer/menu/${item.id}`);
    }
  };

  return (
    <Card
      hoverEffect
      padding="p-0"
      className="flex flex-col h-full overflow-hidden group cursor-pointer border-stone-200/90 bg-white"
      onClick={handleCardClick}
    >
      {/* Culinary Photography Header */}
      <div className="h-44 bg-stone-900 relative overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            !isAvailable ? 'grayscale opacity-70' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

        {/* Course Category Badge */}
        {item.category && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-100 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full border border-amber-300/30">
              <Sparkles className="w-2.5 h-2.5 text-[#DFBF70]" />
              {item.category}
            </span>
          </div>
        )}

        {/* Availability Badge */}
        <div className="absolute top-3 right-3">
          {isAvailable ? (
            <Badge variant="success" size="sm" dot>
              Available
            </Badge>
          ) : (
            <Badge variant="danger" size="sm" dot>
              Sold Out
            </Badge>
          )}
        </div>

        {/* Bottom Price & ID overlay */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
          <span className="text-[10px] font-mono font-medium text-stone-200 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md border border-white/10">
            #{item.id}
          </span>
          <span className="text-sm font-bold text-[#F5EBCD] bg-black/60 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-[#B58938]/40">
            {formatCurrency(item.price)}
          </span>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-stone-900 line-clamp-1 group-hover:text-[#936C24] transition-colors mb-1">
            {item.name}
          </h3>

          <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mb-4">
            {item.description || 'Prepared fresh to order by our culinary brigade.'}
          </p>
        </div>

        {/* Footer Actions */}
        {showActions && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
            {!isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/customer/menu/${item.id}`);
                  }}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-900 inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>

                <Button
                  size="sm"
                  variant={isAvailable ? 'primary' : 'secondary'}
                  disabled={!isAvailable}
                  onClick={handleAddToCart}
                  leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}
                >
                  {isAvailable ? 'Add' : 'Sold Out'}
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 w-full justify-between" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onToggleAvailability && onToggleAvailability(item)}
                  className="text-xs font-medium text-stone-600 hover:text-[#936C24]"
                >
                  Toggle
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEdit && onEdit(item)}
                    className="text-xs font-semibold text-[#936C24] hover:text-[#71511B]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete && onDelete(item)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default MenuCard;
