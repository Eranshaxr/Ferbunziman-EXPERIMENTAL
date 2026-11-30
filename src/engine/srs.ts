import { DialectId } from '../types/content';
import { SrsCard } from '../types/progress';

const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;

/**
 * Adds or resets a vocabulary item in the Spaced Repetition queue after a mistake.
 */
export function scheduleSrsMistake(
  queue: SrsCard[],
  vocabId: string,
  dialect: DialectId,
  now: Date = new Date()
): SrsCard[] {
  const existing = queue.find((c) => c.vocabId === vocabId && c.dialect === dialect);
  const dueAt = now.toISOString();

  if (existing) {
    return queue.map((card) =>
      card.vocabId === vocabId && card.dialect === dialect
        ? {
            ...card,
            box: 0,
            dueAt,
            mistakeCount: card.mistakeCount + 1,
            correctStreak: 0,
            lastReviewedAt: dueAt,
          }
        : card
    );
  }

  return [
    ...queue,
    {
      vocabId,
      dialect,
      box: 0,
      dueAt,
      mistakeCount: 1,
      correctStreak: 0,
      lastReviewedAt: dueAt,
    },
  ];
}

/**
 * Promotes a vocabulary item to the next SRS box after a successful review.
 */
export function scheduleSrsCorrect(
  queue: SrsCard[],
  vocabId: string,
  dialect: DialectId,
  now: Date = new Date()
): SrsCard[] {
  const existing = queue.find((c) => c.vocabId === vocabId && c.dialect === dialect);
  if (!existing) {
    return queue;
  }

  const nextBox = Math.min(existing.box + 1, BOX_INTERVAL_DAYS.length - 1);
  const intervalDays = BOX_INTERVAL_DAYS[nextBox];
  const nextDue = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return queue.map((card) =>
    card.vocabId === vocabId && card.dialect === dialect
      ? {
          ...card,
          box: nextBox,
          dueAt: nextDue.toISOString(),
          correctStreak: card.correctStreak + 1,
          lastReviewedAt: now.toISOString(),
        }
      : card
  );
}

/**
 * Returns cards due for review for a given dialect, prioritizing box 0 and oldest due dates.
 */
export function getDueSrsCards(
  queue: SrsCard[],
  dialect: DialectId,
  now: Date = new Date()
): SrsCard[] {
  const nowMs = now.getTime();
  return queue
    .filter((card) => card.dialect === dialect && new Date(card.dueAt).getTime() <= nowMs)
    .sort((a, b) => {
      if (a.box !== b.box) return a.box - b.box;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });
}
