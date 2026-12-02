/**
 * Isolated SM-2 spaced-repetition scheduler kept alongside the primary FSRS
 * domain scheduler for side-by-side algorithmic comparison.
 */
export interface Card {
  readonly easeFactor: number;
  readonly interval: number;
  readonly repetitions: number;
  readonly lapses: number;
}

/**
 * Computes the next SM-2 schedule state for a card without mutating the input.
 * Throws RangeError when grade is outside 0..5 or any numeric input is non-finite.
 */
export function schedule(card: Card, grade: number, daysLate: number): Card {
  if (!Number.isInteger(grade) || grade < 0 || grade > 5) {
    throw new RangeError(`Invalid grade: ${grade}. Expected an integer from 0 to 5.`);
  }
  if (
    !Number.isFinite(daysLate) ||
    !Number.isFinite(card.easeFactor) ||
    !Number.isFinite(card.interval) ||
    !Number.isFinite(card.repetitions) ||
    !Number.isFinite(card.lapses)
  ) {
    throw new RangeError('daysLate and all card fields must be finite numbers.');
  }

  const currentEase = Math.max(1.3, card.easeFactor);
  const currentReps = Math.max(0, Math.trunc(card.repetitions));
  const currentLapses = Math.max(0, Math.trunc(card.lapses));

  const gradeDeficit = 5 - grade;
  const nextEase = Math.max(
    1.3,
    currentEase + (0.1 - gradeDeficit * (0.08 + gradeDeficit * 0.02))
  );

  if (grade < 3) {
    return {
      easeFactor: nextEase,
      interval: 1,
      repetitions: 0,
      lapses: currentLapses + 1,
    };
  }

  let nextInterval: number;
  if (currentReps === 0) {
    nextInterval = 1;
  } else if (currentReps === 1) {
    nextInterval = 6;
  } else {
    nextInterval = Math.max(1, Math.round(card.interval * currentEase));
  }

  if (daysLate >= 3 && grade >= 4) {
    nextInterval += Math.round(daysLate);
  }

  return {
    easeFactor: nextEase,
    interval: nextInterval,
    repetitions: currentReps + 1,
    lapses: currentLapses,
  };
}
