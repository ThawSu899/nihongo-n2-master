import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Calendar,
  Compass,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { MasteryRecord, UserProfile } from '../../domain/models/types';
import { ContentLoader } from '../../data/content/content-loader';
import { db } from '../../data/db/dexie-db';
import {
  calculateMissionControlReadiness,
  MissionControlReadinessResult,
} from '../../domain/analytics/mission-control-calculator';
import { PaperCard } from './ui/PaperCard';
import { ProgressBar } from './ui/ProgressBar';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';

export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2';

export interface JLPTExamTarget {
  targetDate: string; // ISO date 'YYYY-MM-DD'
  targetLevel: JLPTLevel;
}

export const EXAM_TARGET_STORAGE_KEY = 'nihongo_exam_target';
export const MAX_DAILY_PACE_MINUTES = 360;

function formatIsoDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function firstSundayOfMonth(year: number, monthZeroBased: number): Date {
  const firstDay = new Date(year, monthZeroBased, 1);
  const offset = (7 - firstDay.getDay()) % 7;
  return new Date(year, monthZeroBased, 1 + offset);
}

/**
 * Returns the next upcoming official JLPT exam Sunday (1st Sunday of July or December)
 * strictly after/on the provided reference date.
 */
export function getNextJLPTExamDate(referenceDate: Date = new Date()): string {
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  ).getTime();

  for (let yearOffset = 0; yearOffset <= 2; yearOffset += 1) {
    const year = referenceDate.getFullYear() + yearOffset;
    const candidates = [firstSundayOfMonth(year, 6), firstSundayOfMonth(year, 11)];
    for (const candidate of candidates) {
      if (candidate.getTime() > todayMidnight) {
        return formatIsoDateLocal(candidate);
      }
    }
  }
  return '2027-07-04';
}

export function isExamDateInPast(isoDate: string, referenceDate: Date = new Date()): boolean {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return true;
  const [y, m, d] = parts;
  const targetMidnight = new Date(y, (m || 1) - 1, d || 1).getTime();
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  ).getTime();
  return targetMidnight < todayMidnight;
}

export const DEFAULT_EXAM_DATE = getNextJLPTExamDate();
export const DEFAULT_EXAM_LEVEL: JLPTLevel = 'N2';
export const TARGET_LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];

export function getStoredExamTarget(fallbackLevel?: string): JLPTExamTarget {
  const validFallback: JLPTLevel =
    fallbackLevel && (TARGET_LEVELS as string[]).includes(fallbackLevel)
      ? (fallbackLevel as JLPTLevel)
      : DEFAULT_EXAM_LEVEL;

  if (typeof globalThis.localStorage === 'undefined') {
    return { targetDate: DEFAULT_EXAM_DATE, targetLevel: validFallback };
  }

  try {
    const raw = globalThis.localStorage.getItem(EXAM_TARGET_STORAGE_KEY);
    if (!raw) {
      return { targetDate: DEFAULT_EXAM_DATE, targetLevel: validFallback };
    }
    const parsed = JSON.parse(raw);
    const targetDate =
      typeof parsed?.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.targetDate)
        ? parsed.targetDate
        : DEFAULT_EXAM_DATE;
    const targetLevel: JLPTLevel = (TARGET_LEVELS as string[]).includes(parsed?.targetLevel)
      ? parsed.targetLevel
      : validFallback;

    return { targetDate, targetLevel };
  } catch {
    return { targetDate: DEFAULT_EXAM_DATE, targetLevel: validFallback };
  }
}

export function saveStoredExamTarget(target: JLPTExamTarget): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(EXAM_TARGET_STORAGE_KEY, JSON.stringify(target));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nihongo_exam_target_updated', { detail: target }));
    }
  } catch (err) {
    console.warn('Failed to save JLPT exam target to localStorage:', err);
  }
}

export interface JLPTMissionControlProps {
  masteryRecords?: Record<string, MasteryRecord>;
  profile?: UserProfile;
  onNavigate?: (view: string) => void;
  onSelectLevel?: (level: JLPTLevel) => void;
  className?: string;
}

export const JLPTMissionControl: React.FC<JLPTMissionControlProps> = ({
  masteryRecords: propMasteryRecords,
  profile,
  onNavigate: _onNavigate,
  onSelectLevel,
  className = '',
}) => {
  // Configurable Target State (Persisted in localStorage under nihongo_exam_target)
  const [examTarget, setExamTarget] = useState<JLPTExamTarget>(() =>
    getStoredExamTarget(profile?.level)
  );

  // Synchronize state across multiple instances or tabs
  useEffect(() => {
    const handleCustomUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<JLPTExamTarget>;
      if (customEvent.detail) {
        setExamTarget(customEvent.detail);
      }
    };

    const handleStorageUpdate = (e: StorageEvent) => {
      if (e.key === EXAM_TARGET_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setExamTarget({
            targetDate: parsed.targetDate || DEFAULT_EXAM_DATE,
            targetLevel: parsed.targetLevel || DEFAULT_EXAM_LEVEL,
          });
        } catch {
          // ignore malformed storage update
        }
      }
    };

    window.addEventListener('nihongo_exam_target_updated', handleCustomUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('nihongo_exam_target_updated', handleCustomUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  // Hydrate mastery records from IndexedDB
  const [dbRecords, setDbRecords] = useState<MasteryRecord[]>([]);

  useEffect(() => {
    let isCancelled = false;
    const fetchRecords = async () => {
      try {
        const records = await db.mastery_records.toArray();
        if (!isCancelled) {
          setDbRecords(records);
        }
      } catch (err) {
        console.warn('Could not query mastery_records from IndexedDB:', err);
      }
    };

    fetchRecords();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Curriculum map items for the target level
  const curriculumMap = useMemo(() => ContentLoader.getCurriculumMap(), []);
  const levelLessons = useMemo(
    () => curriculumMap.filter((item) => item.level === examTarget.targetLevel),
    [curriculumMap, examTarget.targetLevel]
  );
  const totalLessonsInLevel = levelLessons.length || 1;

  // Completed lessons calculation
  const completedLessonsCount = useMemo(() => {
    const levelLessonIds = new Set(levelLessons.map((l) => l.id.toLowerCase()));
    const completedSet = new Set<string>();

    // 1. From prop masteryRecords if provided
    if (propMasteryRecords) {
      Object.values(propMasteryRecords).forEach((rec) => {
        if (
          (rec.state === 'mastered' || rec.state === 'retained') &&
          (rec.lessonId.toLowerCase().startsWith(`${examTarget.targetLevel.toLowerCase()}.`) ||
            levelLessonIds.has(rec.lessonId.toLowerCase()))
        ) {
          completedSet.add(rec.lessonId.toLowerCase());
        }
      });
    }

    // 2. From IndexedDB live records
    dbRecords.forEach((rec) => {
      if (
        (rec.state === 'mastered' || rec.state === 'retained') &&
        (rec.lessonId.toLowerCase().startsWith(`${examTarget.targetLevel.toLowerCase()}.`) ||
          levelLessonIds.has(rec.lessonId.toLowerCase()))
      ) {
        completedSet.add(rec.lessonId.toLowerCase());
      }
    });

    return completedSet.size;
  }, [propMasteryRecords, dbRecords, levelLessons, examTarget.targetLevel]);

  // Uncompleted lessons remaining
  const remainingLessons = Math.max(0, totalLessonsInLevel - completedLessonsCount);

  // Roll any past exam date forward to the next upcoming official JLPT Sunday
  const isStoredDatePast = useMemo(
    () => isExamDateInPast(examTarget.targetDate),
    [examTarget.targetDate]
  );
  const effectiveTargetDate = useMemo(
    () => (isStoredDatePast ? getNextJLPTExamDate() : examTarget.targetDate),
    [isStoredDatePast, examTarget.targetDate]
  );

  // Days remaining calculation against effective (never-past) JLPT date
  const daysRemaining = useMemo(() => {
    try {
      const [year, month, day] = effectiveTargetDate.split('-').map(Number);
      const targetMidnight = new Date(year, (month || 1) - 1, day || 1).getTime();
      const now = new Date();
      const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const diffMs = targetMidnight - todayMidnight;
      return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    } catch {
      return 1;
    }
  }, [effectiveTargetDate]);

  // Pure calculation of JLPT Mission Control Readiness and Required Daily Velocity
  const readinessResult: MissionControlReadinessResult = useMemo(() => {
    return calculateMissionControlReadiness({
      remainingLessons,
      daysRemaining,
      targetMinutesPerLesson: 60,
      configuredDailyTargetMinutes: Math.min(
        MAX_DAILY_PACE_MINUTES,
        profile?.dailyTargetMinutes || MAX_DAILY_PACE_MINUTES
      ),
    });
  }, [remainingLessons, daysRemaining, profile?.dailyTargetMinutes]);

  const requiredDailyVelocity = readinessResult.requiredDailyVelocity;
  const rawEstimatedDailyStudyMinutes = readinessResult.estimatedDailyStudyMinutes;
  const isPaceCapped = rawEstimatedDailyStudyMinutes > MAX_DAILY_PACE_MINUTES;
  const estimatedDailyStudyMinutes = Math.min(
    MAX_DAILY_PACE_MINUTES,
    rawEstimatedDailyStudyMinutes
  );
  const realisticCompletionDate = useMemo(() => {
    const daysAtCap = Math.max(
      1,
      Math.ceil((remainingLessons * 60) / MAX_DAILY_PACE_MINUTES)
    );
    const d = new Date();
    d.setDate(d.getDate() + daysAtCap);
    return formatIsoDateLocal(d);
  }, [remainingLessons]);
  const isOnTrack = readinessResult.isOnTrack;
  const readinessTextCombined = readinessResult.readinessTextCombined;

  // Progress percentage
  const progressPercent = Math.min(
    100,
    Math.round((completedLessonsCount / totalLessonsInLevel) * 100)
  );

  // Handlers for user interaction
  const handleLevelChange = useCallback(
    (lvl: JLPTLevel) => {
      const updated: JLPTExamTarget = { ...examTarget, targetLevel: lvl };
      setExamTarget(updated);
      saveStoredExamTarget(updated);
      if (onSelectLevel) {
        onSelectLevel(lvl);
      }
    },
    [examTarget, onSelectLevel]
  );

  const handleDateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (val) {
        const updated: JLPTExamTarget = { ...examTarget, targetDate: val };
        setExamTarget(updated);
        saveStoredExamTarget(updated);
      }
    },
    [examTarget]
  );

  const handleResetDefaultDate = useCallback(() => {
    const updated: JLPTExamTarget = {
      ...examTarget,
      targetDate: DEFAULT_EXAM_DATE,
    };
    setExamTarget(updated);
    saveStoredExamTarget(updated);
  }, [examTarget]);

  return (
    <PaperCard
      as="section"
      variant="default"
      radius="3xl"
      padding="lg"
      accent="indigo"
      aria-label="JLPT Mission Control"
      className={`space-y-5 relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Background Accent Pill */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-5 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shadow-2xs">
              <Compass className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
              <span>JLPT Mission Control</span>
              <span className="text-xs font-normal text-muted-foreground hidden sm:inline font-sans">
                (Predictive Burn-Down &amp; Velocity Planner)
              </span>
            </h2>
          </div>
          <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            JLPT စာမေးပွဲ အထူးကွပ်ကဲရေးစင်တာ • Real-time curriculum burn-down and study pacing
          </p>
        </div>

        {/* Level & Date Selector Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Target Level Pills */}
          <SegmentedControl
            options={TARGET_LEVELS.map((lvl) => ({
              value: lvl,
              label: lvl,
              title: `Target JLPT ${lvl}`,
            }))}
            value={examTarget.targetLevel}
            onChange={handleLevelChange}
            ariaLabel="Target JLPT Level"
            size="sm"
            className="font-mono"
          />

          {/* Target Exam Date Input */}
          <div className="flex items-center space-x-1.5 bg-[var(--surface-subtle)] border border-border rounded-xl px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="date"
              value={effectiveTargetDate}
              onChange={handleDateChange}
              aria-label="Target JLPT Exam Date"
              className="text-xs font-mono text-foreground bg-transparent border-0 focus:outline-hidden focus:ring-0 cursor-pointer"
            />
            {effectiveTargetDate !== getNextJLPTExamDate() && (
              <button
                type="button"
                onClick={handleResetDefaultDate}
                className="p-1 text-muted-foreground hover:text-[var(--tone-indigo-fg)] rounded transition cursor-pointer"
                title={`Reset to next JLPT (${getNextJLPTExamDate()})`}
                aria-label="Reset target date to default"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
          {isStoredDatePast && (
            <span data-testid="mission-control-rolled-date-badge" className="inline-flex">
              <StatusBadge tone="sky" size="xs" className="font-mono">
                Next JLPT · {effectiveTargetDate}
              </StatusBadge>
            </span>
          )}
        </div>
      </div>

      {/* Main Burn-Down & Velocity Metrics Grid - Responsive 2-column on compact/laptop, 4-column on wide desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 mt-5 relative z-10">
        {/* Metric 1: Countdown to Exam */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="space-y-1.5 transition min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span className="flex items-center font-medium font-sans text-foreground whitespace-nowrap shrink-0">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Days Remaining
            </span>
            <span className="text-xs font-myanmar leading-[1.68] py-0.5 text-muted-foreground whitespace-nowrap">
              ကျန်ရှိရက်
            </span>
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
              {daysRemaining}
            </span>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              days / <span className="font-myanmar leading-[1.68] py-0.5">ရက်</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            Target: <span className="font-mono font-medium">{effectiveTargetDate}</span> (
            {examTarget.targetLevel})
          </p>
        </PaperCard>

        {/* Metric 2: Required Daily Velocity */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="space-y-1.5 transition min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span className="flex items-center font-medium font-sans text-foreground whitespace-nowrap shrink-0">
              <TrendingUp className="w-3.5 h-3.5 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Daily Velocity
            </span>
            <span className="text-xs font-myanmar leading-[1.68] py-0.5 text-muted-foreground whitespace-nowrap">
              သတ်မှတ်နှုန်း
            </span>
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
              {requiredDailyVelocity.toFixed(2)}
            </span>
            <span className="text-xs text-muted-foreground whitespace-nowrap">lessons / day</span>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {remainingLessons} uncompleted lessons remaining
          </p>
        </PaperCard>

        {/* Metric 3: Estimated Daily Study Minutes */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="space-y-1.5 transition min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span className="flex items-center font-medium font-sans text-foreground whitespace-nowrap shrink-0">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Est. Daily Study
            </span>
            <span className="text-xs font-myanmar leading-[1.68] py-0.5 text-muted-foreground whitespace-nowrap">
              နေ့စဉ်လေ့လာချိန်
            </span>
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span
              data-testid="mission-control-daily-minutes"
              className="text-2xl font-bold font-mono text-foreground tracking-tight"
            >
              {estimatedDailyStudyMinutes}
            </span>
            <span className="text-xs text-muted-foreground whitespace-nowrap">min / day</span>
          </div>
          <p className="text-xs text-muted-foreground truncate" title={`Target goal: ${readinessResult.configuredDailyTargetMinutes}m immersion`}>
            {isPaceCapped
              ? `Capped at 360m/d max · realistic finish ${realisticCompletionDate}`
              : estimatedDailyStudyMinutes >= 60
              ? `~${(estimatedDailyStudyMinutes / 60).toFixed(1)}h required pace (Target: ${readinessResult.configuredDailyTargetMinutes}m)`
              : `Required pace: ~${estimatedDailyStudyMinutes}m/d (Target: ${readinessResult.configuredDailyTargetMinutes}m)`}
          </p>
        </PaperCard>

        {/* Metric 4: Readiness Status Indicator */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent={isOnTrack ? 'emerald' : 'amber'}
          className="space-y-1.5 transition min-w-0"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={`flex items-center font-semibold font-sans whitespace-nowrap shrink-0 ${
                isOnTrack ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-amber-fg)]'
              }`}
            >
              {isOnTrack ? (
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
              )}
              Readiness Status
            </span>
            <StatusBadge
              tone={isOnTrack ? 'emerald' : 'amber'}
              size="xs"
              uppercase
              className="font-mono font-bold whitespace-nowrap"
            >
              {readinessResult.status}
            </StatusBadge>
          </div>
          <div
            aria-label={readinessTextCombined}
            className={`space-y-0.5 tracking-tight ${
              isOnTrack ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-amber-fg)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="block text-lg font-bold font-sans leading-tight whitespace-nowrap"
            >
              {readinessResult.readinessStatusEn}
            </span>
            <span
              aria-hidden="true"
              className="block text-xs font-semibold font-myanmar leading-[1.68] py-0.5 whitespace-nowrap"
            >
              {readinessResult.readinessStatusMy}
            </span>
          </div>
          <p
            className="text-xs leading-relaxed py-0.5 text-muted-foreground"
            title={readinessResult.explanationMy}
          >
            {readinessResult.explanationEn}
          </p>
        </PaperCard>
      </div>

      {/* Visual Burn-Down Progress Bar */}
      <div className="mt-5 pt-4 border-t border-border space-y-2 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-foreground font-sans">
              JLPT {examTarget.targetLevel} Curriculum Mastery
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground font-mono text-[11px]">
              {completedLessonsCount} of {totalLessonsInLevel} lessons completed
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-muted-foreground font-mono text-[11px]">
              {remainingLessons} to burn down
            </span>
            <span
              className={`font-mono font-bold text-xs tabular-nums ${
                isOnTrack ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-amber-fg)]'
              }`}
            >
              {progressPercent}%
            </span>
          </div>
        </div>

        <ProgressBar
          value={progressPercent}
          tone={isOnTrack ? 'emerald' : 'amber'}
          size="md"
        />
      </div>
    </PaperCard>
  );
};
