import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { useUI } from '../../context/UIContext';
import { useUpdateApplication } from '../../hooks/useApplications';
import { cn } from '../../lib/cn';
import { formatDate, isOverdue, relativeDay } from '../../lib/format';
import { CompanyAvatar, StatusBadge } from '../ui/Badges';

export function ReminderItem({ app, compact = false }) {
  const { openDetail } = useUI();
  const update = useUpdateApplication();
  const overdue = isOverdue(app.followUpAt);

  const markDone = (e) => {
    e.stopPropagation();
    update.mutate(
      { id: app.id, data: { followUpAt: null, followUpNote: '' } },
      { onSuccess: () => toast.success('Follow-up done', { description: `${app.company} · ${app.position}` }) },
    );
  };

  return (
    <li
      onClick={() => openDetail(app.id)}
      className="group flex cursor-pointer items-center gap-3 rounded-xl p-2.5 transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
    >
      <CompanyAvatar name={app.company} size={compact ? 'sm' : 'md'} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{app.followUpNote || `Follow up with ${app.company}`}</div>
        <div className="truncate text-xs text-muted">
          {app.company} · {app.position}
        </div>
      </div>
      {!compact && <StatusBadge status={app.status} className="hidden md:inline-flex" />}
      <div className="text-right">
        <div
          className={cn(
            'text-xs font-semibold',
            overdue ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-700 dark:text-zinc-300',
          )}
        >
          {relativeDay(app.followUpAt)}
        </div>
        {!compact && <div className="text-[11px] text-muted">{formatDate(app.followUpAt, 'EEE, MMM d')}</div>}
      </div>
      <button
        onClick={markDone}
        disabled={update.isPending}
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-400 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-white/10 dark:hover:bg-emerald-500/10"
        aria-label={`Mark follow-up with ${app.company} as done`}
        title="Mark as done"
      >
        <Check className="size-4" />
      </button>
    </li>
  );
}
