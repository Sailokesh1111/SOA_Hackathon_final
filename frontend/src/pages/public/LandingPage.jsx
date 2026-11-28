import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { menuApi } from '../../api/menuApi';
import { formatCurrency } from '../../utils/formatters';
import {
  UtensilsCrossed,
  Sparkles,
  ShoppingBag,
  Clock,
  MapPin,
  Phone,
  Calendar,
  Users,
  ChefHat,
  Star,
  ArrowRight,
  CheckCircle2,
  Plus,
  Truck,
  Wine,
  Award,
  Search,
  X,
  ShieldCheck,
  Flame,
  ExternalLink,
} from 'lucide-react';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85';
const CHEF_IMAGE =
  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85';
const SALON_IMAGE =
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85';

const GUEST_REVIEWS = [
  {
    name: 'Ananya Deshmukh',
    role: 'Culinary Critic • Condé Nast Traveler',
    quote:
      'Every plate arrives with extraordinary precision. The Chicken Biryani and Truffle specials rival Europe’s finest tasting rooms.',
    rating: 5,
  },
  {
    name: 'Vikramaditya Rao',
    role: 'Private Salon Host',
    quote:
      'Table ordering was seamless—we sent dietary notes directly to the kitchen brigade and tracked every course live to Table #7.',
    rating: 5,
  },
  {
    name: 'Elena Vance',
    role: 'Sommelier & Patron',
    quote:
      'From the wood-fired hearth aromas to white-glove pacing, Maison Aurelia sets the gold standard for modern luxury hospitality.',
    rating: 5,
  },
];

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { items: cartItems, itemCount, total: cartTotal, addItem } = useCart();
  const { success, info } = useToast();
  const navigate = useNavigate();

  // Live Menu from rs2 via API Gateway
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Table Reservation Modal
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reservationSubmitted, setReservationSubmitted] = useState(null);
  const [reserveForm, setReserveForm] = useState({
    guestName: user?.name || '',
    email: user?.email || '',
    date: new Date().toISOString().split('T')[0],
    time: '19:30',
    guests: '4',
    salon: 'Main Grand Dining Room',
    notes: '',
  });

  useEffect(() => {
    let active = true;
    const loadLiveMenu = async () => {
      setMenuLoading(true);
      try {
        const data = await menuApi.getMenu();
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setMenuItems(data);
          setIsLiveConnected(true);
        } else {
          setMenuItems([]);
          setIsLiveConnected(true);
        }
      } catch (err) {
        if (!active) return;
        setIsLiveConnected(false);
      } finally {
        if (active) setMenuLoading(false);
      }
    };
    loadLiveMenu();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(menuItems.map((m) => m.category).filter(Boolean));
    return ['ALL', ...Array.from(cats)];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchesAvail =
        !onlyAvailable || item.availabilityStatus === 'AVAILABLE';
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description || '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchesCat && matchesAvail && matchesSearch;
    });
  }, [menuItems, selectedCategory, onlyAvailable, searchQuery]);

  const getPortalPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'STAFF') return '/staff/kitchen';
    return '/customer/dashboard';
  };

  const handleAddToSelection = (item) => {
    if (item.availabilityStatus !== 'AVAILABLE') return;
    addItem(item, 1);
    success(`Added "${item.name}" to your dining selection.`);
  };

  const handleProceedToCheckout = () => {
    if (isAuthenticated && user?.role === 'CUSTOMER') {
      navigate('/customer/checkout');
    } else if (isAuthenticated) {
      navigate(getPortalPath());
    } else {
      info('Please sign in as a guest to send your order to the kitchen.');
      navigate('/login');
    }
  };

  const handleReservationSubmit = (e) => {
    e.preventDefault();
    const code = `AUR-${Math.floor(1000 + Math.random() * 9000)}`;
    setReservationSubmitted({
      code,
      ...reserveForm,
    });
    success(`Table reservation ${code} confirmed for ${reserveForm.guests} guests.`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-stone-900 selection:bg-[#EAD59E] selection:text-stone-950">
      {/* ==================== 1. LUXURY STICKY NAVIGATION ==================== */}
      <header className="sticky top-0 z-40 bg-[#0D0E12]/92 backdrop-blur-md border-b border-[#B58938]/25 text-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Crest Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full border border-[#DFBF70]/60 bg-gradient-to-br from-[#B58938] to-[#71511B] flex items-center justify-center shadow-lg shadow-[#B58938]/20 group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="w-4 h-4 text-[#FAF8F4]" />
            </div>
            <div>
              <span className="font-display text-2xl font-bold tracking-wider text-[#FAF8F4] block leading-none">
                MAISON <span className="text-[#DFBF70]">AURELIA</span>
              </span>
              <span className="text-[9px] tracking-[0.28em] uppercase text-[#DFBF70]/80 font-medium mt-1 block">
                Five-Star Culinary House
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-medium tracking-[0.14em] uppercase text-stone-300">
            <a href="#signature-menu" className="hover:text-[#DFBF70] transition-colors">
              Menu
            </a>
            <a href="#dining-experiences" className="hover:text-[#DFBF70] transition-colors">
              Dining Modes
            </a>
            <a href="#chefs-story" className="hover:text-[#DFBF70] transition-colors">
              Atelier
            </a>
            <a href="#private-salons" className="hover:text-[#DFBF70] transition-colors">
              Private Dining
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {itemCount > 0 && (
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#B58938]/20 border border-[#DFBF70]/50 text-[#F5EBCD] hover:bg-[#B58938]/35 transition-colors text-xs font-semibold cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#DFBF70]" />
                <span>
                  {itemCount} • {formatCurrency(cartTotal)}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setReservationSubmitted(null);
                setShowReserveModal(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFBF70]/50 text-[#DFBF70] hover:bg-[#DFBF70] hover:text-[#0D0E12] transition-all text-xs font-semibold tracking-wider uppercase cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Reserve</span>
            </button>

            <Link
              to={isAuthenticated ? getPortalPath() : '/login'}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C2933C] to-[#936C24] hover:from-[#DFBF70] hover:to-[#B58938] text-[#0D0E12] font-bold text-xs tracking-wider uppercase shadow-md shadow-[#B58938]/20 transition-all"
            >
              <span>{isAuthenticated ? 'Dining Portal' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ==================== 2. CINEMATIC FIVE-STAR HERO ==================== */}
      <section className="relative bg-[#0D0E12] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Maison Aurelia Grand Dining Room"
            className="w-full h-full object-cover opacity-45 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D0E12] via-[#0D0E12]/80 to-[#0D0E12]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-transparent to-[#0D0E12]/60" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-[#DFBF70]/40 text-[#DFBF70] text-[11px] font-semibold tracking-[0.2em] uppercase mb-6">
              <div className="flex items-center gap-0.5 text-[#DFBF70]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-[#DFBF70]" />
                ))}
              </div>
              <span>Five-Star Fine Dining • Est. 1998</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05] text-[#FAF8F4]">
              Where Heritage Spice Meets{' '}
              <span className="italic font-normal text-[#DFBF70]">
                Five-Star Gastronomy
              </span>
            </h1>

            <p className="mt-6 text-sm sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
              Indulge in slow-braised royal biryanis, wood-fired artisanal hearth creations, and contemporary tasting plates—served tableside, prepared for takeaway, or dispatched with live kitchen tracking.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#signature-menu"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#DFBF70] via-[#C2933C] to-[#B58938] text-[#0D0E12] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-xl shadow-[#B58938]/25 hover:brightness-110 transition-all"
              >
                <span>Explore Live Menu</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setReservationSubmitted(null);
                  setShowReserveModal(true);
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white hover:bg-white/20 font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#DFBF70]" />
                <span>Reserve a Table</span>
              </button>

              <Link
                to={isAuthenticated && user?.role === 'CUSTOMER' ? '/customer/checkout' : '/register'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#DFBF70] hover:text-white px-3 py-2 transition-colors"
              >
                <span>{isAuthenticated ? 'Order for Table' : 'Join Guest Club'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Bottom Luxury Info Strip */}
          <div className="mt-16 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-stone-300">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/5 border border-[#DFBF70]/30 flex items-center justify-center text-[#DFBF70]">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#DFBF70] block">
                  Dining Hours
                </span>
                <span className="font-medium text-white">Daily • 12:00 PM – 11:30 PM</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/5 border border-[#DFBF70]/30 flex items-center justify-center text-[#DFBF70]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#DFBF70] block">
                  Flagship Address
                </span>
                <span className="font-medium text-white">88 Aurelia Boulevard, Grand District</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/5 border border-[#DFBF70]/30 flex items-center justify-center text-[#DFBF70]">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#DFBF70] block">
                  Service Modes
                </span>
                <span className="font-medium text-white">Dine-In (Tables 1–25) · Takeaway · Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. LIVE SIGNATURE MENU (CONNECTED TO RS2) ==================== */}
      <section id="signature-menu" className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#936C24] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#B58938]" />
              <span>La Carte du Jour</span>
              {isLiveConnected && (
                <span className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] tracking-normal normal-case font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Kitchen Menu
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-stone-900 tracking-tight">
              Signature Culinary Selections
            </h2>
            <p className="text-sm text-stone-600 mt-2 max-w-xl">
              Prepared fresh to order in our open kitchen. Select dishes below to build your Dine-In, Takeaway, or Delivery order.
            </p>
          </div>

          {/* Search Bar */}
          <div className="w-full md:w-72 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes or ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#B58938]/30 focus:border-[#B58938]"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-stone-200/80">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0D0E12] text-[#DFBF70] shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-[#B58938]/50'
                }`}
              >
                {cat === 'ALL' ? 'All Courses' : cat}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded border-stone-300 text-[#B58938] focus:ring-[#B58938] accent-[#B58938]"
            />
            <span>Available dishes only</span>
          </label>
        </div>

        {/* Menu Grid */}
        {menuLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="h-80 rounded-2xl bg-stone-200/60 animate-pulse border border-stone-200"
              />
            ))}
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-stone-200">
            <UtensilsCrossed className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-display text-2xl font-semibold text-stone-800">
              No dishes match your selection
            </h3>
            <p className="text-xs text-stone-500 mt-1 mb-4">
              Try clearing your filter or ensure the Menu Service is running.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setOnlyAvailable(false);
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-[#0D0E12] text-[#DFBF70] text-xs font-semibold cursor-pointer"
            >
              Reset Menu Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredMenu.map((item) => {
              const isAvailable = item.availabilityStatus === 'AVAILABLE';
              return (
                <div
                  key={item.id}
                  className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#B58938]/50 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-48 bg-stone-900 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        !isAvailable ? 'grayscale opacity-65' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider text-amber-100 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full border border-amber-300/30">
                      {item.category}
                    </span>

                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isAvailable
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                          : 'bg-red-950/80 text-red-300 border border-red-500/40'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isAvailable ? 'bg-emerald-400' : 'bg-red-400'
                        }`}
                      />
                      {isAvailable ? 'Available' : 'Sold Out'}
                    </span>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <h3 className="font-display text-xl font-bold text-white leading-tight line-clamp-1">
                        {item.name}
                      </h3>
                      <span className="text-sm font-bold text-[#F5EBCD] bg-black/60 px-2.5 py-0.5 rounded-full border border-[#B58938]/40 ml-2 flex-shrink-0">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-2 mb-4">
                      {item.description || 'Crafted fresh to order by our executive culinary team.'}
                    </p>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <Link
                        to={isAuthenticated && user?.role === 'CUSTOMER' ? `/customer/menu/${item.id}` : '/login'}
                        className="text-[11px] font-semibold text-stone-500 hover:text-[#936C24] transition-colors"
                      >
                        View Dish →
                      </Link>

                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleAddToSelection(item)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          isAvailable
                            ? 'bg-[#0D0E12] text-[#DFBF70] hover:bg-[#B58938] hover:text-[#0D0E12]'
                            : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isAvailable ? 'Add to Order' : 'Unavailable'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================== 4. THREE SERVICE MODES ==================== */}
      <section id="dining-experiences" className="py-20 bg-[#0D0E12] text-white border-y border-[#B58938]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#DFBF70]">
              Tailored Hospitality
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FAF8F4] mt-2">
              Three Ways to Experience Aurelia
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-3 leading-relaxed">
              Whether seated in our chandelier dining room, picking up an express gourmet parcel, or dining at home—every order includes custom kitchen &amp; allergy notes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: UtensilsCrossed,
                tag: 'Tables #1 – #25',
                title: 'Dine-In Table Service',
                desc: 'Select your exact dining table at checkout, attach dietary preferences, and follow every stage from Placed to Served live.',
              },
              {
                icon: ShoppingBag,
                tag: 'Express Counter',
                title: 'Artisanal Takeaway',
                desc: 'Order ahead straight to our kitchen line and collect piping-hot courses sealed in insulated eco-luxury packaging.',
              },
              {
                icon: Truck,
                tag: 'White-Glove Dispatch',
                title: 'Curated Home Delivery',
                desc: 'Experience five-star presentation at your residence with real-time kitchen pacing and temperature-monitored dispatch.',
              },
            ].map((mode, idx) => {
              const Icon = mode.icon;
              return (
                <div
                  key={idx}
                  className="p-7 rounded-3xl bg-[#161820] border border-white/10 hover:border-[#DFBF70]/50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#B58938]/15 border border-[#DFBF70]/30 flex items-center justify-center text-[#DFBF70] group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#DFBF70] bg-[#B58938]/10 px-3 py-1 rounded-full border border-[#B58938]/30">
                      {mode.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-white mb-2">
                    {mode.title}
                  </h3>
                  <p className="text-xs text-stone-400 leading-relaxed mb-5">
                    {mode.desc}
                  </p>
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBF70] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Start {mode.title.split(' ')[0]} Order</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 5. CHEF'S PHILOSOPHY & ATELIER ==================== */}
      <section id="chefs-story" className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-stone-200 aspect-[4/3] bg-stone-900">
              <img
                src={CHEF_IMAGE}
                alt="Executive Chef at Maison Aurelia"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-6 -right-6 bg-[#0D0E12] text-white p-5 rounded-2xl shadow-xl border border-[#DFBF70]/40 max-w-xs">
              <div className="flex items-center gap-2 text-[#DFBF70] text-xs font-bold uppercase tracking-wider mb-1">
                <ChefHat className="w-4 h-4" />
                <span>Chef's Brigade</span>
              </div>
              <p className="font-display text-lg italic text-[#FAF8F4]">
                “Fire, saffron, and timing—perfected for every table.”
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#936C24]">
              The Culinary Atelier
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-stone-900 leading-tight">
              Crafted Over Live Fire &amp; Synchronized Kitchen Stations
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              At Maison Aurelia, heirloom spices meet precision kitchen choreography. Every dish is prepared only when your ticket fires—ensuring aromatics, crispness, and plating arrive together at peak temperature.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-stone-200">
                <span className="font-display text-3xl font-bold text-[#936C24] block">
                  25+
                </span>
                <span className="text-[11px] text-stone-500 font-medium">
                  Grand Dining Tables
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-stone-200">
                <span className="font-display text-3xl font-bold text-[#936C24] block">
                  4.9★
                </span>
                <span className="text-[11px] text-stone-500 font-medium">
                  Guest Rating
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-stone-200">
                <span className="font-display text-3xl font-bold text-[#936C24] block">
                  Live
                </span>
                <span className="text-[11px] text-stone-500 font-medium">
                  Kitchen Status Sync
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 6. PRIVATE DINING & GUEST ACCLAIM ==================== */}
      <section id="private-salons" className="py-20 bg-[#F3EEE5] border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Private Salon Banner */}
          <div className="rounded-3xl overflow-hidden bg-[#0D0E12] text-white grid grid-cols-1 lg:grid-cols-12 shadow-xl border border-[#B58938]/30">
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-[#DFBF70] text-[11px] font-semibold uppercase tracking-[0.2em] mb-3">
                <Wine className="w-4 h-4" />
                <span>Private Salons &amp; Celebrations</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mb-4">
                Host Unforgettable Evenings in The Aurelia Salon
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-6">
                Reserve intimate chef-table seatings, executive dinners, or milestone celebrations for up to 24 guests with bespoke tasting menus and dedicated table service.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReservationSubmitted(null);
                    setShowReserveModal(true);
                  }}
                  className="px-6 py-3 rounded-full bg-[#DFBF70] hover:bg-[#B58938] text-[#0D0E12] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Request Private Table
                </button>
                <Link
                  to="/login"
                  className="px-6 py-3 rounded-full border border-white/25 text-white hover:bg-white/10 font-semibold text-xs uppercase tracking-wider transition-all"
                >
                  Guest &amp; Staff Portal
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 min-h-[280px] relative">
              <img
                src={SALON_IMAGE}
                alt="Private Dining Salon"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <div className="text-center mb-10">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#936C24]">
                Guest Acclaim
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 mt-1">
                Words From Our Patrons
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {GUEST_REVIEWS.map((rev, i) => (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#B58938] mb-3">
                      {[...Array(rev.rating)].map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-[#B58938]" />
                      ))}
                    </div>
                    <p className="font-display text-lg italic text-stone-800 leading-relaxed">
                      “{rev.quote}”
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-stone-100">
                    <span className="text-xs font-bold text-stone-900 block">
                      {rev.name}
                    </span>
                    <span className="text-[11px] text-stone-500">{rev.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 7. LUXURY FOOTER ==================== */}
      <footer className="bg-[#0D0E12] text-stone-300 border-t border-[#B58938]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <div className="font-display text-2xl font-bold tracking-wider text-white">
              MAISON <span className="text-[#DFBF70]">AURELIA</span>
            </div>
            <p className="text-stone-400 max-w-md leading-relaxed">
              Five-star dining powered by Spring Boot Microservices, Eureka Service Discovery, Spring Cloud API Gateway, JWT Security, and PostgreSQL.
            </p>
            <div className="flex items-center gap-4 pt-2 text-stone-400">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#DFBF70]" /> +91 (040) 5550-1998
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#DFBF70]" /> Grand Boulevard
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#DFBF70]">
              Guest Access
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#signature-menu" className="hover:text-white transition-colors">
                  Signature Menu
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Guest Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Create Guest Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#DFBF70]">
              Hospitality &amp; SOA
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/login" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#DFBF70]" /> Kitchen Display (Staff)
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#DFBF70]" /> Executive Admin
                </Link>
              </li>
              <li>
                <a
                  href="http://localhost:8080/swagger-ui.html"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#DFBF70]" /> Gateway Swagger UI
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-stone-500">
          © {new Date().getFullYear()} Maison Aurelia Five-Star Culinary House. All rights reserved.
        </div>
      </footer>

      {/* ==================== FLOATING CART / SELECTION BAR ==================== */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl bg-[#0D0E12]/95 backdrop-blur-md text-white px-5 py-3.5 rounded-2xl border border-[#DFBF70]/50 shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#B58938]/20 border border-[#DFBF70]/40 flex items-center justify-center text-[#DFBF70]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">
                {itemCount} {itemCount === 1 ? 'Dish' : 'Dishes'} Selected
              </span>
              <span className="text-[11px] text-[#DFBF70] font-mono">
                Total: {formatCurrency(cartTotal)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProceedToCheckout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#DFBF70] to-[#B58938] text-[#0D0E12] font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
          >
            <span>{isAuthenticated ? 'Proceed to Checkout' : 'Sign In & Order'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ==================== TABLE RESERVATION MODAL ==================== */}
      {showReserveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#FAF8F4] rounded-3xl border border-[#B58938]/40 shadow-2xl overflow-hidden">
            <div className="bg-[#0D0E12] px-6 py-5 flex items-center justify-between border-b border-[#B58938]/30">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#DFBF70] font-semibold">
                  Concierge Desk
                </span>
                <h3 className="font-display text-2xl font-semibold text-white">
                  Reserve Your Table
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReserveModal(false)}
                className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reservationSubmitted ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="font-display text-3xl font-semibold text-stone-900">
                  Table Confirmed
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Reservation <span className="font-mono font-bold text-[#936C24]">{reservationSubmitted.code}</span> for{' '}
                  <strong>{reservationSubmitted.guests} guests</strong> on{' '}
                  <strong>{reservationSubmitted.date}</strong> at{' '}
                  <strong>{reservationSubmitted.time}</strong> ({reservationSubmitted.salon}).
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReserveModal(false);
                      navigate(isAuthenticated ? '/customer/menu' : '/register');
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#0D0E12] text-[#DFBF70] text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Pre-Select Dishes
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReserveModal(false)}
                    className="px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReservationSubmit} className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Guest Name</label>
                    <input
                      type="text"
                      required
                      value={reserveForm.guestName}
                      onChange={(e) => setReserveForm({ ...reserveForm, guestName: e.target.value })}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={reserveForm.email}
                      onChange={(e) => setReserveForm({ ...reserveForm, email: e.target.value })}
                      placeholder="guest@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Date</label>
                    <input
                      type="date"
                      required
                      value={reserveForm.date}
                      onChange={(e) => setReserveForm({ ...reserveForm, date: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Time</label>
                    <input
                      type="time"
                      required
                      value={reserveForm.time}
                      onChange={(e) => setReserveForm({ ...reserveForm, time: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Guests</label>
                    <select
                      value={reserveForm.guests}
                      onChange={(e) => setReserveForm({ ...reserveForm, guests: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                    >
                      {[2, 4, 6, 8, 10, 12].map((g) => (
                        <option key={g} value={g}>
                          {g} Guests
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Salon Preference</label>
                  <select
                    value={reserveForm.salon}
                    onChange={(e) => setReserveForm({ ...reserveForm, salon: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                  >
                    <option>Main Grand Dining Room</option>
                    <option>The Chef's Hearth Counter</option>
                    <option>Private Aurelia Salon</option>
                    <option>Garden Terrace</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Special Occasion / Dietary Notes</label>
                  <textarea
                    rows={2}
                    value={reserveForm.notes}
                    onChange={(e) => setReserveForm({ ...reserveForm, notes: e.target.value })}
                    placeholder="Anniversary, nut allergy, window seating..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-[#B58938]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-gradient-to-r from-[#C2933C] to-[#936C24] text-[#0D0E12] font-bold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
                >
                  Confirm Table Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
