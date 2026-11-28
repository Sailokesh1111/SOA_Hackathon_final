import React from 'react';
import Badge from '../ui/Badge';
import { formatStatus, getStatusVariant } from '../../utils/formatters';

const OrderStatusBadge = ({ status, size = 'md', className = '' }) => {
  const variantInfo = getStatusVariant(status);

  return (
    <Badge
      variant={variantInfo.badge}
      size={size}
      dot
      className={`${variantInfo.bg} ${variantInfo.text} ${variantInfo.border} font-semibold uppercase tracking-wider ${className}`}
    >
      {formatStatus(status)}
    </Badge>
  );
};

export default OrderStatusBadge;
