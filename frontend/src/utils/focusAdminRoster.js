// Utilities and state management for BistroFlow Staff & Admin Governance & Passcode Provisioning

export const BISTRO_STATIONS = [
  'Kitchen Station - Hearth & Oven',
  'Kitchen Station - Grill & Line',
  'Kitchen Station - Cold Prep & Pantry',
  'Bar & Beverage Operations',
  'Dining Floor & Front of House',
  'Store & Inventory Procurement',
  'Restaurant Operations & Management',
  'Executive Administration',
];

export const BISTRO_ADMIN_ROLES = [
  { title: 'Full Administrator', systemRole: 'ADMIN', desc: 'Can manage all operations, menu catalog, staff roster, and analytics.' },
  { title: 'Kitchen Line Lead', systemRole: 'STAFF', desc: 'Can manage kitchen display system, bump cook tickets, and station pacing.' },
  { title: 'Station Chef', systemRole: 'STAFF', desc: 'Can prepare assigned tickets, update station items, and mark ready.' },
  { title: 'Dining Floor Manager', systemRole: 'ADMIN', desc: 'Can oversee table service, customer orders, and dining room turnover.' },
  { title: 'Staff Supervisor', systemRole: 'STAFF', desc: 'Can supervise kitchen stations, staff orders, and preparation queues.' },
];

const ROSTER_STORAGE_KEY = 'bistro_staff_roster';

export const generate6DigitPin = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const getFocusRoster = () => {
  try {
    // Purge any legacy university mock data from previous runs
    const legacy = localStorage.getItem('focus_admin_roster');
    if (legacy && (legacy.includes('lohithvarma.cse') || legacy.includes('KL FOCUS'))) {
      localStorage.removeItem('focus_admin_roster');
    }

    const raw = localStorage.getItem(ROSTER_STORAGE_KEY);
    if (!raw) {
      // Clean start: NO DEFAULT DUMMY DATA!
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    // Filter out any legacy sample data if present
    const cleaned = parsed.filter(
      (item) => item.username && !item.username.includes('.cse') && !item.email?.includes('kluniversity')
    );
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch (e) {
    console.error('Error loading staff roster:', e);
    return [];
  }
};

export const saveFocusRoster = (roster) => {
  try {
    localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(roster));
    window.dispatchEvent(new CustomEvent('focus_roster_updated', { detail: roster }));
  } catch (e) {
    console.error('Error saving staff roster:', e);
  }
};

export const provisionAdministrator = (adminData) => {
  const currentRoster = getFocusRoster();
  const newPin = adminData.pin || generate6DigitPin();
  const matchedRole = BISTRO_ADMIN_ROLES.find((r) => r.title === adminData.roleTitle) || BISTRO_ADMIN_ROLES[0];

  const newAdmin = {
    id: `staff-${Date.now().toString().slice(-4)}`,
    name: adminData.name.trim(),
    username: adminData.username.trim().toLowerCase().replace(/\s+/g, '.'),
    email: adminData.email ? adminData.email.trim().toLowerCase() : `${adminData.username.trim().toLowerCase()}@bistroflow.com`,
    phone: adminData.phone ? adminData.phone.trim() : '',
    department: adminData.department || 'Kitchen Station - Hearth & Oven',
    role: matchedRole.systemRole,
    roleTitle: adminData.roleTitle || 'Full Administrator',
    passcode: newPin,
    temporaryPin: newPin,
    hasResetPassword: false,
    mustResetPassword: true,
    createdAt: new Date().toISOString().split('T')[0],
  };

  const updatedRoster = [newAdmin, ...currentRoster];
  saveFocusRoster(updatedRoster);
  return newAdmin;
};

export const updateAdminPassword = (usernameOrId, newPassword) => {
  const currentRoster = getFocusRoster();
  const lookup = String(usernameOrId).toLowerCase().trim();

  let updatedAdmin = null;
  const updatedRoster = currentRoster.map((item) => {
    if (
      String(item.id).toLowerCase() === lookup ||
      String(item.username).toLowerCase() === lookup ||
      String(item.email).toLowerCase() === lookup
    ) {
      updatedAdmin = {
        ...item,
        passcode: newPassword,
        hasResetPassword: true,
        mustResetPassword: false,
      };
      return updatedAdmin;
    }
    return item;
  });

  if (updatedAdmin) {
    saveFocusRoster(updatedRoster);
  }
  return updatedAdmin;
};

export const formatInvitationCard = (admin) => {
  if (!admin) return '';
  const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : 'http://localhost:5173/login';

  return `BISTROFLOW STAFF & ADMIN ACCESS INVITATION
-----------------------------------------
Admin Portal: ${portalUrl}
Username / Login: ${admin.username}
Temporary 6-Digit Passcode: ${admin.passcode}

Note: On your first login, you will be prompted to set a secure personal password.
Station / Department: ${admin.department}
Role: ${admin.roleTitle || 'Full Administrator'}`;
};

export const copyInvitationToClipboard = async (admin) => {
  const text = formatInvitationCard(admin);
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return text;
    }
  } catch (err) {
    console.warn('Clipboard API error, attempting fallback:', err);
  }

  // Fallback for browsers / non-HTTPS / iframe environments
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (successful) return text;
  } catch (err) {
    console.error('Fallback copy failed', err);
  }
  return text;
};

export const exportRosterToCSV = (roster) => {
  if (!roster || roster.length === 0) return;
  const headers = ['Full Name', 'Username', 'Email', 'Phone', 'Station/Department', 'Role', 'Status', 'Passcode'];
  const rows = roster.map((item) => [
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.username.replace(/"/g, '""')}"`,
    `"${item.email.replace(/"/g, '""')}"`,
    `"${item.phone || ''}"`,
    `"${item.department.replace(/"/g, '""')}"`,
    `"${item.roleTitle.replace(/"/g, '""')}"`,
    `"${item.hasResetPassword ? 'Permanent Password Set' : 'Temporary PIN (Pending Reset)'}"`,
    `"${(item.passcode || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `bistroflow_staff_roster_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Aliases for backwards compatibility with any remaining imports
export const FOCUS_WINGS = BISTRO_STATIONS;
export const FOCUS_ADMIN_ROLES = BISTRO_ADMIN_ROLES;
