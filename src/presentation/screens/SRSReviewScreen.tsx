import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  Volume2,
  ShieldAlert,
  ArrowLeft,
  Sparkles,
  Flame,
  Clock,
  Pause,
  Edit3,
  Maximize2,
  Minimize2,
  Plus,
  Eye,
  EyeOff,
  Headphones,
} from 'lucide-react';
import { SRSCard, SRSRating, GhostCardRecord, UserProfile } from '../../domain/models/types';
import { db } from '../../data/db/dexie-db';
import {
  FSRSScheduler,
  getCardsDueToday,
  burySiblings,
  getLadderBandLabel,
  detectLeechCards,
  isLeechCard,
  getCardEaseFactor,
} from '../../domain/srs/srs-scheduler';
import { SystemClock } from '../../domain/common/clock';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { TTS_SPEED_PRESETS } from '../../domain/audio/tts-engine';
import { EventRepository } from '../../data/repositories/event-repository';
import { isKanjiChar, getOrDecomposeKanji, KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { KanjiDrawer } from '../components/KanjiDrawer';
import { InteractiveKanjiText } from '../components/InteractiveKanjiText';
import { ClozeSentenceCard } from '../components/ClozeSentenceCard';
import { GhostQuarantineHub } from '../components/GhostQuarantineHub';
import { GhostScheduler, GHOST_STAGE_INTERVALS_HOURS } from '../../domain/srs/ghost-scheduler';
import { useGlobalShortcuts, useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge, StatusTone } from '../components/ui/StatusBadge';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { MetricCard } from '../components/ui/MetricCard';
import { JapaneseIllustration } from '../components/ui/JapaneseIllustration';
import { LoadingState } from '../components/ui/LoadingState';
import { CustomSrsCardModal } from '../components/CustomSrsCardModal';
import { SuspendedCardsModal } from '../components/SuspendedCardsModal';
import {
  getSuspendedSrsCardIds,
  suspendSrsCardId,
  unsuspendSrsCardId,
  unsuspendSrsCardIds,
  clearSuspendedSrsCardIds,
  getHiddenSrsCardIds,
  burySrsCardForToday,
  clearBuriedTodayCardIds,
  toBasicRomaji,
} from '../../services/srs-preferences';
import { ankiSyncService } from '../../services/anki-sync';

interface SRSReviewScreenProps {
  profile?: UserProfile;
  onBack: () => void;
  onReviewsCompleted: () => void;
  initialLeechDrill?: boolean;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  isViewActive?: boolean;
}

const ITEM_TYPE_STYLES: Record<string, { label: string; tone: StatusTone }> = {
  vocab: { label: 'ဝေါဟာရ (Vocab)', tone: 'rose' },
  kanji: { label: 'ခန်ဂျီ (Kanji)', tone: 'indigo' },
  grammar: { label: 'သဒ္ဒါ (Grammar)', tone: 'sky' },
  sentence: { label: 'ဝါကျ (Sentence)', tone: 'emerald' },
  kana: { label: 'ခါနာ (Kana)', tone: 'amber' },
};

export function maskClozeSentence(sentence: string, target: string): string {
  if (!sentence || !target || target.trim().length === 0) return sentence;
  const cleanTarget = target.trim();
  if (sentence.includes(cleanTarget)) {
    return sentence.split(cleanTarget).join('[ ____ ]');
  }
  return sentence;
}

export function resolveSrsSwipeAction(
  dx: number,
  dy: number,
  isFlipped: boolean
): 'flip' | 'good' | 'again' | 'easy' | null {
  if (!isFlipped) {
    if (Math.abs(dx) < 25 && Math.abs(dy) < 25) return 'flip';
    if (Math.abs(dx) >= 60) return 'flip';
    return null;
  }

  if (Math.abs(dx) >= 65 && Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'good' : 'again';
  }
  if (dy <= -65 && Math.abs(dy) > Math.abs(dx)) {
    return 'easy';
  }
  return null;
}

export type SrsLevelScope = 'all' | 'N5' | 'N4' | 'N3' | 'N2';
export type SrsItemTypeScope = 'all' | 'vocab' | 'kanji' | 'grammar';

export function filterSrsCardsByScope(
  cards: SRSCard[],
  levelScope: SrsLevelScope,
  typeScope: SrsItemTypeScope
): SRSCard[] {
  return cards.filter((card) => {
    const levelOk =
      levelScope === 'all' ||
      (card.lessonId || '').toLowerCase().startsWith(levelScope.toLowerCase());
    const typeOk = typeScope === 'all' || card.itemType === typeScope;
    return levelOk && typeOk;
  });
}

export const SRSReviewScreen: React.FC<SRSReviewScreenProps> = ({
  profile,
  onBack,
  onReviewsCompleted,
  initialLeechDrill = false,
  isFocusMode = true,
  onToggleFocusMode,
  isViewActive = true,
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [cards, setCards] = useState<SRSCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [selectedKanji, setSelectedKanji] = useState<KanjiDetail | null>(null);
  const [selectedKanjiContext, setSelectedKanjiContext] = useState<string | undefined>(undefined);
  const [autoAdvanceSec, setAutoAdvanceSec] = useState<number>(0); // 0 = off, 4s, 7s
  const [timerRemaining, setTimerRemaining] = useState<number>(0);

  // Leech Drill Mode: isolate and master high-failure N4/N2 items
  const [isLeechDrillMode, setIsLeechDrillMode] = useState<boolean>(() => {
    if (initialLeechDrill) return true;
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem('nihongo_srs_leech_mode') === 'true';
    }
    return false;
  });
  const [leechCount, setLeechCount] = useState<number>(0);
  const [totalPoolCount, setTotalPoolCount] = useState<number>(0);
  const [nextDueCountdownLabel, setNextDueCountdownLabel] = useState<string>('');
  const [isCramMode, setIsCramMode] = useState<boolean>(false);
  const [isReverseMode, setIsReverseMode] = useState<boolean>(false);
  const [isContextClozeMode, setIsContextClozeMode] = useState<boolean>(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(false);
  const [jpFontSize, setJpFontSize] = useState<'sm' | 'base' | 'lg'>(() => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'base';
    try {
      const saved = localStorage.getItem('nihongo_srs_jp_font_v1');
      return saved === 'sm' || saved === 'base' || saved === 'lg' ? saved : 'base';
    } catch {
      return 'base';
    }
  });
  const handleSelectJpFontSize = (sz: 'sm' | 'base' | 'lg') => {
    setJpFontSize(sz);
    try {
      localStorage.setItem('nihongo_srs_jp_font_v1', sz);
    } catch {
      // ignore storage errors
    }
  };
  const [levelScope, setLevelScope] = useState<SrsLevelScope>('all');
  const [itemTypeScope, setItemTypeScope] = useState<SrsItemTypeScope>('all');
  const [suspendedIds, setSuspendedIds] = useState<Set<string>>(() => getSuspendedSrsCardIds());
  const [isAudioOnlyMode, setIsAudioOnlyMode] = useState<boolean>(false);
  const [showReadingOnCard, setShowReadingOnCard] = useState<boolean>(
    () => (profile?.furiganaMode ?? 'always') !== 'never'
  );
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [isSuspendedModalOpen, setIsSuspendedModalOpen] = useState<boolean>(false);
  const [showShortcutLegend, setShowShortcutLegend] = useState<boolean>(false);
  const [ankiQueuedIds, setAnkiQueuedIds] = useState<Set<string>>(() => new Set());
  const dailyReviewCap = profile?.dailyReviewCap ?? 200;
  const showRomajiHints = Boolean(profile?.showRomaji);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    previousCard: SRSCard;
    queueIndex: number;
    logId?: string;
    wasCram: boolean;
  } | null>(null);

  // Bunpro Replica Enhancements: Cloze Mode & Ghost Quarantine
  const [viewMode, setViewMode] = useState<'review' | 'ghosts'>('review');
  const [clozeMode, setClozeMode] = useState<boolean>(true);
  const [activeGhostDrill, setActiveGhostDrill] = useState<GhostCardRecord | null>(null);
  const [ghostCount, setGhostCount] = useState<number>(0);

  const clock = new SystemClock();
  const scheduler = new FSRSScheduler(clock);
  const {
    play,
    stop,
    isPlaying,
    currentPlayingText,
    playbackRate,
    setPlaybackRate,
    play3xShadowingLoop,
    isShadowing3x,
    shadowing3xIteration,
  } = useAudioPlayer();

  const isDrawerOpen = selectedKanji !== null;

  // Pause audio/TTS immediately when SRS keep-alive tab goes inactive
  useEffect(() => {
    if (!isViewActive) {
      stop();
    }
  }, [isViewActive, stop]);

  // Auto-play Japanese TTS audio when advancing or flipping if opted in or Audio-Only
  useEffect(() => {
    const active = cards[currentIndex];
    if (!isViewActive || (!autoPlayAudio && !isAudioOnlyMode) || loading || !active || !active.prompt) return;
    play(active.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isViewActive, autoPlayAudio, isAudioOnlyMode, currentIndex, isFlipped, loading]);

  // Reset timer when card changes or flips
  useEffect(() => {
    if (autoAdvanceSec > 0) {
      setTimerRemaining(autoAdvanceSec);
    }
  }, [currentIndex, isFlipped, autoAdvanceSec]);

  // Auto-advance countdown: paused if KanjiDrawer is open or audio is actively playing
  useEffect(() => {
    if (autoAdvanceSec <= 0 || loading || cards.length === 0) return;
    if (isDrawerOpen || isPlaying) {
      // Pauses while inspecting kanji drawer or playing audio
      return;
    }

    const timer = setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          if (!isFlipped) {
            setIsFlipped(true);
            return autoAdvanceSec;
          } else {
            handleRate('good');
            return autoAdvanceSec;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoAdvanceSec, isDrawerOpen, isPlaying, isFlipped, loading, cards.length, currentIndex]);

  const handleInspectKanji = (char: string, sentenceText: string) => {
    if (!isKanjiChar(char)) return;
    const detail = getOrDecomposeKanji(char, sentenceText);
    setSelectedKanji(detail);
    setSelectedKanjiContext(sentenceText);
    if (isPlaying) {
      stop();
    }
  };

  const refreshGhostCount = async () => {
    try {
      const active = await GhostScheduler.getActiveGhosts();
      setGhostCount(active.length);
    } catch {
      // Ignore background error
    }
  };

  const loadCards = async (
    leechDrill = isLeechDrillMode,
    cramMode = isCramMode,
    lvlScope = levelScope,
    typeScope = itemTypeScope,
    activeSuspendedIds = suspendedIds
  ) => {
    setLoading(true);
    const allCards = await db.srs_cards.toArray();
    const hiddenSet = getHiddenSrsCardIds(clock.now());
    const activePool = allCards.filter(
      (c) => !activeSuspendedIds.has(c.id) && !hiddenSet.has(c.id)
    );
    setTotalPoolCount(activePool.length);

    // Compute accurate next due countdown label when future scheduled cards exist
    const nowMs = clock.now().getTime();
    const futureDueTimes = activePool
      .map((c) => new Date(c.due).getTime())
      .filter((t) => Number.isFinite(t) && t > nowMs)
      .sort((a, b) => a - b);
    if (futureDueTimes.length > 0) {
      const diffHours = Math.max(1, Math.round((futureDueTimes[0] - nowMs) / 3_600_000));
      setNextDueCountdownLabel(
        diffHours < 24
          ? `နောက် ~${diffHours} နာရီအတွင်း`
          : `နောက် ~${Math.round(diffHours / 24)} ရက်အတွင်း`
      );
    } else {
      setNextDueCountdownLabel('');
    }

    const leeches = detectLeechCards(activePool);
    setLeechCount(leeches.length);

    if (cramMode) {
      // Cram Mode: unranked review of saved cards, or synthesize from lesson packs if DB is empty
      const sortedForCram = filterSrsCardsByScope([...allCards], lvlScope, typeScope).sort(
        (a, b) => (b.lapses || 0) - (a.lapses || 0)
      );
      if (sortedForCram.length > 0) {
        setCards(sortedForCram.slice(0, 40));
      } else {
        const targetLvl: 'N5' | 'N4' | 'N3' | 'N2' =
          lvlScope === 'all'
            ? (profile?.level === 'N2' || profile?.level === 'N3' || profile?.level === 'N4' || profile?.level === 'N5'
                ? profile.level
                : 'N5')
            : lvlScope;
        try {
          const { ContentLoader } = await import('../../data/content/content-loader');
          const packs = await ContentLoader.getPacksForLevel(targetLvl);
          const synthetic: SRSCard[] = [];
          const nowIso = clock.nowIso();
          for (const p of packs.slice(0, 6)) {
            if (typeScope === 'all' || typeScope === 'vocab') {
              for (const v of (p.vocabularies || []).slice(0, 6)) {
                const linkedSentence = v.exampleSentenceId
                  ? p.sentences?.find((s) => s.id === v.exampleSentenceId)?.ja
                  : p.sentences?.[0]?.ja;
                synthetic.push({
                  id: `cram_v_${p.id}_${v.id || v.ja}`,
                  itemId: v.id || v.ja,
                  lessonId: p.id,
                  itemType: 'vocab',
                  facet: 'meaning',
                  prompt: v.ja,
                  reading: v.kana,
                  meaning: v.my || v.en,
                  audio: v.audio,
                  exampleSentence: linkedSentence,
                  state: 'review',
                  intervalDays: 1,
                  repetition: 1,
                  stability: 2,
                  difficulty: 5,
                  lapses: 0,
                  isLeech: false,
                  due: nowIso,
                });
              }
            }
            if (typeScope === 'all' || typeScope === 'kanji') {
              for (const k of (p.kanjis || []).slice(0, 3)) {
                synthetic.push({
                  id: `cram_k_${p.id}_${k.id || k.char}`,
                  itemId: k.id || k.char,
                  lessonId: p.id,
                  itemType: 'kanji',
                  facet: 'reading',
                  prompt: k.char,
                  reading: [...(k.onyomi || []), ...(k.kunyomi || [])].join(' / '),
                  meaning: k.meaningMy || k.meaning,
                  state: 'review',
                  intervalDays: 1,
                  repetition: 1,
                  stability: 2,
                  difficulty: 5,
                  lapses: 0,
                  isLeech: false,
                  due: nowIso,
                });
              }
            }
          }
          setCards(synthetic.slice(0, 40));
        } catch {
          setCards([]);
        }
      }
    } else if (leechDrill) {
      // Leech Drill Mode: isolate high-failure items immediately without waiting for standard schedule intervals
      const sortedLeeches = filterSrsCardsByScope([...leeches], lvlScope, typeScope).sort((a, b) => {
        if (b.lapses !== a.lapses) return b.lapses - a.lapses;
        return getCardEaseFactor(a) - getCardEaseFactor(b);
      });
      const buried = burySiblings(sortedLeeches);
      setCards(buried);
    } else {
      const due = getCardsDueToday(activePool, clock, profile?.dayRolloverHour ?? 4);
      const scoped = filterSrsCardsByScope(due, lvlScope, typeScope);
      const buried = burySiblings(scoped);
      setCards(buried);
    }

    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedKanji(null);
    setSelectedKanjiContext(undefined);
    setLoading(false);
  };

  const handleSuspendCurrentCard = () => {
    if (cards.length === 0) return;
    const cardToSuspend = cards[currentIndex];
    const nextSuspended = suspendSrsCardId(cardToSuspend.id);
    setSuspendedIds(new Set(nextSuspended));
    const remaining = cards.filter((_, idx) => idx !== currentIndex);
    setCards(remaining);
    setCurrentIndex((prev) => Math.min(prev, Math.max(0, remaining.length - 1)));
    setIsFlipped(false);
    onReviewsCompleted();
  };

  const handleBuryCurrentCard = () => {
    if (cards.length === 0) return;
    const cardToBury = cards[currentIndex];
    burySrsCardForToday(cardToBury.id, clock.now());
    const remaining = cards.filter((_, idx) => idx !== currentIndex);
    setCards(remaining);
    setCurrentIndex((prev) => Math.min(prev, Math.max(0, remaining.length - 1)));
    setIsFlipped(false);
    onReviewsCompleted();
  };

  const handleUnsuspendCard = (cardId: string) => {
    const nextSuspended = unsuspendSrsCardId(cardId);
    setSuspendedIds(new Set(nextSuspended));
    loadCards(isLeechDrillMode, isCramMode, levelScope, itemTypeScope, nextSuspended);
    onReviewsCompleted();
  };

  const handleUnsuspendCards = (cardIds: string[]) => {
    const nextSuspended = unsuspendSrsCardIds(cardIds);
    setSuspendedIds(new Set(nextSuspended));
    loadCards(isLeechDrillMode, isCramMode, levelScope, itemTypeScope, nextSuspended);
    onReviewsCompleted();
  };

  const handleRestoreSuspendedCards = () => {
    const empty = clearSuspendedSrsCardIds();
    clearBuriedTodayCardIds();
    setSuspendedIds(empty);
    loadCards(isLeechDrillMode, isCramMode, levelScope, itemTypeScope, empty);
    onReviewsCompleted();
  };

  const toggleLeechDrillMode = () => {
    const nextMode = !isLeechDrillMode;
    setIsLeechDrillMode(nextMode);
    if (nextMode) setIsCramMode(false);
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      if (nextMode) {
        sessionStorage.setItem('nihongo_srs_leech_mode', 'true');
      } else {
        sessionStorage.removeItem('nihongo_srs_leech_mode');
      }
    }
    loadCards(nextMode, false);
  };

  const toggleCramMode = () => {
    const nextCram = !isCramMode;
    setIsCramMode(nextCram);
    if (nextCram && isLeechDrillMode) {
      setIsLeechDrillMode(false);
    }
    loadCards(false, nextCram);
  };

  useEffect(() => {
    loadCards(isLeechDrillMode, false);
    refreshGhostCount();
  }, []);

  const handleRate = async (rating: SRSRating) => {
    if (cards.length === 0) return;
    const currentCard = cards[currentIndex];

    if (isCramMode) {
      setUndoSnapshot({
        previousCard: currentCard,
        queueIndex: currentIndex,
        wasCram: true,
      });
      // Cram Mode does not overwrite FSRS intervals or pollute review logs
      setReviewedCount((prev) => prev + 1);
      if (rating === 'again' && cards.length > 1) {
        setCards((prev) => [...prev.slice(0, currentIndex), ...prev.slice(currentIndex + 1), currentCard]);
        setIsFlipped(false);
        return;
      }
      if (currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
      } else {
        loadCards(false, true);
      }
      return;
    }

    const { updatedCard, logEntry } = scheduler.scheduleReview(currentCard, rating);

    await db.srs_cards.put(updatedCard);
    await db.review_logs.add(logEntry);
    setUndoSnapshot({
      previousCard: currentCard,
      queueIndex: currentIndex,
      logId: logEntry.id,
      wasCram: false,
    });
    await EventRepository.record('srs_reviewed', {
      cardId: currentCard.id,
      rating,
      priorInterval: logEntry.priorIntervalDays,
      newInterval: logEntry.newIntervalDays,
    });

    // Auto-quarantine stubborn leeches (>= 3 lapses) into Ghost Quarantine
    if (updatedCard.lapses >= 3 || updatedCard.isLeech) {
      await GhostScheduler.spawnGhost(updatedCard);
      await refreshGhostCount();
    }

    setReviewedCount((prev) => prev + 1);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    } else {
      // Completed all cards in queue
      onReviewsCompleted();
      loadCards(isLeechDrillMode, false);
    }
  };

  const handleUndoLastRating = async () => {
    if (!undoSnapshot) return;
    const snap = undoSnapshot;
    setUndoSnapshot(null);

    if (!snap.wasCram) {
      await db.srs_cards.put(snap.previousCard);
      if (snap.logId) {
        await db.review_logs.delete(snap.logId);
      }
    }

    setReviewedCount((prev) => Math.max(0, prev - 1));
    setCards((prev) => {
      const next = [...prev];
      const existingIdx = next.findIndex((c) => c.id === snap.previousCard.id);
      if (existingIdx >= 0) {
        next[existingIdx] = snap.previousCard;
      } else {
        next.splice(Math.min(snap.queueIndex, next.length), 0, snap.previousCard);
      }
      return next;
    });
    setCurrentIndex(snap.queueIndex);
    setIsFlipped(true);
  };

  useEffect(() => {
    if (!undoSnapshot || loading || cards.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndoLastRating();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const { getDisplayBadge } = useGlobalShortcuts();

  // Centralized scoped keyboard shortcuts for SRS reviews
  useScopedShortcuts({
    scopeId: 'srs_review',
    enabled:
      isViewActive &&
      cards.length > 0 &&
      !loading &&
      selectedKanji === null &&
      activeGhostDrill === null,
    priority: 15,
    handlers: {
      FLIP_CARD: () => {
        setIsFlipped((prev) => !prev);
      },
      SRS_AGAIN: () => {
        if (isFlipped) handleRate('again');
      },
      SRS_HARD: () => {
        if (isFlipped) handleRate('hard');
      },
      SRS_GOOD: () => {
        if (isFlipped) handleRate('good');
      },
      SRS_EASY: () => {
        if (isFlipped) handleRate('easy');
      },
      PLAY_AUDIO: () => {
        const currentCard = cards[currentIndex];
        if (currentCard) {
          const isCurrentPlaying =
            isPlaying &&
            (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading);
          if (isCurrentPlaying) {
            stop();
          } else {
            play(currentCard.prompt, currentCard.audio, undefined, currentCard.reading);
          }
        }
      },
    },
  });

  // Dedicated Ghost Quarantine review handler
  const handleGhostDrillRate = async (rating: SRSRating) => {
    if (!activeGhostDrill) return;
    const passed = rating === 'good' || rating === 'easy';
    await GhostScheduler.advanceGhost(activeGhostDrill.id, passed);
    await refreshGhostCount();
    setActiveGhostDrill(null);
  };

  // 1. Ghost Quarantine Drill Screen
  if (activeGhostDrill) {
    const ghostAsCard: SRSCard = {
      id: activeGhostDrill.id,
      itemId: activeGhostDrill.grammarId,
      lessonId: '',
      itemType: 'grammar',
      facet: 'cloze',
      prompt: activeGhostDrill.clozeTarget,
      reading: activeGhostDrill.clozeTarget,
      meaning: activeGhostDrill.nuanceExplanationEn,
      exampleSentence: activeGhostDrill.clozeSentence,
      state: 'relearning',
      intervalDays: 0,
      repetition: activeGhostDrill.stage,
      stability: 1,
      difficulty: 4.5,
      lapses: 3,
      isLeech: true,
      due: activeGhostDrill.due,
    };

    return (
      <PageContainer size="standard" spacing="normal" className="max-w-xl lg:max-w-2xl pb-20 sm:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-myanmar">
          <button
            type="button"
            onClick={() => setActiveGhostDrill(null)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition py-1.5 px-2.5 -ml-1 rounded-xl hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="font-medium">လေ့ကျင့်ခန်းမှ ထွက်မည်</span>
          </button>
          <StatusBadge tone="rose" size="xs" uppercase className="font-mono font-bold">
            Ghost Quarantine • Stage {activeGhostDrill.stage} (+{GHOST_STAGE_INTERVALS_HOURS[activeGhostDrill.stage]}h)
          </StatusBadge>
        </div>

        <ClozeSentenceCard
          card={ghostAsCard}
          meaningMyanmar={activeGhostDrill.nuanceExplanationMy}
          englishTranslation={activeGhostDrill.nuanceExplanationEn}
          onRate={handleGhostDrillRate}
          onInspectKanji={handleInspectKanji}
          onAudioPlay={(text) => play(text)}
        />

        <KanjiDrawer
          kanji={selectedKanji}
          isOpen={Boolean(selectedKanji)}
          onClose={() => setSelectedKanji(null)}
          sentenceContext={selectedKanjiContext}
        />
      </PageContainer>
    );
  }

  // 2. Ghost Quarantine Hub Screen
  if (viewMode === 'ghosts') {
    return (
      <PageContainer size="standard" spacing="normal" className="max-w-3xl lg:max-w-4xl pb-20 sm:pb-12 font-myanmar">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setViewMode('review')}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition py-1.5 px-2.5 -ml-1 rounded-xl hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="font-medium">ပုံမှန် SRS စာရင်းသို့ ပြန်သွားမည်</span>
          </button>
          <StatusBadge tone="rose" size="xs" uppercase className="font-mono font-bold">
            အားနည်းချက် စီမံခန့်ခွဲရာ ဗဟို
          </StatusBadge>
        </div>

        <GhostQuarantineHub
          onStartGhostReview={(ghost) => setActiveGhostDrill(ghost)}
          onRefreshParentQueue={() => {
            refreshGhostCount();
            loadCards();
          }}
        />

        <KanjiDrawer
          kanji={selectedKanji}
          isOpen={Boolean(selectedKanji)}
          onClose={() => setSelectedKanji(null)}
          sentenceContext={selectedKanjiContext}
        />
      </PageContainer>
    );
  }

  if (loading) {
    return (
      <LoadingState
        size="lg"
        className="py-28 font-myanmar"
        label="SRS မှတ်ဉာဏ်လေ့ကျင့်ရေး ကတ်များကို ဆွဲယူနေပါသည်..."
        labelClassName="text-muted-foreground text-xs font-medium tracking-wide leading-[1.68] py-0.5"
      />
    );
  }

  if (cards.length === 0) {
    return (
      <PageContainer size="standard" spacing="normal" className="max-w-lg lg:max-w-2xl pb-20 sm:pb-12 font-myanmar">
        <PaperCard variant="default" radius="3xl" padding="lg" accent="emerald" className="text-center space-y-6">
          <JapaneseIllustration kind="daruma" />

          <div className="space-y-2.5">
            <StatusBadge tone={totalPoolCount === 0 ? 'indigo' : 'emerald'} size="sm" uppercase className="font-mono font-semibold">
              {isCramMode
                ? 'Cram Review Ready'
                : isLeechDrillMode
                ? 'အားနည်းချက် အထူးလေ့ကျင့်ခန်း ပြီးပါပြီ'
                : totalPoolCount === 0
                ? 'SRS Deck Empty'
                : 'လေ့ကျင့်မှု ပြီးမြောက်ပါပြီ'}
            </StatusBadge>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight leading-snug">
              {isCramMode
                ? 'ဤ Filter အတွက် Cram ကတ် မရှိသေးပါ'
                : isLeechDrillMode
                ? 'Leech Drill Complete! အားနည်းချက်များ အောင်မြင်ပါပြီ'
                : totalPoolCount === 0
                ? 'SRS ကတ်များ မထည့်သွင်းရသေးပါ'
                : 'ဒီကနေ့အတွက် အားလုံးပြီးပါပြီ!'}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-[1.78] max-w-sm mx-auto py-1">
              {isCramMode
                ? 'Level သို့မဟုတ် Category ပြောင်း၍ သို့မဟုတ် ကိုယ်ပိုင်ကတ်ထည့်၍ လေ့ကျင့်နိုင်ပါသည်။'
                : isLeechDrillMode
                ? 'အမှားများသော ဝေါဟာရနှင့် သဒ္ဒါများကို သီးသန့်လေ့ကျင့်ပြီးပါပြီ။ အခြေခံမှတ်မိနှုန်း ပြန်လည်မြင့်တက်လာပါပြီ။'
                : totalPoolCount === 0
                ? 'သင်ခန်းစာများ လေ့လာခြင်း သို့မဟုတ် အောက်ပါ Cram Review Mode / + Add Card ဖြင့် စတင်လေ့ကျင့်နိုင်ပါသည်။'
                : nextDueCountdownLabel
                ? `လောလောဆယ် ပြန်လှန်စစ်ဆေးရန် ကတ်မရှိတော့ပါ (${nextDueCountdownLabel} ပြန်စစ်ဆေးရန်ရှိသည်)။`
                : 'ယနေ့အတွက် Due ဖြစ်သော ကတ်အားလုံး ပြီးမြောက်ပါပြီ (နေ့စဉ် မနက် ၄:၀၀ နာရီတွင် ကတ်အသစ်များ စစ်ဆေးပေးပါသည်)။'}
            </p>
          </div>

          {reviewedCount > 0 && (
            <div className="grid grid-cols-2 gap-3 text-left">
              <MetricCard label="လေ့ကျင့်ပြီး" value={reviewedCount} tone="indigo" />
              <MetricCard label="ပြီးစီးမှု" value="100%" tone="emerald" />
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {/* Leech Drill Mode button if cards are available or to switch back */}
            {isLeechDrillMode ? (
              <button
                type="button"
                onClick={toggleLeechDrillMode}
                className="w-full py-3 rounded-2xl bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold tracking-wide transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="w-4 h-4 text-primary" />
                <span>ပုံမှန် SRS စာရင်းသို့ ပြန်သွားမည်</span>
              </button>
            ) : (
              leechCount > 0 && (
                <button
                  type="button"
                  onClick={toggleLeechDrillMode}
                  className="w-full py-3 rounded-2xl bg-[var(--tone-rose-bg)] hover:brightness-95 border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] text-xs font-semibold tracking-wide transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Flame className="w-4 h-4" />
                  <span>🔥 Leech Drill Mode စတင်မည် ({leechCount} ခု)</span>
                </button>
              )
            )}

            {ghostCount > 0 && (
              <button
                type="button"
                onClick={() => setViewMode('ghosts')}
                className="w-full py-3 rounded-2xl bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-xs font-semibold tracking-wide transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Flame className="w-4 h-4" />
                <span>သဒ္ဒါအားနည်းချက် ပြန်လေ့ကျင့်ရန် ({ghostCount} ခု)</span>
              </button>
            )}

            <button
              type="button"
              data-testid="srs-empty-cram-btn"
              onClick={toggleCramMode}
              className="w-full py-3 px-4 rounded-2xl bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-xs font-semibold tracking-wide transition shadow-2xs flex items-center justify-center gap-2 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>⚡ Cram Review Mode (FSRS မပြောင်းဘဲ လေ့ကျင့်မည်)</span>
            </button>

            <button
              type="button"
              data-testid="srs-add-custom-btn"
              onClick={() => setIsCustomModalOpen(true)}
              className="w-full py-3 px-4 rounded-2xl bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold tracking-wide transition shadow-2xs flex items-center justify-center gap-2 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="w-4 h-4 text-primary shrink-0" />
              <span>ကိုယ်ပိုင် SRS ကတ်အသစ် ထည့်မည် (+ Add Card)</span>
            </button>

            {suspendedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="srs-manage-suspended-btn"
                  onClick={() => setIsSuspendedModalOpen(true)}
                  className="flex-1 py-2.5 px-3 rounded-2xl bg-[var(--surface-subtle)] hover:bg-muted border border-border text-foreground text-xs font-mono transition cursor-pointer"
                >
                  Manage ({suspendedIds.size})
                </button>
                <button
                  type="button"
                  data-testid="srs-restore-suspended-btn"
                  onClick={handleRestoreSuspendedCards}
                  className="flex-1 py-2.5 px-3 rounded-2xl bg-[var(--surface-subtle)] hover:bg-muted border border-border text-muted-foreground text-xs font-mono transition cursor-pointer"
                >
                  Restore Suspended Cards ({suspendedIds.size})
                </button>
              </div>
            )}

            <button
              type="button"
              data-testid="srs-exit-btn"
              onClick={onBack}
              className="w-full py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold tracking-wide transition shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              ပင်မစာမျက်နှာသို့ ပြန်သွားမည်
            </button>
          </div>
        </PaperCard>
        <CustomSrsCardModal
          isOpen={isCustomModalOpen}
          onClose={() => setIsCustomModalOpen(false)}
          defaultLevel={profile?.level === 'N2' || profile?.level === 'N3' || profile?.level === 'N4' || profile?.level === 'N5' ? profile.level : 'N4'}
          onSaved={() => {
            loadCards(isLeechDrillMode, isCramMode, levelScope, itemTypeScope);
          }}
        />
        <SuspendedCardsModal
          isOpen={isSuspendedModalOpen}
          onClose={() => setIsSuspendedModalOpen(false)}
          suspendedIds={suspendedIds}
          onUnsuspendCard={handleUnsuspendCard}
          onUnsuspendCards={handleUnsuspendCards}
          onRestoreAll={handleRestoreSuspendedCards}
        />
      </PageContainer>
    );
  }

  const currentCard = cards[currentIndex];
  const ladderBand = getLadderBandLabel(currentCard.intervalDays);
  const typeStyle = ITEM_TYPE_STYLES[currentCard.itemType] || {
    label: currentCard.itemType,
    tone: 'neutral' as StatusTone,
  };
  const progressPct = ((currentIndex + 1) / cards.length) * 100;
  const isGrammarCloze =
    clozeMode && (currentCard.itemType === 'grammar' || currentCard.facet === 'cloze');

  const queueOptions = [
    {
      value: 'review' as const,
      label: `SRS စာရင်း (${cards.length})`,
    },
    {
      value: 'ghosts' as const,
      icon: <Flame className="w-3 h-3 text-[var(--tone-amber-fg)]" />,
      label: `အားနည်းချက် (${ghostCount})`,
    },
  ];

  return (
    <PageContainer size="standard" spacing="normal" className="max-w-2xl lg:max-w-4xl pb-20 sm:pb-12">
      {/* Top SRS Control Bar & Queue Progress */}
      <PaperCard variant="default" radius="2xl" padding="sm" className="space-y-3 font-myanmar">
        {/* Row 1: Exit, Queue/Ghost SegmentedControl, Card Index & Band */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              data-testid="srs-exit-btn"
              onClick={onBack}
              className="flex items-center gap-1.5 text-foreground bg-muted/70 hover:bg-muted border border-border transition py-1.5 px-3 rounded-xl cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="font-semibold font-myanmar leading-[1.68] py-0.5">ထွက်မည် (Exit)</span>
            </button>
            {suspendedIds.size > 0 && (
              <button
                type="button"
                data-testid="srs-manage-suspended-btn"
                onClick={() => setIsSuspendedModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-[11px] font-mono font-semibold transition cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Suspended ({suspendedIds.size})</span>
              </button>
            )}
            {onToggleFocusMode && (
              <button
                type="button"
                data-testid="srs-focus-toggle"
                aria-pressed={isFocusMode}
                onClick={onToggleFocusMode}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isFocusMode
                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-2xs'
                    : 'bg-card text-muted-foreground border-border hover:text-foreground'
                }`}
                title="Toggle distraction-free SRS Focus Mode (hides sidebar and header)"
              >
                {isFocusMode ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                <span>{isFocusMode ? 'Focus: ON' : 'Focus Mode'}</span>
              </button>
            )}
          </div>

          <SegmentedControl
            ariaLabel="Select SRS Review Queue or Ghost Quarantine"
            variant="primary"
            size="sm"
            options={queueOptions}
            value={viewMode}
            onChange={(val) => {
              if (val === 'review') {
                if (isLeechDrillMode) toggleLeechDrillMode();
                setViewMode('review');
              } else {
                setViewMode('ghosts');
              }
            }}
            className="font-mono"
          />

          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            <span className="font-mono text-primary font-bold text-xs tabular-nums">
              {currentIndex + 1} / {cards.length}
            </span>
            {cards.length > currentIndex && (
              <span
                data-testid="srs-eta-pill"
                className="font-mono text-[10px] text-muted-foreground tabular-nums bg-[var(--surface-subtle)] border border-border px-1.5 py-0.5 rounded-md"
                title="Estimated remaining session time (~8s per card)"
              >
                ~{Math.max(1, Math.ceil(((cards.length - currentIndex) * 8) / 60))}m
              </span>
            )}
            <StatusBadge tone="neutral" size="xs" className="font-mono">
              {ladderBand}
            </StatusBadge>
          </div>
        </div>

        {/* Row 2: Study Controls (Leech Drill, Cloze/Flip, Auto-Advance) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
          <button
            type="button"
            onClick={toggleLeechDrillMode}
            aria-pressed={isLeechDrillMode}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isLeechDrillMode
                ? 'bg-destructive text-destructive-foreground border-destructive font-bold shadow-2xs'
                : 'bg-[var(--tone-rose-bg)] hover:brightness-95 text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]'
            }`}
            title="Toggle Leech Drill Mode (အားနည်းချက် အထူးလေ့ကျင့်ခန်း): isolate high-failure items (lapses >= 2 or EF <= 1.6)"
          >
            <span className="font-myanmar text-left leading-relaxed">
              🔥 Leech Drill Mode (အားနည်းချက် အထူးလေ့ကျင့်ခန်း){leechCount > 0 ? ` [${leechCount}]` : ''}
            </span>
          </button>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              data-testid="srs-cram-toggle"
              aria-pressed={isCramMode}
              onClick={toggleCramMode}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isCramMode
                  ? 'bg-primary text-primary-foreground border-primary font-bold shadow-2xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Practice saved cards anytime without altering FSRS schedules"
            >
              <Sparkles className="w-3 h-3" />
              <span>{isCramMode ? 'Cram: On' : 'Cram'}</span>
            </button>

            <button
              type="button"
              data-testid="srs-context-cloze-toggle"
              aria-pressed={isContextClozeMode}
              onClick={() => setIsContextClozeMode((prev) => !prev)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isContextClozeMode
                  ? 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)] font-bold shadow-2xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Mask target word inside example sentences for active recall"
            >
              <span>{isContextClozeMode ? 'Blank: ON' : 'Blank: OFF'}</span>
            </button>

            <button
              type="button"
              data-testid="srs-autoplay-toggle"
              aria-pressed={autoPlayAudio}
              onClick={() => setAutoPlayAudio((prev) => !prev)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                autoPlayAudio
                  ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)] font-bold shadow-2xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Automatically play Japanese pronunciation when card opens or flips"
            >
              <Volume2 className="w-3 h-3" />
              <span>{autoPlayAudio ? 'Auto Audio: ON' : 'Auto Audio'}</span>
            </button>

            <button
              type="button"
              data-testid="srs-reverse-toggle"
              aria-pressed={isReverseMode}
              onClick={() => {
                setIsReverseMode((prev) => !prev);
                setIsFlipped(false);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isReverseMode
                  ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)] font-bold shadow-2xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Reverse Recall: Meaning on front -> Japanese word/reading on back"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isReverseMode ? 'Reverse: MY→JP' : 'Normal: JP→MY'}</span>
            </button>

            <div
              data-testid="srs-jp-font-toggle"
              className="flex items-center bg-card rounded-xl border border-border text-[11px] font-mono overflow-hidden"
              role="group"
              aria-label="Japanese card font size"
            >
              {(['sm', 'base', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={jpFontSize === sz}
                  onClick={() => handleSelectJpFontSize(sz)}
                  className={`px-2 py-1 transition cursor-pointer ${
                    jpFontSize === sz
                      ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] font-bold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                  title={sz === 'sm' ? 'Smaller Japanese text' : sz === 'base' ? 'Default Japanese text' : 'Larger Japanese text'}
                >
                  {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="srs-audio-only-toggle"
              aria-pressed={isAudioOnlyMode}
              onClick={() => {
                setIsAudioOnlyMode((prev) => !prev);
                setIsFlipped(false);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isAudioOnlyMode
                  ? 'bg-[var(--tone-sky-bg)] text-[var(--tone-sky-fg)] border-[var(--tone-sky-border)] font-bold shadow-2xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
              title="Audio-Only Listening Recall: hide prompt until flipped"
            >
              <Headphones className="w-3 h-3" />
              <span>{isAudioOnlyMode ? 'Audio: ON' : 'Audio Only'}</span>
            </button>

            <button
              type="button"
              data-testid="srs-furigana-toggle"
              aria-pressed={showReadingOnCard}
              onClick={() => setShowReadingOnCard((prev) => !prev)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                showReadingOnCard
                  ? 'bg-card text-foreground border-border hover:bg-muted'
                  : 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)] font-bold shadow-2xs'
              }`}
              title="Show/Hide Kana reading based on your Furigana setting"
            >
              {showReadingOnCard ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>{showReadingOnCard ? 'Kana: ON' : 'Kana: OFF'}</span>
            </button>

            <button
              type="button"
              data-testid="srs-add-custom-btn"
              onClick={() => setIsCustomModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border border-border bg-card text-foreground hover:bg-muted transition cursor-pointer"
              title="Add custom card or paste TSV/CSV"
            >
              <Plus className="w-3 h-3 text-primary" />
              <span>Add Card</span>
            </button>

            <span
              data-testid="srs-daily-cap-badge"
              className={`px-2 py-1 rounded-xl text-[11px] font-mono border ${
                reviewedCount >= dailyReviewCap
                  ? 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)] font-bold'
                  : 'bg-[var(--surface-subtle)] text-muted-foreground border-border'
              }`}
              title="Daily review cap tracker"
            >
              {`Cap ${reviewedCount}/${dailyReviewCap}`}
            </span>

            <button
              type="button"
              data-testid="srs-undo-btn"
              disabled={!undoSnapshot}
              onClick={handleUndoLastRating}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border border-border bg-card text-foreground hover:bg-muted transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title="Undo last SRS rating (Ctrl+Z)"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Undo</span>
            </button>

            <select
              aria-label="Filter SRS deck by JLPT level"
              data-testid="srs-scope-level"
              value={levelScope}
              onChange={(e) => {
                const nextLvl = e.target.value as SrsLevelScope;
                setLevelScope(nextLvl);
                loadCards(isLeechDrillMode, isCramMode, nextLvl, itemTypeScope);
              }}
              className="px-2 py-1 rounded-xl text-[11px] font-mono border border-border bg-card text-foreground cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="N5">N5</option>
              <option value="N4">N4</option>
              <option value="N3">N3</option>
              <option value="N2">N2</option>
            </select>

            <select
              aria-label="Filter SRS deck by item type"
              data-testid="srs-scope-type"
              value={itemTypeScope}
              onChange={(e) => {
                const nextType = e.target.value as SrsItemTypeScope;
                setItemTypeScope(nextType);
                loadCards(isLeechDrillMode, isCramMode, levelScope, nextType);
              }}
              className="px-2 py-1 rounded-xl text-[11px] font-mono border border-border bg-card text-foreground cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="vocab">Vocab</option>
              <option value="kanji">Kanji</option>
              <option value="grammar">Grammar</option>
            </select>

            {/* Cloze Mode Toggle for Grammar Cards */}
            {(currentCard.itemType === 'grammar' || currentCard.facet === 'cloze') && (
              <button
                type="button"
                onClick={() => setClozeMode(!clozeMode)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  clozeMode
                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-2xs'
                    : 'bg-card text-muted-foreground border-border hover:text-foreground'
                }`}
                title="Toggle between Cloze Active Production and Flip Card"
              >
                <Edit3 className="w-3 h-3" />
                <span>{clozeMode ? 'Cloze' : 'Flip'}</span>
              </button>
            )}

            {/* Auto-Advance Mode Toggle */}
            <div className="flex items-center gap-1.5 bg-[var(--surface-subtle)] border border-border rounded-xl px-2.5 py-1 text-[11px] font-mono">
              <Clock className="w-3 h-3 text-muted-foreground" />
              {autoAdvanceSec > 0 && isDrawerOpen ? (
                <span className="text-[var(--tone-amber-fg)] font-semibold animate-pulse flex items-center gap-1">
                  <Pause className="w-2.5 h-2.5 inline" />
                  <span>ခေတ္တရပ်ထားသည်</span>
                </span>
              ) : autoAdvanceSec > 0 ? (
                <span className="text-[var(--tone-emerald-fg)] font-semibold tabular-nums">
                  {timerRemaining}s
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setAutoAdvanceSec((prev) => {
                    if (prev === 0) return 4;
                    if (prev === 4) return 7;
                    return 0;
                  });
                }}
                className="hover:text-foreground text-muted-foreground underline decoration-border underline-offset-2 transition cursor-pointer"
                title="Toggle Auto-advance pace (pauses automatically when KanjiDrawer is open)"
              >
                Auto: {autoAdvanceSec === 0 ? 'ပိတ်' : `${autoAdvanceSec}s`}
              </button>
            </div>
          </div>
        </div>

        {/* Queue Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="SRS Review Queue Progress"
          className="w-full bg-muted h-2 rounded-full overflow-hidden border border-border"
        >
          <m.div
            className="h-full bg-primary rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>
      </PaperCard>

      {/* Leech Flag Notice */}
      <AnimatePresence>
        {currentCard.isLeech && (
          <m.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-3.5 text-xs text-[var(--tone-amber-fg)] flex items-start gap-2.5 shadow-2xs font-myanmar"
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">
                ခက်ခဲသောအချက်အဖြစ် သတ်မှတ်ထားသည် (အမှားအကြိမ်: {currentCard.lapses})
              </span>
              <p className="text-[11px] opacity-90 leading-relaxed py-0.5">
                ဤအချက်သည် အကြိမ်ကြိမ် မှားယွင်းဖူးပါသည်။ အလွတ်ကျက်မည့်အစား နမူနာဝါကျ သို့မဟုတ် မှတ်သားနည်း အထောက်အကူများဖြင့် တွဲစပ်မှတ်သားပါ။
              </p>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Cloze Active Production Card OR Flashcard Container */}
      {isGrammarCloze ? (
        <ClozeSentenceCard
          card={currentCard}
          meaningMyanmar={(currentCard as any).meaningMyanmar}
          englishTranslation={currentCard.meaning}
          onRate={handleRate}
          onInspectKanji={handleInspectKanji}
          onAudioPlay={(text) => play(text)}
        />
      ) : (
        <>
          {/* Tactile 3D Flip Flashcard Surface */}
          <div className="perspective-1000 w-full" style={{ perspective: 1000 }}>
            <m.div
              key={currentCard.id}
              data-testid="srs-3d-flip-stage"
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotateY: isFlipped ? [0, 8, 0] : 0,
              }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <PaperCard
                data-testid="srs-swipe-card"
                variant={isFlipped ? 'elevated' : 'default'}
                radius="3xl"
                padding="lg"
                accent={currentCard.isLeech ? 'rose' : isFlipped ? 'indigo' : 'none'}
                onClick={() => !isFlipped && setIsFlipped(true)}
                onTouchStart={(e) => {
                  const touch = e.changedTouches?.[0];
                  if (touch) {
                    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
                  }
                }}
                onTouchEnd={(e) => {
                  const start = touchStartRef.current;
                  const touch = e.changedTouches?.[0];
                  touchStartRef.current = null;
                  if (!start || !touch) return;
                  const dx = touch.clientX - start.x;
                  const dy = touch.clientY - start.y;
                  const action = resolveSrsSwipeAction(dx, dy, isFlipped);
                  if (action === 'flip') {
                    setIsFlipped(true);
                  } else if (action === 'good' || action === 'again' || action === 'easy') {
                    handleRate(action);
                  }
                }}
                className={`min-h-[340px] flex flex-col justify-between text-center cursor-pointer transition-colors select-none touch-pan-y ${
                  isFlipped
                    ? 'border-primary ring-2 ring-primary/15'
                    : 'hover:border-[var(--border-strong)]'
                }`}
              >
                {/* Card Meta Badges & Visual Leech Badge */}
                <div className="flex justify-between items-center text-[10px] font-mono flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={typeStyle.tone} size="xs" uppercase className="font-semibold tracking-wider">
                      {typeStyle.label}
                    </StatusBadge>
                    <StatusBadge tone="neutral" size="xs" uppercase className="tracking-wider">
                      {currentCard.facet}
                    </StatusBadge>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      data-testid="srs-bury-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBuryCurrentCard();
                      }}
                      className="px-2 py-0.5 rounded-lg border border-border bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground text-[10px] font-mono cursor-pointer transition"
                      title="Hide this card until tomorrow without suspending permanently"
                    >
                      Bury Today
                    </button>

                    <button
                      type="button"
                      data-testid="srs-suspend-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSuspendCurrentCard();
                      }}
                      className="px-2 py-0.5 rounded-lg border border-border bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground text-[10px] font-mono cursor-pointer transition"
                      title="Suspend this card from daily SRS queue"
                    >
                      Suspend
                    </button>

                    <button
                      type="button"
                      data-testid="srs-queue-anki-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        ankiSyncService.queueCard(currentCard.id);
                        setAnkiQueuedIds((prev) => new Set(prev).add(currentCard.id));
                      }}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono cursor-pointer transition ${
                        ankiQueuedIds.has(currentCard.id)
                          ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)] font-semibold'
                          : 'border-border bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground'
                      }`}
                      title="Queue this card for Anki Desktop sync"
                    >
                      {ankiQueuedIds.has(currentCard.id) ? 'Queued Anki' : 'To Anki'}
                    </button>

                    {/* Visual Leech Badge showing lapse count and current ease factor */}
                    {isLeechCard(currentCard) && (
                      <StatusBadge
                        tone="rose"
                        size="xs"
                        icon={<Flame className="w-3 h-3" />}
                        title="Leech & Weak Item: lapses >= 2 or easeFactor <= 1.6"
                        className="font-mono font-bold"
                      >
                        Leech Badge (Lapses: {currentCard.lapses} · EF: {getCardEaseFactor(currentCard).toFixed(2)})
                      </StatusBadge>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="my-auto py-6 space-y-5">
                  {isReverseMode ? (
                    <div data-testid="srs-reverse-front" className="space-y-2 font-myanmar">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--tone-indigo-fg)] block">
                        Reverse Recall · Meaning → Japanese
                      </span>
                      <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight leading-relaxed py-0.5">
                        {(currentCard as any).meaningMyanmar || currentCard.meaning}
                      </div>
                      {(currentCard as any).meaningMyanmar && currentCard.meaning && (currentCard as any).meaningMyanmar !== currentCard.meaning && (
                        <div className="text-xs sm:text-sm text-muted-foreground font-sans">
                          {currentCard.meaning}
                        </div>
                      )}
                    </div>
                  ) : isAudioOnlyMode && !isFlipped ? (
                    <div data-testid="srs-audio-only-front" className="py-6 space-y-3 flex flex-col items-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          play(currentCard.prompt, currentCard.audio, undefined, currentCard.reading);
                        }}
                        className="w-16 h-16 rounded-2xl bg-[var(--tone-sky-bg)] border border-[var(--tone-sky-border)] text-[var(--tone-sky-fg)] flex items-center justify-center hover:brightness-95 transition cursor-pointer shadow-xs"
                        aria-label="Play audio prompt"
                      >
                        <Headphones className="w-7 h-7" />
                      </button>
                      <span className="text-xs font-myanmar text-muted-foreground leading-[1.68] py-0.5">
                        🎧 အသံနားထောင်ပြီး မှတ်ဉာဏ်စမ်းသပ်ပါ (Audio Listening Recall)
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`${
                        jpFontSize === 'sm'
                          ? 'text-2xl sm:text-3xl md:text-4xl'
                          : jpFontSize === 'lg'
                          ? 'text-5xl sm:text-6xl md:text-7xl'
                          : 'text-4xl sm:text-5xl md:text-6xl'
                      } font-bold font-japanese text-foreground tracking-tight leading-normal break-words`}
                    >
                      <InteractiveKanjiText
                        text={currentCard.prompt}
                        sentenceContext={currentCard.exampleSentence || currentCard.prompt}
                        onInspectKanji={handleInspectKanji}
                        kanjiClassName="hover:text-primary"
                      />
                    </div>
                  )}

                  {/* Flipped content reveal */}
                  <AnimatePresence mode="wait">
                    {isFlipped ? (
                      <m.div
                        key="answer"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-3 pt-4 border-t border-border font-myanmar"
                      >
                        {isReverseMode ? (
                          <>
                            <div className="text-3xl sm:text-4xl font-bold font-japanese text-foreground tracking-tight">
                              <InteractiveKanjiText
                                text={currentCard.prompt}
                                sentenceContext={currentCard.exampleSentence || currentCard.prompt}
                                onInspectKanji={handleInspectKanji}
                                kanjiClassName="hover:text-primary"
                              />
                            </div>
                            {currentCard.reading && (
                              <div className="text-xl sm:text-2xl text-[var(--tone-indigo-fg)] font-japanese font-medium tracking-wide">
                                {currentCard.reading}
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            {currentCard.reading && showReadingOnCard && (
                              <div className="text-xl sm:text-2xl text-[var(--tone-indigo-fg)] font-japanese font-medium tracking-wide">
                                {currentCard.reading}
                              </div>
                            )}

                            {currentCard.reading && showRomajiHints && (
                              <div
                                data-testid="srs-romaji-hint"
                                className="text-xs font-mono text-muted-foreground italic"
                              >
                                {toBasicRomaji(currentCard.reading)}
                              </div>
                            )}

                            {isAudioOnlyMode && (
                              <div className="text-2xl sm:text-3xl font-bold font-japanese text-foreground">
                                {currentCard.prompt}
                              </div>
                            )}

                            <div className="text-xl sm:text-2xl font-bold text-foreground tracking-tight leading-relaxed py-0.5">
                              {(currentCard as any).meaningMyanmar || currentCard.meaning}
                            </div>

                            {(currentCard as any).meaningMyanmar && currentCard.meaning && (currentCard as any).meaningMyanmar !== currentCard.meaning && (
                              <div className="text-xs sm:text-sm text-muted-foreground font-sans">
                                {currentCard.meaning}
                              </div>
                            )}
                          </>
                        )}

                        {currentCard.exampleSentence && (
                          <div className="text-xs sm:text-sm text-foreground italic bg-[var(--surface-subtle)] p-3.5 rounded-2xl border border-border max-w-md mx-auto leading-relaxed">
                            &ldquo;
                            <InteractiveKanjiText
                              text={
                                isContextClozeMode && !isFlipped
                                  ? maskClozeSentence(currentCard.exampleSentence, currentCard.prompt)
                                  : isContextClozeMode
                                  ? maskClozeSentence(currentCard.exampleSentence, currentCard.prompt)
                                  : currentCard.exampleSentence
                              }
                              sentenceContext={currentCard.exampleSentence}
                              onInspectKanji={handleInspectKanji}
                              kanjiClassName="hover:text-primary not-italic"
                            />
                            &rdquo;
                          </div>
                        )}
                      </m.div>
                    ) : (
                      <m.div
                        key="prompt-hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="pt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-myanmar"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>
                          ကတ်ကို နှိပ်ပါ သို့မဟုတ်{' '}
                          <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] text-foreground font-mono">
                            {getDisplayBadge('FLIP_CARD')}
                          </kbd>{' '}
                          ကို နှိပ်ပါ · Mobile Swipe: ← Again / → Good / ↑ Easy
                        </span>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Audio Pronunciation Button & Speed Pills */}
                {(currentCard.audio || currentCard.itemType === 'vocab' || currentCard.itemType === 'kanji' || currentCard.itemType === 'sentence') && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const isCurrentPlaying =
                          isPlaying &&
                          (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading);
                        if (isCurrentPlaying) {
                          stop();
                        } else {
                          play(currentCard.prompt, currentCard.audio, undefined, currentCard.reading);
                        }
                      }}
                      className={`p-3 rounded-full ${
                        isPlaying &&
                        (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading)
                          ? 'bg-primary text-primary-foreground ring-4 ring-primary/20 shadow-md animate-pulse'
                          : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground'
                      } border border-border transition-colors shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                      title={
                        isPlaying &&
                        (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading)
                          ? 'Stop audio'
                          : 'Play Japanese pronunciation'
                      }
                      aria-label="Play Japanese pronunciation"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    {/* TTS Speed Controls */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 bg-[var(--surface-subtle)] px-2 py-1 rounded-xl border border-border text-xs font-mono"
                    >
                      {TTS_SPEED_PRESETS.map((preset) => (
                        <button
                          key={preset.rate}
                          type="button"
                          onClick={() => setPlaybackRate(preset.rate)}
                          className={`px-1.5 py-0.5 rounded-lg text-[11px] transition cursor-pointer font-myanmar ${
                            playbackRate === preset.rate
                              ? 'bg-primary text-primary-foreground font-bold shadow-2xs'
                              : 'text-muted-foreground hover:text-foreground hover:bg-card'
                          }`}
                          title={preset.labelBurmese}
                        >
                          {preset.labelBurmese}
                        </button>
                      ))}
                    </div>

                    {/* 3x Shadowing Loop */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isShadowing3x) {
                          stop();
                        } else {
                          play3xShadowingLoop(currentCard.prompt, currentCard.audio, undefined, currentCard.reading);
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1 transition cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isShadowing3x &&
                        (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading)
                          ? 'bg-warning text-warning-foreground border-warning shadow-2xs animate-pulse'
                          : 'bg-[var(--tone-amber-bg)] hover:brightness-95 text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
                      }`}
                      title="Replay 3 times with 1.5s pause for vocal shadowing practice"
                    >
                      <span aria-hidden="true">🔁</span>
                      <span>
                        {isShadowing3x &&
                        (currentPlayingText === currentCard.prompt || currentPlayingText === currentCard.reading)
                          ? `3x (${shadowing3xIteration}/3)`
                          : '🔁 3x Shadowing Loop'}
                      </span>
                    </button>
                  </div>
                )}
              </PaperCard>
            </m.div>
          </div>

          {/* Action Controls & Tactile Rating Bar */}
          <AnimatePresence mode="wait">
            {isFlipped ? (
              <m.div
                key="ratings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.18 }}
                className="space-y-2.5 font-myanmar bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-2xs"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] border-b-[3px] border-b-rose-500 hover:brightness-95 text-[var(--tone-rose-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1.5">
                      <span>ထပ်လုပ်မည်</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-rose-border)] font-mono font-normal">
                        {getDisplayBadge('SRS_AGAIN')}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85 font-normal mt-1">&lt; 10 မိနစ်</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] border-b-[3px] border-b-amber-500 hover:brightness-95 text-[var(--tone-amber-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1.5">
                      <span>ခက်သည်</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-amber-border)] font-mono font-normal">
                        {getDisplayBadge('SRS_HARD')}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85 font-normal mt-1">1.2x</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] border-b-[3px] border-b-emerald-600 hover:brightness-95 text-[var(--tone-emerald-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1.5">
                      <span>ကောင်းသည်</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-emerald-border)] font-mono font-normal">
                        {getDisplayBadge('SRS_GOOD')}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85 font-normal mt-1">ပုံမှန်</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] border-b-[3px] border-b-indigo-600 hover:brightness-95 text-[var(--tone-indigo-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1.5">
                      <span>လွယ်ကူသည်</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-indigo-border)] font-mono font-normal">
                        {getDisplayBadge('SRS_EASY')}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-85 font-normal mt-1">1.3x+</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] text-muted-foreground font-mono">
                  <span>
                    ကီးဘုတ်ရှိ နံပါတ်ခလုတ် [{getDisplayBadge('SRS_AGAIN')}], [{getDisplayBadge('SRS_HARD')}], [{getDisplayBadge('SRS_GOOD')}], [{getDisplayBadge('SRS_EASY')}] များကို နှိပ်နိုင်ပါသည်
                  </span>
                  <button
                    type="button"
                    data-testid="srs-shortcut-legend-btn"
                    aria-expanded={showShortcutLegend}
                    onClick={() => setShowShortcutLegend((prev) => !prev)}
                    className="px-1.5 py-0.5 rounded border border-border bg-[var(--surface-subtle)] text-foreground hover:bg-muted cursor-pointer"
                  >
                    {showShortcutLegend ? 'Hide Keys' : '? Keys'}
                  </button>
                </div>
                {showShortcutLegend && (
                  <div
                    data-testid="srs-shortcut-legend-panel"
                    className="rounded-xl border border-border bg-[var(--surface-subtle)] px-3 py-2 text-[11px] font-mono text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
                  >
                    <span>Flip: {getDisplayBadge('FLIP_CARD')}</span>
                    <span>Audio: {getDisplayBadge('PLAY_AUDIO')}</span>
                    <span>Rate: 1-4</span>
                    <span>Swipe: ← Again · → Good · ↑ Easy</span>
                  </div>
                )}
              </m.div>
            ) : (
              <m.div
                key="reveal-button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-myanmar"
              >
                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  className="w-full py-4 rounded-2xl bg-primary hover:brightness-95 text-primary-foreground border border-b-[3px] border-black/20 active:translate-y-[1px] active:border-b-2 font-semibold text-xs tracking-wide transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>အဖြေကြည့်မည် (Show Answer)</span>
                  <kbd className="px-2 py-0.5 rounded bg-black/20 border border-white/25 text-white text-[10px] font-mono">
                    {getDisplayBadge('FLIP_CARD')}
                  </kbd>
                </button>
              </m.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Kanji Drawer for Instant Inspection */}
      <KanjiDrawer
        kanji={selectedKanji}
        isOpen={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
        sentenceContext={selectedKanjiContext}
      />

      <CustomSrsCardModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        defaultLevel={profile?.level === 'N2' || profile?.level === 'N3' || profile?.level === 'N4' || profile?.level === 'N5' ? profile.level : 'N4'}
        onSaved={() => {
          loadCards(isLeechDrillMode, isCramMode, levelScope, itemTypeScope);
        }}
      />
      <SuspendedCardsModal
        isOpen={isSuspendedModalOpen}
        onClose={() => setIsSuspendedModalOpen(false)}
        suspendedIds={suspendedIds}
        onUnsuspendCard={handleUnsuspendCard}
        onUnsuspendCards={handleUnsuspendCards}
        onRestoreAll={handleRestoreSuspendedCards}
      />
    </PageContainer>
  );
};
