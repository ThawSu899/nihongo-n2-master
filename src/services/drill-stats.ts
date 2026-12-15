import { safeReadJson, safeWriteJson } from './storage';

export type DrillStatsId = 'conjugation' | 'pitch' | 'star_scramble';

export interface DrillLifetimeStats {
  totalAnswered: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
}

const EMPTY_STATS: DrillLifetimeStats = {
  totalAnswered: 0,
  totalCorrect: 0,
  currentStreak: 0,
  bestStreak: 0,
};

function getStatsKey(drillId: DrillStatsId): string {
  return `nihongo_drill_stats_${drillId}_v1`;
}

export function loadDrillStats(drillId: DrillStatsId): DrillLifetimeStats {
  const saved = safeReadJson<Partial<DrillLifetimeStats> | null>(getStatsKey(drillId), null);
  return {
    totalAnswered: Number(saved?.totalAnswered || 0),
    totalCorrect: Number(saved?.totalCorrect || 0),
    currentStreak: Number(saved?.currentStreak || 0),
    bestStreak: Number(saved?.bestStreak || 0),
  };
}

export function recordDrillAttempt(drillId: DrillStatsId, isCorrect: boolean): DrillLifetimeStats {
  const prev = loadDrillStats(drillId) || EMPTY_STATS;
  const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
  const next: DrillLifetimeStats = {
    totalAnswered: prev.totalAnswered + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
  };
  safeWriteJson(getStatsKey(drillId), next);
  return next;
}
