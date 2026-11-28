import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import {
  Utensils,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  ChefHat,
  Smartphone,
  BarChart3,
  RotateCcw,
  Clock,
  Flame,
  CheckCircle2,
  ExternalLink,
  Info
} from 'lucide-react';
import { isValidEmail } from '../../utils/validators';
import { ROLES } from '../../utils/constants';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // Error and lockout management
  const [formError, setFormError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Mandatory First-Time Passcode Reset Modal (Audio 2)
  const [showResetModal, setShowResetModal] = useState(false);
  const [pendingResetUser, setPendingResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Modals for Trust / Legal links
  const [legalModalContent, setLegalModalContent] = useState(null);

  const { login, setPermanentPassword } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Handle Lockout Timer
  useEffect(() => {
    let timer;
    if (lockoutSeconds > 0) {
      timer = setInterval(() => {
        setLockoutSeconds((prev) => {
          if (prev <= 1) {
            setFormError('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Real-time inline field validation (Email or Username Handle)
  const isIdentifierValid = (val) => {
    if (!val || !val.trim()) return false;
    const trimmed = val.trim();
    return isValidEmail(trimmed) || /^[a-zA-Z0-9._-]{3,}$/.test(trimmed);
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    if (formError) setFormError('');
    if (!val.trim()) {
      setEmailError('');
    } else if (!isIdentifierValid(val)) {
      setEmailError('Enter a valid email address or username handle (e.g. chef.mario or admin@bistroflow.com).');
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (formError) setFormError('');
    if (!val) {
      setPasswordError('');
    } else if (val.length < 6) {
      setPasswordError('Password or PIN must be at least 6 characters.');
    } else {
      setPasswordError('');
    }
  };

  const performLogin = async (loginEmail, loginPass, isDemo = false) => {
    if (lockoutSeconds > 0) {
      setFormError(`Too many attempts. Please wait ${lockoutSeconds} seconds.`);
      return;
    }

    setFormError('');

    // Pre-flight validation
    if (!loginEmail.trim()) {
      setFormError('Please enter your email or admin username handle.');
      setEmailError('Enter a valid email address or username handle.');
      return;
    }
    if (!isIdentifierValid(loginEmail)) {
      setFormError('Please enter a valid email address or username handle.');
      setEmailError('Enter a valid email address or username handle.');
      return;
    }
    if (!loginPass) {
      setFormError('Please enter your password or temporary 6-digit PIN.');
      setPasswordError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const userData = await login({ email: loginEmail, password: loginPass }, rememberMe);

      // Check if user is logging in with temporary PIN for the first time (Audio 2)
      if (userData.mustResetPassword) {
        setPendingResetUser(userData);
        setShowResetModal(true);
        info('Temporary access PIN verified. Please set your secure permanent password.');
        return;
      }

      success(`Welcome back, ${userData.name || 'User'}!`);
      setFailedAttempts(0);

      // Determine redirect destination
      const from = location.state?.from?.pathname;
      const isCustomer = userData.role === ROLES.CUSTOMER;
      const isAdmin = userData.role === ROLES.ADMIN;
      const isStaff = userData.role === ROLES.STAFF;

      if (
        from &&
        !from.includes('/login') &&
        !from.includes('/register') &&
        !from.includes('/unauthorized')
      ) {
        if (
          (isCustomer && from.startsWith('/customer')) ||
          (isAdmin && from.startsWith('/admin')) ||
          (isStaff && from.startsWith('/staff'))
        ) {
          navigate(from, { replace: true });
          return;
        }
      }

      if (isAdmin) {
        navigate('/admin/dashboard', { replace: true });
      } else if (isStaff) {
        navigate('/staff/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    } catch (err) {
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);

      if (newAttempts >= 4) {
        setLockoutSeconds(30);
        setFormError('Too many attempts. Please wait 30 seconds.');
        error('Account temporarily locked due to repeated attempts.');
      } else {
        // Specific non-blocking error messages
        let userMessage = 'Incorrect password. Try again or reset it.';
        if (err.response?.status === 404 || err.response?.data?.message?.toLowerCase().includes('not found')) {
          userMessage = 'No account found with this email.';
        } else if (err.code === 'ERR_NETWORK') {
          userMessage = 'Network server unreachable. Please verify your connection or try again shortly.';
        } else if (err.response?.data?.message) {
          userMessage = err.response.data.message;
        }

        setFormError(userMessage);
        error(userMessage);
      }
      // Note: We deliberately PRESERVE the email field and only clear password if needed
    } finally {
      setLoading(false);
    }
  };

  // Submit mandatory first-time password reset (Audio 2)
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!newPassword || newPassword.length < 6) {
      setResetError('New permanent password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match. Please verify.');
      return;
    }
    if (
      newPassword === pendingResetUser?.passcode ||
      newPassword === pendingResetUser?.temporaryPin
    ) {
      setResetError('New password cannot be identical to your temporary PIN.');
      return;
    }

    setResetLoading(true);
    try {
      await setPermanentPassword(
        pendingResetUser.username || pendingResetUser.email || pendingResetUser.userId,
        newPassword
      );
      setShowResetModal(false);
      success(`Permanent password saved to database for @${pendingResetUser.username || pendingResetUser.name}!`);

      // Audio requirement: "after the chef was changing the password, it need to show the kitchen staff dashboard"
      const isChefOrStaff =
        pendingResetUser.role === ROLES.STAFF ||
        (pendingResetUser.department && pendingResetUser.department.toLowerCase().includes('kitchen')) ||
        (pendingResetUser.roleTitle && pendingResetUser.roleTitle.toLowerCase().includes('kitchen')) ||
        (pendingResetUser.roleTitle && pendingResetUser.roleTitle.toLowerCase().includes('chef'));

      if (isChefOrStaff) {
        navigate('/staff/dashboard', { replace: true });
      } else if (pendingResetUser.role === ROLES.ADMIN) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    } catch (err) {
      setResetError('Failed to configure password. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password, false);
  };



  return (
    <div className="min-h-screen bg-[#FAF8F4] text-stone-800 flex items-center justify-center p-4 sm:p-6 lg:p-8 selection:bg-[#EAD59E] selection:text-stone-900">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all">
        
        {/* ================= LEFT SIDE: Form & Demo Profiles ================= */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-100">
          <div>
            
            {/* Brand Logo Header */}
            <div className="flex items-center justify-between mb-8">
              <Link to="/" className="inline-flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#C2933C] to-[#71511B] text-white flex items-center justify-center shadow-md shadow-[#B58938]/25 group-hover:scale-105 transition-transform">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-display font-bold text-xl text-stone-900 tracking-wide">
                    Maison <span className="text-[#936C24]">Aurelia</span>
                  </span>
                </div>
              </Link>

              <Link
                to="/"
                className="text-xs font-semibold text-stone-500 hover:text-[#936C24] transition-colors flex items-center gap-1"
              >
                <span>Back to Restaurant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Page Header (Target Copy) */}
            <div className="mb-6">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
                Welcome back
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Sign in to manage dining orders, kitchen tickets, and restaurant operations.
              </p>
            </div>

            {/* Accessible Live Error Notification */}
            {formError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-3 text-xs animate-shake"
              >
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed font-medium">
                  {formError}
                  {lockoutSeconds > 0 && (
                    <span className="block font-mono font-bold text-red-700 mt-0.5">
                      Retry enabled in: {lockoutSeconds}s
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sign In Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              
              {/* Email Address / Username Handle with Inline Validation */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Email Address or Admin Username Handle <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="login-email"
                    name="email"
                    type="text"
                    autoComplete="username"
                    required
                    placeholder="e.g. chef.mario, admin.lead, or admin@bistroflow.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    disabled={loading || lockoutSeconds > 0}
                    className={`block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-3.5 py-2.5 border transition-all duration-150 focus:outline-none focus:ring-2 ${
                      emailError
                        ? 'border-red-300 text-red-900 focus:ring-red-400 focus:border-red-400'
                        : 'border-slate-300 text-slate-900 placeholder:text-slate-400 focus:ring-[#D45D79]/40 focus:border-[#D45D79]'
                    }`}
                  />
                </div>
                {emailError && (
                  <p className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              {/* Password with Show/Hide Toggle */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password or Temporary PIN <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('Please contact your restaurant system administrator or use a demo profile below.');
                    }}
                    className="text-xs font-semibold text-[#D45D79] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter password or temporary 6-digit PIN"
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    disabled={loading || lockoutSeconds > 0}
                    className={`block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-10 py-2.5 border transition-all duration-150 focus:outline-none focus:ring-2 ${
                      passwordError
                        ? 'border-red-300 text-red-900 focus:ring-red-400 focus:border-red-400'
                        : 'border-slate-300 text-slate-900 placeholder:text-slate-400 focus:ring-[#D45D79]/40 focus:border-[#D45D79]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{passwordError}</span>
                  </p>
                )}
              </div>

              {/* Clarified Remember Session */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#D45D79] focus:ring-[#D45D79] w-4 h-4 accent-[#D45D79] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs text-slate-700 font-semibold block">
                      Keep me signed in on this device
                    </span>
                    <span className="text-[11px] text-slate-400 leading-normal block">
                      Extends session automatically on trusted workstation hardware.
                    </span>
                  </div>
                </label>
              </div>

              {/* Prominent High-Contrast Primary Sign In Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={lockoutSeconds > 0}
                className="w-full mt-3 bg-gradient-to-r from-[#C2933C] to-[#936C24] hover:brightness-110 text-white font-bold text-sm shadow-md shadow-[#B58938]/20"
                isLoading={loading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In
              </Button>
            </form>

            {/* Quick Backend Account Sign-In */}
            <div className="mt-8 pt-6 border-t border-stone-100 space-y-3">
              <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-4 text-xs space-y-3">
                <div className="flex items-center gap-2 font-bold text-stone-800">
                  <ShieldCheck className="w-4 h-4 text-[#B58938]" />
                  <span>Quick Role Sign-In (Live PostgreSQL Accounts)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { label: 'Customer', email: 'customer@example.com', pass: 'Customer@123' },
                    { label: 'Kitchen Staff', email: 'staff@example.com', pass: 'Staff@123' },
                    { label: 'Admin', email: 'admin@example.com', pass: 'Admin@123' },
                  ].map((acc) => (
                    <button
                      key={acc.label}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.pass);
                        performLogin(acc.email, acc.pass, true);
                      }}
                      className="px-3 py-2 rounded-xl bg-white border border-stone-200 hover:border-[#B58938] hover:bg-[#FBF7EE] text-left transition-all cursor-pointer"
                    >
                      <span className="font-bold text-stone-900 block">{acc.label}</span>
                      <span className="text-[10px] text-stone-500 truncate block">{acc.email}</span>
                    </button>
                  ))}
                </div>
                <p className="text-stone-500 text-[11px] leading-relaxed">
                  Or sign in with any newly registered guest account — orders sync across all browsers via PostgreSQL.
                </p>
              </div>
            </div>

          </div>

          {/* Registration Link & Security Trust Footer */}
          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-[#936C24] hover:underline">
                Create a guest account
              </Link>
            </p>

            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <button
                type="button"
                onClick={() => setLegalModalContent('privacy')}
                className="hover:text-slate-600 transition-colors cursor-pointer"
              >
                Privacy
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setLegalModalContent('terms')}
                className="hover:text-slate-600 transition-colors cursor-pointer"
              >
                Terms
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setLegalModalContent('security')}
                className="hover:text-slate-600 transition-colors cursor-pointer"
              >
                Security
              </button>
            </div>
          </div>
        </div>

        {/* ================= RIGHT SIDE: Live Product Preview & Trust ================= */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8 text-white hidden lg:flex flex-col justify-between relative overflow-hidden">
          
          {/* Subtle background glow */}
          <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#D45D79]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top trust badge */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[#FADADD] text-xs font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Your session is encrypted and secured</span>
            </div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Fast, secure access from any device.
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Real-time synchronization across guest tablets, line screens, and management dashboards.
            </p>
          </div>

          {/* Mini Live KDS Preview Card */}
          <div className="my-6 space-y-3">
            <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
              Live Kitchen Ops Preview
            </p>

            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 shadow-xl relative">
              {/* Ticket Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#D45D79] flex items-center justify-center font-bold text-white text-xs">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-white">Ticket #108</span>
                    <span className="text-[10px] text-slate-400 block">Table 7 · Dine-in</span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[11px] font-bold">
                  <Clock className="w-3 h-3" />
                  <span>02m 45s</span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#FADADD] text-[11px]">1x</span>
                    <span className="text-slate-200">Truffle Wild Mushroom Risotto</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    GRILL
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#FADADD] text-[11px]">1x</span>
                    <span className="text-slate-200">Wood-Fired Margherita Pizza</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    HEARTH
                  </span>
                </div>
              </div>

              {/* Ticket Footer */}
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" /> All stations synchronized
                </span>
                <span className="font-mono text-slate-500">&lt; 180ms sync</span>
              </div>
            </div>
          </div>

          {/* Footer Security Badges */}
          <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>TLS 1.3 · 256-Bit Encrypted</span>
            <span>99.99% Cloud SLA</span>
          </div>

        </div>

      </div>

      {/* Trust & Legal Information Modal */}
      {legalModalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 text-slate-800 relative">
            <h4 className="text-base font-bold text-slate-900 mb-2 capitalize">
              {legalModalContent === 'privacy' && 'Privacy Policy'}
              {legalModalContent === 'terms' && 'Terms of Service'}
              {legalModalContent === 'security' && 'Security Architecture'}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {legalModalContent === 'privacy' &&
                'BistroFlow protects guest dining data and payment credentials using end-to-end encryption. No financial or cardholder information is stored unencrypted in local browser sessions.'}
              {legalModalContent === 'terms' &&
                'By accessing BistroFlow demo profiles and restaurant workspaces, you agree to our standard acceptable use policies for commercial kitchen and guest dining systems.'}
              {legalModalContent === 'security' &&
                'Your session is safeguarded with TLS 1.3, JWT gateway token rotation, and local SQLite/IndexedDB queue protection to guarantee zero ticket loss during network interruptions.'}
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLegalModalContent(null)}
              className="w-full text-xs font-semibold"
            >
              Close
            </Button>
          </div>
        </div>
      )}

      {/* Mandatory First-Time Passcode Reset Modal (Audio 2) */}
      {showResetModal && pendingResetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 text-slate-800 relative space-y-5 animate-scaleUp">
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold tracking-wider uppercase mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>BistroFlow Security Protocol</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Set Your Permanent Password
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Welcome <span className="font-semibold text-slate-800">{pendingResetUser.name}</span> (
                <span className="font-mono text-blue-600">@{pendingResetUser.username}</span>)!
                On your first login using your temporary 6-digit PIN, you must configure a secure personal password.
              </p>
            </div>

            {/* Station / Department Badge */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Kitchen Station / Department:</span>
              <span className="font-bold text-slate-800">{pendingResetUser.department}</span>
            </div>

            {resetError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              {/* Field 1: Create New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Create New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter new permanent password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-10 py-2.5 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D45D79]/40 focus:border-[#D45D79]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Field 2: Confirm Your Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm Your Password <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Confirm new permanent password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-10 py-2.5 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D45D79]/40 focus:border-[#D45D79]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  size="md"
                  isLoading={resetLoading}
                  className="w-full text-xs sm:text-sm font-bold bg-[#1C3D52] hover:bg-[#153041] text-white"
                >
                  Confirm &amp; Set Permanent Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default LoginPage;
