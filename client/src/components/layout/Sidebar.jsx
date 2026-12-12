import { Bell, LayoutDashboard, List, LogOut, Settings, SquareKanban, Target } from 'lucide-react';
import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useReminders, useStats } from '../../hooks/useApplications';
import { cn } from '../../lib/cn';
import { Logo } from './Logo';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/board', label: 'Board', icon: SquareKanban },
  { to: '/applications', label: 'Applications', icon: List },
  { to: '/reminders', label: 'Reminders', icon: Bell, badge: 'reminders' },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function WeeklyGoal() {
  const { user } = useAuth();
  const { data } = useStats();
  const goal = user?.weeklyGoal ?? 10;
  const done = data?.appliedThisWeek ?? 0;
  const pct = Math.min(100, Math.round((done / goal) * 100));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-white to-zinc-50 p-4 dark:border-white/5 dark:from-white/[0.04] dark:to-transparent">
      <div className="absolute -right-6 -top-6 size-20 rounded-full bg-brand-500/10 blur-2xl" />
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Target className="size-3.5 text-brand-500" /> Weekly goal
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tabular-nums">{done}</span>
        <span className="text-sm text-muted">/ {goal} applications</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-[width] duration-700"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Weekly goal progress"
        />
      </div>
      <p className="mt-2 text-[11px] text-muted">
        {pct >= 100 ? 'Goal reached. Great work!' : `${goal - done} more to hit your goal`}
      </p>
    </div>
  );
}

export function Sidebar({ onNavigate }) {
  const { user, signOut } = useAuth();
  // Badge counts follow-ups that are overdue or due within two days.
  const { data: reminders } = useReminders(2);
  const dueCount = (reminders?.overdue.length ?? 0) + (reminders?.upcoming.length ?? 0);

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-1">
        <Logo />
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200/80 dark:bg-white/[0.07] dark:text-white dark:ring-white/5'
                  : 'text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'size-[18px]',
                    isActive
                      ? 'text-brand-600 dark:text-brand-400'
                      : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300',
                  )}
                />
                {label}
                {badge === 'reminders' && dueCount > 0 && (
                  <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-px text-[10px] font-semibold tabular-nums text-white shadow-sm shadow-rose-500/40">
                    {dueCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        <WeeklyGoal />
        <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
          <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 text-xs font-semibold text-white dark:from-zinc-200 dark:to-zinc-400 dark:text-zinc-900">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{user?.name}</div>
            <div className="truncate text-xs text-muted">{user?.email}</div>
          </div>
          <button
            onClick={signOut}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/5 dark:hover:text-zinc-200"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
