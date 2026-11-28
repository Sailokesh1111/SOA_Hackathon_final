import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import { ShieldAlert, Home, ArrowLeft, LogIn, UserCheck, Crown, ChefHat } from 'lucide-react';
import { ROLES } from '../../utils/constants';

const UnauthorizedPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const targetPath = location.state?.from?.pathname || '/admin/users';
  const requiredRole = location.state?.requiredRole || ROLES.ADMIN;

  const handleSwitchToAdmin = () => {
    updateUser({
      role: ROLES.ADMIN,
      name: user?.name && user.name !== 'Demo Customer' ? user.name : 'Uday Kiran Vempati',
      email: user?.email && !user.email.includes('customer') ? user.email : 'udaykiranvempati123@gmail.com',
    });
    success('Switched to Administrator session. Welcome to Admin Portal!');
    navigate(targetPath, { replace: true });
  };

  const handleSignOutAndLogin = () => {
    logout();
    navigate('/login', { state: { from: { pathname: targetPath } } });
  };

  const getHomePath = () => {
    if (!user) return '/login';
    if (user.role === ROLES.ADMIN) return '/admin/dashboard';
    if (user.role === ROLES.STAFF) return '/staff/dashboard';
    return '/customer/dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg space-y-5 animate-scaleUp">
        {/* Shield Icon */}
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200 shadow-xs">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs font-mono font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            HTTP 403 Forbidden
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">Access Denied</h2>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            You do not have the required role permissions to view this resource. Your current role is{' '}
            <strong className="text-slate-800 font-bold uppercase">{user?.role || 'CUSTOMER'}</strong>.
          </p>
        </div>

        {/* Action Callout */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-700 font-semibold">
            <span>Requested Resource:</span>
            <span className="font-mono text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
              {targetPath}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-700 font-semibold">
            <span>Required Security Role:</span>
            <span className="font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 text-[11px]">
              {requiredRole}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          {/* Quick Switch to Admin */}
          <Button
            variant="primary"
            size="md"
            onClick={handleSwitchToAdmin}
            className="w-full text-xs sm:text-sm font-bold bg-[#1C3D52] hover:bg-[#153041] text-white flex items-center justify-center gap-2 shadow-sm"
          >
            <Crown className="w-4 h-4 text-amber-400" />
            <span>Switch to Administrator &amp; Proceed</span>
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOutAndLogin}
              className="text-xs font-semibold flex items-center justify-center gap-1.5 border-slate-300"
            >
              <LogIn className="w-3.5 h-3.5 text-slate-500" />
              <span>Sign In as Admin</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(getHomePath())}
              className="text-xs font-semibold flex items-center justify-center gap-1.5 text-slate-600 hover:bg-slate-100"
            >
              <Home className="w-3.5 h-3.5 text-slate-500" />
              <span>My Dashboard</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
