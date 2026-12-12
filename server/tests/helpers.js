import request from 'supertest';
import { createApp } from '../src/app.js';

export const app = createApp();
export const api = () => request(app);

let counter = 0;

/** Registers a fresh user and returns `{ token, user, auth }` where `auth` is the header value. */
export async function registerUser(overrides = {}) {
  counter += 1;
  const body = { name: 'Test User', email: `user${counter}@example.com`, password: 'Passw0rd!', ...overrides };
  const res = await api().post('/api/auth/register').send(body).expect(201);
  return { ...res.body, auth: `Bearer ${res.body.token}`, password: body.password };
}

export const sampleApplication = (overrides = {}) => ({
  company: 'Acme Corp',
  position: 'Full Stack Developer',
  location: 'Remote',
  workType: 'remote',
  priority: 'high',
  source: 'linkedin',
  salaryMin: 80000,
  salaryMax: 100000,
  ...overrides,
});
