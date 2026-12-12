import { RESPONSE_STATUSES, STATUSES } from '../constants.js';
import { Application } from '../models/Application.js';

const DAY_MS = 86_400_000;
const WEEKS = 12;

const ratio = (part, whole) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

/** Monday 00:00 UTC of the week containing `date`. Matches $dateTrunc with startOfWeek "monday". */
function startOfIsoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - day * DAY_MS);
}

/**
 * Computes every dashboard metric for one user in a single aggregation, using
 * $facet so the collection is scanned once.
 */
export async function getDashboardStats(userId, now = new Date()) {
  const firstWeek = new Date(startOfIsoWeek(now).getTime() - (WEEKS - 1) * 7 * DAY_MS);

  const [result] = await Application.aggregate([
    { $match: { user: userId } },
    {
      $addFields: {
        reached: { $setUnion: [['$status'], { $map: { input: '$history', as: 'h', in: '$$h.status' } }] },
        firstResponseAt: {
          $min: {
            $map: {
              input: { $filter: { input: '$history', as: 'h', cond: { $in: ['$$h.status', RESPONSE_STATUSES] } } },
              as: 'h',
              in: '$$h.at',
            },
          },
        },
      },
    },
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        bySource: [
          { $match: { status: { $ne: 'wishlist' } } },
          {
            $group: {
              _id: '$source',
              count: { $sum: 1 },
              responses: {
                $sum: { $cond: [{ $gt: [{ $size: { $setIntersection: ['$reached', RESPONSE_STATUSES] } }, 0] }, 1, 0] },
              },
            },
          },
          { $sort: { count: -1 } },
        ],
        funnel: [
          {
            $group: {
              _id: null,
              applied: {
                $sum: {
                  $cond: [
                    {
                      $gt: [
                        { $size: { $setIntersection: ['$reached', ['applied', 'interview', 'offer', 'rejected']] } },
                        0,
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              responded: {
                $sum: { $cond: [{ $gt: [{ $size: { $setIntersection: ['$reached', RESPONSE_STATUSES] } }, 0] }, 1, 0] },
              },
              interview: {
                $sum: {
                  $cond: [{ $gt: [{ $size: { $setIntersection: ['$reached', ['interview', 'offer']] } }, 0] }, 1, 0],
                },
              },
              offer: { $sum: { $cond: [{ $in: ['offer', '$reached'] }, 1, 0] } },
            },
          },
        ],
        responseTime: [
          { $match: { appliedAt: { $ne: null }, firstResponseAt: { $ne: null } } },
          { $project: { days: { $divide: [{ $subtract: ['$firstResponseAt', '$appliedAt'] }, DAY_MS] } } },
          { $match: { days: { $gte: 0 } } },
          { $group: { _id: null, avgDays: { $avg: '$days' } } },
        ],
        weekly: [
          { $match: { appliedAt: { $gte: firstWeek } } },
          {
            $group: {
              _id: { $dateTrunc: { date: '$appliedAt', unit: 'week', startOfWeek: 'monday', timezone: 'UTC' } },
              count: { $sum: 1 },
            },
          },
        ],
        followUps: [
          { $match: { followUpAt: { $ne: null }, status: { $ne: 'rejected' } } },
          {
            $group: {
              _id: null,
              overdue: { $sum: { $cond: [{ $lt: ['$followUpAt', now] }, 1, 0] } },
              upcoming: { $sum: { $cond: [{ $gte: ['$followUpAt', now] }, 1, 0] } },
            },
          },
        ],
        recent: [
          { $sort: { updatedAt: -1 } },
          { $limit: 6 },
          { $project: { company: 1, position: 1, status: 1, updatedAt: 1 } },
        ],
      },
    },
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of result.byStatus) byStatus[_id] = count;
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  const funnel = result.funnel[0] ?? { applied: 0, responded: 0, interview: 0, offer: 0 };

  const weeklyCounts = new Map(result.weekly.map((w) => [w._id.getTime(), w.count]));
  const thisWeekStart = startOfIsoWeek(now).getTime();
  const weekly = Array.from({ length: WEEKS }, (_, i) => {
    const weekStart = firstWeek.getTime() + i * 7 * DAY_MS;
    return { weekStart: new Date(weekStart).toISOString().slice(0, 10), count: weeklyCounts.get(weekStart) ?? 0 };
  });

  return {
    total,
    active: byStatus.applied + byStatus.interview,
    byStatus,
    funnel: {
      tracked: total,
      applied: funnel.applied,
      interview: funnel.interview,
      offer: funnel.offer,
    },
    rates: {
      response: ratio(funnel.responded, funnel.applied),
      interview: ratio(funnel.interview, funnel.applied),
      offer: ratio(funnel.offer, funnel.applied),
    },
    avgResponseDays: result.responseTime[0] ? Math.round(result.responseTime[0].avgDays * 10) / 10 : null,
    appliedThisWeek: weeklyCounts.get(thisWeekStart) ?? 0,
    weekly,
    sources: result.bySource.map((s) => ({ source: s._id, count: s.count, responseRate: ratio(s.responses, s.count) })),
    followUps: result.followUps[0]
      ? { overdue: result.followUps[0].overdue, upcoming: result.followUps[0].upcoming }
      : { overdue: 0, upcoming: 0 },
    recent: result.recent.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest })),
  };
}
