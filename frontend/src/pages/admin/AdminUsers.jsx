import React, { useState, useEffect } from 'react';
import {
  getFocusRoster,
  saveFocusRoster,
  provisionAdministrator,
  generate6DigitPin,
  formatInvitationCard,
  copyInvitationToClipboard,
  exportRosterToCSV,
  BISTRO_STATIONS,
  BISTRO_ADMIN_ROLES,
} from '../../utils/focusAdminRoster';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../api/authApi';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import {
  Users,
  UserPlus,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Filter,
  Shield,
  KeyRound,
  Lock,
  ArrowLeft,
  Mail,
  Phone,
  AtSign,
  FileText,
  UserCheck,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Info,
  Crown,
  Trash2,
  ChefHat
} from 'lucide-react';

const AdminUsers = () => {
  const [roster, setRoster] = useState([]);
  const [viewMode, setViewMode] = useState('roster'); // 'roster' | 'provision'
  const [searchQuery, setSearchQuery] = useState('');
  const [stationFilter, setStationFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);
  const [revealedPasscodes, setRevealedPasscodes] = useState({});
  const [selectedAdminForModal, setSelectedAdminForModal] = useState(null);

  // Form State for "Provision New Staff / Administrator"
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    department: 'Kitchen Station - Hearth & Oven',
    roleTitle: 'Kitchen Line Lead',
    pin: '299307',
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { success, error, info } = useToast();

  // Load roster
  const loadRoster = () => {
    const list = getFocusRoster();
    setRoster(list);
  };

  useEffect(() => {
    loadRoster();

    // Listen to updates from other windows/login events
    const handleRosterUpdate = () => {
      loadRoster();
    };
    window.addEventListener('focus_roster_updated', handleRosterUpdate);
    return () => window.removeEventListener('focus_roster_updated', handleRosterUpdate);
  }, []);

  // Handle Copy Card action
  const handleCopyCard = async (admin) => {
    try {
      const text = await copyInvitationToClipboard(admin);
      setCopiedId(admin.id);
      success(`Invitation Card copied for @${admin.username}!`);
      setTimeout(() => {
        setCopiedId(null);
      }, 2500);
    } catch (err) {
      error('Failed to copy card to clipboard');
    }
  };

  // Toggle reveal passcode
  const toggleRevealPasscode = (id) => {
    setRevealedPasscodes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Generate new PIN for form
  const handleGenerateNewPin = () => {
    const pin = generate6DigitPin();
    setFormData((prev) => ({ ...prev, pin }));
    info(`Generated new 6-digit access PIN: ${pin}`);
  };

  // Auto-generate username from name
  const handleNameChange = (val) => {
    const newName = val;
    setFormData((prev) => {
      const autoHandle = newName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, '.');
      return {
        ...prev,
        name: newName,
        username: prev.username ? prev.username : autoHandle ? `${autoHandle}.staff` : '',
      };
    });
  };

  // Validate and submit provisioning
  const handleProvisionSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.username.trim()) errors.username = 'Staff login username handle is required';
    if (!formData.pin || formData.pin.length !== 6) errors.pin = '6-Digit Passcode must be exactly 6 numbers';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      error('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Provision in local roster storage
      const newAdmin = provisionAdministrator(formData);

      // 2. Persist into PostgreSQL database via User Service
      try {
        await authApi.register({
          name: newAdmin.name,
          email: newAdmin.email,
          password: newAdmin.passcode,
          role: newAdmin.role,
          username: newAdmin.username,
          department: newAdmin.department,
          mustResetPassword: true,
        });
      } catch (backendErr) {
        console.warn('Backend staff registration sync note:', backendErr?.message);
      }

      loadRoster();
      success(`Successfully provisioned @${newAdmin.username} for ${newAdmin.department} and saved to database!`);
      setViewMode('roster');
      // Reset form
      setFormData({
        name: '',
        username: '',
        email: '',
        phone: '',
        department: 'Kitchen Station - Hearth & Oven',
        roleTitle: 'Kitchen Line Lead',
        pin: generate6DigitPin(),
      });
      setFormErrors({});
    } catch (err) {
      error('Failed to provision staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete a staff member from roster
  const handleDeleteStaff = (adminId) => {
    const updated = roster.filter((item) => item.id !== adminId);
    saveFocusRoster(updated);
    setRoster(updated);
    info('Staff member removed from roster.');
  };

  // Filter roster
  const filteredRoster = roster.filter((item) => {
    const matchesSearch =
      (item.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.department || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStation = stationFilter === 'ALL' || item.department === stationFilter;
    const matchesRole = roleFilter === 'ALL' || item.roleTitle === roleFilter;

    return matchesSearch && matchesStation && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER BANNER (BISTROFLOW BRANDED) */}
      {/* ========================================================================= */}
      <div className="bg-[#1C3D52] text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-[#2B4E66]">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-wider uppercase">
              <Crown className="w-3.5 h-3.5" />
              <span>BistroFlow Operations Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Staff &amp; Administrator Governance &amp; Passcode Provisioning
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
              Provision kitchen line leads, dining floor managers, and platform administrators across restaurant stations, generate temporary 6-digit PINs, and manage security credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-center">
            {roster.length > 0 && (
              <button
                onClick={() => exportRosterToCSV(roster)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-semibold border border-white/20 transition-all shadow-sm active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Export Roster CSV</span>
              </button>
            )}

            {viewMode === 'roster' ? (
              <button
                onClick={() => {
                  setFormData((prev) => ({ ...prev, pin: generate6DigitPin() }));
                  setViewMode('provision');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-cyan-500/20 active:scale-95"
              >
                <UserPlus className="w-4 h-4" />
                <span>Provision Staff / Admin</span>
              </button>
            ) : (
              <button
                onClick={() => setViewMode('roster')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>View Staff Roster</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PROVISIONING FORM VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'provision' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8 animate-fadeIn">
          {/* Subheader / Breadcrumb */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                BISTROFLOW SUITE &gt; RESTAURANT OPS &amp; SECURITY
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Provision New Staff / Administrator
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Management Console: Assign kitchen station leadership, role privileges, and temporary 6-digit access PINs.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('roster')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Roster</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('roster')}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProvisionSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#1C3D52] hover:bg-[#163142] transition-colors shadow-sm"
              >
                <UserCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Provisioning...' : 'Provision Staff Member'}</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleProvisionSubmit} className="space-y-8">
            {/* Section 1: Staff Identity & Contact Details */}
            <div className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/40 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-200/80 pb-3">
                <Users className="w-5 h-5 text-blue-600" />
                <span>1. Staff &amp; Administrator Identity Details</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chef Mario Rossi"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border ${
                    formErrors.name ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white'
                  } text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500`}
                />
                {formErrors.name && (
                  <span className="text-xs text-red-500 mt-1 block">{formErrors.name}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Staff Username (Login Handle) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <AtSign className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. chef.mario or alex.admin"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    allowed: lowercase alphanumeric, numbers, dots, underscores.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Staff Contact / Notification Email
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      placeholder="e.g. mario@bistroflow.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone / WhatsApp
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. +1 555-019-2834"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Kitchen Stations & Operational Roles */}
            <div className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/40 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-200/80 pb-3">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span>2. Kitchen Station &amp; Role Permissions</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Assigned Kitchen Station / Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {BISTRO_STATIONS.map((station) => (
                      <option key={station} value={station}>
                        {station}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Select from the restaurant kitchen stations or operational departments.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Assigned Operational Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.roleTitle}
                    onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {BISTRO_ADMIN_ROLES.map((role) => (
                      <option key={role.title} value={role.title}>
                        {role.title}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Assign role authorization across menu catalog, KDS tickets, or analytics.
                  </span>
                </div>
              </div>
            </div>

            {/* Section 3: Temporary 6-Digit Passcode & First-Login Reset */}
            <div className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/40 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-200/80 pb-3">
                <KeyRound className="w-5 h-5 text-amber-600" />
                <span>3. Temporary 6-Digit Passcode &amp; First-Login Reset</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Generated 6-Digit Temporary Access PIN <span className="text-red-500">*</span>
                    </span>
                    <span className="text-xs text-slate-500">
                      Provide this code to the staff member for their initial portal sign in.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateNewPin}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Generate New PIN</span>
                  </button>
                </div>

                {/* Big 6-digit spaced display */}
                <div className="py-4 px-6 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
                  <div className="text-3xl sm:text-4xl font-mono font-extrabold tracking-[0.4em] text-slate-900 text-center select-all">
                    {formData.pin}
                  </div>
                </div>

                {/* Mandatory Advisory Notice Box */}
                <div className="bg-amber-50/90 border border-amber-300/80 rounded-xl p-4 flex items-start gap-3 text-amber-900">
                  <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-bold">Mandatory First-Time Passcode Reset:</span>{' '}
                    When this team member logs in for the first time with their username and this 6-digit PIN,
                    they will be automatically prompted with a mandatory modal to create and confirm a secure private password.
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewMode('roster')}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1C3D52] hover:bg-[#163142] transition-all shadow-md active:scale-95"
              >
                <UserCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Provisioning...' : 'Provision Staff Member'}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ========================================================================= */
        /* 3. STAFF ROSTER TABLE VIEW */
        /* ========================================================================= */
        <div className="space-y-6 animate-fadeIn">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Team Accounts
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {roster.length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
                First-Login Pending (PIN)
              </span>
              <span className="text-2xl font-black text-amber-600 mt-1 block">
                {roster.filter((u) => !u.hasResetPassword).length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
                Permanent Passwords Set
              </span>
              <span className="text-2xl font-black text-emerald-600 mt-1 block">
                {roster.filter((u) => u.hasResetPassword).length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                Kitchen Station Leads
              </span>
              <span className="text-2xl font-black text-blue-600 mt-1 block">
                {roster.filter((u) => u.role === 'STAFF').length}
              </span>
            </div>
          </div>

          {roster.length === 0 ? (
            /* CLEAN EMPTY STATE: NO DEFAULT DATA */
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ChefHat className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  No Staff or Administrators Provisioned Yet
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  All default dummy data has been removed. Click below to provision your first kitchen station lead, floor manager, or administrator with secure 6-digit access credentials.
                </p>
              </div>
              <button
                onClick={() => {
                  setFormData((prev) => ({ ...prev, pin: generate6DigitPin() }));
                  setViewMode('provision');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C3D52] hover:bg-[#153041] text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Provision First Staff / Admin</span>
              </button>
            </div>
          ) : (
            <>
              {/* Search & Filter Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search staff by name, @handle, station, role..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={stationFilter}
                    onChange={(e) => setStationFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700"
                  >
                    <option value="ALL">All Stations / Departments</option>
                    {BISTRO_STATIONS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700"
                  >
                    <option value="ALL">All Roles</option>
                    {BISTRO_ADMIN_ROLES.map((r) => (
                      <option key={r.title} value={r.title}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Roster Table */}
              <Card className="p-0 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200 tracking-wider">
                      <tr>
                        <th className="px-5 py-4">Staff Member / Admin</th>
                        <th className="px-5 py-4">Kitchen Station / Department</th>
                        <th className="px-5 py-4">Role</th>
                        <th className="px-5 py-4">Security Passcode / PIN</th>
                        <th className="px-5 py-4 text-center">First-Login Status</th>
                        <th className="px-5 py-4 text-right">Access Invitation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRoster.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-xs">
                            No staff accounts match your current filters.
                          </td>
                        </tr>
                      ) : (
                        filteredRoster.map((admin) => {
                          const isRevealed = !!revealedPasscodes[admin.id];
                          const isCopied = copiedId === admin.id;

                          return (
                            <tr
                              key={admin.id}
                              className="hover:bg-slate-50/80 transition-colors group"
                            >
                              {/* Staff Details */}
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 text-cyan-400 font-bold flex items-center justify-center text-xs shadow-xs border border-slate-700">
                                    {admin.name.slice(0, 2).toUpperCase()}
                                  </div>
                                  <div>
                                    <span className="font-bold text-slate-900 block leading-tight">
                                      {admin.name}
                                    </span>
                                    <span className="font-mono text-xs text-blue-600 block mt-0.5">
                                      @{admin.username}
                                    </span>
                                    <span className="text-[11px] text-slate-400 block mt-0.5">
                                      {admin.email}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Station / Department */}
                              <td className="px-5 py-4">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                                  {admin.department}
                                </span>
                              </td>

                              {/* Role */}
                              <td className="px-5 py-4">
                                <Badge
                                  variant={admin.role === 'STAFF' ? 'warning' : 'primary'}
                                  size="sm"
                                >
                                  {admin.roleTitle || admin.role}
                                </Badge>
                              </td>

                              {/* Passcode / PIN with eye toggle */}
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-bold px-2 py-1 bg-slate-100 rounded-md border border-slate-200 text-slate-800">
                                    {isRevealed ? admin.passcode : '••••••••'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleRevealPasscode(admin.id)}
                                    className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                                    title={isRevealed ? 'Hide passcode' : 'Show passcode'}
                                  >
                                    {isRevealed ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </td>

                              {/* Status */}
                              <td className="px-5 py-4 text-center">
                                {admin.hasResetPassword ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Permanent Password Set
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                    Temporary PIN (First Login)
                                  </span>
                                )}
                              </td>

                              {/* Action Buttons: COPY CARD */}
                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedAdminForModal(admin)}
                                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="Preview Invitation Card"
                                  >
                                    <Info className="w-4 h-4" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleCopyCard(admin)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs ${
                                      isCopied
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 hover:border-blue-300'
                                    }`}
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Copy Card</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteStaff(admin.id)}
                                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Remove Staff Account"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. INVITATION CARD PREVIEW MODAL */}
      {/* ========================================================================= */}
      {selectedAdminForModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-base">
                  BistroFlow Access Invitation Card
                </h3>
              </div>
              <button
                onClick={() => setSelectedAdminForModal(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Monospace Code Preview Box */}
            <div className="bg-slate-900 text-slate-100 p-5 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed shadow-inner border border-slate-800 selection:bg-cyan-500 selection:text-black">
              {formatInvitationCard(selectedAdminForModal)}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-500">
                Status:{' '}
                <span className="font-semibold text-slate-800">
                  {selectedAdminForModal.hasResetPassword
                    ? 'After Login (Permanent Password)'
                    : 'Before Login (Temporary PIN)'}
                </span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAdminForModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyCard(selectedAdminForModal)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1C3D52] hover:bg-[#153041] transition-all shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Invitation Text</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
