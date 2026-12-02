import { describe, it, expect } from 'vitest';
import { schedule, type Card } from './srs-scheduler';

describe('Isolated SM-2 SRS Scheduler (src/lib/srs-scheduler)', () => {
  it('1. schedules first pass correctly without mutating input card', () => {
    const card: Card = { easeFactor: 2.5, interval: 0, repetitions: 0, lapses: 0 };
    const snapshot: Card = { ...card };

    const next = schedule(card, 4, 0);

    expect(next).toEqual({
      easeFactor: 2.5,
      interval: 1,
      repetitions: 1,
      lapses: 0,
    });
    expect(next).not.toBe(card);
    expect(card).toEqual(snapshot);
  });

  it('2. schedules second pass with 6-day interval and updated ease factor', () => {
    const card: Card = { easeFactor: 2.5, interval: 1, repetitions: 1, lapses: 0 };

    const next = schedule(card, 5, 0);

    expect(next).toEqual({
      easeFactor: 2.6,
      interval: 6,
      repetitions: 2,
      lapses: 0,
    });
  });

  it('3. handles a lapse by resetting repetitions and interval while incrementing lapses', () => {
    const card: Card = { easeFactor: 2.6, interval: 6, repetitions: 2, lapses: 0 };

    const next = schedule(card, 2, 0);

    expect(next).toEqual({
      easeFactor: expect.closeTo(2.28, 10),
      interval: 1,
      repetitions: 0,
      lapses: 1,
    });
  });

  it('4. enforces the 1.3 ease factor floor while applying interval growth', () => {
    const card: Card = { easeFactor: 1.35, interval: 10, repetitions: 2, lapses: 2 };

    const next = schedule(card, 3, 0);

    expect(next).toEqual({
      easeFactor: 1.3,
      interval: 14,
      repetitions: 3,
      lapses: 2,
    });
  });

  it('5. applies late-review bonus when daysLate >= 3 and grade >= 4', () => {
    const card: Card = { easeFactor: 2.5, interval: 6, repetitions: 2, lapses: 0 };

    const next = schedule(card, 4, 5);

    expect(next).toEqual({
      easeFactor: 2.5,
      interval: 20,
      repetitions: 3,
      lapses: 0,
    });
  });
});
