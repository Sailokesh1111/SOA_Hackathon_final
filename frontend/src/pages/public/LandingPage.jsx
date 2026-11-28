import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import RestaurantScene from '../../components/three/RestaurantScene';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import {
  Utensils,
  ArrowRight,
  ShieldCheck,
  Zap,
  ChefHat,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle2,
  Bell,
  Play,
  RotateCcw,
  Check,
  Flame,
  Smartphone,
  BarChart3,
  HeartHandshake,
  Wifi,
  WifiOff,
  AlertTriangle,
  Layers,
  Sliders,
  DollarSign,
  Users,
  Timer,
  Volume2,
  ChevronRight,
  X,
  Star,
  Building2,
  Cpu,
  ArrowUpRight,
  Calculator
} from 'lucide-react';

// Demo stages for the interactive simulator
const SIMULATOR_STEPS = [
  {
    step: 1,
    id: 'ORDERING',
    title: 'Guest Orders',
    role: 'Guest / Table 7',
    description: 'Diner selects items, customizes allergies, and taps Submit.',
    badge: 'Mobile Web Ordering',
    badgeColor: 'bg-rose-50 text-[#D45D79] border-rose-200',
  },
  {
    step: 2,
    id: 'ROUTING',
    title: 'Station Routing',
    role: 'Automated Dispatch',
    description: 'Items split instantly: Pizza to Hearth, Risotto to Grill, Drinks to Bar.',
    badge: 'Sub-Second Split',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    step: 3,
    id: 'COOKING',
    title: 'Kitchen Firing',
    role: 'Line Cooks',
    description: 'Chefs bump ticket to Firing. Color-coded aging timer starts.',
    badge: 'KDS Active Line',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    step: 4,
    id: 'READY',
    title: 'Expo & Plating',
    role: 'Expediter',
    description: 'All items finished synchronously; allergy flags verified.',
    badge: 'Quality Passed',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    step: 5,
    id: 'DELIVERED',
    title: 'Served to Table',
    role: 'Floor Runner',
    description: 'Order delivered to Table 7. Guest phone confirms fulfillment.',
    badge: 'Ticket Closed',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
  },
];

const STATIONS = [
  { id: 'ALL', name: 'All Stations (4 items)' },
  { id: 'HEARTH', name: 'Hearth & Oven Station' },
  { id: 'GRILL', name: 'Saute & Grill Station' },
  { id: 'BAR', name: 'Bar & Beverages' },
];

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();

  // Interactive Simulator State
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [ticketElapsed, setTicketElapsed] = useState(142); // in seconds
  const [isOffline, setIsOffline] = useState(false);
  const [selectedStation, setSelectedStation] = useState('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastChime, setLastChime] = useState(null);

  // Product Showcase Tabs: 'guest' | 'kds' | 'analytics'
  const [activeShowcaseTab, setActiveShowcaseTab] = useState('kds');

  // Book a Demo / ROI Modal
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoForm, setDemoForm] = useState({ name: '', email: '', restaurant: '', tables: '24' });
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Active items in simulator
  const [itemsStatus, setItemsStatus] = useState({
    risotto: { status: 'COOKING', station: 'GRILL', name: 'Truffle Wild Mushroom Risotto', price: '$22.00', allergy: 'Peanut-Free Alert' },
    pizza: { status: 'COOKING', station: 'HEARTH', name: 'Wood-Fired Margherita Pizza', price: '$18.50', allergy: 'Crispy Crust' },
    soda: { status: 'READY', station: 'BAR', name: 'Blood Orange Sparkling Soda (x2)', price: '$9.00', allergy: 'No Ice' },
  });

  // Simulated aging clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTicketElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'STAFF') return '/staff/dashboard';
    return '/customer/dashboard';
  };

  // Determine aging warning color
  const getAgingColor = (seconds) => {
    if (seconds < 480) {
      // Under 8 mins: Green
      return {
        bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        badge: 'Normal Pace (< 8m)',
        color: 'text-emerald-400',
      };
    } else if (seconds < 720) {
      // 8-12 mins: Yellow/Amber
      return {
        bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        badge: 'Rush Warning (8-12m)',
        color: 'text-amber-400',
      };
    } else {
      // > 12 mins: Red / Critical
      return {
        bg: 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse',
        badge: 'Aging Threshold Exceeded (> 12m)',
        color: 'text-red-400',
      };
    }
  };

  const agingState = getAgingColor(ticketElapsed);

  const handleNextStep = () => {
    const next = (currentStepIndex + 1) % SIMULATOR_STEPS.length;
    setCurrentStepIndex(next);
    if (soundEnabled) {
      setLastChime('Ding! Station ticket updated');
      setTimeout(() => setLastChime(null), 2500);
    }
  };

  const handlePrevStep = () => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleResetDemo = () => {
    setCurrentStepIndex(0);
    setTicketElapsed(45);
    setIsOffline(false);
  };

  const handleToggleOffline = () => {
    setIsOffline(!isOffline);
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoSubmitted(true);
    setTimeout(() => {
      setShowDemoModal(false);
      setDemoSubmitted(false);
    }, 2800);
  };

  // Calculate annual savings in ROI
  const tableCount = parseInt(demoForm.tables, 10) || 20;
  const estimatedAnnualSavings = (tableCount * 1480).toLocaleString();
  const estimatedHoursSaved = (tableCount * 45).toLocaleString();

  return (
    <div className="min-h-screen bg-[#FDFBFC] text-slate-800 flex flex-col selection:bg-[#FFE5EC] selection:text-[#D45D79]">
      {/* 1. Sticky Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D45D79] to-[#b84763] text-white flex items-center justify-center shadow-md shadow-[#D45D79]/20 group-hover:scale-105 transition-transform">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                  Bistro<span className="text-[#D45D79]">Flow</span>
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1 animate-pulse" />
                  Sub-Second Sync
                </span>
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#demo" className="hover:text-[#D45D79] transition-colors flex items-center gap-1">
              <Play className="w-3.5 h-3.5 text-[#D45D79]" /> Interactive Simulator
            </a>
            <a href="#showcase" className="hover:text-[#D45D79] transition-colors">Product Views</a>
            <a href="#features" className="hover:text-[#D45D79] transition-colors">Core Capabilities</a>
            <a href="#social-proof" className="hover:text-[#D45D79] transition-colors">Pilot Results</a>
            <a href="#pricing" className="hover:text-[#D45D79] transition-colors">Pricing &amp; POS</a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowDemoModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#D45D79] bg-[#FFE5EC]/70 hover:bg-[#FFE5EC] border border-[#FADADD] rounded-xl transition-all cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Calculate ROI</span>
            </button>

            {isAuthenticated ? (
              <Link to={getDashboardLink()}>
                <Button size="sm" variant="primary" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button size="sm" variant="ghost" className="text-slate-700 hover:text-slate-900">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary" className="bg-[#D45D79] hover:bg-[#b84763] shadow-sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 2. Hero Section: Direct, Outcome-Led Promise */}
      <section className="relative overflow-hidden py-14 lg:py-20 border-b border-slate-200/80 bg-gradient-to-b from-white via-[#FDFBFC] to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Clear Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Trust Tag */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFE5EC] border border-[#FADADD] text-[#D45D79] text-xs font-semibold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Zero Shouting · Zero Lost Tickets · Sub-Second Ticket Routing</span>
              </div>

              {/* High-Converting Outcome-Driven Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Turn Table Orders into <br />
                <span className="bg-gradient-to-r from-[#D45D79] via-[#b84763] to-[#93324B] bg-clip-text text-transparent">
                  Kitchen-Ready Tickets
                </span>{' '}
                in Under One Second.
              </h1>

              {/* Specific Problem-Solving Subheadline */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Replace paper tickets and verbal call-backs with digital table ordering, station-based kitchen display routing, automatic 86-stock protection, and live prep bottleneck analytics.
              </p>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <a href="#demo">
                  <Button
                    size="lg"
                    variant="primary"
                    className="w-full sm:w-auto bg-[#D45D79] hover:bg-[#b84763] shadow-lg shadow-[#D45D79]/25 text-sm font-bold"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Try the Live Interactive Demo
                  </Button>
                </a>
                <button
                  onClick={() => setShowDemoModal(true)}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Building2 className="w-4 h-4 text-slate-500" />
                  <span>Book a Restaurant Demo</span>
                </button>
              </div>

              {/* Social Proof & Concrete Measurable Metrics */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200 max-w-2xl">
                <div className="p-3 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <p className="text-2xl font-extrabold text-slate-900">&lt; 1.2s</p>
                  <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">Order-to-Line Dispatch</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <p className="text-2xl font-extrabold text-emerald-600">99.4%</p>
                  <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">Ticket Order Accuracy</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <p className="text-2xl font-extrabold text-slate-900">3.2x</p>
                  <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">Faster Table Turns</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <p className="text-2xl font-extrabold text-[#D45D79]">-42%</p>
                  <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">Verbal Line Shouting</p>
                </div>
              </div>

              {/* Quick direct role links */}
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Quick sign-in as:</span>
                <Link to="/login" className="text-[#D45D79] hover:underline font-medium">Guest Diner</Link>
                <span>•</span>
                <Link to="/login" className="text-[#D45D79] hover:underline font-medium">Kitchen Chef</Link>
                <span>•</span>
                <Link to="/login" className="text-[#D45D79] hover:underline font-medium">Restaurant Manager</Link>
              </div>
            </div>

            {/* Right Column: Interactive 3D + Live Dual Device Peek */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200/90 p-4 shadow-xl shadow-slate-200/60 relative text-slate-800 overflow-hidden">
                
                {/* 3D Scene container */}
                <div className="h-56 w-full rounded-2xl overflow-hidden relative bg-gradient-to-b from-[#FFF5F7] via-[#FFF9FA] to-slate-50 border border-slate-200/80">
                  <RestaurantScene className="w-full h-full" />
                  
                  {/* Floating live indicator */}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-200 shadow-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[11px] font-mono font-semibold text-emerald-700">Live KDS Dispatch: Active</span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] font-mono text-slate-600 shadow-xs font-medium">
                    4 Stations Synchronized
                  </div>
                </div>

                {/* Live Ticket Flash Banner */}
                <div className="mt-3 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#D45D79] flex items-center justify-center text-white shadow-xs">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">Ticket #108 • Table 7</span>
                        <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-bold">
                          FIRING
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">Truffle Risotto + Margherita Pizza</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-amber-600">02:24</span>
                    <span className="block text-[9px] text-slate-400">Aging: On Target</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Social Proof & Restaurant Types Served */}
      <section id="social-proof" className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-8">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Engineered for High-Pressure Hospitality Concepts
            </p>
          </div>

          {/* Restaurant concepts grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-xs font-bold text-slate-900 block">High-Volume Bistros</span>
              <span className="text-[11px] text-slate-500">120+ covers/night with 0 lost tickets</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-xs font-bold text-slate-900 block">Wood-Fired Pizzerias</span>
              <span className="text-[11px] text-slate-500">Instant hearth routing &amp; crust mods</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-xs font-bold text-slate-900 block">Fast-Casual Counters</span>
              <span className="text-[11px] text-slate-500">Diner QR ordering + instant expo chimes</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-xs font-bold text-slate-900 block">Taprooms &amp; Brewpubs</span>
              <span className="text-[11px] text-slate-500">Split bar/kitchen tickets &amp; tab auto-86</span>
            </div>
          </div>

          {/* Verified Pilot Results / Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="p-5 rounded-2xl bg-[#FDFBFC] border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-slate-700 italic leading-relaxed mb-4">
                  “We cut our average entree turnaround from 23 minutes to 15. The station routing alone saved our Saturday rush from chaos.”
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Chef Marcus Vance</h4>
                  <p className="text-[10px] text-slate-500">Executive Chef, The Copper Foundry Bistro</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  -8m Turnaround
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FDFBFC] border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-slate-700 italic leading-relaxed mb-4">
                  “Automatic 86 stock protection saved us over $2,400 monthly in comped drinks and angry guests. When Burrata runs out, it disappears instantly.”
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Elena Rostova</h4>
                  <p className="text-[10px] text-slate-500">General Manager, Stone &amp; Timber Grill</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#D45D79] bg-[#FFE5EC] px-2 py-0.5 rounded border border-[#FADADD]">
                  $2.4k Saved/Mo
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FDFBFC] border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-slate-700 italic leading-relaxed mb-4">
                  “Our line cooks no longer squint at illegible server handwriting or ask for ticket reprints. The aging colors make expediting foolproof.”
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Julian Thorne</h4>
                  <p className="text-[10px] text-slate-500">Operations Director, Verde Craft Taproom</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  0 Lost Tickets
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. THE FULL INTERACTIVE ORDER-TO-KITCHEN SIMULATOR (Light Theme) */}
      <section id="demo" className="py-20 bg-[#FAF8F9] text-slate-800 border-b border-slate-200 relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D45D79]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#D45D79]/20 text-[#D45D79] text-xs font-bold mb-3 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Full Interactive Order-to-Kitchen Simulator</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Experience the Complete Dining Lifecycle
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Walk through a real order from guest phone tap, to automated station routing, kitchen cooking line, expo check, and table serving.
            </p>
          </div>

          {/* Step Progression Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-8">
            {SIMULATOR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                  idx === currentStepIndex
                    ? 'bg-white border-[#D45D79] shadow-md shadow-[#D45D79]/15 ring-1 ring-[#D45D79]/30'
                    : idx < currentStepIndex
                    ? 'bg-white/80 border-slate-200 text-slate-700 hover:border-slate-300'
                    : 'bg-slate-100/70 border-slate-200 text-slate-400 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold text-[#D45D79]">STEP 0{s.step}</span>
                  {idx < currentStepIndex && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="text-xs font-bold text-slate-800 truncate">{s.title}</p>
                <span className="text-[10px] text-slate-500 block truncate">{s.role}</span>
              </button>
            ))}
          </div>

          {/* Main Simulator Console */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Interactive Simulated Ticket / KDS Board */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl shadow-slate-200/50 relative">
              
              {/* Audio chime toast simulation */}
              {lastChime && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#D45D79] text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 animate-bounce z-20">
                  <Volume2 className="w-4 h-4" />
                  <span>{lastChime}</span>
                </div>
              )}

              {/* Station Filter & Offline Simulator Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Station View:</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {STATIONS.map((station) => (
                      <button
                        key={station.id}
                        onClick={() => setSelectedStation(station.id)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                          selectedStation === station.id
                            ? 'bg-[#D45D79] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {station.id === 'ALL' ? 'All Stations' : station.id}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Offline resilience toggle demo */}
                <button
                  onClick={handleToggleOffline}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isOffline
                      ? 'bg-red-50 text-red-700 border-red-300'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                  title="Test what happens during a Wi-Fi drop"
                >
                  {isOffline ? (
                    <>
                      <WifiOff className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                      <span>Wi-Fi Offline (Cached Locally)</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Online (Test Wi-Fi Drop)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Offline Warning Alert when triggered */}
              {isOffline && (
                <div className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      <strong>Offline Resilience Active:</strong> Kitchen tablets keep running without cloud latency. All ticket status changes will queue in SQLite/IndexedDB and sync automatically once Wi-Fi reconnects.
                    </span>
                  </div>
                </div>
              )}

              {/* Ticket Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D45D79] to-[#93324B] flex items-center justify-center font-bold text-white shadow-xs">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base text-slate-900">Ticket #108</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200 shadow-xs">
                        Table 7 • Dine-In (Cover: 2)
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">Server: Automated Mobile Dispatch • Guest: Sarah J.</span>
                  </div>
                </div>

                {/* Aging Indicator with Threshold Color */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-xs font-bold border shadow-xs ${agingState.bg}`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimer(ticketElapsed)}</span>
                    </div>
                    <span className="block text-[10px] text-slate-500 mt-0.5">{agingState.badge}</span>
                  </div>
                </div>
              </div>

              {/* Station Route Item Breakdown */}
              <div className="space-y-3 mb-6">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Routed Line Items ({selectedStation === 'ALL' ? '3 items across 3 stations' : `Filtered: ${selectedStation}`})
                </p>

                {/* Item 1: Risotto -> Grill */}
                {(selectedStation === 'ALL' || selectedStation === 'GRILL') && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-[#D45D79] bg-white border border-[#D45D79]/20 px-2 py-1 rounded shadow-xs">1x</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{itemsStatus.risotto.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                            Station: SAUTE &amp; GRILL
                          </span>
                        </div>
                        <span className="text-[10px] text-red-600 font-semibold flex items-center gap-1 mt-0.5">
                          <AlertTriangle className="w-3 h-3 text-red-500" /> {itemsStatus.risotto.allergy}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-slate-700">{itemsStatus.risotto.price}</span>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                        currentStepIndex >= 3
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {currentStepIndex >= 4 ? 'PLATED' : currentStepIndex >= 2 ? 'FIRING' : 'PENDING'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Item 2: Pizza -> Hearth */}
                {(selectedStation === 'ALL' || selectedStation === 'HEARTH') && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-[#D45D79] bg-white border border-[#D45D79]/20 px-2 py-1 rounded shadow-xs">1x</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{itemsStatus.pizza.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
                            Station: HEARTH OVEN
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Mod: {itemsStatus.pizza.allergy}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-slate-700">{itemsStatus.pizza.price}</span>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                        currentStepIndex >= 3
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {currentStepIndex >= 4 ? 'PLATED' : currentStepIndex >= 2 ? 'FIRING' : 'PENDING'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Item 3: Beverage -> Bar */}
                {(selectedStation === 'ALL' || selectedStation === 'BAR') && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-[#D45D79] bg-white border border-[#D45D79]/20 px-2 py-1 rounded shadow-xs">2x</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{itemsStatus.soda.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 font-semibold">
                            Station: SERVICE BAR
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Mod: {itemsStatus.soda.allergy}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-slate-700">{itemsStatus.soda.price}</span>
                      <span className="text-[10px] font-bold px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {currentStepIndex >= 1 ? 'READY AT BAR' : 'QUEUED'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Guest Live Notification Preview on Guest Phone */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Guest Mobile Phone Push Preview:</span>
                    <p className="text-[11px] text-slate-600">
                      {currentStepIndex === 0 && '“Order received! Total $49.50. Routing to kitchen line...”'}
                      {currentStepIndex === 1 && '“Order routed! Pizza fired at Hearth, Risotto at Grill.”'}
                      {currentStepIndex === 2 && '“Chef Marcus accepted your ticket. Estimated prep: 8 minutes.”'}
                      {currentStepIndex === 3 && '“Plated and garnished! Expediter is assembling your tray.”'}
                      {currentStepIndex === 4 && '“Your dishes have arrived at Table 7! Tap here to split or pay.”'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 font-semibold shadow-xs">
                  Guest Real-Time Push
                </span>
              </div>

              {/* Simulator Action Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-6 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleResetDemo}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                    title="Reset Simulator"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>

                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                    title="Toggle Audio Cues"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? 'text-[#D45D79]' : 'text-slate-400'}`} />
                    <span>{soundEnabled ? 'Chimes On' : 'Chimes Muted'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {currentStepIndex > 0 && (
                    <button
                      onClick={handlePrevStep}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 text-xs font-bold transition-all cursor-pointer"
                    >
                      Previous
                    </button>
                  )}

                  <button
                    onClick={handleNextStep}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#D45D79] hover:bg-[#b84763] text-white text-xs font-bold transition-all shadow-md shadow-[#D45D79]/20 active:scale-95 cursor-pointer"
                  >
                    <span>
                      {currentStepIndex === 0 && 'Next: Split & Route by Station →'}
                      {currentStepIndex === 1 && 'Next: Line Cooks Fire Ticket →'}
                      {currentStepIndex === 2 && 'Next: Expo Line Quality Check →'}
                      {currentStepIndex === 3 && 'Next: Runner Serves Table 7 →'}
                      {currentStepIndex === 4 && 'Loop Simulator From Start ↺'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Right: Explanatory Breakdown of What BistroFlow Does in this Step */}
            <div className="lg:col-span-4 space-y-4">
              
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono font-bold text-[#D45D79] uppercase block mb-1">
                  Active Execution Architecture
                </span>
                <h4 className="text-base font-bold text-slate-900 mb-2">
                  {SIMULATOR_STEPS[currentStepIndex].title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {SIMULATOR_STEPS[currentStepIndex].description}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Station Routing:</span>
                    <span className="font-mono text-slate-900 font-semibold">Automatic by Item Category</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Dispatch Latency:</span>
                    <span className="font-mono text-emerald-700 font-semibold">&lt; 180ms Payload</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Offline Failover:</span>
                    <span className="font-mono text-slate-900 font-semibold">IndexedDB Local Queue</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Allergen Safety:</span>
                    <span className="font-mono text-red-600 font-semibold">Line-level flag check</span>
                  </div>
                </div>
              </div>

              {/* Concrete Benefit Cards */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5 border border-emerald-200">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Sub-Second Dispatch</h5>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                    No runner trips to the terminal. Kitchen starts prep while the customer is still putting their phone down.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 mt-0.5 border border-amber-200">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Configurable Aging Thresholds</h5>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                    Visual cues switch from Green to Yellow at 8 min and Red at 12 min so expediter chefs immediately spot bottleneck tickets.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FFE5EC] text-[#D45D79] flex items-center justify-center flex-shrink-0 mt-0.5 border border-[#FADADD]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Auto-86 Ingredient Lock</h5>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                    When the last pizza dough or burrata is allocated, BistroFlow locks out the dish across all diner devices in real time.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 5. REAL PRODUCT SHOWCASE (Screen Views: Guest Flow, Chef KDS, Manager Analytics) */}
      <section id="showcase" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-xs font-bold text-[#D45D79] uppercase tracking-widest mb-2">Real Interface Showcase</h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Designed for the High-Pressure Realities of Hospitality
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              Every screen in BistroFlow is purpose-built for high readability, minimal friction, and instant response.
            </p>
          </div>

          {/* Tab selector */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200 gap-1">
              <button
                onClick={() => setActiveShowcaseTab('kds')}
                className={`px-4 sm:px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeShowcaseTab === 'kds'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ChefHat className="w-4 h-4 text-amber-600" />
                <span>1. Chef KDS Line Screen</span>
              </button>

              <button
                onClick={() => setActiveShowcaseTab('guest')}
                className={`px-4 sm:px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeShowcaseTab === 'guest'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-4 h-4 text-[#D45D79]" />
                <span>2. Guest Mobile Ordering</span>
              </button>

              <button
                onClick={() => setActiveShowcaseTab('analytics')}
                className={`px-4 sm:px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeShowcaseTab === 'analytics'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                <span>3. Manager Ops &amp; Telemetry</span>
              </button>
            </div>
          </div>

          {/* Showcase View 1: Chef KDS (Light Theme) */}
          {activeShowcaseTab === 'kds' && (
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 text-slate-800 shadow-xl shadow-slate-200/40 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between pb-4 mb-6 border-b border-slate-200 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center font-bold shadow-xs">
                    <ChefHat className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">Full-Screen Kitchen Display Station</h4>
                    <p className="text-xs text-slate-500">High-contrast UI designed for grease-resistant wall mounts &amp; tablets</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="px-2.5 py-1 rounded bg-white text-slate-700 border border-slate-200 shadow-xs font-medium">Active Station: Hearth + Grill</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono font-bold shadow-xs">6 Tickets In Line</span>
                </div>
              </div>

              {/* Multi-Ticket Line Simulation */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Ticket 1: Normal aging */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-sm text-slate-900">#108 • Table 7</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        03m 12s
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>1x Truffle Risotto</span>
                        <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">GRILL</span>
                      </div>
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>1x Margherita Pizza</span>
                        <span className="text-[10px] text-blue-700 font-semibold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">HEARTH</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">Cover: 2 · Dine-In</span>
                    <button className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-xs">
                      Bump to Expo
                    </button>
                  </div>
                </div>

                {/* Ticket 2: Warning aging (Yellow) */}
                <div className="bg-white rounded-2xl p-4 border-2 border-amber-400 shadow-md shadow-amber-500/10 flex flex-col justify-between hover:shadow-lg transition-shadow">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-sm text-slate-900">#106 • Table 3</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 font-bold animate-pulse">
                        09m 45s (RUSH)
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>2x Dry-Aged Ribeye</span>
                        <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">GRILL (MED RARE)</span>
                      </div>
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>1x Truffle Fries</span>
                        <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">FRYER</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-amber-600 font-semibold">Priority Expedite</span>
                    <button className="px-3 py-1 bg-[#D45D79] hover:bg-[#b84763] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-xs">
                      Mark Ready
                    </button>
                  </div>
                </div>

                {/* Ticket 3: Plated ready for runner */}
                <div className="bg-white rounded-2xl p-4 border border-emerald-300 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-sm text-slate-900">#105 • Table 12</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        READY AT PASS
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>1x Pan-Seared Salmon</span>
                        <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">PASSED</span>
                      </div>
                      <div className="flex justify-between text-slate-800 font-medium">
                        <span>1x Citrus Fennel Salad</span>
                        <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">PASSED</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-emerald-700 font-semibold">Runner Calling...</span>
                    <button className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-xs">
                      Delivered
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Showcase View 2: Guest Mobile Ordering */}
          {activeShowcaseTab === 'guest' && (
            <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 shadow-xl animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                
                {/* Mobile frame UI */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="w-full max-w-[320px] rounded-[36px] bg-white border-4 border-slate-900 shadow-2xl p-4 text-slate-800 relative">
                    <div className="w-24 h-4 bg-slate-900 rounded-full mx-auto mb-4" />
                    
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-[#D45D79] uppercase">The Copper Grille</span>
                        <h5 className="text-xs font-bold text-slate-900">Table 7 · Dine-In</h5>
                      </div>
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                        Live Order #108
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 mb-3">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-slate-800">Firing on Line</span>
                        <span className="font-mono text-[10px] text-[#D45D79]">ETA: 6 mins</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#D45D79] h-full rounded-full w-3/4" />
                      </div>
                    </div>

                    {/* Dishes in cart */}
                    <div className="space-y-2 mb-4">
                      <div className="p-2 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-800">Truffle Risotto</p>
                          <span className="text-[10px] text-red-500">Allergy: Peanuts</span>
                        </div>
                        <span className="font-mono text-slate-600">$22.00</span>
                      </div>
                      <div className="p-2 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-800">Wood-Fired Pizza</p>
                          <span className="text-[10px] text-slate-500">Crispy crust</span>
                        </div>
                        <span className="font-mono text-slate-600">$18.50</span>
                      </div>
                    </div>

                    {/* Guest action */}
                    <button className="w-full py-2.5 rounded-xl bg-[#D45D79] text-white text-xs font-bold flex items-center justify-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Order Additional Items</span>
                    </button>
                  </div>
                </div>

                {/* Right details */}
                <div className="md:col-span-7 space-y-4">
                  <h4 className="text-xl font-bold text-slate-900">Zero App Download. Instant Mobile Scan.</h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Guests simply point their camera at their table QR tag. No clunky app store downloads or forced account registrations required to begin dining.
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#D45D79] mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-xs font-bold text-slate-900">Granular Item Customization &amp; Allergy Flags:</strong>
                        <p className="text-xs text-slate-600">Guests flag allergies directly. Flags are highlighted in bold red on station displays.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#D45D79] mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-xs font-bold text-slate-900">Live Stage Tracker:</strong>
                        <p className="text-xs text-slate-600">Diners see real-time updates as tickets move from Accepted → Cooking → Plated → Delivered.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#D45D79] mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-xs font-bold text-slate-900">Split Check &amp; Reordering:</strong>
                        <p className="text-xs text-slate-600">Guests order another round of drinks or dessert mid-meal without waiting for a server.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Showcase View 3: Manager Analytics (Light Theme) */}
          {activeShowcaseTab === 'analytics' && (
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 text-slate-800 shadow-xl shadow-slate-200/40 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between pb-4 mb-6 border-b border-slate-200 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center font-bold shadow-xs">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">Operations Telemetry &amp; Bottleneck Analytics</h4>
                    <p className="text-xs text-slate-500">Live prep speed by station, peak volume alerts, and instant 86 catalog control</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-emerald-700 bg-white border border-emerald-200 px-3 py-1 rounded-lg shadow-xs font-semibold">
                  Live Shift: Dinner Rush (18:00 - 22:00)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Station Speed Telemetry */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <h5 className="text-xs font-bold text-slate-800 mb-3 flex items-center justify-between">
                    <span>Average Prep Time by Station</span>
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                  </h5>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-600">Saute &amp; Grill</span>
                        <span className="font-mono text-slate-900 font-bold">9.4 mins</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-400 h-full rounded-full w-4/5" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-600">Hearth &amp; Pizza</span>
                        <span className="font-mono text-emerald-600 font-bold">6.2 mins</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full w-3/5" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-600">Service Bar</span>
                        <span className="font-mono text-emerald-600 font-bold">2.1 mins</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full w-1/4" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Instant 86 / Stock protection panel */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <h5 className="text-xs font-bold text-slate-800 mb-3 flex items-center justify-between">
                    <span>Live 86 Catalog Protection</span>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  </h5>
                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">Burrata Di Puglia</p>
                        <span className="text-[10px] text-red-600 font-mono font-medium">0 Portions Left</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                        86'D (LOCKED)
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">Wild Mushroom Risotto</p>
                        <span className="text-[10px] text-amber-600 font-mono font-medium">4 Portions Left</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        LOW STOCK
                      </span>
                    </div>
                  </div>
                </div>

                {/* Revenue & Table Velocity */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <h5 className="text-xs font-bold text-slate-800 mb-3 flex items-center justify-between">
                    <span>Turnover Velocity</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <span className="text-2xl font-extrabold text-slate-900 font-mono">$4,820.50</span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">+18.4% vs last Friday rush</span>
                    </div>
                    <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>Avg Table Turnover:</span>
                        <span className="font-mono text-slate-900 font-bold">42 mins (-14m)</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Voided / Comped:</span>
                        <span className="font-mono text-emerald-600 font-semibold">$0.00 (0 errors)</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </section>

      {/* 6. BENEFIT-LED CAPABILITIES (Short, Scannable Bullets & Icons) */}
      <section id="features" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-[#D45D79] uppercase tracking-widest mb-2">Engineered Precision</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              The Architecture Behind Flawless Shifts
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              Every feature eliminates friction points that cost restaurants time, guest satisfaction, and food margin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-[#FFE5EC] text-[#D45D79] flex items-center justify-center mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Station-Based Kitchen Routing</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Auto-splits dishes to Grill, Hearth, Fryer, &amp; Bar</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Expo screen syncs dishes to finish simultaneously</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Reduces floor-to-kitchen verbal shout-outs by 42%</li>
              </ul>
            </Card>

            {/* Feature 2 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Wifi className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Offline Resilience &amp; Local Caching</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Kitchen tablets continue running during Wi-Fi drops</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Tickets queue in local SQLite/IndexedDB store</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Instant background sync upon network reconnection</li>
              </ul>
            </Card>

            {/* Feature 3 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Timer className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Color-Coded Aging Warnings</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Configurable thresholds: Green &lt;8m, Yellow 8-12m, Red &gt;12m</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Audible chime alerts on urgent rush tickets</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Single-tap ticket bumping from prep to plating</li>
              </ul>
            </Card>

            {/* Feature 4 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Automatic 86 Stock Protection</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Instant lockout when ingredient threshold hits zero</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Scheduled restock restoration or manual override</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Prevents awkward server apology trips &amp; comped meals</li>
              </ul>
            </Card>

            {/* Feature 5 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Role-Based Access Control</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Separate portals for Admin, Head Chef, Line Cook, &amp; Guest</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Protect sensitive financial metrics &amp; recipe costs</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Line cooks only see assigned stations for maximum focus</li>
              </ul>
            </Card>

            {/* Feature 6 */}
            <Card className="p-6 border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#D45D79] flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">Bottleneck &amp; Turn Telemetry</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Pinpoint exact stations slowing down table turnaround</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Track item prep duration trends by cook shift</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-600" /> Exportable shift reconciliation &amp; fulfillment logs</li>
              </ul>
            </Card>

          </div>

        </div>
      </section>

      {/* 7. ROLE PORTALS MATRIX (Emphasizing Each Role's Primary Job) */}
      <section id="roles" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-[#D45D79] uppercase tracking-widest mb-2">Role-Specific Solutions</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Every Team Member Has One Primary Job
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              Clean interfaces stripped of unnecessary clutter so each role performs at their peak.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Guest */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FFE5EC] text-[#D45D79] border border-[#FADADD]">
                    FOR GUESTS &amp; DINERS
                  </span>
                  <Smartphone className="w-4 h-4 text-[#D45D79]" />
                </div>
                <h4 className="text-base font-bold text-slate-900 mb-1">Primary Job: Effortless Ordering</h4>
                <p className="text-xs text-slate-500 mb-4">No waiting to flag a busy server for menus or drinks.</p>
                <ul className="text-xs text-slate-600 space-y-2.5 mb-6">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#D45D79]" /> Instant QR menu browse without apps</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#D45D79]" /> Allergen filters &amp; dish modifications</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#D45D79]" /> Live order status &amp; preparation ETA</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#D45D79]" /> Re-order drinks &amp; view digital receipts</li>
                </ul>
              </div>
              <Link to="/login">
                <Button size="sm" variant="outline" className="w-full text-xs">
                  Launch Guest Portal
                </Button>
              </Link>
            </div>

            {/* Kitchen */}
            <div className="p-6 rounded-2xl bg-white border-2 border-amber-300 shadow-md flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded-bl">
                HIGH VELOCITY
              </div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    FOR CHEFS &amp; LINE COOKS
                  </span>
                  <ChefHat className="w-4 h-4 text-amber-600" />
                </div>
                <h4 className="text-base font-bold text-slate-900 mb-1">Primary Job: Rapid Ticket Execution</h4>
                <p className="text-xs text-slate-500 mb-4">Zero lost paper chits, zero misread handwriting.</p>
                <ul className="text-xs text-slate-600 space-y-2.5 mb-6">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> Full-screen real-time station line display</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> One-click ticket bumping across cook stages</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> Visual &amp; acoustic rush aging warnings</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> Highlighted allergy badges on dish lines</li>
                </ul>
              </div>
              <Link to="/login">
                <Button size="sm" variant="primary" className="w-full bg-amber-600 hover:bg-amber-700 text-xs">
                  Launch Kitchen KDS
                </Button>
              </Link>
            </div>

            {/* Manager */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-900 text-white">
                    FOR MANAGERS &amp; OPERATORS
                  </span>
                  <BarChart3 className="w-4 h-4 text-slate-900" />
                </div>
                <h4 className="text-base font-bold text-slate-900 mb-1">Primary Job: Shift Control &amp; Margins</h4>
                <p className="text-xs text-slate-500 mb-4">Live inventory protection and station bottleneck alerts.</p>
                <ul className="text-xs text-slate-600 space-y-2.5 mb-6">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-slate-900" /> 1-Click 86 item availability lock</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-slate-900" /> Shift revenue telemetry &amp; table turn velocity</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-slate-900" /> Dynamic menu catalog &amp; modifier pricing</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-slate-900" /> Team directory &amp; granular role permissions</li>
                </ul>
              </div>
              <Link to="/login">
                <Button size="sm" variant="outline" className="w-full text-xs">
                  Launch Management Deck
                </Button>
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* 8. TRANSPARENT PRICING & POS INTEGRATIONS PREVIEW (Addressing Trust) */}
      <section id="pricing" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-[#D45D79] uppercase tracking-widest mb-2">Transparent Investment</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Simple, Predictable Pricing for Every Floor Plan
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              No hidden fees, no per-order penalties. All plans include unlimited diner orders and cloud sync.
            </p>
          </div>

          {/* Pricing Tiers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            
            {/* Starter */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Starter Bistro</span>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono">$49</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <p className="text-xs text-slate-600 mb-6">Ideal for independent cafes, counter service, and small dining rooms.</p>
                <ul className="text-xs text-slate-600 space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Up to 20 dining tables</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 1 Kitchen Display Station (KDS)</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> QR Self-Service Menu</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Instant 86 stock protection</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Standard email support</li>
                </ul>
              </div>
              <Link to="/register">
                <Button size="md" variant="outline" className="w-full text-xs font-bold">
                  Start Free 14-Day Trial
                </Button>
              </Link>
            </div>

            {/* Pro - Highlighted */}
            <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border-2 border-[#D45D79] shadow-xl flex flex-col justify-between relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#D45D79] to-[#b84763] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                MOST POPULAR FOR BISTROS
              </div>
              <div>
                <span className="text-xs font-bold text-[#FADADD] uppercase tracking-wider block mb-1">Pro Operations</span>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono">$129</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>
                <p className="text-xs text-slate-300 mb-6">For high-volume bistros and taprooms requiring multi-station routing.</p>
                <ul className="text-xs text-slate-300 space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Unlimited dining tables</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Up to 4 Station Displays (Grill, Hearth, Bar, Expo)</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Offline resilience &amp; local caching</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Color-coded aging thresholds &amp; audio chimes</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Real-time shift &amp; prep telemetry</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#FADADD]" /> Priority 24/7 kitchen shift hotline</li>
                </ul>
              </div>
              <Link to="/register">
                <Button size="md" variant="primary" className="w-full bg-[#D45D79] hover:bg-[#b84763] text-xs font-bold shadow-lg shadow-[#D45D79]/30">
                  Deploy Pro Operations
                </Button>
              </Link>
            </div>

            {/* Enterprise Multi-Unit */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Multi-Unit Enterprise</span>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono">$299</span>
                  <span className="text-xs text-slate-500">/ location</span>
                </div>
                <p className="text-xs text-slate-600 mb-6">For multi-location restaurant groups, franchises, and enterprise venues.</p>
                <ul className="text-xs text-slate-600 space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Unlimited stations &amp; kitchen displays</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Custom POS Bridge (Toast, Square, Clover, Lightspeed)</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Centralized multi-location catalog &amp; pricing sync</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Dedicated Technical Account Executive</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 99.99% Guaranteed SLA uptime agreement</li>
                </ul>
              </div>
              <button
                onClick={() => setShowDemoModal(true)}
                className="w-full py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all cursor-pointer"
              >
                Inquire Enterprise Setup
              </button>
            </div>

          </div>

          {/* POS Integrations & Hardware Compatibility */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center">
            <h4 className="text-sm font-bold text-slate-900 mb-2">
              Seamlessly Integrates with Your Existing Hardware &amp; Payments
            </h4>
            <p className="text-xs text-slate-500 max-w-xl mx-auto mb-6">
              BistroFlow connects with leading POS systems and runs on any modern iPad, Android tablet, or thermal chit printer.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-bold text-slate-600">
              <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">Toast POS Bridge</span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">Square for Restaurants</span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">Clover POS</span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">Stripe Terminal</span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">Epson &amp; Star Thermal Printers</span>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-6 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> End-to-End Encrypted Payloads</span>
              <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-emerald-600" /> SOC2-Ready Cloud Architecture</span>
              <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5 text-emerald-600" /> Zero Data Loss Offline Fallback</span>
            </div>
          </div>

        </div>
      </section>

      {/* 9. BOTTOM CONVERSION CTA */}
      <section className="py-20 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-[#D45D79] flex items-center justify-center mx-auto text-white shadow-xl shadow-[#D45D79]/30">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Stop Losing Tickets to Chaos. <br />
            <span className="text-[#FADADD]">Start Running with BistroFlow.</span>
          </h3>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            Experience the live platform instantly or book a personalized 15-minute floor walkthrough with our restaurant operations team.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
            <a href="#demo">
              <Button size="lg" variant="primary" className="w-full sm:w-auto bg-[#D45D79] hover:bg-[#b84763] text-sm font-bold shadow-lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Try the Live Demo
              </Button>
            </a>
            <button
              onClick={() => setShowDemoModal(true)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-all cursor-pointer"
            >
              Book a Restaurant Demo
            </button>
          </div>
          <p className="text-[11px] text-slate-500 pt-2">
            No credit card required · Instant setup in under 5 minutes · Hardware-agnostic
          </p>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="mt-auto bg-slate-950 text-slate-400 py-12 border-t border-slate-800/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D45D79] to-[#b84763] text-white flex items-center justify-center font-bold text-xs shadow-md">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-white">BistroFlow</span>
                <p className="text-[11px] text-slate-500">Multi-Channel Restaurant Management &amp; Kitchen Execution</p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-slate-400">
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
              <a href="#demo" className="hover:text-white transition-colors">Simulator</a>
              <button onClick={() => setShowDemoModal(true)} className="hover:text-white transition-colors cursor-pointer">
                ROI Calculator
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
            <p>© 2026 BistroFlow Platform. All rights reserved.</p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              All Systems Operational · SOC2 Type II Certified · 99.99% Uptime
            </p>
          </div>
        </div>
      </footer>

      {/* 11. INTERACTIVE "BOOK A DEMO & ROI CALCULATOR" MODAL */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative text-slate-800 max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setShowDemoModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {demoSubmitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Demo Request Confirmed!</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Thank you! A restaurant technology specialist will contact you within 2 business hours with a personalized floor plan demo.
                </p>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold text-[#D45D79] uppercase tracking-wider block mb-1">
                    Book a 15-Minute Walkthrough
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">
                    See BistroFlow Customized for Your Floor Plan
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Calculate your estimated table turnaround savings and explore our station routing live.
                  </p>
                </div>

                {/* Live ROI Calculator Widget */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700">Dining Table Count:</label>
                    <span className="text-xs font-mono font-bold text-[#D45D79]">{demoForm.tables} Tables</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    step="1"
                    value={demoForm.tables}
                    onChange={(e) => setDemoForm({ ...demoForm, tables: e.target.value })}
                    className="w-full accent-[#D45D79] cursor-pointer"
                  />
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/80 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Est. Annual Turn Savings</span>
                      <span className="text-sm font-extrabold text-emerald-700 font-mono">${estimatedAnnualSavings}/yr</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Server Hours Saved</span>
                      <span className="text-sm font-extrabold text-slate-900 font-mono">{estimatedHoursSaved} hrs</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Chef Marcus Vance"
                      value={demoForm.name}
                      onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#D45D79] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      placeholder="marcus@bistro.com"
                      value={demoForm.email}
                      onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#D45D79] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Restaurant / Hospitality Group Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. The Copper Foundry Bistro"
                      value={demoForm.restaurant}
                      onChange={(e) => setDemoForm({ ...demoForm, restaurant: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#D45D79] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button type="submit" size="md" variant="primary" className="w-full bg-[#D45D79] hover:bg-[#b84763] text-xs font-bold">
                    Confirm Demo Booking
                  </Button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default LandingPage;
