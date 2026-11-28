import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROLES } from '../../utils/constants';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  Clock,
  ChefHat,
  ClipboardList,
  BarChart3,
  User,
} from 'lucide-react';

const MobileBottomNav = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  const getLinks = () => {
    if (user?.role === ROLES.ADMIN) {
      return [
        { label: 'Home', path: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Menu', path: '/admin/menu', icon: UtensilsCrossed },
        { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
        { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
      ];
    }
    if (user?.role === ROLES.STAFF) {
      return [
        { label: 'Home', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'Kitchen', path: '/staff/kitchen', icon: ChefHat },
        { label: 'Orders', path: '/staff/orders', icon: ClipboardList },
        { label: 'Profile', path: '/staff/profile', icon: User },
      ];
    }
    // Customer
    return [
      { label: 'Home', path: '/customer/dashboard', icon: LayoutDashboard },
      { label: 'Menu', path: '/customer/menu', icon: UtensilsCrossed },
      {
        label: 'Cart',
        path: '/customer/cart',
        icon: ShoppingCart,
        badge: itemCount > 0 ? itemCount : null,
      },
      { label: 'Orders', path: '/customer/orders', icon: Clock },
    ];
  };

  const links = getLinks();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-2 py-1.5 flex justify-around items-center">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-lg text-[10px] font-medium transition-colors relative ${
                isActive ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5 mb-0.5" />
              {link.badge && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {link.badge}
                </span>
              )}
            </div>
            <span>{link.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
