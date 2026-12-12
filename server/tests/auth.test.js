import { describe, expect, it } from 'vitest';
import { api, registerUser } from './helpers.js';

describe('POST /api/auth/register', () => {
  it('creates an account and returns a token without the password', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Ada Lovelace', email: 'ADA@Example.com ', password: 'Analyt1cal' })
      .expect(201);

    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com' });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser({ email: 'dup@example.com' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Someone', email: 'dup@example.com', password: 'Passw0rd!' })
      .expect(409);
    expect(res.body.error.message).toMatch(/already exists/);
  });

  it('returns field-level validation errors', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'A', email: 'nope', password: 'short' })
      .expect(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await api()
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"bad json')
      .expect(400);
    expect(res.body.error.message).toBe('Malformed JSON body');
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the right password', async () => {
    const { user, password } = await registerUser();
    const res = await api().post('/api/auth/login').send({ email: user.email, password }).expect(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it('uses the same error for a wrong password and an unknown email', async () => {
    const { user } = await registerUser();
    const wrong = await api().post('/api/auth/login').send({ email: user.email, password: 'Wrong1234' }).expect(401);
    const unknown = await api()
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'Wrong1234' })
      .expect(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });
});

describe('GET/PATCH /api/auth/me', () => {
  it('requires a token', async () => {
    await api().get('/api/auth/me').expect(401);
    await api().get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt').expect(401);
  });

  it('returns and updates the current user', async () => {
    const { auth } = await registerUser({ name: 'Grace' });
    const me = await api().get('/api/auth/me').set('Authorization', auth).expect(200);
    expect(me.body.user.name).toBe('Grace');

    const updated = await api().patch('/api/auth/me').set('Authorization', auth).send({ weeklyGoal: 15 }).expect(200);
    expect(updated.body.user.weeklyGoal).toBe(15);
  });
});
