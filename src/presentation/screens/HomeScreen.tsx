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
} from 'lucide-react';
import {
  UserProfile,
  MasteryRecord,
  DailyPlan,
  StudyTimerState,
  CurriculumMapItem,
  SRSCard,
} from '../../domain/models/types';
import { ContentLoader } from '../../data/content/content-loader';
import { db } from '../../data/db/dexie-db';
import { detectLeechCards } from '../../domain/srs/srs-scheduler';
import { ReminderBanner } from '../components/ReminderBanner';
import { LevelMasteryWidget } from '../components/LevelMasteryWidget';
import { DailyTargetStreakWidget } from '../components/DailyTargetStreakWidget';
import { JLPTMissionControl } from '../components/JLPTMissionControl';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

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
  onNavigate: (view: string) => void;
  onSelectLevel?: (level: 'N5' | 'N4' | 'N3' | 'N2') => void;
  onOpenReference?: (tab?: 'counters' | 'expressions' | 'mistakes') => void;
  focusedLesson?: CurriculumMapItem;
  totalLessonsInLevel?: number;
  streakDays?: number;
  longestStreak?: number;
  todayCompletedWords?: number;
  trueRetention?: number | null;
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
  onNavigate,
  onSelectLevel,
  onOpenReference,
  focusedLesson,
  totalLessonsInLevel,
  streakDays,
  longestStreak,
  todayCompletedWords,
  trueRetention,
}) => {
  const goalMinutes = profile.dailyTargetMinutes || 360;
  const progressPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const effectiveStreak = streakDays ?? profile.studyStreakDays ?? 0;
  const effectiveRetention = trueRetention !== undefined ? trueRetention : null;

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

  const allCurriculum = ContentLoader.getCurriculumMap();
  const currentLessonId = profile.currentLessonId || 'n5.l01';
  const activeLesson: CurriculumMapItem =
    focusedLesson ||
    allCurriculum.find((m) => m.id === currentLessonId) ||
    allCurriculum[0];

  const levelLessons = allCurriculum.filter((m) => m.level === activeLesson.level);
  const totalInLevel = totalLessonsInLevel || levelLessons.length || 30;

  const isSessionActive = timerState.state === 'running' || timerState.state === 'paused';
  const masteryState = masteryRecord?.state || 'new';

  const getMasteryBadgeClass = (state: string) => {
    switch (state) {
      case 'mastered':
        return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 shadow-xs';
      case 'retained':
        return 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 shadow-xs';
      case 'familiar':
        return 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800 shadow-xs';
      case 'learning':
        return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 shadow-xs';
      default:
        return 'bg-muted text-card-foreground border-border';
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
        <code className="text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
          X は Y です
        </code>
        ), question formation, and kanji in context (
        <ruby>
          学<rt className="text-[9px]">がく</rt>
        </ruby>
        ,{' '}
        <ruby>
          生<rt className="text-[9px]">せい</rt>
        </ruby>
        ,{' '}
        <ruby>
          先<rt className="text-[9px]">せん</rt>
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
      {/* Top Welcome & Progression Bar */}
      <SectionHeader
        divider
        title={
          <span className="flex items-center gap-2">
            <span>Welcome back, {profile.name || 'Learner'}</span>
            <span className="text-sm font-normal text-muted-foreground hidden sm:inline">👋</span>
          </span>
        }
        subtitle={`JLPT ${activeLesson.level} Track • ${Math.round(progressPercent)}% of today's 6-hour goal achieved`}
        actions={
          <>
            {effectiveStreak > 0 && (
              <StatusBadge
                tone="amber"
                size="md"
                icon={<Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
              >
                {effectiveStreak}d Streak
              </StatusBadge>
            )}
            <span className="px-3 py-1 rounded-full bg-muted/60 border border-border text-xs font-mono text-muted-foreground">
              {todayMinutes}m / {goalMinutes}m
            </span>
          </>
        }
      />

      {/* Reminder Banner */}
      <ReminderBanner blocks={dailyPlan.blocks} dateIso={dailyPlan.date} />

      {/* =========================================================================
          HERO STUDY CTA CARD: Modern Academic Paper Styling
          ========================================================================= */}
      <PaperCard
        as="section"
        variant="elevated"
        radius="3xl"
        padding="lg"
        accent="indigo"
        aria-label="Continue Learning Hero Section"
        className="relative overflow-hidden transition-all duration-300"
      >
        {/* Subtle decorative Kanji watermark in stroke style */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-9xl font-japanese font-bold text-muted-foreground/10 select-none pointer-events-none">
          道
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            {/* Meta Tags: Focus, Lesson Position, Mastery, Streak */}
            <div className="flex items-center space-x-2 text-xs flex-wrap gap-y-1.5">
              <StatusBadge tone="indigo" size="sm" uppercase>
                Current Focus
              </StatusBadge>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-muted-foreground font-mono text-[11px]">
                {activeLesson.level} Day {activeLesson.number} • Lesson {activeLesson.number} of {totalInLevel}
              </span>
              <span
                className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${getMasteryBadgeClass(
                  masteryState
                )}`}
              >
                {masteryState}
              </span>
              {effectiveStreak > 0 ? (
                <StatusBadge
                  tone="amber"
                  size="xs"
                  icon={<Flame className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
                >
                  {`${effectiveStreak}d Streak`}
                </StatusBadge>
              ) : null}
            </div>

            {/* Lesson Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-baseline gap-2 flex-wrap">
                <span>{mainTitle}</span>
                {jaTitle && (
                  <span className="text-muted-foreground font-japanese text-sm sm:text-base font-normal">
                    {jaTitle}
                  </span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2 font-burmese">
                {descriptionNode}
              </p>
            </div>

            {/* Competency Badges */}
            <div className="flex items-center gap-2 flex-wrap text-xs pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-muted/60 border border-border text-foreground font-mono text-[11px]">
                🎯 {activeLesson.targetVocabCount} Vocabulary
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-muted/60 border border-border text-foreground font-mono text-[11px]">
                ✍️ {activeLesson.targetKanjiCount} Kanji
              </span>
              {activeLesson.grammarTopics?.length > 0 && (
                <span className="px-2.5 py-1 rounded-lg bg-muted/60 border border-border text-foreground font-mono text-[11px]">
                  📖 {activeLesson.grammarTopics.length} Patterns
                </span>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-3 shrink-0">
            <button
              onClick={() => onStartStudy(activeLesson.id)}
              className="px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center space-x-2.5 transition shadow-sm active:scale-[0.98] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{startButtonText}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('curriculum')}
                className="flex-1 px-4 py-2.5 rounded-xl bg-card hover:bg-muted text-card-foreground text-xs font-medium transition border border-border text-center cursor-pointer active:scale-95 shadow-xs"
              >
                Curriculum Map
              </button>
              {onOpenReference && (
                <button
                  onClick={() => onOpenReference('counters')}
                  className="px-3 py-2.5 rounded-xl bg-card hover:bg-muted text-card-foreground text-xs font-medium transition border border-border flex items-center justify-center space-x-1.5 shadow-xs cursor-pointer active:scale-95"
                  title="Open N5 Counters & Expressions Reference Workbench"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span className="hidden sm:inline">Reference</span>
                </button>
              )}
            </div>
          </div>
        </div>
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
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-xs">
              <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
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

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenSrs();
            }}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs shrink-0 active:scale-95"
          >
            <span>Review Now</span>
            <ChevronRight className="w-4 h-4" />
          </button>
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
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-600 shrink-0 group-hover:scale-105 transition-transform shadow-xs">
              <Flame className="w-5 h-5 text-rose-600 fill-rose-500 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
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

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleLaunchLeechDrill();
            }}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs shrink-0 active:scale-95"
          >
            <span>Drill Now (အထူးလေ့ကျင့်မည်)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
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
      />

      {/* =========================================================================
          STREAMLINED BENTO METRICS GRID (Modern Academic Paper)
          ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Metric 1: Daily Target (6h) */}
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
                <Clock className="w-4 h-4 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Daily Target (6h)
              </span>
              <span className="font-mono text-indigo-700 dark:text-indigo-400 font-bold">{progressPercent}%</span>
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-bold text-foreground font-mono tracking-tight">
                {todayMinutes}
              </span>
              <span className="text-xs text-muted-foreground">/ {goalMinutes} min</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-600 dark:bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground font-sans truncate leading-relaxed py-0.5">
              {todayMinutes >= goalMinutes
                ? '🎉 နေ့စဉ် ရည်မှန်းချက် ပြည့်မီပါပြီ!'
                : 'နေ့စဉ် ၆ နာရီ လေ့လာရေး ပန်းတိုင်'}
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
                <Layers className="w-4 h-4 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Reviews Due Today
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
                {effectiveStreak > 0 ? 'Active 🔥' : 'Start'}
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
          <p className="text-[11px] text-muted-foreground font-sans leading-relaxed py-0.5">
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
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-sky-600 dark:bg-sky-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${effectiveRetention !== null ? Math.min(100, Math.round(effectiveRetention * 100)) : 0}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground font-sans truncate leading-relaxed py-0.5">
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
          DAILY TARGET & STUDY STREAK ENGINE WIDGET
          ========================================================================= */}
      <DailyTargetStreakWidget
        currentStreak={effectiveStreak}
        longestStreak={longestStreak}
        todayCompletedCount={todayCompletedWords}
        onStartStudy={() => onStartStudy(activeLesson.id)}
      />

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
      <section aria-label="Specialized Mastery Workbenches" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Level Decks (単語帳) */}
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="amber"
          onClick={() => onNavigate('level-bulk-study')}
          className="flex items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 group-hover:scale-105 transition-transform shadow-xs">
              <Library className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
                  Level Decks
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-mono border border-amber-200 dark:border-amber-800">
                  単語帳
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-sans leading-relaxed">
                Comprehensive N5–N2 bulk vocabulary decks with instant search and audio.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition shrink-0" />
        </PaperCard>

        {/* JLPT Timed Mock Exam Simulator */}
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="emerald"
          onClick={() => onNavigate('mock-exam')}
          className="flex items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform shadow-xs">
              <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                  JLPT Mock Exam
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-[10px] font-mono border border-emerald-200 dark:border-emerald-800">
                  模擬試験
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-sans leading-relaxed">
                Official N5–N2 timed simulations with 180-scale scoring and auto-quarantine.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition shrink-0" />
        </PaperCard>

        {/* Shadowing Practice Workbench */}
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="sky"
          onClick={() => onNavigate('shadowing')}
          className="flex items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0 group-hover:scale-105 transition-transform shadow-xs">
              <Mic className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-sky-800 dark:group-hover:text-sky-300 transition-colors">
                  Shadowing Audio Workbench
                </span>
                <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 text-[10px] font-mono border border-sky-200 dark:border-sky-800">
                  発音練習
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-sans leading-relaxed">
                Native Japanese TTS looping, pitch accent visualization, and speaker dialogue pacing.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition shrink-0" />
        </PaperCard>

        {/* Ghost Cards Quarantine */}
        <PaperCard
          interactive
          variant="default"
          radius="2xl"
          padding="md"
          accent="rose"
          onClick={() => onNavigate('quarantine')}
          className="flex items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-700 dark:text-rose-400 shrink-0 group-hover:scale-105 transition-transform shadow-xs">
              <Flame className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-foreground group-hover:text-rose-800 dark:group-hover:text-rose-300 transition-colors">
                  Ghost Card Quarantine
                </span>
                <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-[10px] font-mono border border-rose-200 dark:border-rose-900/50">
                  鬼カード
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-sans leading-relaxed">
                High-lapse leeches quarantined with 3-in-a-row recovery drills and stability boosts.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground transition shrink-0" />
        </PaperCard>
      </section>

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
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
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
          TODAY'S 6-HOUR SCHEDULE BREAKDOWN
          ========================================================================= */}
      <PaperCard
        as="section"
        variant="default"
        radius="3xl"
        padding="lg"
        aria-label="Today's 6-Hour Study Plan"
        className="space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center space-x-2.5">
            <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-foreground">Today&apos;s 6-Hour Study Plan</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="indigo" size="xs">
              🎯 {dailyPlan.focusedMinutes ?? 360}m Focused Study
            </StatusBadge>
            <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border text-xs font-mono">
              ⚙️ {dailyPlan.adminMinutes ?? 30}m Setup &amp; Wrap-up
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-muted/60 text-muted-foreground border border-border text-xs font-mono">
              {dailyPlan.scheduleMode === 'around_work' ? '🏢 Configured Around Work' : '⏱️ Standard Immersion'}
            </span>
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
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/40 text-amber-900 dark:text-amber-200'
                    : block.status === 'completed'
                    ? 'bg-muted/40 border-border text-muted-foreground'
                    : isFocused
                    ? 'bg-card border-border text-card-foreground hover:bg-muted/40'
                    : 'bg-muted/20 border-border/50 text-muted-foreground'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <span className="text-xs font-mono text-muted-foreground shrink-0 min-w-[90px]">
                    {block.startTime} – {block.endTime}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-foreground flex items-center space-x-1.5 flex-wrap gap-1">
                      <span>{block.title}</span>
                      {isFocused && (
                        <span className="text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded font-mono border border-indigo-200 dark:border-indigo-800">
                          focused study
                        </span>
                      )}
                      {isAdmin && (
                        <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded font-mono border border-border">
                          admin
                        </span>
                      )}
                      {isWork && (
                        <span className="text-[10px] text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/60 px-1.5 py-0.5 rounded font-mono border border-amber-300 dark:border-amber-700">
                          protected work hours
                        </span>
                      )}
                      {isBreak && (
                        <span className="text-[10px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded font-mono border border-emerald-200 dark:border-emerald-800">
                          break
                        </span>
                      )}
                    </div>
                    {block.reason && (
                      <p className="text-[11px] text-muted-foreground mt-0.5">{block.reason}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto shrink-0">
                  <span className="text-xs font-mono text-muted-foreground">{block.plannedMinutes} min</span>
                  {isWork ? (
                    <span className="text-xs font-mono text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded bg-amber-100/80 dark:bg-amber-900/40">
                      Work Protected
                    </span>
                  ) : block.status === 'completed' ? (
                    <span className="text-xs text-emerald-800 dark:text-emerald-300 flex items-center font-medium font-mono px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> Done
                    </span>
                  ) : (
                    <button
                      onClick={() => onStartStudy(activeLesson.id)}
                      className="text-xs px-3.5 py-1.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold transition cursor-pointer active:scale-95 border border-border"
                    >
                      Start
                    </button>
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
