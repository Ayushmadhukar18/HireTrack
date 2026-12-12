import { describe, expect, it } from 'vitest';
import { api, registerUser, sampleApplication } from './helpers.js';

describe('GET /api/stats', () => {
  it('returns zeroed stats for a new user', async () => {
    const { auth } = await registerUser();
    const res = await api().get('/api/stats').set('Authorization', auth).expect(200);
    expect(res.body.data).toMatchObject({
      total: 0,
      active: 0,
      rates: { response: 0, interview: 0, offer: 0 },
      avgResponseDays: null,
    });
    expect(res.body.data.weekly).toHaveLength(12);
  });

  it('computes counts, funnel and rates from status history', async () => {
    const { auth } = await registerUser();
    const ids = [];
    for (const company of ['A', 'B', 'C', 'D']) {
      const res = await api().post('/api/applications').set('Authorization', auth).send(sampleApplication({ company }));
      ids.push(res.body.data.id);
    }
    await api()
      .post('/api/applications')
      .set('Authorization', auth)
      .send(sampleApplication({ company: 'W', status: 'wishlist' }));

    const patch = (id, status) => api().patch(`/api/applications/${id}`).set('Authorization', auth).send({ status });
    await patch(ids[0], 'interview');
    await patch(ids[0], 'offer');
    await patch(ids[1], 'interview');
    await patch(ids[1], 'rejected'); // reached interview, then rejected
    await patch(ids[2], 'rejected');

    const { body } = await api().get('/api/stats').set('Authorization', auth).expect(200);
    const stats = body.data;

    expect(stats.total).toBe(5);
    expect(stats.byStatus).toEqual({ wishlist: 1, applied: 1, interview: 0, offer: 1, rejected: 2 });
    expect(stats.funnel).toEqual({ tracked: 5, applied: 4, interview: 2, offer: 1 });
    expect(stats.rates).toEqual({ response: 75, interview: 50, offer: 25 });
    expect(stats.appliedThisWeek).toBe(4);
    expect(stats.sources).toEqual([{ source: 'linkedin', count: 4, responseRate: 75 }]);
    expect(stats.avgResponseDays).toBeGreaterThanOrEqual(0);
  });
});
