import { describe, expect, it } from 'vitest';
import { moveCard } from './useApplications';

const columns = {
  applied: [
    { id: 'a', status: 'applied' },
    { id: 'b', status: 'applied' },
  ],
  interview: [{ id: 'c', status: 'interview' }],
  offer: [],
};

describe('moveCard', () => {
  it('moves a card into another column at the given index and updates its status', () => {
    const next = moveCard(columns, 'a', 'interview', 0);
    expect(next.applied.map((c) => c.id)).toEqual(['b']);
    expect(next.interview).toEqual([
      { id: 'a', status: 'interview' },
      { id: 'c', status: 'interview' },
    ]);
  });

  it('reorders within a column', () => {
    expect(moveCard(columns, 'a', 'applied', 1).applied.map((c) => c.id)).toEqual(['b', 'a']);
  });

  it('clamps an out-of-range index to the end', () => {
    expect(moveCard(columns, 'b', 'offer', 99).offer.map((c) => c.id)).toEqual(['b']);
  });

  it('returns the input unchanged for an unknown card and never mutates it', () => {
    const snapshot = structuredClone(columns);
    expect(moveCard(columns, 'zzz', 'offer', 0)).toBe(columns);
    moveCard(columns, 'a', 'offer', 0);
    expect(columns).toEqual(snapshot);
  });
});
