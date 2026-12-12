import { ArrowUpRight, Bell, Briefcase, Clock, Inbox, MessagesSquare, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'react-router';
import { StageBreakdown, Funnel, SourcesTable } from '../components/dashboard/Breakdowns';
import { StatCard } from '../components/dashboard/StatCard';
import { WeeklyChart } from '../components/dashboard/WeeklyChart';
import { ReminderItem } from '../components/applications/ReminderItem';
import { StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { useReminders, useStats } from '../hooks/useApplications';
import { timeAgo } from '../lib/format';

function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={`card p-5 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-36 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl xl:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { openCreate, openDetail } = useUI();
  const { data: stats, isLoading, error, refetch } = useStats();
  const { data: reminders } = useReminders(7);

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const due = [...(reminders?.overdue ?? []), ...(reminders?.upcoming ?? [])];

  if (stats.total === 0) {
    return (
      <div className="card mx-auto mt-10 max-w-xl">
        <EmptyState
          icon={Sparkles}
          title={`Welcome to HireTrack, ${firstName}!`}
          description="Add your first application to unlock your dashboard: weekly activity, conversion funnel, response rates and follow-up reminders."
          action={<Button onClick={() => openCreate()}>Add your first application</Button>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-brand-600 to-purple-600 p-6 text-white shadow-xl shadow-brand-600/20 sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-white/70">{greeting()},</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{firstName} 👋</h1>
            <p className="mt-2 max-w-lg text-sm text-white/80">
              You have <strong className="text-white">{stats.active} active applications</strong>
              {stats.byStatus.interview > 0 && (
                <>
                  {' '}
                  and <strong className="text-white">{stats.byStatus.interview} in interviews</strong>
                </>
              )}
              .{' '}
              {stats.followUps.overdue > 0
                ? `${stats.followUps.overdue} follow-up${stats.followUps.overdue > 1 ? 's are' : ' is'} overdue.`
                : 'You are on top of your follow-ups.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/board"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-medium ring-1 ring-inset ring-white/25 backdrop-blur transition hover:bg-white/25"
            >
              Open board <ArrowUpRight className="size-4" />
            </Link>
            <button
              onClick={() => openCreate()}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-700 shadow-lg transition hover:bg-zinc-50"
            >
              New application
            </button>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total applications"
          value={stats.total}
          icon={Briefcase}
          hint={`${stats.appliedThisWeek} sent this week`}
        />
        <StatCard
          label="Response rate"
          value={stats.rates.response}
          suffix="%"
          icon={Inbox}
          tone="sky"
          hint="Companies that replied"
        />
        <StatCard
          label="Interview rate"
          value={stats.rates.interview}
          suffix="%"
          icon={MessagesSquare}
          tone="amber"
          hint={`${stats.funnel.interview} reached interviews`}
        />
        <StatCard
          label="Avg. response time"
          value={stats.avgResponseDays ?? '—'}
          suffix={stats.avgResponseDays != null ? 'days' : ''}
          icon={Clock}
          tone="emerald"
          hint={`${stats.byStatus.offer} offer${stats.byStatus.offer === 1 ? '' : 's'} so far`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Application activity"
          description="Applications sent per week, last 12 weeks"
          className="xl:col-span-2"
        >
          <WeeklyChart data={stats.weekly} />
        </Panel>
        <Panel title="Pipeline" description="Where every application stands today">
          <StageBreakdown byStatus={stats.byStatus} total={stats.total} />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Conversion funnel"
          description="How far your applications get, with step-to-step conversion"
          action={<Trophy className="size-4 text-amber-500" />}
        >
          <Funnel funnel={stats.funnel} />
        </Panel>
        <Panel
          title="Follow-ups this week"
          description="Overdue and due in the next 7 days"
          action={
            <Link to="/reminders" className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
              View all
            </Link>
          }
        >
          {due.length ? (
            <ul className="-mx-2.5 -my-1">
              {due.slice(0, 5).map((app) => (
                <ReminderItem key={app.id} app={app} compact />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Bell}
              title="Nothing due"
              description="Set follow-up dates on applications to get reminded here."
              className="py-6"
            />
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Best channels" description="Where your applications come from and how often they get a reply">
          {stats.sources.length ? (
            <SourcesTable sources={stats.sources} />
          ) : (
            <p className="text-sm text-muted">No submitted applications yet.</p>
          )}
        </Panel>
        <Panel title="Recently updated">
          <ul className="-mx-2.5 -my-1">
            {stats.recent.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => openDetail(r.id)}
                  className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{r.position}</div>
                    <div className="truncate text-xs text-muted">
                      {r.company} · {timeAgo(r.updatedAt)}
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
