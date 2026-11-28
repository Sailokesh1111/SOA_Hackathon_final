import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROLES } from '../../utils/constants';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  Clock,
  User,
  Settings,
  LogOut,
  ChefHat,
  Users,
  BarChart3,
  ClipboardList,
  Utensils,
  ChevronRight,
} from 'lucide-react';

const Logo = () => (
  <div className="flex items-center gap-3 px-2 py-1">
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C2933C] to-[#71511B] text-[#FAF8F4] flex items-center justify-center shadow-sm shadow-[#B58938]/25">
      <Utensils className="w-5 h-5 text-[#FAF8F4]" />
    </div>
    <div>
      <span className="font-display font-bold text-xl text-stone-900 tracking-wide block leading-none">
        Maison <span className="text-[#936C24]">Aurelia</span>
      </span>
      <span className="text-[9px] text-stone-400 font-semibold tracking-[0.2em] uppercase mt-1 block">
        Five-Star Dining
      </span>
    </div>
  </div>
);

const Sidebar = ({ isMobile = false, onClose }) => {
  const { user, logout, updateUser } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  const handleRoleSwitch = (e) => {
    const newRole = e.target.value;
    updateUser({
      role: newRole,
      name:
        newRole === ROLES.ADMIN
          ? 'Uday Kiran Vempati'
          : newRole === ROLES.STAFF
          ? 'Head Chef / Line Lead'
          : (user?.name && user.name !== 'Demo Customer' ? user.name : 'Customer'),
      email:
        newRole === ROLES.ADMIN
          ? 'udaykiranvempati123@gmail.com'
          : newRole === ROLES.STAFF
          ? 'staff@bistroflow.com'
          : (user?.email || 'customer@bistroflow.com'),
    });
    if (newRole === ROLES.ADMIN) navigate('/admin/dashboard');
    else if (newRole === ROLES.STAFF) navigate('/staff/dashboard');
    else navigate('/customer/dashboard');
    if (onClose) onClose();
  };

  const getNavItems = () => {
    if (user?.role === ROLES.ADMIN) {
      return [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Menu Management', path: '/admin/menu', icon: UtensilsCrossed },
        { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
        { label: 'Users & Staff', path: '/admin/users', icon: Users },
        { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
        { label: 'Profile', path: '/admin/profile', icon: User },
        { label: 'Settings', path: '/admin/settings', icon: Settings },
      ];
    }

    if (user?.role === ROLES.STAFF) {
      return [
        { label: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'Kitchen Display', path: '/staff/kitchen', icon: ChefHat },
        { label: 'Orders', path: '/staff/orders', icon: ClipboardList },
        { label: 'Profile', path: '/staff/profile', icon: User },
        { label: 'Settings', path: '/staff/settings', icon: Settings },
      ];
    }

    // Default Customer
    return [
      { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
      { label: 'Menu Catalog', path: '/customer/menu', icon: UtensilsCrossed },
      {
        label: 'My Cart',
        path: '/customer/cart',
        icon: ShoppingCart,
        badge: itemCount > 0 ? itemCount : null,
      },
      { label: 'My Orders', path: '/customer/orders', icon: Clock },
      { label: 'Profile', path: '/customer/profile', icon: User },
      { label: 'Settings', path: '/customer/settings', icon: Settings },
    ];
  };

  const navItems = getNavItems();

  return (
    <aside
      className={`h-full flex flex-col bg-white border-r border-slate-200 select-none ${
        isMobile ? 'w-full' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <Logo />
      </div>

      {/* Role Switcher Pill */}
      <div className="px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Portal Access
        </span>
        <select
          value={user?.role || ROLES.CUSTOMER}
          onChange={handleRoleSwitch}
          className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 cursor-pointer focus:outline-none hover:bg-blue-100 transition-colors"
          title="Switch Portal Workspace"
        >
          <option value={ROLES.ADMIN}>ADMIN</option>
          <option value={ROLES.STAFF}>STAFF</option>
          <option value={ROLES.CUSTOMER}>CUSTOMER</option>
        </select>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto scroll-smooth px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-[#FFE5EC]/80 text-[#D45D79] font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-0.5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#D45D79] shadow-xs" />
                  )}
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-[#D45D79]' : 'text-slate-400 group-hover:text-[#D45D79]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#D45D79] text-white">
                      {item.badge}
                    </span>
                  ) : (
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-all duration-200 ${
                        isActive
                          ? 'text-[#D45D79] opacity-100 translate-x-0.5'
                          : 'text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'
                      }`}
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* User Footer & Logout */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs border border-blue-200">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'US'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user?.name || 'Authorized User'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email || ''}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors border border-transparent hover:border-red-100"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
