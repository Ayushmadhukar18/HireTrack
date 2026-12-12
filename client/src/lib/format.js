import { differenceInCalendarDays, format, formatDistanceToNowStrict, isValid, parseISO } from 'date-fns';

const toDate = (value) => (value instanceof Date ? value : value ? parseISO(value) : null);

export function formatDate(value, pattern = 'MMM d, yyyy') {
  const date = toDate(value);
  return date && isValid(date) ? format(date, pattern) : '—';
}

export function timeAgo(value) {
  const date = toDate(value);
  return date && isValid(date) ? `${formatDistanceToNowStrict(date)} ago` : '';
}

/** "Today", "Tomorrow", "In 3 days", "2 days overdue". */
export function relativeDay(value) {
  const date = toDate(value);
  if (!date || !isValid(date)) return '';
  const diff = differenceInCalendarDays(date, new Date());
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return diff > 0 ? `In ${diff} days` : `${Math.abs(diff)} days overdue`;
}

export const isOverdue = (value) => {
  const date = toDate(value);
  return Boolean(date) && differenceInCalendarDays(date, new Date()) < 0;
};

/** Value for an <input type="date">. */
export const toDateInput = (value) => {
  const date = toDate(value);
  return date && isValid(date) ? format(date, 'yyyy-MM-dd') : '';
};

export function formatSalary(min, max, currency = 'USD') {
  if (min == null && max == null) return null;
  const fmt = (n) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      notation: 'compact',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(n);
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  return min != null ? `From ${fmt(min)}` : `Up to ${fmt(max)}`;
}

/** Stable pastel gradient for a company's avatar. */
const GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-sky-500 to-cyan-400',
  'from-emerald-500 to-teal-400',
  'from-amber-500 to-orange-400',
  'from-rose-500 to-pink-500',
  'from-fuchsia-500 to-purple-500',
  'from-blue-600 to-indigo-400',
  'from-lime-500 to-green-500',
];
export function avatarGradient(name = '') {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
}

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';
