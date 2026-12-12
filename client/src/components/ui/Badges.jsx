import { PRIORITY_MAP, STATUS_MAP } from '../../lib/constants';
import { cn } from '../../lib/cn';
import { avatarGradient, initials } from '../../lib/format';

export function StatusBadge({ status, className }) {
  const s = STATUS_MAP[status];
  if (!s) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        s.badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  );
}

/** Three signal bars, like a phone signal, filled by priority. */
export function PriorityIndicator({ priority, showLabel = false }) {
  const p = PRIORITY_MAP[priority] ?? PRIORITY_MAP.medium;
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-xs font-medium', p.className)}
      title={`${p.label} priority`}
    >
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn('w-[3px] rounded-full bg-current', bar > p.bars && 'opacity-20')}
            style={{ height: 4 + bar * 3 }}
          />
        ))}
      </span>
      {showLabel ? p.label : <span className="sr-only">{p.label} priority</span>}
    </span>
  );
}

export function CompanyAvatar({ name, size = 'md', className }) {
  const sizes = {
    sm: 'size-7 text-[10px] rounded-lg',
    md: 'size-9 text-xs rounded-xl',
    lg: 'size-14 text-lg rounded-2xl',
  };
  return (
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center bg-gradient-to-br font-semibold text-white shadow-sm ring-1 ring-inset ring-white/20',
        avatarGradient(name),
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function Tag({ children }) {
  return (
    <span className="inline-flex items-center rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-white/5 dark:text-zinc-400">
      #{children}
    </span>
  );
}

export function Kbd({ children, className }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-zinc-200 bg-white px-1 font-sans text-[10px] font-medium text-zinc-500 shadow-[0_1px_0_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-white/5 dark:text-zinc-400',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
