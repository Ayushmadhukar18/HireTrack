import { describe, expect, it } from 'vitest';
import { api } from './helpers.js';

describe('infrastructure', () => {
  it('reports health', async () => {
    const res = await api().get('/api/health').expect(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'up' });
  });

  it('returns JSON 404 for unknown routes', async () => {
    const res = await api().get('/api/nope').expect(404);
    expect(res.body.error.message).toMatch(/Route not found/);
  });

  it('sets security headers', async () => {
    const res = await api().get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
