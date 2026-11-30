import { describe, expect, it } from 'vitest';
import { getDueSrsCards, scheduleSrsCorrect, scheduleSrsMistake } from '../src/engine/srs';
import { SrsCard } from '../src/types/progress';

describe('Spaced Repetition Scheduler', () => {
  it('adds a missed word immediately to box 0 and increments mistakeCount on repeat errors', () => {
    const now = new Date('2026-11-30T10:00:00.000Z');
    let queue: SrsCard[] = [];

    queue = scheduleSrsMistake(queue, 'k-silav', 'kurmanci', now);
    expect(queue).toHaveLength(1);
    expect(queue[0].box).toBe(0);
    expect(queue[0].mistakeCount).toBe(1);

    const later = new Date('2026-11-30T10:05:00.000Z');
    queue = scheduleSrsMistake(queue, 'k-silav', 'kurmanci', later);
    expect(queue[0].mistakeCount).toBe(2);
    expect(queue[0].correctStreak).toBe(0);
  });

  it('promotes a card to future intervals on correct review and filters due cards per dialect', () => {
    const now = new Date('2026-11-30T10:00:00.000Z');
    let queue: SrsCard[] = [];
    queue = scheduleSrsMistake(queue, 's-slaw', 'sorani', now);
    queue = scheduleSrsMistake(queue, 'k-spas', 'kurmanci', now);

    expect(getDueSrsCards(queue, 'sorani', now).map((c) => c.vocabId)).toEqual(['s-slaw']);

    queue = scheduleSrsCorrect(queue, 's-slaw', 'sorani', now);
    expect(queue.find((c) => c.vocabId === 's-slaw')?.box).toBe(1);

    // Not due immediately after promotion
    expect(getDueSrsCards(queue, 'sorani', now)).toHaveLength(0);

    // Due after 25 hours (box 1 = 1 day)
    const nextDay = new Date('2026-12-01T11:00:00.000Z');
    expect(getDueSrsCards(queue, 'sorani', nextDay).map((c) => c.vocabId)).toEqual(['s-slaw']);
  });
});
