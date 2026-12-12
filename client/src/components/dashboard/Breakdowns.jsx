import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SOURCES, STATUSES, labelOf } from '../../lib/constants';
import { cn } from '../../lib/cn';

/** Labeled horizontal bars per stage; the text label (not colour alone) carries identity. */
export function StageBreakdown({ byStatus, total }) {
  return (
    <ul className="space-y-3.5">
      {STATUSES.map((s, i) => {
        const count = byStatus[s.value] ?? 0;
        const pct = total ? (count / total) * 100 : 0;
        return (
          <li key={s.value}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                <s.icon className="size-3.5" style={{ color: s.color }} aria-hidden />
                {s.label}
              </span>
              <span className="tabular-nums text-muted">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{count}</span> · {Math.round(pct)}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/5">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: s.color }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, delay: i * 0.06, ease: 'easeOut' }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Conversion funnel: how many applications reached each stage. Single hue, darker = later stage. */
export function Funnel({ funnel }) {
  const steps = [
    {
      key: 'tracked',
      label: 'Tracked',
      shade: 'bg-brand-200 dark:bg-brand-900',
      ink: 'text-zinc-900 dark:text-white',
    },
    {
      key: 'applied',
      label: 'Applied',
      shade: 'bg-brand-300 dark:bg-brand-700',
      ink: 'text-zinc-900 dark:text-white',
    },
    { key: 'interview', label: 'Interviewed', shade: 'bg-brand-500 dark:bg-brand-500', ink: 'text-white' },
    { key: 'offer', label: 'Offers', shade: 'bg-brand-700 dark:bg-brand-300', ink: 'text-white dark:text-zinc-900' },
  ];
  const max = Math.max(funnel.tracked, 1);
  return (
    <div className="space-y-2.5">
      {steps.map((step, i) => {
        const value = funnel[step.key];
        const prev = i > 0 ? funnel[steps[i - 1].key] : null;
        const conv = prev ? Math.round((value / Math.max(prev, 1)) * 100) : null;
        return (
          <div key={step.key} className="grid grid-cols-[88px_1fr_56px] items-center gap-3 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">{step.label}</span>
            <div className="relative h-9 rounded-lg bg-zinc-50 dark:bg-white/[0.03]">
              <motion.div
                className={cn('flex h-full items-center rounded-lg px-3', step.shade)}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max((value / max) * 100, 6)}%` }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
              />
              <span
                className={cn(
                  'absolute inset-y-0 left-3 flex items-center text-sm font-semibold tabular-nums',
                  step.ink,
                )}
              >
                {value}
              </span>
            </div>
            <span className="flex items-center justify-end gap-0.5 text-xs tabular-nums text-muted">
              {conv !== null && (
                <>
                  <ArrowRight className="size-3" />
                  {conv}%
                </>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function SourcesTable({ sources }) {
  const max = Math.max(...sources.map((s) => s.count), 1);
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-[11px] uppercase tracking-wider text-zinc-400">
          <th className="pb-2 font-semibold">Source</th>
          <th className="pb-2 font-semibold">Applications</th>
          <th className="pb-2 text-right font-semibold">Response rate</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
        {sources.map((s) => (
          <tr key={s.source}>
            <td className="py-2.5 font-medium">{labelOf(SOURCES, s.source)}</td>
            <td className="py-2.5">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/5">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(s.count / max) * 100}%` }} />
                </div>
                <span className="tabular-nums text-muted">{s.count}</span>
              </div>
            </td>
            <td className="py-2.5 text-right font-semibold tabular-nums">{s.responseRate}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
