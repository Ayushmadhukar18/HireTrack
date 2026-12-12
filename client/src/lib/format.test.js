import { addDays, subDays } from 'date-fns';
import { describe, expect, it } from 'vitest';
import { formatSalary, initials, isOverdue, relativeDay, toDateInput } from './format';

describe('format helpers', () => {
  it('formats salary ranges compactly', () => {
    expect(formatSalary(80000, 100000, 'USD')).toBe('$80K – $100K');
    expect(formatSalary(80000, null, 'EUR')).toBe('From €80K');
    expect(formatSalary(null, null)).toBeNull();
  });

  it('describes days relative to today', () => {
    expect(relativeDay(new Date())).toBe('Today');
    expect(relativeDay(addDays(new Date(), 1))).toBe('Tomorrow');
    expect(relativeDay(addDays(new Date(), 5))).toBe('In 5 days');
    expect(relativeDay(subDays(new Date(), 3))).toBe('3 days overdue');
  });

  it('detects overdue dates', () => {
    expect(isOverdue(subDays(new Date(), 1))).toBe(true);
    expect(isOverdue(new Date())).toBe(false);
    expect(isOverdue(null)).toBe(false);
  });

  it('builds initials and date input values', () => {
    expect(initials('Northwind Labs')).toBe('NL');
    expect(initials('')).toBe('?');
    expect(toDateInput('2026-03-04T10:00:00.000Z')).toMatch(/^2026-03-0[45]$/);
  });
});
