import { cn } from '../../lib/cn';

export function Logo({ className, withText = true }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="relative flex size-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-indigo-500 via-brand-500 to-purple-500 shadow-lg shadow-brand-500/30 ring-1 ring-inset ring-white/20">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
          <path d="M9 22V10m0 6h8m0-6v12" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="11" r="2.6" fill="#fff" />
        </svg>
      </span>
      {withText && <span className="text-[15px] font-semibold tracking-tight">HireTrack</span>}
    </span>
  );
}
