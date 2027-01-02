import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Calendar,
  Compass,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { MasteryRecord, UserProfile } from '../../domain/models/types';
import { getPublishedCurriculumMap } from '../utils/curriculum-map';
import { db } from '../../data/db/dexie-db';
import {
  calculateMissionControlReadiness,
  MissionControlReadinessResult,
} from '../../domain/analytics/mission-control-calculator';
import {
  DAILY_TARGET_PRESETS,
  DAILY_TARGET_PRESET_STORAGE_KEY,
  DailyTargetPreset,
  RECOVERY_SPRINT_DAYS,
  RECOVERY_SPRINT_LESSONS_PER_DAY,
  RecoveryChoiceMode,
  computeRecommendedTargetDate,
  computeRecoveryAndPacing,
  getStoredDailyTargetPreset,
  getStoredRecoveryChoice,
  isValidDailyTargetPreset,
  resolveEffectiveDailyTargetMinutes,
  saveStoredDailyTargetPreset,
  saveStoredRecoveryChoice,
} from '../utils/mission-control-planner';
import { Button } from './ui/Button';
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
  onDailyTargetChange?: (minutes: DailyTargetPreset) => void;
  className?: string;
}

export const JLPTMissionControl: React.FC<JLPTMissionControlProps> = ({
  masteryRecords: propMasteryRecords,
  profile,
  onNavigate: _onNavigate,
  onSelectLevel,
  onDailyTargetChange,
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

  const isFreshUser = useMemo(() => {
    const hasPropMastery = Boolean(propMasteryRecords && Object.keys(propMasteryRecords).length > 0);
    return !hasPropMastery && dbRecords.length === 0 && (profile?.studyStreakDays ?? 0) === 0;
  }, [propMasteryRecords, dbRecords.length, profile?.studyStreakDays]);

  const [dailyTargetPreset, setDailyTargetPreset] = useState<number>(() =>
    resolveEffectiveDailyTargetMinutes({
      profileDailyTargetMinutes: profile?.dailyTargetMinutes,
      isNewUser:
        !(propMasteryRecords && Object.keys(propMasteryRecords).length > 0) &&
        (profile?.studyStreakDays ?? 0) === 0,
    })
  );

  const [recoveryChoice, setRecoveryChoice] = useState<RecoveryChoiceMode>(() =>
    getStoredRecoveryChoice()
  );

  // Synchronize planner daily-target preset updates across components/tabs
  useEffect(() => {
    const handlePresetUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<number>;
      if (isValidDailyTargetPreset(customEvent.detail)) {
        setDailyTargetPreset(customEvent.detail);
      }
    };

    const handleStoragePreset = (e: StorageEvent) => {
      if (e.key === DAILY_TARGET_PRESET_STORAGE_KEY && e.newValue) {
        const parsed = Number(e.newValue);
        if (isValidDailyTargetPreset(parsed)) {
          setDailyTargetPreset(parsed);
        }
      }
    };

    window.addEventListener('nihongo_planner_target_updated', handlePresetUpdate);
    window.addEventListener('storage', handleStoragePreset);
    return () => {
      window.removeEventListener('nihongo_planner_target_updated', handlePresetUpdate);
      window.removeEventListener('storage', handleStoragePreset);
    };
  }, []);

  useEffect(() => {
    const stored = getStoredDailyTargetPreset();
    if (stored !== null) {
      setDailyTargetPreset(stored);
    } else if (!isFreshUser && profile?.dailyTargetMinutes) {
      setDailyTargetPreset(profile.dailyTargetMinutes);
    }
  }, [isFreshUser, profile?.dailyTargetMinutes]);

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
  const curriculumMap = useMemo(() => getPublishedCurriculumMap(), []);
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
      completedLessons: completedLessonsCount,
      targetMinutesPerLesson: 60,
      configuredDailyTargetMinutes: Math.min(
        MAX_DAILY_PACE_MINUTES,
        dailyTargetPreset || MAX_DAILY_PACE_MINUTES
      ),
    });
  }, [remainingLessons, daysRemaining, completedLessonsCount, dailyTargetPreset]);

  const requiredDailyVelocity = readinessResult.requiredDailyVelocity;
  const rawEstimatedDailyStudyMinutes = readinessResult.estimatedDailyStudyMinutes;
  const recoveryPacing = useMemo(
    () =>
      computeRecoveryAndPacing({
        remainingLessons,
        daysRemaining,
        targetDate: examTarget.targetDate,
        requiredDailyVelocity,
        rawEstimatedDailyMinutes: rawEstimatedDailyStudyMinutes,
        configuredDailyTargetMinutes: dailyTargetPreset,
      }),
    [
      remainingLessons,
      daysRemaining,
      examTarget.targetDate,
      requiredDailyVelocity,
      rawEstimatedDailyStudyMinutes,
      dailyTargetPreset,
    ]
  );
  const isPaceCapped = recoveryPacing.isPaceCapped;
  const estimatedDailyStudyMinutes = recoveryPacing.displayedDailyStudyMinutes;
  const realisticCompletionDate = recoveryPacing.realisticCompletionDate;
  const presetLessonsPerDay = Math.max(0.25, dailyTargetPreset / 60);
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
        setRecoveryChoice('none');
        saveStoredRecoveryChoice('none');
      }
    },
    [examTarget]
  );

  const handleResetDefaultDate = useCallback(() => {
    const recommendedDate = computeRecommendedTargetDate({
      remainingLessons,
      configuredDailyTargetMinutes: dailyTargetPreset,
    });
    const updated: JLPTExamTarget = {
      ...examTarget,
      targetDate: recommendedDate,
    };
    setExamTarget(updated);
    saveStoredExamTarget(updated);
    setRecoveryChoice('none');
    saveStoredRecoveryChoice('none');
  }, [examTarget, remainingLessons, dailyTargetPreset]);

  const handlePresetChange = useCallback(
    (val: string) => {
      const minutes = Number(val);
      if (!isValidDailyTargetPreset(minutes)) return;
      setDailyTargetPreset(minutes);
      saveStoredDailyTargetPreset(minutes);
      onDailyTargetChange?.(minutes);
    },
    [onDailyTargetChange]
  );

  const handleStartRecoverySprint = useCallback(() => {
    setRecoveryChoice('sprint');
    saveStoredRecoveryChoice('sprint');
  }, []);

  const handleKeepEmergencyPace = useCallback(() => {
    setRecoveryChoice('emergency');
    saveStoredRecoveryChoice('emergency');
  }, []);

  const calmStatusExplanation = useMemo(() => {
    if (!recoveryPacing.needsRecovery) {
      return readinessResult.explanationEn;
    }
    if (recoveryChoice === 'sprint') {
      return `Recovery sprint active (${RECOVERY_SPRINT_LESSONS_PER_DAY} lessons/day for ${RECOVERY_SPRINT_DAYS} days). Realistic finish: ${recoveryPacing.realisticCompletionDate}.`;
    }
    return `Recovery Mode: ${remainingLessons} lessons left. Realistic completion at ${dailyTargetPreset}m/day: ${recoveryPacing.realisticCompletionDate}.`;
  }, [
    recoveryPacing.needsRecovery,
    recoveryPacing.realisticCompletionDate,
    readinessResult.explanationEn,
    recoveryChoice,
    remainingLessons,
    dailyTargetPreset,
  ]);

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
      <div className="flex flex-col gap-3.5 border-b border-border pb-4 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shadow-2xs shrink-0">
              <Compass className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-foreground tracking-tight flex items-baseline gap-2 flex-wrap">
              <span className="whitespace-nowrap">JLPT Mission Control</span>
              <span className="text-xs font-normal text-muted-foreground hidden sm:inline font-sans whitespace-nowrap">
                (Predictive Burn-Down &amp; Velocity Planner)
              </span>
            </h2>
          </div>
          <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            JLPT စာမေးပွဲ အထူးကွပ်ကဲရေးစင်တာ • Real-time curriculum burn-down and study pacing
          </p>
        </div>

        {/* Level, Schedule Preset & Date Selector Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Daily Study Schedule Presets (30 / 60 / 90 / 180 / 360 min) */}
          <div
            className="flex items-center gap-1.5 max-w-full overflow-x-auto no-scrollbar"
            data-testid="planner-daily-target-presets-wrapper"
          >
            <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline shrink-0">
              Daily:
            </span>
            <SegmentedControl
              options={DAILY_TARGET_PRESETS.map((mins) => ({
                value: String(mins),
                label: `${mins}m`,
                title: `Set daily study goal to ${mins} minutes`,
              }))}
              value={String(dailyTargetPreset)}
              onChange={handlePresetChange}
              ariaLabel="Daily study target preset in minutes"
              size="sm"
              className="font-mono"
            />
          </div>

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
              data-testid="planner-exam-date-input"
              aria-label="Target JLPT Exam Date"
              className="text-xs font-mono text-foreground bg-transparent border-0 focus:outline-hidden focus:ring-0 cursor-pointer"
            />
            {effectiveTargetDate !== getNextJLPTExamDate() && (
              <button
                type="button"
                onClick={handleResetDefaultDate}
                className="p-1 text-muted-foreground hover:text-[var(--tone-indigo-fg)] rounded transition cursor-pointer"
                title="Reset to realistic target date"
                aria-label="Reset target date to recommended"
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

      {/* Calm Recovery Mode Card (Replaces "BOOST Critical" when stored date passed or velocity > 4 lessons/day) */}
      {recoveryPacing.needsRecovery && recoveryChoice === 'none' && (
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="amber"
          data-testid="recovery-mode-card"
          aria-label="Recovery Mode"
          className="relative z-10 space-y-3 border-[var(--tone-amber-border)] bg-[var(--tone-amber-bg)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge tone="amber" size="xs" icon={<Sparkles className="w-3 h-3" />} uppercase>
                  Recovery Mode
                </StatusBadge>
                <span
                  data-testid="recovery-lessons-remaining"
                  className="text-xs font-mono font-bold text-foreground"
                >
                  {remainingLessons} lessons remaining
                </span>
              </div>
              <p className="text-xs text-foreground leading-relaxed font-sans">
                {recoveryPacing.isTargetDatePassed
                  ? 'Your target exam date has passed — no rush. Pick a sustainable pace or extend your target date.'
                  : `Your current pace (${requiredDailyVelocity.toFixed(1)} lessons/day) exceeds 4 lessons/day. Choose a calm recovery plan to finish steadily.`}
              </p>
              <p
                data-testid="recovery-realistic-date"
                className="text-[11px] font-mono text-[var(--tone-amber-fg)] break-words"
              >
                Realistic completion at {dailyTargetPreset}m/day ({presetLessonsPerDay.toFixed(1)} lessons/day):{' '}
                <strong>{recoveryPacing.realisticCompletionDate}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="button"
              variant="primary"
              size="sm"
              data-testid="recovery-reset-date-btn"
              onClick={handleResetDefaultDate}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset target date
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              data-testid="recovery-start-sprint-btn"
              onClick={handleStartRecoverySprint}
            >
              Start 7-day recovery sprint (2 lessons/day)
            </Button>
            <Button
              type="button"
              variant="subtle"
              size="sm"
              data-testid="recovery-keep-emergency-btn"
              onClick={handleKeepEmergencyPace}
            >
              Keep emergency pace
            </Button>
          </div>
        </PaperCard>
      )}

      {recoveryPacing.needsRecovery && recoveryChoice === 'sprint' && (
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="sm"
          accent="indigo"
          data-testid="recovery-sprint-banner"
          className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)]"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge tone="indigo" size="xs" uppercase>
                7-Day Recovery Sprint
              </StatusBadge>
              <span className="text-xs font-mono font-bold text-foreground">
                {RECOVERY_SPRINT_LESSONS_PER_DAY} lessons/day · {RECOVERY_SPRINT_DAYS * RECOVERY_SPRINT_LESSONS_PER_DAY} lessons this week
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground break-words">
              {remainingLessons} lessons remaining · Estimated completion at steady pace:{' '}
              <span className="font-mono font-semibold text-foreground">{recoveryPacing.realisticCompletionDate}</span>
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            data-testid="recovery-reset-date-btn"
            onClick={handleResetDefaultDate}
            className="shrink-0"
          >
            Reset target date
          </Button>
        </PaperCard>
      )}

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
          <p className="text-xs text-muted-foreground leading-snug">
            {remainingLessons} lessons remaining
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
          <p
            data-testid="realistic-completion-date"
            className="text-xs text-muted-foreground leading-snug"
            title={`Target goal: ${dailyTargetPreset}m/day (${presetLessonsPerDay.toFixed(1)} lessons/day)`}
          >
            {isPaceCapped
              ? `Capped at 360m/d max · realistic finish ${realisticCompletionDate} (Target: ${dailyTargetPreset}m)`
              : estimatedDailyStudyMinutes >= 60
              ? `Target: ${dailyTargetPreset}m/d · ~${(estimatedDailyStudyMinutes / 60).toFixed(1)}h pace (${presetLessonsPerDay.toFixed(1)}/d)`
              : `Target: ${dailyTargetPreset}m/d · ~${estimatedDailyStudyMinutes}m pace`}
          </p>
        </PaperCard>

        {/* Metric 4: Readiness Status Indicator */}
        {(() => {
          const isNotStarted = readinessResult.status === 'NOT_STARTED';
          const badgeTone = isOnTrack ? 'emerald' : isNotStarted ? 'neutral' : 'amber';
          const toneText = isOnTrack
            ? 'text-[var(--tone-emerald-fg)]'
            : isNotStarted
            ? 'text-muted-foreground'
            : 'text-[var(--tone-amber-fg)]';
          return (
            <PaperCard
              variant="subtle"
              radius="2xl"
              padding="md"
              accent={isOnTrack ? 'emerald' : isNotStarted ? 'indigo' : 'amber'}
              className="space-y-1.5 transition min-w-0"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={`flex items-center font-semibold font-sans whitespace-nowrap shrink-0 ${toneText}`}>
                  {isOnTrack ? (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Readiness Status
                </span>
                <StatusBadge
                  tone={badgeTone}
                  size="xs"
                  uppercase
                  className="font-mono font-bold whitespace-nowrap"
                >
                  {readinessResult.status}
                </StatusBadge>
              </div>
              <div
                aria-label={readinessTextCombined}
                className={`space-y-0.5 tracking-tight ${toneText}`}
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
                {calmStatusExplanation}
              </p>
            </PaperCard>
          );
        })()}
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
