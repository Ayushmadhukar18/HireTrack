import { describe, expect, it } from 'vitest';
import { applicationFormSchema, emptyForm, toFormValues, toPayload } from './applicationSchema';

const valid = { ...emptyForm, company: 'Acme', position: 'Dev' };

describe('application form schema', () => {
  it('requires company and position', () => {
    const result = applicationFormSchema.safeParse(emptyForm);
    const fields = result.error.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['company', 'position']));
  });

  it('rejects bad URLs, emails and salary ranges', () => {
    const result = applicationFormSchema.safeParse({
      ...valid,
      jobUrl: 'ftp://x',
      contactEmail: 'nope',
      salaryMin: '100',
      salaryMax: '50',
    });
    expect(result.error.issues.map((i) => i.path[0]).sort()).toEqual(['contactEmail', 'jobUrl', 'salaryMax']);
  });

  it('converts form strings into an API payload', () => {
    const payload = toPayload({
      ...valid,
      salaryMin: '90000',
      salaryMax: '',
      currency: 'eur',
      tags: ' React, node ,, ',
      followUpAt: '',
    });
    expect(payload).toMatchObject({
      salaryMin: 90000,
      salaryMax: null,
      currency: 'EUR',
      tags: ['react', 'node'],
      followUpAt: null,
    });
  });

  it('round-trips an application into form values', () => {
    const values = toFormValues({
      company: 'Acme',
      position: 'Dev',
      salaryMin: null,
      tags: ['a', 'b'],
      appliedAt: '2026-01-02T00:00:00.000Z',
    });
    expect(values).toMatchObject({ salaryMin: '', tags: 'a, b', appliedAt: '2026-01-02', status: 'applied' });
  });
});
