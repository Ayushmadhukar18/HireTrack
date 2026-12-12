import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BellRing, MapPin } from 'lucide-react';
import { memo } from 'react';
import { cn } from '../../lib/cn';
import { WORK_TYPES, labelOf } from '../../lib/constants';
import { formatSalary, isOverdue, relativeDay, timeAgo } from '../../lib/format';
import { CompanyAvatar, PriorityIndicator, Tag } from '../ui/Badges';

export const CardBody = memo(function CardBody({ app, overlay = false }) {
  const salary = formatSalary(app.salaryMin, app.salaryMax, app.currency);
  const overdue = isOverdue(app.followUpAt);

  return (
    <div
      className={cn(
        'group rounded-xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[box-shadow,border-color,transform] dark:border-white/[0.06] dark:bg-zinc-900',
        overlay
          ? 'rotate-[2deg] scale-[1.03] cursor-grabbing shadow-2xl shadow-brand-900/20 ring-2 ring-brand-500/40'
          : 'hover:-translate-y-px hover:border-zinc-300 hover:shadow-md dark:hover:border-white/15',
      )}
    >
      <div className="flex items-start gap-3">
        <CompanyAvatar name={app.company} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold leading-5">{app.position}</div>
          <div className="truncate text-xs text-muted">{app.company}</div>
        </div>
        <PriorityIndicator priority={app.priority} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
        {app.location && (
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="size-3 shrink-0" />
            <span className="truncate">{app.location}</span>
          </span>
        )}
        {app.location.toLowerCase() !== app.workType && <span>{labelOf(WORK_TYPES, app.workType)}</span>}
        {salary && <span className="font-medium text-zinc-700 dark:text-zinc-300">{salary}</span>}
      </div>

      {app.tags?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {app.tags.slice(0, 3).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-100 pt-2.5 text-[11px] dark:border-white/5">
        {app.followUpAt && app.status !== 'rejected' ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
              overdue
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
            )}
          >
            <BellRing className="size-3" />
            {relativeDay(app.followUpAt)}
          </span>
        ) : (
          <span />
        )}
        <span className="text-zinc-400">{timeAgo(app.updatedAt)}</span>
      </div>
    </div>
  );
});

export function KanbanCard({ app, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: app.id,
    data: { status: app.status },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('touch-manipulation outline-none', isDragging && 'opacity-40')}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(app.id)}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e);
        if (e.key === 'Enter' && !e.defaultPrevented) onOpen(app.id);
      }}
      aria-label={`${app.position} at ${app.company}. Press space to pick up, enter to open.`}
    >
      <CardBody app={app} />
    </div>
  );
}
