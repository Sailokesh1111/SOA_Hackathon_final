export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
};

export const ORDER_STATUS = {
  PLACED: 'PLACED',
  CONFIRMED: 'CONFIRMED',
  PREPARING: 'PREPARING',
  READY: 'READY',
  DELIVERED: 'DELIVERED', // In-restaurant: Served to Table
  CANCELLED: 'CANCELLED',
};

export const ORDER_STATUS_ORDER = [
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'DELIVERED',
];

export const AVAILABILITY_STATUS = {
  AVAILABLE: 'AVAILABLE',
  UNAVAILABLE: 'UNAVAILABLE',
};

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Rose Remedy Palette Exact Matches
export const ROSE_REMEDY = {
  rose: '#FADADD',
  sage: '#E2F0CB',
  mint: '#C9E4DE',
  blush: '#FFE5EC',
  primary: '#D45D79',
  primaryHover: '#B84763',
  darkText: '#1E293B',
};
