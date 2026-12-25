import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Flame,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  Award,
  Volume2,
} from 'lucide-react';
import {
  QuarantinedCard,
  GhostCardReason,
  QuarantineStats,
} from '../../domain/fsrs/quarantine-types';
import { QuarantineEngine } from '../../domain/fsrs/quarantine-engine';
import { db } from '../../data/db/dexie-db';
import { PitchAccentVisualizer } from '../components/PitchAccentVisualizer';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { Button } from '../components/ui/Button';
import { EmptyStateCard } from '../components/ui/EmptyStateCard';
import { MetricCard } from '../components/ui/MetricCard';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingState } from '../components/ui/LoadingState';

interface QuarantineDrillScreenProps {
  onBack: () => void;
  className?: string;
}

// Built-in Seeded Diagnostic Fallback Cards for zero-state demo
const SEED_QUARANTINE_CARDS: QuarantinedCard[] = [
  {
    id: 'seed-n2-v01',
    itemType: 'vocabulary',
    wordOrPattern: '際',
    reading: 'さい',
    meaningBurmese: 'အခါ၊ အခွင့်အရေး (〜際（に） ယဉ်ကျေးသောအသုံး)',
    meaningEn: 'Time / occasion / circumstance (polite)',
    jlptLevel: 'N2',
    quarantineReason: 'HIGH_LAPSE_COUNT',
    quarantinedAt: Date.now() - 86400000 * 2,
    lapses: 4,
    currentStability: 0.9,
    currentDifficulty: 8.8,
    recoveryStreak: 1,
    isGraduated: false,
    pitchPattern: 'atamadaka',
    dropIndex: 1,
  },
  {
    id: 'seed-n2-v02',
    itemType: 'vocabulary',
    wordOrPattern: '契機',
    reading: 'けいき',
    meaningBurmese: 'လှုံ့ဆော်မှု၊ အစပျိုးပေးသောအရာ (အပြောင်းအလဲအတွက် အဓိကအကြောင်းအရင်း)',
    meaningEn: 'Opportunity / turning point / trigger',
    jlptLevel: 'N2',
    quarantineReason: 'LOW_STABILITY_PLATEAU',
    quarantinedAt: Date.now() - 86400000,
    lapses: 3,
    currentStability: 1.1,
    currentDifficulty: 9.0,
    recoveryStreak: 0,
    isGraduated: false,
    pitchPattern: 'atamadaka',
    dropIndex: 1,
  },
  {
    id: 'seed-n2-g01',
    itemType: 'grammar',
    wordOrPattern: '〜に伴って',
    reading: '〜にともなって',
    meaningBurmese: 'နှင့်အမျှ / ဖြစ်ပေါ်လာသည်နှင့်အတူ (အချိုးကျ ပြောင်းလဲမှု)',
    meaningEn: 'Along with / as a result of / as X changes, Y changes',
    jlptLevel: 'N2',
    quarantineReason: 'BURMESE_MISALIGNMENT',
    quarantinedAt: Date.now() - 3600000 * 12,
    lapses: 2,
    currentStability: 1.4,
    currentDifficulty: 8.6,
    recoveryStreak: 2,
    isGraduated: false,
    pitchPattern: 'nakadaka',
    dropIndex: 3,
  },
  {
    id: 'seed-n3-v01',
    itemType: 'vocabulary',
    wordOrPattern: '状況',
    reading: 'じょうきょう',
    meaningBurmese: 'အခြေအနေ၊ အခြေအနေအရပ်ရပ်',
    meaningEn: 'Situation / state of affairs',
    jlptLevel: 'N3',
    quarantineReason: 'MOCK_TEST_REPEATED_MISS',
    quarantinedAt: Date.now() - 3600000 * 6,
    lapses: 3,
    currentStability: 1.2,
    currentDifficulty: 7.9,
    recoveryStreak: 0,
    isGraduated: false,
    pitchPattern: 'heiban',
    dropIndex: 0,
  },
];

const REASON_METADATA: Record<
  GhostCardReason,
  { labelEn: string; labelMy: string; tone: 'rose' | 'amber' | 'indigo' | 'sky' }
> = {
  HIGH_LAPSE_COUNT: {
    labelEn: 'High Lapse Count (3+)',
    labelMy: 'အကြိမ်ကြိမ် မှားယွင်းမှု',
    tone: 'rose',
  },
  LOW_STABILITY_PLATEAU: {
    labelEn: 'Low Stability Plateau',
    labelMy: 'မှတ်ဉာဏ် မတည်ငြိမ်မှု',
    tone: 'amber',
  },
  MOCK_TEST_REPEATED_MISS: {
    labelEn: 'Repeated Mock Test Miss',
    labelMy: 'စာမေးပွဲတွင် ထပ်ခါမှားမှု',
    tone: 'indigo',
  },
  BURMESE_MISALIGNMENT: {
    labelEn: 'Burmese Recall Delay (>25s)',
    labelMy: 'မြန်မာပြန် အမှတ်ရနှေးမှု',
    tone: 'sky',
  },
};

export const QuarantineDrillScreen: React.FC<QuarantineDrillScreenProps> = ({
  onBack,
  className = '',
}) => {
  const [cards, setCards] = useState<QuarantinedCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [graduatedFeedback, setGraduatedFeedback] = useState<boolean>(false);
  const { play, stop, isPlaying, currentPlayingText } = useAudioPlayer();
  const graduationTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = React.useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (graduationTimerRef.current) {
        clearTimeout(graduationTimerRef.current);
        graduationTimerRef.current = null;
      }
    };
  }, []);

  // Load from Dexie DB or initialize with seed demo cards
  useEffect(() => {
    let isCancelled = false;
    async function loadQuarantinedCards() {
      try {
        const stored = await db.getAllQuarantinedCards();
        if (isCancelled) return;
        if (stored.length > 0) {
          setCards(stored);
        } else {
          // Persist seed demo cards so learner can immediately drill
          for (const seed of SEED_QUARANTINE_CARDS) {
            if (isCancelled) return;
            await db.upsertQuarantinedCard(seed);
          }
          if (!isCancelled) {
            setCards(SEED_QUARANTINE_CARDS);
          }
        }
      } catch (err) {
        console.warn('[QuarantineDrill] IndexedDB read fallback to memory seeds:', err);
        if (!isCancelled) {
          setCards(SEED_QUARANTINE_CARDS);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }
    loadQuarantinedCards();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Filter cards by level
  const filteredCards = cards.filter((c) => {
    if (selectedLevel === 'ALL') return true;
    return c.jlptLevel === selectedLevel;
  });

  const activeCards = filteredCards.filter((c) => !c.isGraduated);
  const currentCard: QuarantinedCard | undefined = activeCards[currentIndex % Math.max(1, activeCards.length)];
  const stats: QuarantineStats = QuarantineEngine.computeStats(cards);

  const handleAnswer = async (isCorrect: boolean) => {
    if (!currentCard) return;

    const result = QuarantineEngine.processDrillResult(currentCard, isCorrect);
    try {
      await db.upsertQuarantinedCard(result.updatedCard);
    } catch (e) {
      console.warn('[QuarantineDrill] Error saving card state:', e);
    }

    // Update in-memory state
    setCards((prev) =>
      prev.map((c) => (c.id === result.updatedCard.id ? result.updatedCard : c))
    );

    if (result.graduatedNow) {
      setGraduatedFeedback(true);
      if (graduationTimerRef.current) {
        clearTimeout(graduationTimerRef.current);
      }
      graduationTimerRef.current = setTimeout(() => {
        graduationTimerRef.current = null;
        if (!isMountedRef.current) return;
        setGraduatedFeedback(false);
        setIsRevealed(false);
        setCurrentIndex((prev) => (activeCards.length > 1 ? prev : 0));
      }, 1500);
    } else {
      setIsRevealed(false);
      setCurrentIndex((prev) => (prev + 1) % Math.max(1, activeCards.length));
    }
  };

  const _handleResetCard = async () => {
    if (!currentCard) return;
    const resetCard: QuarantinedCard = {
      ...currentCard,
      recoveryStreak: 0,
      isGraduated: false,
    };
    await db.upsertQuarantinedCard(resetCard);
    setCards((prev) => prev.map((c) => (c.id === resetCard.id ? resetCard : c)));
  };

  if (loading) {
    return <LoadingState size="lg" className="min-h-[500px]" />;
  }

  return (
    <PageContainer size="standard" spacing="compact" className={className}>
      <PaperCard variant="default" padding="lg" radius="3xl" className="space-y-6">
        {/* 1. Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onBack}
              title="Go Back"
              aria-label="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <StatusBadge
                  tone="rose"
                  size="xs"
                  icon={<Flame className="w-3.5 h-3.5 animate-pulse" />}
                >
                  Ghost Card Quarantine (鬼カード)
                </StatusBadge>
                <span className="text-xs font-mono text-muted-foreground">
                  FSRS Recovery Engine
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold font-myanmar text-foreground mt-1 leading-[1.68] py-0.5">
                အခက်အခဲရှိသော ကတ်များ အထူးပြန်လည်ဆယ်တင် လေ့ကျင့်ခန်း
              </h1>
            </div>
          </div>

          {/* Global Progress Pill */}
          <div className="flex items-center flex-wrap sm:flex-nowrap gap-x-2 gap-y-1 bg-[var(--surface-subtle)] px-3.5 py-1.5 rounded-2xl border border-border self-start sm:self-auto shrink-0 sm:whitespace-nowrap font-mono text-xs shadow-xs">
            <ShieldAlert className="w-4 h-4 shrink-0 text-[var(--tone-rose-fg)]" />
            <span className="text-muted-foreground">Active Quarantined:</span>
            <span className="text-[var(--tone-rose-fg)] font-bold">{stats.activeCount}</span>
            <span className="hidden sm:inline text-muted-foreground/40">|</span>
            <span className="text-[var(--tone-emerald-fg)] font-bold">
              {stats.graduatedCount} Graduated
            </span>
          </div>
        </div>

        {/* 2. Level Filter Bar */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-1.5 bg-[var(--surface-subtle)] p-1 rounded-xl border border-border">
            {['ALL', 'N5', 'N4', 'N3', 'N2'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
                  setCurrentIndex(0);
                  setIsRevealed(false);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <span className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            ဆက်တိုက် ၃ ကြိမ် မှန်ပါက ပုံမှန် SRS စနစ်သို့ ပြန်လည်ရောက်ရှိမည်ဖြစ်သည်
          </span>
        </div>

        {/* 3. Main Flashcard Area */}
        {currentCard ? (
          <div className="relative">
            {/* Card Frame */}
            <PaperCard variant="default" padding="lg" radius="3xl" className="space-y-6 relative overflow-hidden">
              {/* Background Subtle Accent Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

              {/* Card Header & Reason Badge */}
              <div className="flex items-center justify-between flex-wrap gap-2 relative z-10">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <StatusBadge
                    tone={REASON_METADATA[currentCard.quarantineReason]?.tone || 'neutral'}
                    size="sm"
                    icon={<AlertTriangle className="w-3.5 h-3.5" />}
                    className="font-mono font-semibold"
                  >
                    {REASON_METADATA[currentCard.quarantineReason]?.labelEn}
                  </StatusBadge>
                  <StatusBadge tone="neutral" size="xs" className="font-mono">
                    {currentCard.jlptLevel} • {currentCard.itemType}
                  </StatusBadge>
                </div>

                {/* Recovery Streak Step Dots (0/3 to 3/3) */}
                <div className="flex items-center space-x-2 bg-[var(--surface-subtle)] px-3 py-1.5 rounded-xl border border-border">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Streak: {currentCard.recoveryStreak}/3
                  </span>
                  <div className="flex items-center space-x-1.5">
                    {[0, 1, 2].map((step) => {
                      const filled = currentCard.recoveryStreak > step;
                      return (
                        <div
                          key={step}
                          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                            filled
                              ? 'bg-emerald-500 shadow-xs scale-110'
                              : 'bg-[var(--surface-subtle)] border border-border'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Target Japanese Word / Pattern */}
              <div className="text-center py-6 space-y-2 relative z-10">
                <div className="flex items-center justify-center gap-3">
                  <span className="text-3xl sm:text-5xl font-japanese font-bold text-foreground tracking-wide">
                    {currentCard.wordOrPattern}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      const isCurrent =
                        isPlaying &&
                        (currentPlayingText === currentCard.wordOrPattern ||
                          currentPlayingText === currentCard.reading);
                      if (isCurrent) {
                        stop();
                      } else {
                        play(currentCard.wordOrPattern, undefined, undefined, currentCard.reading);
                      }
                    }}
                    className={`p-2.5 rounded-full border transition cursor-pointer shadow-xs ${
                      isPlaying &&
                      (currentPlayingText === currentCard.wordOrPattern ||
                        currentPlayingText === currentCard.reading)
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm animate-pulse'
                        : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
                    }`}
                    title="Play Japanese pronunciation"
                    aria-label="Play Japanese pronunciation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </motion.button>
                </div>
                {currentCard.reading && currentCard.reading !== currentCard.wordOrPattern && (
                  <div className="text-sm sm:text-base font-japanese text-[var(--tone-indigo-fg)] font-semibold font-mono">
                    {currentCard.reading}
                  </div>
                )}
              </div>

              {/* Revealable Section: Pitch Accent, Burmese Meaning, English Meaning */}
              <AnimatePresence>
                {isRevealed ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4 pt-4 border-t border-border relative z-10"
                  >
                    {/* Pitch Accent Visualizer */}
                    {currentCard.reading && (
                      <div className="flex justify-center pb-2">
                        <PitchAccentVisualizer
                          text={currentCard.reading}
                          pattern={currentCard.pitchPattern}
                          dropIndex={currentCard.dropIndex}
                          showBadge={true}
                          showContour={true}
                          compact={false}
                        />
                      </div>
                    )}

                    {/* Burmese Meaning */}
                    <div className="bg-[var(--surface-subtle)] p-4 rounded-2xl border border-border space-y-1 text-center">
                      <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider block">
                        Burmese Translation (မြန်မာအဓိပ္ပာယ်)
                      </span>
                      <p className="text-base sm:text-lg font-myanmar text-foreground font-semibold leading-[1.68] py-0.5">
                        {currentCard.meaningBurmese}
                      </p>
                    </div>

                    {/* English Meaning */}
                    <div className="text-center text-xs sm:text-sm text-muted-foreground font-sans">
                      <span className="font-mono text-muted-foreground mr-2">EN:</span>
                      {currentCard.meaningEn}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
                {!isRevealed ? (
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => setIsRevealed(true)}
                    leftIcon={<Eye className="w-4 h-4" />}
                    className="font-myanmar leading-[1.68]"
                  >
                    <span className="py-0.5">အဖြေကြည့်မည် (Show Answer)</span>
                  </Button>
                ) : (
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Button
                      variant="tint-rose"
                      size="lg"
                      fullWidth
                      onClick={() => handleAnswer(false)}
                      leftIcon={<XCircle className="w-4 h-4" />}
                      className="font-myanmar leading-[1.68]"
                    >
                      <span className="py-0.5">မမှတ်မိသေးပါ (Streak 0 ပြန်စမည်)</span>
                    </Button>

                    <Button
                      variant="tint-emerald"
                      size="lg"
                      fullWidth
                      onClick={() => handleAnswer(true)}
                      leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      className="font-myanmar leading-[1.68]"
                    >
                      <span className="py-0.5">မှတ်မိပါပြီ (+1 Recovery Streak)</span>
                    </Button>
                  </div>
                )}
              </div>
            </PaperCard>

            {/* Graduation Feedback Overlay */}
            <AnimatePresence>
              {graduatedFeedback && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute inset-0 bg-card/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center text-center p-6 space-y-3 z-30 border border-[var(--tone-emerald-border)] shadow-xl"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] flex items-center justify-center text-[var(--tone-emerald-fg)]">
                    <Award className="w-9 h-9 animate-bounce" />
                  </div>
                  <h3 className="text-xl font-bold font-myanmar text-[var(--tone-emerald-fg)] leading-[1.68] py-0.5">
                    ဂုဏ်ယူပါသည်! ကတ်ကို အောင်မြင်စွာ ပြန်လည်ဆယ်တင်ပြီးပါပြီ
                  </h3>
                  <p className="text-xs font-mono text-muted-foreground max-w-sm">
                    3/3 Recovery Streak Achieved • Card stability boosted and returned to regular SRS review rotation.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* Empty / All Graduated State */
          <EmptyStateCard
            tone="emerald"
            icon={<CheckCircle2 className="w-8 h-8" />}
            title="Quarantine စာရင်းတွင် ကတ်များ မရှိတော့ပါ"
            description="အခက်အခဲရှိသော ကတ်အားလုံးကို အောင်မြင်စွာ ပြန်လည်ဆယ်တင်ပြီးပါပြီ သို့မဟုတ် သတ်မှတ်ထားသော Level တွင် ကတ်မရှိပါ။"
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedLevel('ALL');
                  setCurrentIndex(0);
                }}
              >
                Show All Levels
              </Button>
            }
          />
        )}

        {/* 4. Quarantine Diagnostic Stats Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <MetricCard
            label="Total In Quarantine"
            value={stats.totalQuarantined}
            tone="neutral"
          />
          <MetricCard
            label="Active Needing Drill"
            value={stats.activeCount}
            tone="rose"
          />
          <MetricCard
            label="Graduated (Saved)"
            value={stats.graduatedCount}
            tone="emerald"
          />
          <MetricCard
            label="N2 High-Priority"
            value={stats.byLevel.N2 || 0}
            tone="amber"
          />
        </div>
      </PaperCard>
    </PageContainer>
  );
};
