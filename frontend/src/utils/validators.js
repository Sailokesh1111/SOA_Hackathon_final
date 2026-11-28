export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPassword = (password) => {
  // At least 8 characters
  return typeof password === 'string' && password.length >= 8;
};

export const checkPasswordCriteria = (password) => {
  const p = password || '';
  return {
    minLength: p.length >= 8,
    hasUpper: /[A-Z]/.test(p),
    hasNumber: /[0-9]/.test(p),
    hasSpecial: /[^A-Za-z0-9]/.test(p),
  };
};

export const getPasswordStrength = (password) => {
  if (!password) {
    return { score: 0, label: 'None', color: 'text-slate-400', barClass: 'bg-slate-200', percent: '0%' };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { score, label: 'Weak', color: 'text-red-600', barClass: 'bg-red-500', percent: '33%' };
  if (score <= 4) return { score, label: 'Fair', color: 'text-amber-600', barClass: 'bg-amber-500', percent: '66%' };
  return { score, label: 'Strong', color: 'text-emerald-600', barClass: 'bg-emerald-500', percent: '100%' };
};

