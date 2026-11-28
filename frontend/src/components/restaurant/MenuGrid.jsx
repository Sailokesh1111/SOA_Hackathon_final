import React from 'react';
import MenuCard from './MenuCard';
import { MenuSkeleton } from '../ui/Skeleton';
import EmptyState from '../ui/EmptyState';
import { UtensilsCrossed } from 'lucide-react';

const MenuGrid = ({
  items = [],
  isLoading = false,
  onSelect,
  emptyMessage = 'No menu items found matching your criteria.',
  onResetFilters,
  isAdmin = false,
  onEdit,
  onDelete,
  onToggleAvailability,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, index) => (
          <MenuSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<UtensilsCrossed className="w-6 h-6" />}
        title="No Menu Items"
        description={emptyMessage}
        actionLabel={onResetFilters ? 'Clear Filters' : undefined}
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {items.map((item) => (
        <MenuCard
          key={item.id || item.itemId}
          item={item}
          onSelect={onSelect}
          isAdmin={isAdmin}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleAvailability={onToggleAvailability}
        />
      ))}
    </div>
  );
};

export default MenuGrid;
