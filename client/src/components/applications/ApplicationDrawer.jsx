import {
  BellRing,
  Briefcase,
  CalendarDays,
  Check,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useUI } from '../../context/UIContext';
import { useApplication, useDeleteApplication, useUpdateApplication } from '../../hooks/useApplications';
import { cn } from '../../lib/cn';
import { EMPLOYMENT_TYPES, SOURCES, STATUSES, STATUS_MAP, WORK_TYPES, labelOf } from '../../lib/constants';
import { formatDate, formatSalary, isOverdue, relativeDay, timeAgo } from '../../lib/format';
import { CompanyAvatar, PriorityIndicator, Tag } from '../ui/Badges';
import { Button, buttonClass } from '../ui/Button';
import { ConfirmDialog, ErrorState, Skeleton } from '../ui/Feedback';
import { Drawer } from '../ui/Overlay';

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{label}</div>
        <div className="truncate text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

function Timeline({ history }) {
  const items = [...history].reverse();
  return (
    <ol className="relative space-y-4 border-l border-dashed border-zinc-200 pl-5 dark:border-white/10">
      {items.map((h, i) => {
        const s = STATUS_MAP[h.status];
        return (
          <li key={`${h.status}-${h.at}`} className="relative">
            <span
              className={cn(
                'absolute -left-[26px] top-1 size-3 rounded-full ring-4 ring-white dark:ring-zinc-900',
                s.dot,
              )}
            />
            <div className="text-sm font-medium">
              {i === items.length - 1 ? 'Added as ' : 'Moved to '}
              <span style={{ color: s.color }}>{s.label}</span>
            </div>
            <div className="text-xs text-muted">
              {formatDate(h.at, 'MMM d, yyyy · h:mm a')} · {timeAgo(h.at)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function DrawerContent({ id }) {
  const { closeDetail, openEdit } = useUI();
  const { data: app, isLoading, error, refetch } = useApplication(id);
  const update = useUpdateApplication();
  const remove = useDeleteApplication();
  const [confirming, setConfirming] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="size-14 rounded-2xl" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-8 h-40 w-full" />
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const changeStatus = (status) =>
    update.mutate(
      { id: app.id, data: { status } },
      {
        onSuccess: () => toast.success(`Moved to ${STATUS_MAP[status].label}`),
        onError: (err) => toast.error(err.message),
      },
    );

  const completeFollowUp = () =>
    update.mutate(
      { id: app.id, data: { followUpAt: null, followUpNote: '' } },
      { onSuccess: () => toast.success('Follow-up marked as done') },
    );

  const salary = formatSalary(app.salaryMin, app.salaryMax, app.currency);
  const overdue = isOverdue(app.followUpAt);

  return (
    <>
      <div className="relative overflow-hidden border-b border-zinc-100 px-6 pb-5 pt-6 dark:border-white/5">
        <div
          className={cn('absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent', STATUS_MAP[app.status].accent)}
        />
        <div className="relative flex items-start justify-between">
          <CompanyAvatar name={app.company} size="lg" />
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={() => openEdit(app)} aria-label="Edit application">
              <Pencil className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setConfirming(true)} aria-label="Delete application">
              <Trash2 className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={closeDetail} aria-label="Close">
              <X className="size-4" />
            </Button>
          </div>
        </div>
        <h2 className="relative mt-4 text-xl font-semibold tracking-tight">{app.position}</h2>
        <div className="relative mt-1 flex items-center gap-2 text-sm text-muted">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{app.company}</span>
          <span>·</span>
          <PriorityIndicator priority={app.priority} showLabel />
        </div>

        <div className="relative mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Change stage">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              onClick={() => s.value !== app.status && changeStatus(s.value)}
              disabled={update.isPending}
              aria-pressed={s.value === app.status}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition',
                s.value === app.status
                  ? s.badge
                  : 'text-zinc-500 ring-zinc-200 hover:bg-zinc-50 hover:text-zinc-800 dark:ring-white/10 dark:hover:bg-white/5 dark:hover:text-zinc-200',
              )}
            >
              <s.icon className="size-3.5" />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6 scrollbar-thin">
        {app.followUpAt && (
          <div
            className={cn(
              'flex items-center gap-3 rounded-xl p-3 ring-1 ring-inset',
              overdue
                ? 'bg-rose-50 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/20'
                : 'bg-amber-50 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/20',
            )}
          >
            <BellRing className={cn('size-5 shrink-0', overdue ? 'text-rose-500' : 'text-amber-500')} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{app.followUpNote || 'Follow up'}</div>
              <div
                className={cn(
                  'text-xs',
                  overdue ? 'text-rose-600 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400',
                )}
              >
                {formatDate(app.followUpAt)} · {relativeDay(app.followUpAt)}
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={completeFollowUp}>
              <Check className="size-3.5" /> Done
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Fact icon={MapPin} label="Location">
            {app.location || '—'}
          </Fact>
          <Fact icon={Briefcase} label="Type">
            {labelOf(WORK_TYPES, app.workType)} · {labelOf(EMPLOYMENT_TYPES, app.employmentType)}
          </Fact>
          <Fact icon={Wallet} label="Salary">
            {salary ?? '—'}
          </Fact>
          <Fact icon={Globe} label="Source">
            {labelOf(SOURCES, app.source)}
          </Fact>
          <Fact icon={CalendarDays} label="Applied">
            {formatDate(app.appliedAt)}
          </Fact>
          <Fact icon={CalendarDays} label="Last update">
            {timeAgo(app.updatedAt)}
          </Fact>
        </div>

        {(app.contactName || app.contactEmail) && (
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">Contact</h3>
            <div className="flex items-center gap-3 rounded-xl border border-zinc-100 p-3 dark:border-white/5">
              <div className="flex size-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/5">
                <UserRound className="size-4 text-zinc-500" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{app.contactName || 'Contact'}</div>
                {app.contactEmail && <div className="truncate text-xs text-muted">{app.contactEmail}</div>}
              </div>
              {app.contactEmail && (
                <a
                  href={`mailto:${app.contactEmail}`}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/5"
                  aria-label="Send email"
                >
                  <Mail className="size-4" />
                </a>
              )}
            </div>
          </section>
        )}

        {app.notes && (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Notes</h3>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{app.notes}</p>
          </section>
        )}

        {app.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {app.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        <section>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Activity</h3>
          <Timeline history={app.history} />
        </section>
      </div>

      {app.jobUrl && (
        <div className="border-t border-zinc-100 p-4 dark:border-white/5">
          <a
            href={app.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: 'secondary', className: 'w-full' })}
          >
            <ExternalLink className="size-4" /> Open job posting
          </a>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Delete application?"
        description={`This permanently removes ${app.position} at ${app.company}, including its notes and history.`}
        loading={remove.isPending}
        onConfirm={() =>
          remove.mutate(app, {
            onSuccess: () => {
              setConfirming(false);
              closeDetail();
            },
          })
        }
      />
    </>
  );
}

export function ApplicationDrawer() {
  const { detailId, closeDetail } = useUI();
  return (
    <Drawer open={Boolean(detailId)} onClose={closeDetail} title="Application details">
      {detailId && <DrawerContent id={detailId} />}
    </Drawer>
  );
}
