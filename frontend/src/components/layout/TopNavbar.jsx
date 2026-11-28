import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROLES } from '../../utils/constants';
import { playRealtimeChime } from '../../utils/audio';
import Dropdown, { DropdownItem, DropdownDivider } from '../ui/Dropdown';
import Avatar from '../ui/Avatar';
import {
  Menu,
  Bell,
  ShoppingCart,
  User,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
  CheckCircle,
} from 'lucide-react';

const TopNavbar = ({ onOpenMobileMenu, title }) => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Kitchen Line Fired', message: 'Chef started preparing live dining ticket.', time: 'Just now', unread: true },
    { id: 2, title: 'Expo Station Ready', message: 'Order is plated & staged for table service.', time: '3m ago', unread: true },
    { id: 3, title: 'Inventory Synchronized', message: 'All menu item stocks refreshed in real time.', time: '10m ago', unread: false },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const getProfilePath = () => {
    if (user?.role === ROLES.ADMIN) return '/admin/profile';
    if (user?.role === ROLES.STAFF) return '/staff/profile';
    return '/customer/profile';
  };

  const getSettingsPath = () => {
    if (user?.role === ROLES.ADMIN) return '/admin/settings';
    if (user?.role === ROLES.STAFF) return '/staff/settings';
    return '/customer/settings';
  };

  const currentSegment = location.pathname.split('/').filter(Boolean).pop() || '';
  const formattedSegment = currentSegment ? currentSegment.charAt(0).toUpperCase() + currentSegment.slice(1) : '';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between transition-all relative">
      {/* Top Navbar Page Moving Progress Animation Bar */}
      <div
        key={location.pathname}
        className="absolute bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#D45D79] via-[#FADADD] to-[#10B981] animate-navbar-progress z-50 pointer-events-none shadow-xs"
      />

      {/* Left: Mobile hamburger & Animated Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {title && (
          <div key={location.pathname} className="animate-page-enter flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {title}
            </h1>
            {formattedSegment && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/70">
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span>{formattedSegment}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right: Actions & User menu */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Customer Cart Shortcut */}
        {user?.role === ROLES.CUSTOMER && (
          <button
            onClick={() => navigate('/customer/cart')}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="View Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        )}

        {/* Real-Time Notifications Center */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              if (!notificationsOpen) {
                setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
              }
            }}
            className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer select-none"
            aria-label="Notifications"
            title="Real-Time Alerts"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 ? (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#D45D79] ring-2 ring-white animate-pulse" />
            ) : (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </button>

          {/* Notification Popover Dropdown */}
          {notificationsOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotificationsOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-page-enter">
                <div className="p-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-900">Live Kitchen Alerts</span>
                  </div>
                  <button
                    onClick={() => {
                      setNotifications([]);
                      setNotificationsOpen(false);
                    }}
                    className="text-[10px] font-semibold text-slate-500 hover:text-[#D45D79] transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No new alerts. All orders up to date.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 hover:bg-slate-50 transition-colors text-left ${
                          n.unread ? 'bg-[#FFE5EC]/30' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-800">{n.title}</h4>
                          <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        {/* User Profile Dropdown */}
        <Dropdown
          align="right"
          trigger={
            <button className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer select-none">
              <Avatar name={user?.name || 'User'} size="sm" status="online" />
              <div className="hidden md:block text-left pr-1">
                <p className="text-xs font-semibold text-slate-800 leading-tight">
                  {user?.name || 'Account'}
                </p>
                <p className="text-[10px] text-slate-500 font-medium">{user?.role || 'Guest'}</p>
              </div>
            </button>
          }
        >
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
          </div>

          <DropdownItem
            icon={<User className="w-4 h-4" />}
            onClick={() => navigate(getProfilePath())}
          >
            My Profile
          </DropdownItem>

          <DropdownItem
            icon={<Settings className="w-4 h-4" />}
            onClick={() => navigate(getSettingsPath())}
          >
            Settings
          </DropdownItem>

          <DropdownItem
            icon={<ExternalLink className="w-4 h-4" />}
            onClick={() => navigate('/')}
          >
            Landing Page
          </DropdownItem>

          <DropdownDivider />

          <DropdownItem
            icon={<LogOut className="w-4 h-4" />}
            danger
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log Out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
};

export default TopNavbar;
