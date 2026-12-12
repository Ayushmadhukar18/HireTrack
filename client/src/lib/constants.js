import { Bookmark, CircleCheck, CircleX, MessagesSquare, Send } from 'lucide-react';

/** Pipeline stages, in board order. Mirrors server/src/constants.js. */
export const STATUSES = [
  {
    value: 'wishlist',
    label: 'Wishlist',
    description: 'Roles you plan to apply for',
    icon: Bookmark,
    dot: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
    accent: 'from-sky-500/15',
    color: '#0ea5e9',
  },
  {
    value: 'applied',
    label: 'Applied',
    description: 'Waiting to hear back',
    icon: Send,
    dot: 'bg-indigo-500',
    badge:
      'bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20',
    accent: 'from-indigo-500/15',
    color: '#6366f1',
  },
  {
    value: 'interview',
    label: 'Interview',
    description: 'In the interview process',
    icon: MessagesSquare,
    dot: 'bg-amber-500',
    badge:
      'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
    accent: 'from-amber-500/15',
    color: '#f59e0b',
  },
  {
    value: 'offer',
    label: 'Offer',
    description: 'Offers on the table',
    icon: CircleCheck,
    dot: 'bg-emerald-500',
    badge:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
    accent: 'from-emerald-500/15',
    color: '#10b981',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    description: 'Closed applications',
    icon: CircleX,
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
    accent: 'from-rose-500/15',
    color: '#f43f5e',
  },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));

export const PRIORITIES = [
  { value: 'low', label: 'Low', className: 'text-zinc-500 dark:text-zinc-400', bars: 1 },
  { value: 'medium', label: 'Medium', className: 'text-amber-600 dark:text-amber-400', bars: 2 },
  { value: 'high', label: 'High', className: 'text-rose-600 dark:text-rose-400', bars: 3 },
];
export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.value, p]));

export const WORK_TYPES = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
];

export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

export const SOURCES = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'company-site', label: 'Company site' },
  { value: 'referral', label: 'Referral' },
  { value: 'indeed', label: 'Indeed' },
  { value: 'glassdoor', label: 'Glassdoor' },
  { value: 'wellfound', label: 'Wellfound' },
  { value: 'other', label: 'Other' },
];

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;
