import { describe, expect, it } from 'vitest';
import { Application } from '../src/models/Application.js';
import { api, registerUser, sampleApplication } from './helpers.js';

const create = (auth, overrides) =>
  api().post('/api/applications').set('Authorization', auth).send(sampleApplication(overrides));

describe('applications CRUD', () => {
  it('creates an application, defaults to "applied" and records history', async () => {
    const { auth } = await registerUser();
    const res = await create(auth).expect(201);

    expect(res.body.data).toMatchObject({ company: 'Acme Corp', status: 'applied', currency: 'USD' });
    expect(res.body.data.appliedAt).toBeTruthy();
    expect(res.body.data.history).toHaveLength(1);
    expect(res.body.data).not.toHaveProperty('user');

    const inDb = await Application.findById(res.body.data.id);
    expect(inDb.company).toBe('Acme Corp');
  });

  it('validates required fields, enums, URLs and salary range', async () => {
    const { auth } = await registerUser();
    const res = await api()
      .post('/api/applications')
      .set('Authorization', auth)
      .send({ company: '', status: 'ghosted', jobUrl: 'javascript:alert(1)', salaryMin: 100, salaryMax: 50 })
      .expect(400);

    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'position', 'status', 'jobUrl']));
  });

  it('rejects a max salary lower than the min salary', async () => {
    const { auth } = await registerUser();
    const res = await create(auth, { salaryMin: 100000, salaryMax: 50000 }).expect(400);
    expect(res.body.error.details[0].field).toBe('salaryMax');
  });

  it('rejects unknown fields so clients cannot set internal data', async () => {
    const { auth } = await registerUser();
    await create(auth, { user: '507f1f77bcf86cd799439011' }).expect(400);
  });

  it('updates fields and appends to history when the status changes', async () => {
    const { auth } = await registerUser();
    const { body } = await create(auth).expect(201);

    const res = await api()
      .patch(`/api/applications/${body.data.id}`)
      .set('Authorization', auth)
      .send({ status: 'interview', notes: 'Phone screen booked' })
      .expect(200);

    expect(res.body.data.status).toBe('interview');
    expect(res.body.data.history.map((h) => h.status)).toEqual(['applied', 'interview']);
  });

  it('clears a follow-up date when sent an empty string', async () => {
    const { auth } = await registerUser();
    const { body } = await create(auth, { followUpAt: '2030-01-01' }).expect(201);
    const res = await api()
      .patch(`/api/applications/${body.data.id}`)
      .set('Authorization', auth)
      .send({ followUpAt: '' })
      .expect(200);
    expect(res.body.data.followUpAt).toBeNull();
  });

  it('deletes an application', async () => {
    const { auth } = await registerUser();
    const { body } = await create(auth).expect(201);
    await api().delete(`/api/applications/${body.data.id}`).set('Authorization', auth).expect(204);
    await api().get(`/api/applications/${body.data.id}`).set('Authorization', auth).expect(404);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('returns 400 for a malformed id', async () => {
    const { auth } = await registerUser();
    await api().get('/api/applications/not-an-id').set('Authorization', auth).expect(400);
  });
});

describe('data isolation', () => {
  it("never exposes another user's applications", async () => {
    const alice = await registerUser();
    const bob = await registerUser();
    const { body } = await create(alice.auth).expect(201);

    await api().get(`/api/applications/${body.data.id}`).set('Authorization', bob.auth).expect(404);
    await api()
      .patch(`/api/applications/${body.data.id}`)
      .set('Authorization', bob.auth)
      .send({ notes: 'x' })
      .expect(404);
    await api().delete(`/api/applications/${body.data.id}`).set('Authorization', bob.auth).expect(404);

    const list = await api().get('/api/applications').set('Authorization', bob.auth).expect(200);
    expect(list.body.data).toHaveLength(0);
  });
});

describe('listing, search and filters', () => {
  it('searches case-insensitively, filters and paginates', async () => {
    const { auth } = await registerUser();
    await create(auth, { company: 'Globex', position: 'React Developer', priority: 'low' });
    await create(auth, { company: 'Initech', position: 'Backend Engineer', priority: 'high' });
    await create(auth, { company: 'Umbrella', position: 'React Native Dev', priority: 'high', status: 'interview' });

    const search = await api().get('/api/applications?q=react').set('Authorization', auth).expect(200);
    expect(search.body.data.map((a) => a.company).sort()).toEqual(['Globex', 'Umbrella']);

    const filtered = await api()
      .get('/api/applications?priority=high&status=interview')
      .set('Authorization', auth)
      .expect(200);
    expect(filtered.body.data.map((a) => a.company)).toEqual(['Umbrella']);

    const page = await api()
      .get('/api/applications?limit=2&page=2&sort=company')
      .set('Authorization', auth)
      .expect(200);
    expect(page.body.pagination).toMatchObject({ page: 2, limit: 2, total: 3, pages: 2 });
    expect(page.body.data.map((a) => a.company)).toEqual(['Umbrella']);
  });

  it('treats regex characters in the search as plain text', async () => {
    const { auth } = await registerUser();
    await create(auth, { company: 'C++ Shop' });
    const res = await api().get('/api/applications?q=c%2B%2B').set('Authorization', auth).expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('rejects invalid filter values', async () => {
    const { auth } = await registerUser();
    await api().get('/api/applications?status=nope').set('Authorization', auth).expect(400);
  });
});

describe('board and drag and drop', () => {
  it('groups by status and moves a card to a position in another column', async () => {
    const { auth } = await registerUser();
    await create(auth, { company: 'A', status: 'interview' });
    await create(auth, { company: 'B', status: 'interview' });
    const c = (await create(auth, { company: 'C' })).body.data;

    let board = await api().get('/api/applications/board').set('Authorization', auth).expect(200);
    // Newest cards go to the top of their column.
    expect(board.body.columns.interview.map((x) => x.company)).toEqual(['B', 'A']);
    expect(board.body.columns.applied.map((x) => x.company)).toEqual(['C']);

    const moved = await api()
      .patch(`/api/applications/${c.id}/move`)
      .set('Authorization', auth)
      .send({ status: 'interview', index: 1 })
      .expect(200);
    expect(moved.body.data.history.map((h) => h.status)).toEqual(['applied', 'interview']);

    board = await api().get('/api/applications/board').set('Authorization', auth).expect(200);
    expect(board.body.columns.interview.map((x) => x.company)).toEqual(['B', 'C', 'A']);
    expect(board.body.columns.applied).toHaveLength(0);
  });

  it('reorders within the same column without adding history', async () => {
    const { auth } = await registerUser();
    const first = (await create(auth, { company: 'First' })).body.data;
    await create(auth, { company: 'Second' });

    const res = await api()
      .patch(`/api/applications/${first.id}/move`)
      .set('Authorization', auth)
      .send({ status: 'applied', index: 0 })
      .expect(200);
    expect(res.body.data.history).toHaveLength(1);

    const board = await api().get('/api/applications/board').set('Authorization', auth).expect(200);
    expect(board.body.columns.applied.map((x) => x.company)).toEqual(['First', 'Second']);
  });

  it('does not touch updatedAt of cards that were only renumbered', async () => {
    const { auth } = await registerUser();
    const first = (await create(auth, { company: 'First' })).body.data;
    const second = (await create(auth, { company: 'Second' })).body.data;
    await new Promise((r) => setTimeout(r, 20));

    await api()
      .patch(`/api/applications/${first.id}/move`)
      .set('Authorization', auth)
      .send({ status: 'applied', index: 0 })
      .expect(200);
    const after = await api().get(`/api/applications/${second.id}`).set('Authorization', auth).expect(200);
    expect(after.body.data.updatedAt).toBe(second.updatedAt);
  });
});

describe('reminders and export', () => {
  it('splits follow-ups into overdue and upcoming, ignoring rejected ones', async () => {
    const { auth } = await registerUser();
    const day = 86_400_000;
    await create(auth, { company: 'Late', followUpAt: new Date(Date.now() - 3 * day).toISOString() });
    await create(auth, { company: 'Soon', followUpAt: new Date(Date.now() + 2 * day).toISOString() });
    await create(auth, { company: 'Far', followUpAt: new Date(Date.now() + 60 * day).toISOString() });
    await create(auth, { company: 'Dead', status: 'rejected', followUpAt: new Date(Date.now() - day).toISOString() });

    const res = await api().get('/api/applications/reminders').set('Authorization', auth).expect(200);
    expect(res.body.overdue.map((a) => a.company)).toEqual(['Late']);
    expect(res.body.upcoming.map((a) => a.company)).toEqual(['Soon']);
  });

  it('exports CSV and neutralises formula injection', async () => {
    const { auth } = await registerUser();
    await create(auth, { company: '=HYPERLINK("evil")', position: 'Dev, "Senior"' });

    const res = await api().get('/api/applications/export').set('Authorization', auth).expect(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    const [, row] = res.text.split('\r\n');
    expect(row.startsWith(`"'=HYPERLINK(""evil"")"`)).toBe(true);
    expect(row).toContain('"Dev, ""Senior"""');
  });
});
