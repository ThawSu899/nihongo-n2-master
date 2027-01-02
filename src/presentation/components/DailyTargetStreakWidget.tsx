import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Flame,
  CheckCircle2,
  Calendar,
  Trophy,
  Snowflake,
  ArrowRight,
} from 'lucide-react';
import {
  WeeklyHabitDay,
  calculateLongestStreak,
  getWeeklyHabitHistory,
  getLogicalDayKey,
} from '../../domain/analytics/streak-calculator';
import { db } from '../../data/db/dexie-db';
import { PaperCard } from './ui/PaperCard';
import { Button } from './ui/Button';
import { ProgressBar, ProgressRing } from './ui/ProgressBar';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';

export interface DailyTargetStreakWidgetProps {
  currentStreak?: number;
  longestStreak?: number;
  todayCompletedCount?: number;
  defaultTarget?: number;
  onTargetChange?: (newTarget: number) => void;
  weeklyHistory?: WeeklyHabitDay[];
  isStreakProtected?: boolean;
  onStartStudy?: () => void;
  className?: string;
}

const TARGET_PRESETS = [15, 30, 50];
const STORAGE_TARGET_KEY = 'nihongo_daily_target_words';
const STORAGE_FREEZE_KEY = 'nihongo_streak_freeze';

export const DailyTargetStreakWidget: React.FC<DailyTargetStreakWidgetProps> = ({
  currentStreak: propStreak,
  longestStreak: propLongest,
  todayCompletedCount: propCompleted,
  defaultTarget = 30,
  onTargetChange,
  weeklyHistory: propWeekly,
  isStreakProtected: propProtected,
  onStartStudy,
  className = '',
}) => {
  // Target Setting State (Persisted to localStorage)
  const [target, setTarget] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_TARGET_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (TARGET_PRESETS.includes(parsed)) return parsed;
      }
    }
    return defaultTarget;
  });

  // Local Hydrated State from Dexie DB
  const [dbStreak, setDbStreak] = useState<number>(propStreak ?? 0);
  const [dbLongest, setDbLongest] = useState<number>(propLongest ?? 0);
  const [dbCompletedToday, setDbCompletedToday] = useState<number>(propCompleted ?? 0);
  const [dbWeeklyHistory, setDbWeeklyHistory] = useState<WeeklyHabitDay[]>(propWeekly ?? []);
  const [isProtected, setIsProtected] = useState<boolean>(() => {
    if (propProtected !== undefined) return propProtected;
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_FREEZE_KEY) === 'true';
    }
    return false;
  });

  // Query DB asynchronously for live stats
  useEffect(() => {
    let isCancelled = false;

    const loadLiveStats = async () => {
      try {
        const sessions = await db.study_sessions.toArray();
        const longest = calculateLongestStreak(sessions);
        const weekly = getWeeklyHabitHistory(sessions);

        // Calculate today's reviews/exercises
        const now = new Date();
        const todayKey = getLogicalDayKey(now, 4);

        let todayCount = 0;
        // Count from review_logs
        const reviews = await db.review_logs.toArray();
        for (const r of reviews) {
          if (r.reviewedAt && getLogicalDayKey(r.reviewedAt, 4) === todayKey) {
            todayCount++;
          }
        }

        // Add from sessions if reviews are 0
        if (todayCount === 0) {
          for (const s of sessions) {
            if (s.startedAt && getLogicalDayKey(s.startedAt, 4) === todayKey) {
              todayCount += s.exercisesCompleted || 0;
            }
          }
        }

        if (!isCancelled) {
          if (propLongest === undefined) setDbLongest(longest);
          if (propWeekly === undefined) setDbWeeklyHistory(weekly);
          if (propCompleted === undefined) setDbCompletedToday(todayCount);
        }
      } catch {
        // Fallback gracefully in test/SSR environments
      }
    };

    loadLiveStats();

    return () => {
      isCancelled = true;
    };
  }, [propLongest, propWeekly, propCompleted]);

  // Sync prop changes
  useEffect(() => {
    if (propStreak !== undefined) setDbStreak(propStreak);
  }, [propStreak]);

  useEffect(() => {
    if (propLongest !== undefined) setDbLongest(propLongest);
  }, [propLongest]);

  useEffect(() => {
    if (propCompleted !== undefined) setDbCompletedToday(propCompleted);
  }, [propCompleted]);

  useEffect(() => {
    if (propWeekly !== undefined) setDbWeeklyHistory(propWeekly);
  }, [propWeekly]);

  useEffect(() => {
    if (propProtected !== undefined) setIsProtected(propProtected);
  }, [propProtected]);

  // Target change handler
  const handleSetTarget = useCallback(
    (newTarget: number) => {
      setTarget(newTarget);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_TARGET_KEY, String(newTarget));
      }
      onTargetChange?.(newTarget);
    },
    [onTargetChange]
  );

  const effectiveStreak = propStreak !== undefined ? propStreak : dbStreak;
  const effectiveLongest = Math.max(
    effectiveStreak,
    propLongest !== undefined ? propLongest : dbLongest
  );
  const effectiveCompleted = propCompleted !== undefined ? propCompleted : dbCompletedToday;

  const percent = Math.min(100, Math.round((effectiveCompleted / target) * 100));
  const isGoalAchieved = effectiveCompleted >= target;

  // Fallback 7-day matrix if history not yet populated (anchored to today's actual date)
  const displayWeekly: WeeklyHabitDay[] = useMemo(() => {
    if (dbWeeklyHistory && dbWeeklyHistory.length === 7) {
      return dbWeeklyHistory;
    }
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i));
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const isToday = i === 6;
      const daysBack = 6 - i;
      return {
        day: dayNames[d.getDay()],
        date: `${yyyy}-${mm}-${dd}`,
        completed: effectiveStreak > daysBack,
        isToday,
        count: effectiveStreak > daysBack ? 1 : 0,
      };
    });
  }, [dbWeeklyHistory, effectiveStreak]);

  return (
    <PaperCard
      as="section"
      variant="default"
      radius="3xl"
      padding="md"
      aria-label="Daily Target and Study Streak Dashboard"
      className={`space-y-5 ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] shrink-0 shadow-2xs">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-foreground font-bold text-base sm:text-lg flex items-center gap-2">
              <span>Daily Target &amp; Study Streak</span>
              {isProtected && (
                <StatusBadge
                  tone="sky"
                  size="xs"
                  icon={<Snowflake className="w-3 h-3" />}
                  className="font-mono"
                >
                  Protected
                </StatusBadge>
              )}
            </h3>
            <p className="text-muted-foreground text-xs font-myanmar mt-0.5 leading-relaxed py-0.5">
              နေ့စဉ် လေ့လာရေး ပန်းတိုင်နှင့် ရက်ဆက် လေ့လာမှု အလေ့အကျင့်
            </p>
          </div>
        </div>

        {/* Quick Goal Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Goal:</span>
          <SegmentedControl
            options={TARGET_PRESETS.map((t) => ({
              value: String(t),
              label: `${t}w`,
              title: `Set daily target to ${t} words`,
            }))}
            value={String(target)}
            onChange={(val) => handleSetTarget(Number(val))}
            ariaLabel="Daily word goal preset"
            variant="primary"
            size="sm"
            className="font-mono"
          />
        </div>
      </div>

      {/* 3-Column Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Consecutive Study Streak & Flame */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="amber"
          className="space-y-3 transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--tone-amber-fg)] flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> Study Streak
            </span>
            <StatusBadge tone="amber" size="xs" className="font-mono font-semibold">
              {effectiveStreak > 0 ? 'Active 🔥' : 'Start Today'}
            </StatusBadge>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black font-mono text-[var(--tone-amber-fg)] tracking-tight tabular-nums">
              {effectiveStreak}
            </span>
            <span className="text-xs text-[var(--tone-amber-fg)] font-medium font-myanmar py-0.5">
              {`${effectiveStreak === 1 ? 'Day' : 'Days'} / ရက်ဆက်`}
            </span>
          </div>

          <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground font-mono">
            <span>Longest: <strong className="text-foreground">{`${effectiveLongest}d`}</strong></span>
            <span className="text-muted-foreground">04:00 AM Rollover</span>
          </div>
        </PaperCard>

        {/* Card 2: Today's Target Circular & Linear Progress */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="flex items-center justify-between gap-4 transition"
        >
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-muted-foreground flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" /> Today&apos;s Target
              </span>
              <span className="font-mono font-bold text-[var(--tone-indigo-fg)] tabular-nums">{percent}%</span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-foreground tabular-nums">
                {effectiveCompleted}
              </span>
              <span className="text-xs font-mono text-muted-foreground">{`/ ${target} words`}</span>
            </div>

            <ProgressBar value={percent} tone="indigo" size="xs" />

            <p className="text-[10px] font-myanmar text-muted-foreground leading-[1.68] py-0.5 break-words">
              {isGoalAchieved
                ? '🎉 ယနေ့ ပန်းတိုင် ပြည့်မီပါပြီ!'
                : `ပန်းတိုင်ရောက်ရန် ${Math.max(0, target - effectiveCompleted)} လိုပါသည်`}
            </p>
          </div>

          <ProgressRing percent={percent} size={80} strokeWidth={6} tone="indigo">
            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-xs font-mono font-bold text-foreground tabular-nums">{percent}%</span>
              {isGoalAchieved && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)] mt-0.5" />}
            </div>
          </ProgressRing>
        </PaperCard>

        {/* Card 3: 7-Day Weekly Habit Matrix */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="emerald"
          className="space-y-3 transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--tone-emerald-fg)]" /> 7-Day Habit Tracker
            </span>
            <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
              {`${displayWeekly.filter((w) => w.completed).length}/7 days`}
            </span>
          </div>

          {/* 7-Day Visual Matrix Stationery Stamp Pills */}
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {displayWeekly.map((item, idx) => {
              const jaDays = ['月', '火', '水', '木', '金', '土', '日'];
              const jaLabel = jaDays[idx % 7];
              return (
                <div key={`${item.date}-${idx}`} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-xl border border-b-2 flex items-center justify-center text-xs font-bold transition shadow-2xs ${
                      item.completed
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] border-b-emerald-600/60 text-[var(--tone-emerald-fg)]'
                        : item.isToday
                        ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] border-b-amber-500/70 text-[var(--tone-amber-fg)] ring-2 ring-[var(--tone-amber-border)]'
                        : 'bg-card border-border text-muted-foreground'
                    }`}
                    title={`${item.day} (${item.date}): ${
                      item.completed ? 'Study session completed' : 'No study'
                    }`}
                  >
                    {item.completed ? (
                      <span className="font-japanese-serif text-xs" aria-label="Completed">
                        {jaLabel}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono">{item.day.slice(0, 1)}</span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-mono ${
                      item.isToday ? 'text-[var(--tone-amber-fg)] font-bold' : 'text-muted-foreground'
                    }`}
                  >
                    {item.day.slice(0, 3)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Footer Action */}
          <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-myanmar text-[10px] leading-[1.68] py-0.5">၇ ရက်တာ လေ့လာမှုမှတ်တမ်း</span>
            {onStartStudy && (
              <Button
                variant="ghost"
                size="xs"
                onClick={onStartStudy}
                rightIcon={<ArrowRight className="w-3 h-3" />}
                className="text-[var(--tone-indigo-fg)] font-mono"
              >
                Study
              </Button>
            )}
          </div>
        </PaperCard>
      </div>
    </PaperCard>
  );
};
