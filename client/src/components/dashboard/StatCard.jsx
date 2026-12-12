import { cn } from '../../lib/cn';

export function StatCard({ label, value, suffix, hint, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: 'from-brand-500/15 text-brand-600 dark:text-brand-300',
    amber: 'from-amber-500/15 text-amber-600 dark:text-amber-300',
    emerald: 'from-emerald-500/15 text-emerald-600 dark:text-emerald-300',
    sky: 'from-sky-500/15 text-sky-600 dark:text-sky-300',
  };
  return (
    <div className="card group relative overflow-hidden p-5 transition hover:shadow-md">
      <div
        className={cn(
          'absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br to-transparent blur-2xl transition-opacity group-hover:opacity-80',
          tones[tone],
        )}
      />
      <div className="relative flex items-center justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        {Icon && (
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-lg bg-gradient-to-br to-transparent',
              tones[tone],
            )}
          >
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <div className="relative mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
        {suffix && <span className="text-sm font-medium text-muted">{suffix}</span>}
      </div>
      {hint && <p className="relative mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
