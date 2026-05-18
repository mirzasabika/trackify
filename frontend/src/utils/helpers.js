import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';

// ─── Currency ───────────────────────────────────────────────
export const fmt = (n, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', {
    style:                 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(n ?? 0);

export const fmtShort = (n) => {
  const abs = Math.abs(n ?? 0);
  const sign = n < 0 ? '-' : '';
  if (abs >= 10_00_000)  return `${sign}₹${(abs / 10_00_000).toFixed(1)}Cr`;
  if (abs >= 1_00_000)   return `${sign}₹${(abs / 1_00_000).toFixed(1)}L`;
  if (abs >= 1_000)      return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₹${abs}`;
};

// ─── Dates ──────────────────────────────────────────────────
export const fmtDate = (d) =>
  format(typeof d === 'string' ? parseISO(d) : d, 'd MMM yyyy');

export const fmtMonth = (d) =>
  format(typeof d === 'string' ? parseISO(d + '-01') : d, 'MMM yyyy');

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const currentMonth = () => new Date().toISOString().slice(0, 7);

// ─── Categories ─────────────────────────────────────────────
export const CATEGORIES = [
  'Food & Dining', 'Transport', 'Shopping', 'Entertainment',
  'Health', 'Utilities', 'Housing', 'Salary', 'Freelance',
  'Investment', 'Education', 'Travel', 'Other',
];

export const CAT_ICONS = {
  'Food & Dining': '🍽️', 'Transport': '🚗',  'Shopping': '🛍️',
  'Entertainment': '🎬',  'Health': '💊',      'Utilities': '⚡',
  'Housing': '🏠',         'Salary': '💰',      'Freelance': '💻',
  'Investment': '📈',      'Education': '📚',   'Travel': '✈️',
  'Other': '💳',
};

export const CAT_COLORS = [
  '#10b981','#3b82f6','#f59e0b','#a855f7','#ef4444',
  '#06b6d4','#f97316','#22c55e','#6366f1','#ec4899',
  '#14b8a6','#f43f5e','#8b5cf6',
];

export const getCatColor = (cat) => {
  const idx = CATEGORIES.indexOf(cat);
  return CAT_COLORS[idx % CAT_COLORS.length] ?? '#64748b';
};

// ─── Export ─────────────────────────────────────────────────
export const exportCSV = (transactions, filename = 'trackify-export') => {
  const header = 'Date,Category,Type,Amount,Note';
  const rows   = transactions.map(
    t => `${t.date},${t.category},${t.type},${t.amount},"${t.note || ''}"`
  );
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `${filename}-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

// ─── Misc ───────────────────────────────────────────────────
export const pct = (part, total) =>
  total ? Math.round((part / total) * 100) : 0;

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

export const initials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
