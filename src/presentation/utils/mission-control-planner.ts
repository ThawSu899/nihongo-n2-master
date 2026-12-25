import { CurriculumMapItem, MasteryRecord } from '../../domain/models/types';

export const DAILY_TARGET_PRESETS = [30, 60, 90, 180, 360] as const;
export type DailyTargetPreset = (typeof DAILY_TARGET_PRESETS)[number];

export const DEFAULT_NEW_USER_DAILY_MINUTES: DailyTargetPreset = 90;
export const MAX_REQUIRED_DAILY_MINUTES = 360;
export const RECOVERY_VELOCITY_THRESHOLD = 4; // lessons/day
export const RECOVERY_SPRINT_DAYS = 7;
export const RECOVERY_SPRINT_LESSONS_PER_DAY = 2;

export const DAILY_TARGET_PRESET_STORAGE_KEY = 'nihongo_planner_daily_target_minutes';
export const RECOVERY_MODE_STORAGE_KEY = 'nihongo_recovery_mode_choice';

export type RecoveryChoiceMode = 'none' | 'sprint' | 'emergency';

export interface RecoveryPacingSummary {
  isTargetDatePassed: boolean;
  isPaceTooHigh: boolean;
  needsRecovery: boolean;
  isPaceCapped: boolean;
  displayedDailyStudyMinutes: number;
  realisticDaysNeeded: number;
  realisticCompletionDate: string;
}

export interface NextIncompleteLessonSummary {
  lesson: CurriculumMapItem;
  estimatedMinutes: number;
}

/**
 * Formats a Date into local YYYY-MM-DD ISO string.
 */
export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns true if value matches one of the supported planner schedule presets.
 */
export function isValidDailyTargetPreset(value: unknown): value is DailyTargetPreset {
  return (
    typeof value === 'number' &&
    (DAILY_TARGET_PRESETS as readonly number[]).includes(value)
  );
}

/**
 * Reads persisted planner daily-target preset if present.
 */
export function getStoredDailyTargetPreset(): DailyTargetPreset | null {
  if (typeof globalThis.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = globalThis.localStorage.getItem(DAILY_TARGET_PRESET_STORAGE_KEY);
    if (!raw) return null;
    const num = Number(raw);
    return isValidDailyTargetPreset(num) ? num : null;
  } catch {
    return null;
  }
}

/**
 * Persists selected daily-target preset and notifies mounted planner widgets.
 */
export function saveStoredDailyTargetPreset(minutes: DailyTargetPreset): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(DAILY_TARGET_PRESET_STORAGE_KEY, String(minutes));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('nihongo_planner_target_updated', { detail: minutes })
      );
    }
  } catch {
    // ignore storage errors in restricted environments
  }
}

/**
 * Resolves the effective daily study target for Mission Control & Home.
 * New users without an explicit stored preset default to 90 min/day.
 */
export function resolveEffectiveDailyTargetMinutes(params: {
  profileDailyTargetMinutes?: number;
  isNewUser: boolean;
}): number {
  const stored = getStoredDailyTargetPreset();
  if (stored !== null) {
    return stored;
  }
  if (params.isNewUser) {
    return DEFAULT_NEW_USER_DAILY_MINUTES;
  }
  return params.profileDailyTargetMinutes || DEFAULT_NEW_USER_DAILY_MINUTES;
}

/**
 * Reads persisted recovery choice mode from localStorage.
 */
export function getStoredRecoveryChoice(): RecoveryChoiceMode {
  if (typeof globalThis.localStorage === 'undefined') return 'none';
  try {
    const raw = globalThis.localStorage.getItem(RECOVERY_MODE_STORAGE_KEY);
    if (raw === 'sprint' || raw === 'emergency' || raw === 'none') {
      return raw;
    }
    return 'none';
  } catch {
    return 'none';
  }
}

/**
 * Persists user choice inside Recovery Mode.
 */
export function saveStoredRecoveryChoice(mode: RecoveryChoiceMode): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(RECOVERY_MODE_STORAGE_KEY, mode);
  } catch {
    // ignore
  }
}

/**
 * Adds local calendar days to a reference date and returns YYYY-MM-DD.
 */
export function addDaysIso(baseDate: Date, daysToAdd: number): string {
  const result = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  result.setDate(result.getDate() + Math.max(0, daysToAdd));
  return formatLocalIsoDate(result);
}

/**
 * Computes calm recovery detection, 360 min/day display cap, and realistic completion date
 * strictly within the presentation layer.
 */
export function computeRecoveryAndPacing(params: {
  remainingLessons: number;
  daysRemaining: number;
  targetDate: string;
  requiredDailyVelocity: number;
  rawEstimatedDailyMinutes: number;
  configuredDailyTargetMinutes: number;
  now?: Date;
}): RecoveryPacingSummary {
  const {
    remainingLessons,
    daysRemaining,
    targetDate,
    requiredDailyVelocity,
    rawEstimatedDailyMinutes,
    configuredDailyTargetMinutes,
    now = new Date(),
  } = params;

  const todayIso = formatLocalIsoDate(now);
  const isTargetDatePassed =
    remainingLessons > 0 && (daysRemaining <= 0 || targetDate <= todayIso);
  const isPaceTooHigh =
    remainingLessons > 0 && requiredDailyVelocity > RECOVERY_VELOCITY_THRESHOLD;
  const needsRecovery = isTargetDatePassed || isPaceTooHigh;

  const safeRawMinutes = Math.max(0, Math.round(rawEstimatedDailyMinutes));
  const isPaceCapped = safeRawMinutes > MAX_REQUIRED_DAILY_MINUTES;
  const displayedDailyStudyMinutes = Math.min(MAX_REQUIRED_DAILY_MINUTES, safeRawMinutes);

  const safeTargetMinutes = Math.max(30, configuredDailyTargetMinutes || DEFAULT_NEW_USER_DAILY_MINUTES);
  // Standard pacing baseline matches Mission Control calculator (60 min/lesson)
  const lessonsPerDayAtTarget = Math.max(0.25, safeTargetMinutes / 60);
  const realisticDaysNeeded =
    remainingLessons === 0 ? 0 : Math.ceil(remainingLessons / lessonsPerDayAtTarget);
  const realisticCompletionDate = addDaysIso(now, realisticDaysNeeded);

  return {
    isTargetDatePassed,
    isPaceTooHigh,
    needsRecovery,
    isPaceCapped,
    displayedDailyStudyMinutes,
    realisticDaysNeeded,
    realisticCompletionDate,
  };
}

/**
 * Computes a realistic future reset date from today that keeps required velocity <= 4 lessons/day.
 */
export function computeRecommendedTargetDate(params: {
  remainingLessons: number;
  configuredDailyTargetMinutes: number;
  now?: Date;
}): string {
  const { remainingLessons, configuredDailyTargetMinutes, now = new Date() } = params;
  const lessonsPerDay = Math.max(0.5, (configuredDailyTargetMinutes || DEFAULT_NEW_USER_DAILY_MINUTES) / 60);
  const neededDays = remainingLessons === 0 ? 14 : Math.ceil(remainingLessons / lessonsPerDay);
  const minDaysForThreshold = Math.ceil(remainingLessons / RECOVERY_VELOCITY_THRESHOLD) + 1;
  return addDaysIso(now, Math.max(14, neededDays, minDaysForThreshold));
}

/**
 * Estimates focused study duration in minutes for a lesson card CTA (rounded to nearest 5 min).
 */
export function estimateLessonMinutes(lesson: CurriculumMapItem): number {
  const raw =
    10 +
    (lesson.targetVocabCount || 15) * 0.7 +
    (lesson.targetKanjiCount || 5) * 1.5 +
    (lesson.grammarTopics?.length || 2) * 4;
  const clamped = Math.max(20, Math.min(60, raw));
  return Math.round(clamped / 5) * 5;
}

/**
 * Selects the next incomplete lesson and computes its estimated minutes for the Start Today CTA.
 */
export function getNextIncompleteLessonInfo(
  curriculum: CurriculumMapItem[],
  masteryRecords?: Record<string, MasteryRecord>,
  fallbackLessonId?: string
): NextIncompleteLessonSummary {
  const published = curriculum.filter((item) => item.status === 'published');
  const pool = published.length > 0 ? published : curriculum;

  const isDone = (lessonId: string) => {
    const rec = masteryRecords?.[lessonId];
    return rec?.state === 'mastered' || rec?.state === 'retained';
  };

  const nextIncomplete =
    pool.find((item) => !isDone(item.id)) ||
    pool.find((item) => item.id === fallbackLessonId) ||
    pool[0];

  return {
    lesson: nextIncomplete,
    estimatedMinutes: estimateLessonMinutes(nextIncomplete),
  };
}
