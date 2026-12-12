import { format, parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { weekStart, count } = payload[0].payload;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-white/10 dark:bg-zinc-800">
      <div className="text-muted">Week of {format(parseISO(weekStart), 'MMM d')}</div>
      <div className="mt-0.5 text-sm font-semibold tabular-nums">
        {count} application{count === 1 ? '' : 's'}
      </div>
    </div>
  );
}

/** Applications sent per week for the last 12 weeks: one series, so no legend. */
export function WeeklyChart({ data }) {
  return (
    <div
      className="h-64"
      role="img"
      aria-label={`Applications per week: ${data.map((d) => `${d.weekStart} ${d.count}`).join(', ')}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
          <defs>
            <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.08} />
          <XAxis
            dataKey="weekStart"
            tickFormatter={(v) => format(parseISO(v), 'MMM d')}
            tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.55 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.55 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: '#6366f1', strokeOpacity: 0.3, strokeDasharray: '4 4' }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#weeklyFill)"
            activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--color-white)', fill: '#6366f1' }}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
