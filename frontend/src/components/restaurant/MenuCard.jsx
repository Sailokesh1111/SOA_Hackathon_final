import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import { ShoppingCart, Eye, Utensils } from 'lucide-react';

const MenuCard = ({ item, onSelect, showActions = true, isAdmin = false, onEdit, onDelete, onToggleAvailability }) => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { success } = useToast();

  const isAvailable = item.availabilityStatus === 'AVAILABLE';

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!isAvailable) return;
    addItem(item, 1);
    success(`Added ${item.name} to cart`);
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
      className="flex flex-col h-full overflow-hidden group cursor-pointer border-slate-200"
      onClick={handleCardClick}
    >
      {/* Decorative Food Placeholder Header */}
      <div className="h-36 bg-gradient-to-br from-slate-100 to-slate-200/60 p-4 relative flex items-center justify-center overflow-hidden">
        <div className="w-14 h-14 rounded-2xl bg-white shadow-xs flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:text-blue-600 transition-all duration-300">
          <Utensils className="w-7 h-7" />
        </div>

        {/* Availability Badge */}
        <div className="absolute top-3 right-3">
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

        {/* Item ID tag */}
        <div className="absolute bottom-2 left-3">
          <span className="text-[10px] font-mono font-medium text-slate-400 bg-white/80 px-1.5 py-0.5 rounded">
            #{item.id}
          </span>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-sm font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {item.name}
            </h3>
            <span className="text-sm font-bold text-slate-900 flex-shrink-0">
              {formatCurrency(item.price)}
            </span>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
            {item.description || 'Prepared fresh with select ingredients.'}
          </p>
        </div>

        {/* Footer Actions */}
        {showActions && (
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            {!isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/customer/menu/${item.id}`);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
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
                  {isAvailable ? 'Add' : 'Unavailable'}
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 w-full justify-between" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onToggleAvailability && onToggleAvailability(item)}
                  className="text-xs font-medium text-slate-600 hover:text-blue-600"
                >
                  Toggle
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEdit && onEdit(item)}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete && onDelete(item)}
                    className="text-xs font-medium text-red-600 hover:underline"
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
