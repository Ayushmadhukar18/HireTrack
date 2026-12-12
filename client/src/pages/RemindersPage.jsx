import { AlarmClock, BellRing, CalendarCheck } from 'lucide-react';
import { ReminderItem } from '../components/applications/ReminderItem';
import { PageHeader } from '../components/layout/AppLayout';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { useReminders } from '../hooks/useApplications';

function Group({ title, icon: Icon, tone, items }) {
  return (
    <section className="card p-4">
      <h2 className="mb-2 flex items-center gap-2 px-2.5 pt-1 text-sm font-semibold">
        <Icon className={`size-4 ${tone}`} />
        {title}
        <span className="rounded-full bg-zinc-100 px-2 text-xs font-medium tabular-nums text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
          {items.length}
        </span>
      </h2>
      <ul>
        {items.map((app) => (
          <ReminderItem key={app.id} app={app} />
        ))}
      </ul>
    </section>
  );
}

export default function RemindersPage() {
  const { data, isLoading, error, refetch } = useReminders(30);

  return (
    <>
      <PageHeader
        title="Reminders"
        description="Follow-ups that are overdue or due in the next 30 days. Tick one off once you've reached out."
      />
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.overdue.length + data.upcoming.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarCheck}
            title="You're all caught up"
            description="Add a follow-up date to an application and it will appear here."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {data.overdue.length > 0 && (
            <Group title="Overdue" icon={AlarmClock} tone="text-rose-500" items={data.overdue} />
          )}
          {data.upcoming.length > 0 && (
            <Group title="Upcoming" icon={BellRing} tone="text-amber-500" items={data.upcoming} />
          )}
        </div>
      )}
    </>
  );
}
