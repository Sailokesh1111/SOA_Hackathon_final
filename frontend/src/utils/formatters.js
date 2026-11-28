export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount));
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateString;
  }
};

export const formatTimeAgo = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return `${Math.max(1, diffInSeconds)}s ago`;
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  } catch {
    return '';
  }
};

export const formatStatus = (status) => {
  if (!status) return '';
  switch (status) {
    case 'PLACED':
      return 'Order Placed';
    case 'CONFIRMED':
      return 'Chef Accepted';
    case 'PREPARING':
      return 'Firing on Line';
    case 'READY':
      return 'Plated & Ready';
    case 'OUT_FOR_DELIVERY':
      return 'Serving to Table';
    case 'DELIVERED':
      return 'Served at Table';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return status
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
  }
};

export const getStatusVariant = (status) => {
  switch (status) {
    case 'PLACED':
      return {
        bg: 'bg-[#FFE5EC]',
        text: 'text-[#B84763]',
        border: 'border-[#FADADD]',
        badge: 'primary',
      };
    case 'CONFIRMED':
      return {
        bg: 'bg-[#F2F9F7]',
        text: 'text-[#29685C]',
        border: 'border-[#C9E4DE]',
        badge: 'secondary',
      };
    case 'PREPARING':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        badge: 'warning',
      };
    case 'READY':
      return {
        bg: 'bg-[#F5FAF0]',
        text: 'text-[#497231]',
        border: 'border-[#E2F0CB]',
        badge: 'success',
      };
    case 'OUT_FOR_DELIVERY':
      return {
        bg: 'bg-[#FFF5F7]',
        text: 'text-[#D45D79]',
        border: 'border-[#FADADD]',
        badge: 'primary',
      };
    case 'DELIVERED':
      return {
        bg: 'bg-[#F5FAF0]',
        text: 'text-[#497231]',
        border: 'border-[#E2F0CB]',
        badge: 'success',
      };
    case 'CANCELLED':
      return {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        badge: 'danger',
      };
    default:
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-700',
        border: 'border-slate-200',
        badge: 'default',
      };
  }
};
