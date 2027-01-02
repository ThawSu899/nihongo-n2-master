import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Clock,
  Layers,
  Award,
  AlertTriangle,
  ChevronRight,
  Calendar,
  CheckCircle,
  TrendingUp,
  Flame,
  ShieldCheck,
  BookOpen,
  Zap,
  Mic,
  Library,
  Languages,
  Sparkles,
} from 'lucide-react';
import {
  UserProfile,
  MasteryRecord,
  DailyPlan,
  StudyTimerState,
  CurriculumMapItem,
  SRSCard,
} from '../../domain/models/types';
import { getPublishedCurriculumMap } from '../utils/curriculum-map';
import { db } from '../../data/db/dexie-db';
import { detectLeechCards } from '../../domain/srs/srs-scheduler';
import { ReminderBanner } from '../components/ReminderBanner';
import { DailyLoopCard } from '../components/DailyLoopCard';
import { TodayJlptPlanCard } from '../components/TodayJlptPlanCard';
import { LevelMasteryWidget } from '../components/LevelMasteryWidget';
import { JLPTMissionControl } from '../components/JLPTMissionControl';
import {
  DAILY_TARGET_PRESET_STORAGE_KEY,
  DailyTargetPreset,
  getNextIncompleteLessonInfo,
  getStoredDailyTargetPreset,
  isValidDailyTargetPreset,
  saveStoredDailyTargetPreset,
} from '../utils/mission-control-planner';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { getJlptLevelStyle } from '../../services/level-styles';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge, StatusTone } from '../components/ui/StatusBadge';
import { ProgressBar, ProgressRing } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

export const ONBOARDING_DISMISSED_STORAGE_KEY = 'nihongo_onboarding_dismissed_v1';

interface HomeScreenProps {
  profile: UserProfile;
  masteryRecord?: MasteryRecord;
  masteryRecords?: Record<string, MasteryRecord>;
  srsCards?: SRSCard[];
  dailyPlan: DailyPlan;
  dueSrsCount: number;
  todayMinutes: number;
  timerState: StudyTimerState;
  onStartStudy: (lessonId?: string) => void;
  onOpenSrs: () => void;
  onOpenTests: () => void;
  onOpenTestsTab?: (tab: 'dictation' | 'compare' | 'recall' | 'quarantine') => void;
  onStartWeakSpotFix?: () => void;
  onNavigate: (view: string) => void;
  onSelectLevel?: (level: 'N5' | 'N4' | 'N3' | 'N2') => void;
  onOpenReference?: (tab?: 'counters' | 'expressions' | 'mistakes') => void;
  focusedLesson?: CurriculumMapItem;
  totalLessonsInLevel?: number;
  streakDays?: number;
  longestStreak?: number;
  todayCompletedWords?: number;
  trueRetention?: number | null;
  onOpenPlacement?: () => void;
  onUpdateDailyTarget?: (minutes: DailyTargetPreset) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  masteryRecord,
  masteryRecords,
  srsCards,
  dailyPlan,
  dueSrsCount,
  todayMinutes,
  timerState,
  onStartStudy,
  onOpenSrs,
  onOpenTests,
  onOpenTestsTab,
  onStartWeakSpotFix,
  onNavigate,
  onSelectLevel,
  onOpenReference,
  focusedLesson,
  totalLessonsInLevel,
  streakDays,
  trueRetention,
  onOpenPlacement,
  onUpdateDailyTarget,
}) => {
  const [plannerDailyTarget, setPlannerDailyTarget] = useState<number>(
    () => getStoredDailyTargetPreset() ?? (profile.dailyTargetMinutes || 90)
  );

  useEffect(() => {
    const stored = getStoredDailyTargetPreset();
    if (stored === null && profile.dailyTargetMinutes) {
      setPlannerDailyTarget(profile.dailyTargetMinutes);
    }
  }, [profile.dailyTargetMinutes]);

  useEffect(() => {
    const handlePresetEvent = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (isValidDailyTargetPreset(custom.detail)) {
        setPlannerDailyTarget(custom.detail);
      }
    };
    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === DAILY_TARGET_PRESET_STORAGE_KEY && e.newValue) {
        const parsed = Number(e.newValue);
        if (isValidDailyTargetPreset(parsed)) {
          setPlannerDailyTarget(parsed);
        }
      }
    };
    window.addEventListener('nihongo_planner_target_updated', handlePresetEvent);
    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener('nihongo_planner_target_updated', handlePresetEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);

  const goalMinutes = plannerDailyTarget;
  const goalLabel =
    goalMinutes >= 60 && goalMinutes % 60 === 0 ? `${goalMinutes / 60}h` : `${goalMinutes}m`;
  const goalTitlePeriod =
    goalMinutes >= 60 && goalMinutes % 60 === 0
      ? `${goalMinutes / 60}-Hour`
      : `${goalMinutes}-Min`;
  const progressPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const effectiveStreak = streakDays ?? profile.studyStreakDays ?? 0;
  const effectiveRetention = trueRetention !== undefined ? trueRetention : null;

  const [isOnboardingDismissed, setIsOnboardingDismissed] = useState<boolean>(() => {
    if (typeof globalThis.localStorage === 'undefined') return false;
    try {
      return globalThis.localStorage.getItem(ONBOARDING_DISMISSED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const isFreshLearner =
    Object.keys(masteryRecords || {}).length === 0 && (srsCards?.length ?? 0) === 0;
  const showOnboardingCard = isFreshLearner && !isOnboardingDismissed;

  const handleDismissOnboarding = () => {
    setIsOnboardingDismissed(true);
    if (typeof globalThis.localStorage !== 'undefined') {
      try {
        globalThis.localStorage.setItem(ONBOARDING_DISMISSED_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
    }
  };

  // Real-time Leech & Weak items detection (lapses >= 2 or easeFactor <= 1.6)
  const [leechCardsCount, setLeechCardsCount] = useState<number>(() => {
    if (srsCards && srsCards.length > 0) {
      return detectLeechCards(srsCards).length;
    }
    return 0;
  });

  useEffect(() => {
    let isCancelled = false;
    const fetchLeeches = async () => {
      try {
        const cards = await db.srs_cards.toArray();
        if (!isCancelled) {
          setLeechCardsCount(detectLeechCards(cards).length);
        }
      } catch {
        // ignore background error
      }
    };
    fetchLeeches();
    return () => {
      isCancelled = true;
    };
  }, [srsCards]);

  const handleLaunchLeechDrill = () => {
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('nihongo_srs_leech_mode', 'true');
    }
    onOpenSrs();
  };

  const levelStats = useMemo(() => {
    const stats: Record<'N5' | 'N4' | 'N3' | 'N2', { completedLessons: number; masteredVocab: number }> = {
      N5: { completedLessons: 0, masteredVocab: 0 },
      N4: { completedLessons: 0, masteredVocab: 0 },
      N3: { completedLessons: 0, masteredVocab: 0 },
      N2: { completedLessons: 0, masteredVocab: 0 },
    };

    if (masteryRecords) {
      Object.values(masteryRecords).forEach((rec) => {
        const lvl = rec.lessonId.split('.')[0]?.toUpperCase() as 'N5' | 'N4' | 'N3' | 'N2';
        if (lvl && stats[lvl] && (rec.state === 'mastered' || rec.state === 'retained')) {
          stats[lvl].completedLessons += 1;
        }
      });
    }

    if (srsCards && srsCards.length > 0) {
      srsCards.forEach((card) => {
        if (
          card.itemType === 'vocab' &&
          (card.stability >= 5 || card.intervalDays >= 14 || card.state === 'review')
        ) {
          const lvl = card.lessonId.split('.')[0]?.toUpperCase() as 'N5' | 'N4' | 'N3' | 'N2';
          if (lvl && stats[lvl]) {
            stats[lvl].masteredVocab += 1;
          }
        }
      });
    } else if (masteryRecords) {
      // Direct proportion estimation if raw SRS cards aren't hydrated
      (['N5', 'N4', 'N3', 'N2'] as const).forEach((lvl) => {
        stats[lvl].masteredVocab = stats[lvl].completedLessons * 30;
      });
    }

    return stats;
  }, [masteryRecords, srsCards]);

  const allCurriculum = useMemo(() => getPublishedCurriculumMap(), []);
  const currentLessonId = profile.currentLessonId || 'n5.l01';
  const nextIncompleteInfo = useMemo(
    () => getNextIncompleteLessonInfo(allCurriculum, masteryRecords, currentLessonId),
    [allCurriculum, masteryRecords, currentLessonId]
  );
  const activeLesson: CurriculumMapItem =
    focusedLesson ||
    allCurriculum.find((m) => m.id === currentLessonId) ||
    allCurriculum[0];

  const levelLessons = allCurriculum.filter((m) => m.level === activeLesson.level);
  const totalInLevel = totalLessonsInLevel || levelLessons.length || 30;

  const isSessionActive = timerState.state === 'running' || timerState.state === 'paused';
  const masteryState = masteryRecord?.state || 'new';

  const getMasteryTone = (state: string): StatusTone => {
    switch (state) {
      case 'mastered':
        return 'emerald';
      case 'retained':
        return 'indigo';
      case 'familiar':
        return 'sky';
      case 'learning':
        return 'amber';
      default:
        return 'neutral';
    }
  };

  // Title formatting: extract japanese subtitle if in parentheses
  const titleMatch = activeLesson.title.match(/^(.*?)(?:\s*[（(](.*?)[）)])?$/);
  const mainTitle = titleMatch?.[1] || activeLesson.title;
  const jaTitle = titleMatch?.[2]
    ? `（${titleMatch[2]}）`
    : activeLesson.id === 'n5.l01'
    ? '（挨拶・自己紹介）'
    : '';

  // Dynamic description
  const descriptionNode =
    activeLesson.id === 'n5.l01' ? (
      <>
        Foundational Japanese greetings, affirmative copula (
        <code className="text-[var(--tone-rose-fg)] bg-[var(--tone-rose-bg)] px-1.5 py-0.5 rounded border border-[var(--tone-rose-border)]">
          X は Y です
        </code>
        ), question formation, and kanji in context (
        <ruby>
          学<rt className="text-[10px]">がく</rt>
        </ruby>
        ,{' '}
        <ruby>
          生<rt className="text-[10px]">せい</rt>
        </ruby>
        ,{' '}
        <ruby>
          先<rt className="text-[10px]">せん</rt>
        </ruby>
        ).
      </>
    ) : (
      <>
        {activeLesson.module} •{' '}
        {activeLesson.grammarTopics?.length
          ? activeLesson.grammarTopics.join(' · ')
          : 'Core Patterns'}
        . Target:{' '}
        <span className="text-foreground font-mono font-medium">
          {activeLesson.targetVocabCount} vocabulary
        </span>{' '}
        and{' '}
        <span className="text-foreground font-mono font-medium">
          {activeLesson.targetKanjiCount} kanji
        </span>
        .
      </>
    );

  const startButtonText = isSessionActive
    ? 'CONTINUE LESSON'
    : masteryState === 'mastered' || masteryState === 'retained'
    ? `REVIEW LESSON (${activeLesson.level} D${activeLesson.number})`
    : `START STUDY (${activeLesson.level} DAY ${activeLesson.number})`;

  return (
    <PageContainer size="wide" spacing="normal">
      {/* Compact Welcome Header */}
      <SectionHeader
        divider
        title={
          <span className="flex items-center gap-2">
            <span>Welcome back, {profile.name || 'Learner'}</span>
            <span className="text-sm font-normal text-muted-foreground hidden sm:inline">👋</span>
          </span>
        }
        subtitle={`JLPT ${activeLesson.level} Track • ${Math.round(progressPercent)}% of today's daily goal`}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap" data-testid="home-top-goal-streak">
            {onOpenPlacement && (
              <Button
                type="button"
                data-testid="home-placement-quiz-btn"
                variant="secondary"
                size="xs"
                onClick={onOpenPlacement}
                className="font-mono"
              >
                Placement Quiz
              </Button>
            )}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-xs font-semibold shadow-2xs"
              title="Consecutive daily study streak"
              data-testid="home-top-streak-pill"
            >
              <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="font-mono tabular-nums">{effectiveStreak}d</span>
            </div>
            <div
              className="inline-flex items-center justify-center gap-2 px-1.5 sm:pl-1.5 sm:pr-3 py-1 rounded-2xl bg-card border border-border shadow-2xs"
              title={`Daily goal: ${todayMinutes}/${goalMinutes} min`}
              data-testid="home-top-goal-ring"
            >
              <ProgressRing
                percent={progressPercent}
                size={34}
                strokeWidth={3.5}
                tone={(() => {
                  const t = getJlptLevelStyle(activeLesson.level).tone;
                  return t === 'neutral' ? 'indigo' : t;
                })()}
              >
                <span className="text-[10px] font-mono font-bold text-foreground tabular-nums">
                  {progressPercent}%
                </span>
              </ProgressRing>
              <div className="leading-tight hidden sm:block">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  Daily Goal
                </span>
                <span className="block text-xs font-mono font-semibold text-foreground tabular-nums">
                  {todayMinutes}/{goalMinutes}m
                </span>
              </div>
            </div>
          </div>
        }
      />

      {/* =========================================================================
          HERO STUDY CTA CARD: Immediate Above-the-Fold START STUDY Action
          ========================================================================= */}
      {(() => {
        const lvlStyle = getJlptLevelStyle(activeLesson.level);
        return (
      <PaperCard
        as="section"
        variant="elevated"
        radius="3xl"
        padding="lg"
        accent={lvlStyle.accent}
        data-testid="start-today-cta-card"
        aria-label="Continue Learning Hero Section"
        className={`relative overflow-hidden transition-colors duration-300 ${lvlStyle.heroBorderClass} ${lvlStyle.heroWashClass}`}
      >
        {/* Subtle Background Kanji Watermark positioned cleanly behind empty backdrop */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute right-6 bottom-1 text-8xl font-japanese-serif font-bold leading-none text-foreground/[0.045] dark:text-foreground/[0.06] select-none pointer-events-none"
        >
          {lvlStyle.kanjiChar}
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl min-w-0">
            {/* Clean Meta Tags Row (No duplicated streak badge) */}
            <div className="flex items-center flex-wrap gap-2 text-xs">
              <StatusBadge tone="indigo" size="sm" uppercase>
                Current Focus
              </StatusBadge>
              <span className="text-muted-foreground font-mono text-[11px] whitespace-nowrap">
                {activeLesson.level} Day {activeLesson.number} · {activeLesson.number}/{totalInLevel}
              </span>
              <StatusBadge tone={getMasteryTone(masteryState)} size="xs" uppercase>
                {masteryState}
              </StatusBadge>
              <span className="hanko-stamp px-1.5 py-0.5 text-[10px] tracking-wider border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] bg-[var(--tone-rose-bg)]">
                {activeLesson.level} · 必勝
              </span>
            </div>

            {/* Lesson Title */}
            <div>
              <h1
                data-testid="start-today-lesson-name"
                className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-baseline gap-2 flex-wrap"
              >
                <span>{mainTitle}</span>
                {jaTitle && (
                  <span className="text-muted-foreground font-japanese text-sm sm:text-base font-normal">
                    {jaTitle}
                  </span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1.5 font-myanmar py-0.5">
                {descriptionNode}
              </p>
            </div>

            {/* Competency Chips: wrap cleanly on narrow mobile with zero clipped text */}
            <div className="flex items-center flex-wrap gap-2 text-xs pt-0.5">
              <StatusBadge tone="neutral" size="xs" className="font-mono whitespace-nowrap shrink-0">
                {activeLesson.targetVocabCount} Vocabulary
              </StatusBadge>
              <StatusBadge tone="neutral" size="xs" className="font-mono whitespace-nowrap shrink-0">
                {activeLesson.targetKanjiCount} Kanji
              </StatusBadge>
              <StatusBadge
                tone="neutral"
                size="xs"
                icon={<Clock className="w-3 h-3" />}
                className="font-mono whitespace-nowrap shrink-0"
              >
                <span data-testid="start-today-estimated-minutes">
                  ~{nextIncompleteInfo.estimatedMinutes} min
                </span>
              </StatusBadge>
              {activeLesson.grammarTopics?.length > 0 && (
                <StatusBadge tone="neutral" size="xs" className="font-mono whitespace-nowrap shrink-0">
                  {activeLesson.grammarTopics.length} Patterns
                </StatusBadge>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2.5 shrink-0">
            <Button
              variant="primary"
              size="lg"
              data-testid="start-today-lesson-btn"
              onClick={() => onStartStudy(activeLesson.id)}
              leftIcon={<Play className="w-4 h-4 fill-current" />}
            >
              {startButtonText}
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('curriculum')}
                className="flex-1"
              >
                Curriculum Map
              </Button>
              {onOpenReference && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onOpenReference('counters')}
                  leftIcon={<BookOpen className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
                  title="Open N5 Counters & Expressions Reference Workbench"
                >
                  <span className="hidden sm:inline">Reference</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </PaperCard>
        );
      })()}

      {/* Compact Offline Schedule Reminder Bar (below Hero so START STUDY stays at top) */}
      <ReminderBanner blocks={dailyPlan.blocks} dateIso={dailyPlan.date} />

      {/* Daily Learning Loop: 1 clear next step + 5 checkable tasks */}
      <DailyLoopCard
        dueSrsCount={dueSrsCount}
        activeLessonId={activeLesson.id}
        activeLessonLabel={`${activeLesson.level} · D${activeLesson.number} ${activeLesson.title}`}
        onStartStudy={onStartStudy}
        onOpenSrs={onOpenSrs}
        onNavigate={onNavigate}
        onOpenTestsTab={onOpenTestsTab}
      />

      {/* Focused Daily JLPT Countdown & Weakest-Skill Plan */}
      <TodayJlptPlanCard
        masteryRecords={masteryRecords}
        dueSrsCount={dueSrsCount}
        activeLevel={activeLesson.level}
        dailyTargetMinutes={goalMinutes}
        onStartStudy={() => onStartStudy(activeLesson.id)}
        onOpenSrs={onOpenSrs}
        onOpenTests={onOpenTests}
        onOpenTestsTab={onOpenTestsTab}
      />

      {/* First-Time Learner Onboarding Checklist Card */}
      {showOnboardingCard && (
        <PaperCard
          data-testid="home-onboarding-card"
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="space-y-3 bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                  QUICK START GUIDE
                </StatusBadge>
                <span className="text-xs sm:text-sm font-bold text-foreground font-myanmar py-0.5">
                  ပထမဆုံး စတင်လေ့လာသူများအတွက် လမ်းညွှန် (၃ ဆင့်)
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                N5 မှ N2 ထိ စနစ်တကျ တိုးတက်စေရန် အောက်ပါ အဆင့် ၃ ဆင့်ဖြင့် နေ့စဉ် လေ့လာနိုင်ပါသည်။
              </p>
            </div>
            <Button
              data-testid="onboarding-dismiss-btn"
              type="button"
              variant="secondary"
              size="xs"
              onClick={handleDismissOnboarding}
              className="shrink-0"
            >
              Hide Guide
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onStartStudy(activeLesson.id)}
              className="p-3 rounded-xl bg-card border border-border hover:border-primary/50 text-left transition cursor-pointer space-y-1"
            >
              <span className="text-[11px] font-mono font-bold text-[var(--tone-indigo-fg)] block">
                STEP 1 · DAILY LESSON
              </span>
              <span className="text-xs font-semibold text-foreground block font-myanmar py-0.5">
                15-Stage သင်ခန်းစာ စတင်ပါ ({activeLesson.level} D{activeLesson.number})
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSrs}
              className="p-3 rounded-xl bg-card border border-border hover:border-primary/50 text-left transition cursor-pointer space-y-1"
            >
              <span className="text-[11px] font-mono font-bold text-[var(--tone-emerald-fg)] block">
                STEP 2 · SRS RETENTION
              </span>
              <span className="text-xs font-semibold text-foreground block font-myanmar py-0.5">
                SRS Flashcards များဖြင့် နေ့စဉ် ပြန်လည်စစ်ဆေးပါ
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="p-3 rounded-xl bg-card border border-border hover:border-primary/50 text-left transition cursor-pointer space-y-1"
            >
              <span className="text-[11px] font-mono font-bold text-[var(--tone-amber-fg)] block">
                STEP 3 · VOICE &amp; GOAL
              </span>
              <span className="text-xs font-semibold text-foreground block font-myanmar py-0.5">
                နေ့စဉ်အချိန်သတ်မှတ်ပြီး ဂျပန်အသံထွက် စစ်ဆေးပါ
              </span>
            </button>
          </div>
        </PaperCard>
      )}

      {/* Quick 10-Minute Weak-Spot Fix Callout */}
      <PaperCard
        data-testid="home-weakspot-quickfix-card"
        interactive
        variant="default"
        radius="2xl"
        padding="md"
        accent="amber"
        onClick={() => (onStartWeakSpotFix ? onStartWeakSpotFix() : onNavigate('tests'))}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
      >
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] flex items-center justify-center text-[var(--tone-amber-fg)] shrink-0 shadow-xs">
            <Clock className="w-5 h-5 text-[var(--tone-amber-fg)]" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span className="text-sm font-bold text-foreground">
                10-Min Weak-Spot Quick Fix
              </span>
              <StatusBadge tone="amber" size="xs" className="font-mono">
                Fast Warmup
              </StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 font-myanmar leading-[1.68] py-0.5">
              အချိန်နည်းသောနေ့များတွင် အားနည်းသော သဒ္ဒါ၊ Leech နှင့် စာမေးပွဲအမှားများကို ၁၀ မိနစ်အတွင်း ပြန်လည်လေ့ကျင့်ပါ။
            </p>
          </div>
        </div>

        <Button
          data-testid="home-weakspot-quickfix-btn"
          type="button"
          variant="tint-amber"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            if (onStartWeakSpotFix) {
              onStartWeakSpotFix();
            } else {
              onNavigate('tests');
            }
          }}
          rightIcon={<ChevronRight className="w-4 h-4" />}
          className="shrink-0"
        >
          Start 10m Fix
        </Button>
      </PaperCard>

      {/* =========================================================================
          PRIORITY CALLOUT: Urgent SRS Reviews Due Today
          ========================================================================= */}
      {dueSrsCount > 0 && (
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="indigo"
          onClick={onOpenSrs}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-center text-[var(--tone-indigo-fg)] shrink-0 shadow-xs">
              <Zap className="w-5 h-5 text-[var(--tone-indigo-fg)]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground">
                  {dueSrsCount} Cards Due for FSRS Review
                </span>
                <StatusBadge tone="indigo" size="xs" uppercase>
                  Due Now
                </StatusBadge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Cards due before 04:00 AM rollover. Regular SRS review ensures 90% target retention.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSrs();
            }}
            rightIcon={<ChevronRight className="w-4 h-4" />}
            className="shrink-0"
          >
            Review Now
          </Button>
        </PaperCard>
      )}

      {/* =========================================================================
          PRIORITY CALLOUT: Leech & Weak Items Drill Quick-Launch Badge
          ========================================================================= */}
      {leechCardsCount > 0 && (
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="rose"
          onClick={handleLaunchLeechDrill}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex items-center justify-center text-[var(--tone-rose-fg)] shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-[var(--tone-rose-fg)] transition-colors">
                  🔥 Leech Drill Mode (အားနည်းချက် အထူးလေ့ကျင့်ခန်း)
                </span>
                <StatusBadge tone="rose" size="xs">
                  {`${leechCardsCount} Items`}
                </StatusBadge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-sans leading-relaxed">
                Leech &amp; Weak Items Detector (အမှားများသော ဝေါဟာရနှင့် သဒ္ဒါများ) • Isolate and master high-failure items without waiting for standard intervals (Lapses ≥ 2 or EF ≤ 1.6).
              </p>
            </div>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleLaunchLeechDrill();
            }}
            rightIcon={<ChevronRight className="w-4 h-4" />}
            className="shrink-0"
          >
            Drill Now (အထူးလေ့ကျင့်မည်)
          </Button>
        </PaperCard>
      )}

      {/* =========================================================================
          JLPT MISSION CONTROL (Burn-Down & Velocity Engine)
          ========================================================================= */}
      <JLPTMissionControl
        masteryRecords={masteryRecords}
        profile={profile}
        onNavigate={onNavigate}
        onSelectLevel={onSelectLevel}
        onDailyTargetChange={(minutes) => {
          setPlannerDailyTarget(minutes);
          saveStoredDailyTargetPreset(minutes);
          onUpdateDailyTarget?.(minutes);
        }}
      />

      {/* =========================================================================
          STREAMLINED BENTO METRICS GRID (Modern Academic Paper)
          ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Metric 1: Daily Target (Dynamic Goal) */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          className="space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="flex items-center font-medium text-foreground">
                <Clock className="w-4 h-4 mr-1.5 text-[var(--tone-indigo-fg)]" /> {`Daily Target (${goalLabel})`}
              </span>
              <span className="font-mono text-[var(--tone-indigo-fg)] font-bold">{progressPercent}%</span>
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold text-foreground font-mono tracking-tight">
                {todayMinutes}
              </span>
              <span className="text-xs text-muted-foreground">/ {goalMinutes} min</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <ProgressBar value={progressPercent} tone="indigo" size="xs" />
            <p className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
              {todayMinutes >= goalMinutes
                ? '🎉 နေ့စဉ် ရည်မှန်းချက် ပြည့်မီပါပြီ!'
                : `နေ့စဉ် ${goalLabel} လေ့လာရေး ပန်းတိုင်`}
            </p>
          </div>
        </PaperCard>

        {/* Metric 2: Reviews Due Today */}
        <PaperCard
          interactive
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="indigo"
          onClick={onOpenSrs}
          className="space-y-3 cursor-pointer group flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="flex items-center font-medium text-indigo-700 dark:text-indigo-400">
                <Layers className="w-4 h-4 mr-1.5 text-primary" /> Reviews Due Today
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold text-foreground font-mono tracking-tight">
                {dueSrsCount}
              </span>
              <span className="text-xs text-muted-foreground">cards</span>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground font-sans leading-tight">
            {dueSrsCount > 0
              ? 'Cards due before 04:00 AM rollover'
              : 'All caught up! No reviews pending.'}
          </p>
        </PaperCard>

        {/* Metric 3: Active Study Streak */}
        <PaperCard
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="amber"
          className="space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="flex items-center font-medium text-amber-800 dark:text-amber-400">
                <Flame className="w-4 h-4 mr-1.5 text-amber-600 dark:text-amber-400" /> Study Streak
              </span>
              <StatusBadge tone="amber" size="xs">
                {effectiveStreak > 0 ? `${effectiveStreak}d Streak` : 'Start'}
              </StatusBadge>
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold text-foreground font-mono tracking-tight">
                {effectiveStreak}
              </span>
              <span className="text-xs text-amber-800 dark:text-amber-400 font-medium font-sans">
                {`${effectiveStreak === 1 ? 'Day' : 'Days'} / ရက်ဆက်`}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground font-myanmar leading-relaxed py-0.5">
            {effectiveStreak > 0
              ? `${effectiveStreak} ရက် ဆက်တိုက်လေ့လာထားသည်`
              : 'ယနေ့ စတင်လေ့လာပါ (04:00 AM Rollover)'}
          </p>
        </PaperCard>

        {/* Metric 4: 30-Day True Retention */}
        <PaperCard
          interactive
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="sky"
          onClick={onOpenSrs}
          className="space-y-3 cursor-pointer group flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="flex items-center font-medium text-sky-800 dark:text-sky-300">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-sky-600 dark:text-sky-400" /> True Retention
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold font-mono tracking-tight text-sky-900 dark:text-sky-300">
                {effectiveRetention !== null ? `${Math.round(effectiveRetention * 100)}%` : 'N/A'}
              </span>
              <span className="text-xs text-muted-foreground">/ 90% target</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <ProgressBar
              value={effectiveRetention !== null ? Math.round(effectiveRetention * 100) : 0}
              tone="sky"
              size="xs"
            />
            <p className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
              {effectiveRetention !== null
                ? 'FSRS ရေရှည်မှတ်မိနှုန်း • ၃၀ ရက် ပျမ်းမျှ'
                : 'No valid review history (N/A) • မှတ်တမ်းမရှိသေးပါ'}
            </p>
          </div>
        </PaperCard>

        {/* Metric 5: Mastery Evidence & Tests */}
        <PaperCard
          interactive
          variant="subtle"
          radius="2xl"
          padding="md"
          accent="emerald"
          onClick={onOpenTests}
          className="space-y-3 cursor-pointer group flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="flex items-center font-medium text-emerald-800 dark:text-emerald-400">
                <Award className="w-4 h-4 mr-1.5 text-emerald-600 dark:text-emerald-400" /> Mastery Evidence
              </span>
              <span className="text-[10px] text-muted-foreground uppercase font-mono">{masteryState}</span>
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold text-foreground font-mono tracking-tight">
                {masteryRecord ? `${Math.round((masteryRecord.scores?.overall || 0) * 100)}%` : '0%'}
              </span>
              <span className="text-xs text-muted-foreground">/ 85% target</span>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground font-sans leading-tight">
            {masteryRecord?.passedThresholds
              ? 'Conjunctive thresholds satisfied'
              : 'Requires test evidence across 5 skills'}
          </p>
        </PaperCard>
      </div>

      {/* =========================================================================
          JLPT LEVEL PROGRESS & MASTERY WORKBENCH
          ========================================================================= */}
      <LevelMasteryWidget
        stats={levelStats}
        onSelectLevel={(lvl) => {
          if (onSelectLevel) {
            onSelectLevel(lvl);
          } else {
            onNavigate('level-bulk-study');
          }
        }}
      />

      {/* =========================================================================
          SPECIALIZED MASTERY WORKBENCHES: Decks, Mock Exam, Shadowing & Quarantine
          ========================================================================= */}
      {(() => {
        const activeLevelStats = levelStats[activeLesson.level];
        const levelCompletionPct = Math.min(
          100,
          Math.round(((activeLevelStats?.completedLessons || 0) / Math.max(1, totalInLevel)) * 100)
        );
        const masteryPct = masteryRecord ? Math.round((masteryRecord.scores?.overall || 0) * 100) : 0;
        const ghostRecoveryPct =
          leechCardsCount === 0 ? 100 : Math.max(0, 100 - Math.min(100, leechCardsCount * 10));

        const toneIconWell: Record<'amber' | 'emerald' | 'sky' | 'rose' | 'indigo', string> = {
          amber: 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)]',
          emerald: 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border border-[var(--tone-emerald-border)]',
          sky: 'bg-[var(--tone-sky-bg)] text-[var(--tone-sky-fg)] border border-[var(--tone-sky-border)]',
          rose: 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border border-[var(--tone-rose-border)]',
          indigo: 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)]',
        };

        const quickLaunchWorkbenches = [
          {
            id: 'level-bulk-study',
            title: 'Level Decks',
            tagJa: '単語帳',
            description:
              'Comprehensive N5–N2 bulk vocabulary decks with instant search and audio.',
            tone: 'amber' as const,
            percent: levelCompletionPct,
            badgeLabel: dueSrsCount > 0 ? `${dueSrsCount} due` : `${levelCompletionPct}%`,
            pulseDot: dueSrsCount > 0,
            icon: <Library className="w-5 h-5" />,
            onClick: () => onNavigate('level-bulk-study'),
          },
          {
            id: 'mock-exam',
            title: 'JLPT Mock Exam',
            tagJa: '模擬試験',
            description:
              'Official N5–N2 timed simulations with 180-scale scoring and auto-quarantine.',
            tone: 'emerald' as const,
            percent: masteryPct,
            badgeLabel: masteryPct > 0 ? `${masteryPct}%` : activeLesson.level,
            pulseDot: false,
            icon: <Award className="w-5 h-5" />,
            onClick: () => onNavigate('mock-exam'),
          },
          {
            id: 'shadowing',
            title: 'Shadowing Audio Workbench',
            tagJa: '発音練習',
            description:
              'Native Japanese TTS looping, pitch accent visualization, and speaker dialogue pacing.',
            tone: 'sky' as const,
            percent: progressPercent,
            badgeLabel: `${activeLesson.level} D${activeLesson.number}`,
            pulseDot: false,
            icon: <Mic className="w-5 h-5" />,
            onClick: () => onNavigate('shadowing'),
          },
          {
            id: 'quarantine',
            title: 'Ghost Card Quarantine',
            tagJa: '鬼カード',
            description:
              'High-lapse leeches quarantined with 3-in-a-row recovery drills and stability boosts.',
            tone: 'rose' as const,
            percent: ghostRecoveryPct,
            badgeLabel: `${leechCardsCount} due`,
            pulseDot: leechCardsCount > 0,
            icon: <Flame className="w-5 h-5" />,
            onClick: () => onNavigate('quarantine'),
          },
        ];

        const compactSubjects = [
          {
            id: 'curriculum',
            label: 'Curriculum',
            subLabel: 'カリキュラム',
            tone: 'indigo' as const,
            icon: <BookOpen className="w-5 h-5" />,
            onClick: () => onNavigate('curriculum'),
          },
          {
            id: 'kana',
            label: 'Kana',
            subLabel: '仮名',
            tone: 'sky' as const,
            icon: <Languages className="w-5 h-5" />,
            onClick: () => onNavigate('kana'),
          },
          {
            id: 'srs',
            label: 'FSRS Review',
            subLabel: dueSrsCount > 0 ? `${dueSrsCount} due` : '復習',
            tone: 'emerald' as const,
            icon: <Zap className="w-5 h-5" />,
            onClick: onOpenSrs,
          },
          {
            id: 'tests',
            label: 'Tests',
            subLabel: 'テスト',
            tone: 'amber' as const,
            icon: <ShieldCheck className="w-5 h-5" />,
            onClick: onOpenTests,
          },
          {
            id: 'ai-tutor',
            label: 'AI Tutor',
            subLabel: 'AI 先生',
            tone: 'indigo' as const,
            icon: <Sparkles className="w-5 h-5" />,
            onClick: () => onNavigate('ai-tutor'),
          },
          {
            id: 'progress',
            label: 'Progress',
            subLabel: '進捗',
            tone: 'rose' as const,
            icon: <TrendingUp className="w-5 h-5" />,
            onClick: () => onNavigate('progress'),
          },
        ];

        return (
          <section aria-label="Specialized Mastery Workbenches" className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {quickLaunchWorkbenches.map((tile) => (
                <PaperCard
                  key={tile.id}
                  interactive
                  variant="default"
                  radius="2xl"
                  padding="md"
                  accent={tile.tone}
                  role="button"
                  tabIndex={0}
                  onClick={tile.onClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      tile.onClick();
                    }
                  }}
                  className="flex flex-col items-center text-center justify-between gap-3 cursor-pointer group"
                >
                  {/* Top Row: Japanese tag & Top-Right Due-Count StatusBadge Pill */}
                  <div className="w-full flex items-center justify-between gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] text-muted-foreground text-[10px] font-mono border border-border">
                      {tile.tagJa}
                    </span>
                    <StatusBadge tone={tile.tone} size="xs" dot={tile.pulseDot} className="font-mono">
                      {tile.badgeLabel}
                    </StatusBadge>
                  </div>

                  {/* Centered ProgressRing with Module Icon */}
                  <div className="py-1">
                    <ProgressRing percent={tile.percent} size={64} strokeWidth={5} tone={tile.tone}>
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs ${toneIconWell[tile.tone]}`}
                      >
                        {tile.icon}
                      </div>
                    </ProgressRing>
                  </div>

                  {/* Module Title & Concise Copy */}
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-foreground block leading-snug">
                      {tile.title}
                    </span>
                    <p className="text-[11px] sm:text-xs text-muted-foreground font-sans leading-relaxed line-clamp-2">
                      {tile.description}
                    </p>
                  </div>
                </PaperCard>
              ))}
            </div>

            {/* Compact Subject Icon Grid */}
            <PaperCard variant="default" radius="2xl" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                  Study Subjects &amp; Practice Hubs
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('my-learning')}
                  className="text-xs font-semibold text-[var(--tone-indigo-fg)] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>My Learning</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
                {compactSubjects.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={subj.onClick}
                    className="group flex flex-col items-center text-center gap-2 p-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-border hover:border-[var(--border-strong)] hover:bg-card transition cursor-pointer"
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs ${toneIconWell[subj.tone]}`}
                    >
                      {subj.icon}
                    </div>
                    <div className="space-y-0.5 min-w-0 w-full">
                      <span className="text-xs font-semibold text-foreground block truncate">
                        {subj.label}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground block truncate">
                        {subj.subLabel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </PaperCard>
          </section>
        );
      })()}

      {/* Adaptive Shift Notice (if active) */}
      {Boolean(dailyPlan.weakSkills?.[0]) && (
        <PaperCard
          interactive
          variant="subtle"
          radius="2xl"
          padding="sm"
          onClick={onOpenTests}
          className="flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-4 h-4 text-primary shrink-0" />
            <div className="text-xs">
              <span className="font-semibold text-foreground">
                Adaptive Shift Active: Bolstering {dailyPlan.weakSkills?.[0]} (+15 min)
              </span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                The scheduler dynamically allocated extra time to reinforce lower accuracy areas.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/60 shrink-0" />
        </PaperCard>
      )}

      {/* Scheduler Explanation Notice */}
      {Boolean(dailyPlan.explanations && dailyPlan.explanations.length > 0) && (
        <PaperCard variant="subtle" radius="2xl" padding="sm" className="text-xs text-muted-foreground flex items-start space-x-3 shadow-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-foreground font-semibold block">Explainable Adaptation Policy:</span>
            {dailyPlan.explanations.map((exp, idx) => (
              <p key={idx} className="leading-relaxed">
                {exp}
              </p>
            ))}
          </div>
        </PaperCard>
      )}

      {/* =========================================================================
          TODAY'S DYNAMIC SCHEDULE BREAKDOWN
          ========================================================================= */}
      <PaperCard
        as="section"
        variant="default"
        radius="3xl"
        padding="lg"
        aria-label={`Today's ${goalTitlePeriod} Study Plan`}
        className="space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center space-x-2.5">
            <Calendar className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
            <h2 className="text-base font-bold text-foreground">
              {`Today's ${goalTitlePeriod} Study Plan`}
            </h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="indigo" size="xs">
              🎯 {dailyPlan.focusedMinutes ?? goalMinutes}m Focused Study
            </StatusBadge>
            <StatusBadge tone="neutral" size="xs" className="font-mono">
              ⚙️ {dailyPlan.adminMinutes ?? 30}m Setup &amp; Wrap-up
            </StatusBadge>
            <StatusBadge tone="neutral" size="xs" className="font-mono">
              {dailyPlan.scheduleMode === 'around_work' ? '🏢 Configured Around Work' : '⏱️ Standard Immersion'}
            </StatusBadge>
          </div>
        </div>

        <div className="space-y-2.5">
          {dailyPlan.blocks.map((block) => {
            const isWork = block.category === 'work';
            const isAdmin = block.category === 'admin';
            const isBreak = block.category === 'break';
            const isFocused = block.category === 'focused_study' || block.countsTowardGoal;

            return (
              <div
                key={block.id}
                className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isWork
                    ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                    : block.status === 'completed'
                    ? 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                    : isFocused
                    ? 'bg-card border-border text-card-foreground hover:bg-[var(--surface-subtle)]'
                    : 'bg-[var(--surface-subtle)] border-border/60 text-muted-foreground'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <span className="text-xs font-mono text-muted-foreground shrink-0 min-w-[90px] tabular-nums">
                    {block.startTime} – {block.endTime}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-foreground flex items-center space-x-1.5 flex-wrap gap-1">
                      <span>{block.title}</span>
                      {isFocused && (
                        <StatusBadge tone="indigo" size="xs" className="font-mono">
                          focused study
                        </StatusBadge>
                      )}
                      {isAdmin && (
                        <StatusBadge tone="neutral" size="xs" className="font-mono">
                          admin
                        </StatusBadge>
                      )}
                      {isWork && (
                        <StatusBadge tone="amber" size="xs" className="font-mono">
                          protected work hours
                        </StatusBadge>
                      )}
                      {isBreak && (
                        <StatusBadge tone="emerald" size="xs" className="font-mono">
                          break
                        </StatusBadge>
                      )}
                    </div>
                    {block.reason && (
                      <p className="text-[11px] text-muted-foreground mt-0.5">{block.reason}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto shrink-0">
                  <span className="text-xs font-mono text-muted-foreground tabular-nums">{block.plannedMinutes} min</span>
                  {isWork ? (
                    <StatusBadge tone="amber" size="xs" className="font-mono">
                      Work Protected
                    </StatusBadge>
                  ) : block.status === 'completed' ? (
                    <StatusBadge
                      tone="emerald"
                      size="xs"
                      icon={<CheckCircle className="w-3.5 h-3.5" />}
                      className="font-mono"
                    >
                      Done
                    </StatusBadge>
                  ) : (
                    <Button
                      variant="subtle"
                      size="xs"
                      onClick={() => onStartStudy(activeLesson.id)}
                    >
                      Start
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </PaperCard>
    </PageContainer>
  );
};
