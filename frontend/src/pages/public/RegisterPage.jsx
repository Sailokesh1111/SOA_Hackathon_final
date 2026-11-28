import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import {
  Utensils,
  Mail,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { isValidEmail, checkPasswordCriteria, getPasswordStrength } from '../../utils/validators';
import { ROLES } from '../../utils/constants';
import ErrorBoundary from '../../components/ui/ErrorBoundary';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Inline Validation Errors
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  // Password strength & criteria
  const passwordStrength = getPasswordStrength(password);
  const criteria = checkPasswordCriteria(password);

  // Field change handlers with real-time inline validation
  const handleNameChange = (val) => {
    setName(val);
    if (formError) setFormError('');
    if (!val.trim()) {
      setNameError('Enter your full name.');
    } else {
      setNameError('');
    }
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    if (formError) setFormError('');
    if (!val.trim() || !isValidEmail(val)) {
      setEmailError('Enter a valid email address.');
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (formError) setFormError('');
    if (!val || val.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
    } else {
      setPasswordError('');
    }

    if (confirmPassword && val !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
    } else if (confirmPassword && val === confirmPassword) {
      setConfirmPasswordError('');
    }
  };

  const handleConfirmPasswordChange = (val) => {
    setConfirmPassword(val);
    if (formError) setFormError('');
    if (!val || val !== password) {
      setConfirmPasswordError('Passwords do not match.');
    } else {
      setConfirmPasswordError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    let hasError = false;

    if (!name.trim()) {
      setNameError('Enter your full name.');
      hasError = true;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      hasError = true;
    }
    if (!password || password.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      hasError = true;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: ROLES.CUSTOMER,
      });

      success('Account created successfully! Please sign in with your credentials.');
      navigate('/login');
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Network service unavailable. Reconnecting...'
          : 'Registration failed. The email address may already be in use.');
      setFormError(errorMsg);
      error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-stone-800 flex items-center justify-center p-4 sm:p-6 lg:p-8 selection:bg-[#EAD59E] selection:text-stone-900">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all">
        
        {/* ================= LEFT COLUMN: Registration Form ================= */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-100">
          <div>
            
            {/* Logo & Navigation */}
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
                to="/login"
                className="text-xs font-semibold text-stone-500 hover:text-[#936C24] transition-colors flex items-center gap-1"
              >
                <span>Already registered?</span>
                <span className="text-[#936C24] font-bold">Sign In</span>
              </Link>
            </div>

            {/* Value-Led Heading */}
            <div className="mb-6">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
                Join Maison Aurelia Guest Club
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Order from your table, personalize kitchen notes, and track every course in real time.
              </p>
            </div>

            {/* General Form Error Alert */}
            {formError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-3 text-xs animate-shake"
              >
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              
              {/* Full Name */}
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    onBlur={(e) => handleNameChange(e.target.value)}
                    aria-describedby={nameError ? 'name-error' : undefined}
                    className={`block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-3.5 py-2.5 border transition-all duration-150 focus:outline-none focus:ring-2 ${
                      nameError
                        ? 'border-red-300 text-red-900 focus:ring-red-400 focus:border-red-400'
                        : 'border-slate-300 text-slate-900 placeholder:text-slate-400 focus:ring-[#D45D79]/40 focus:border-[#D45D79]'
                    }`}
                  />
                </div>
                {nameError && (
                  <p id="name-error" className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="sarah@example.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={(e) => handleEmailChange(e.target.value)}
                    aria-describedby={emailError ? 'email-error' : 'email-helper'}
                    className={`block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-3.5 py-2.5 border transition-all duration-150 focus:outline-none focus:ring-2 ${
                      emailError
                        ? 'border-red-300 text-red-900 focus:ring-red-400 focus:border-red-400'
                        : 'border-slate-300 text-slate-900 placeholder:text-slate-400 focus:ring-[#D45D79]/40 focus:border-[#D45D79]'
                    }`}
                  />
                </div>
                {emailError ? (
                  <p id="email-error" className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{emailError}</span>
                  </p>
                ) : (
                  <p id="email-helper" className="mt-1 text-[11px] text-slate-400">
                    We use your email for order updates, receipts, and account security.
                  </p>
                )}
              </div>

              {/* Password with Strength Meter & Toggle */}
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    onBlur={(e) => handlePasswordChange(e.target.value)}
                    aria-describedby="password-guidance"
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
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {passwordError && (
                  <p className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{passwordError}</span>
                  </p>
                )}

                {/* Password Strength Meter */}
                {password && (
                  <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-600 font-medium">Password Strength:</span>
                      <span className={`font-bold ${passwordStrength.color}`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${passwordStrength.barClass}`}
                        style={{ width: passwordStrength.percent }}
                      />
                    </div>
                  </div>
                )}

                {/* Password Criteria Checklist */}
                <div id="password-guidance" className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
                  <span className={`flex items-center gap-1 ${criteria.minLength ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3" /> 8+ Characters
                  </span>
                  <span className={`flex items-center gap-1 ${criteria.hasUpper ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3" /> 1 Uppercase (A-Z)
                  </span>
                  <span className={`flex items-center gap-1 ${criteria.hasNumber ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3" /> 1 Number (0-9)
                  </span>
                </div>
              </div>

              {/* Confirm Password with Toggle */}
              <div>
                <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                    onBlur={(e) => handleConfirmPasswordChange(e.target.value)}
                    className={`block w-full rounded-xl text-xs sm:text-sm bg-white pl-10 pr-10 py-2.5 border transition-all duration-150 focus:outline-none focus:ring-2 ${
                      confirmPasswordError
                        ? 'border-red-300 text-red-900 focus:ring-red-400 focus:border-red-400'
                        : 'border-slate-300 text-slate-900 placeholder:text-slate-400 focus:ring-[#D45D79]/40 focus:border-[#D45D79]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPasswordError && (
                  <p id="confirm-password-error" className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{confirmPasswordError}</span>
                  </p>
                )}
              </div>

              {/* Submit CTA Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-full mt-3 bg-gradient-to-r from-[#C2933C] to-[#936C24] hover:brightness-110 text-white font-bold text-sm shadow-md shadow-[#B58938]/20"
                isLoading={loading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {loading ? 'Creating account…' : 'Create Guest Account'}
              </Button>

              {/* Privacy and Terms Note */}
              <p className="text-[11px] text-slate-400 text-center leading-normal pt-1">
                By creating an account, you agree to our{' '}
                <Link to="/login" className="underline hover:text-slate-600">
                  Terms
                </Link>{' '}
                and{' '}
                <Link to="/login" className="underline hover:text-slate-600">
                  Privacy Policy
                </Link>
                .
              </p>

            </form>

          </div>

          {/* Bottom sign in fallback */}
          <div className="pt-6 mt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-stone-600">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#936C24] hover:underline">
                Sign in
              </Link>
            </p>
          </div>

        </div>

        {/* ================= RIGHT COLUMN: Live Order Status Preview ================= */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#FFF5F7] via-[#FFF9FA] to-slate-50 p-6 sm:p-8 text-slate-800 hidden lg:flex flex-col justify-between relative overflow-hidden border-l border-slate-100">
          
          <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#D45D79]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Value Header */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#D45D79]/20 text-[#D45D79] text-xs font-semibold mb-3 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Smart Self-Service Dining</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Start ordering smarter.
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Skip waiting, track your order live, and enjoy a smoother dining experience from any table.
            </p>
          </div>

          {/* Live Order-Status Progression Card */}
          <div className="my-6 space-y-3">
            <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
              Live Order Tracker Preview
            </p>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-md shadow-slate-200/50 relative">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <div>
                  <span className="font-bold text-xs text-slate-900">Order #108 • Table 7</span>
                  <span className="text-[10px] text-slate-500 block">Dine-in · The Copper Grille</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  FIRING ON LINE
                </span>
              </div>

              {/* Progress Stepper */}
              <div className="py-2 mb-3">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="font-bold text-slate-900">Stage: Preparing</span>
                  <span className="font-mono text-[10px] text-[#D45D79] font-semibold">Est. 6 mins</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                  <div className="bg-emerald-500 h-full w-1/3" />
                  <div className="bg-[#D45D79] h-full w-1/3 animate-pulse" />
                  <div className="bg-slate-200 h-full w-1/3" />
                </div>
                <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                  <span className="text-emerald-600 font-semibold">Accepted</span>
                  <span className="text-[#D45D79] font-bold">Cooking</span>
                  <span>Ready</span>
                </div>
              </div>

              {/* Dishes in Ticket */}
              <div className="space-y-1.5 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex justify-between text-slate-800">
                  <span className="font-medium">1x Truffle Wild Mushroom Risotto</span>
                  <span className="text-slate-600 font-mono font-semibold">$22.00</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span className="font-medium">1x Wood-Fired Margherita Pizza</span>
                  <span className="text-slate-600 font-mono font-semibold">$18.50</span>
                </div>
              </div>

              {/* Push notification footer */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span className="flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Automatic Ready Alerts
                </span>
                <span className="font-mono text-slate-400">Zero App Download</span>
              </div>
            </div>
          </div>

          {/* Footer Security Badges */}
          <div className="pt-4 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> End-to-End Encrypted
            </span>
            <span className="font-medium">Instant Setup in 30s</span>
          </div>

        </div>

      </div>
    </div>
  );
};

const RegisterPageWithErrorBoundary = (props) => (
  <ErrorBoundary>
    <RegisterPage {...props} />
  </ErrorBoundary>
);

export default RegisterPageWithErrorBoundary;

