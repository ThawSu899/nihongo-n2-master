import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Check,
  X,
  ChevronRight,
  Highlighter,
  Eraser,
  Eye,
  EyeOff,
  Type,
  Target,
  Plus,
  BookmarkCheck,
  RotateCcw,
  HelpCircle,
  Award,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from 'lucide-react';
import {
  DokkaiPassageModel,
  DokkaiSentence,
  DokkaiGlossaryItem,
  CURATED_DOKKAI_CATALOG,
} from '../../domain/assessment/dokkai-catalog';
import { useGlobalShortcuts, useScopedShortcuts } from '../context/GlobalShortcutContext';
import { KanjiDetail, getOrDecomposeKanji, isKanjiChar } from '../../domain/dictionary/kanji-catalog';
import {
  dedupePassageGlossaryChips,
  filterGlossaryForPassage,
  loadCachedCrossLessonGlossary,
  loadMinedWordTerms,
  mergeGlossaryItems,
  saveWordToSrs,
  tokenizeSentenceWithGlossary,
} from '../../services/reader-mining';
import { KanjiDrawer } from './KanjiDrawer';
import { PaperCard } from './ui/PaperCard';
import { getDefaultShowFurigana } from '../../services/storage';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';

export type HighlightTool = 'claim' | 'evidence' | 'contrast' | 'eraser' | null;

const toBurmeseNumeral = (num: number | string): string => {
  const burmeseDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
  return String(num).replace(/[0-9]/g, (d) => burmeseDigits[parseInt(d, 10)]);
};

interface HighlightRecord {
  type: 'claim' | 'evidence' | 'contrast';
  note?: string;
}

interface DokkaiReaderWorkbenchProps {
  passage?: DokkaiPassageModel;
  onExit?: () => void;
  onComplete?: (summary: {
    passageId: string;
    elapsedSeconds: number;
    cpm: number;
    accuracy: number;
    correctCount: number;
    totalQuestions: number;
    minedCardsCount: number;
  }) => void;
  embeddedMode?: boolean; // When rendered inside Stage 8 of LessonPlayer
  availablePassages?: DokkaiPassageModel[];
  isViewActive?: boolean;
  extraGlossary?: DokkaiGlossaryItem[];
  passageTranslationMy?: string;
  passageTranslationsMyById?: Record<string, string>;
}

export type DokkaiLevelFilter = 'ALL' | 'N5' | 'N4' | 'N3' | 'N2';

/**
 * Formats Dokkai passage stopwatch seconds as MM:SS for pacing telemetry.
 */
export function formatDokkaiDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const DokkaiReaderWorkbench: React.FC<DokkaiReaderWorkbenchProps> = ({
  passage: initialPassage,
  onExit,
  onComplete,
  embeddedMode = false,
  availablePassages = CURATED_DOKKAI_CATALOG,
  isViewActive = true,
  extraGlossary = [],
  passageTranslationMy,
  passageTranslationsMyById,
}) => {
  const [dokkaiLevelFilter, setDokkaiLevelFilter] = useState<DokkaiLevelFilter>('ALL');

  const visiblePassages = useMemo(() => {
    if (dokkaiLevelFilter === 'ALL') return availablePassages;
    const matched = availablePassages.filter((p) => p.level === dokkaiLevelFilter);
    return matched.length > 0 ? matched : availablePassages;
  }, [availablePassages, dokkaiLevelFilter]);

  // Current active passage
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    initialPassage?.id || availablePassages[0]?.id || CURATED_DOKKAI_CATALOG[0].id
  );

  const handleSelectDokkaiLevel = useCallback(
    (lvl: DokkaiLevelFilter) => {
      setDokkaiLevelFilter(lvl);
      if (lvl === 'ALL') return;
      const firstMatch = availablePassages.find((p) => p.level === lvl);
      if (firstMatch) {
        setSelectedPassageId(firstMatch.id);
      }
    },
    [availablePassages]
  );

  const activePassage = useMemo<DokkaiPassageModel>(() => {
    if (initialPassage && initialPassage.id === selectedPassageId) {
      return initialPassage;
    }
    const found = visiblePassages.find((p) => p.id === selectedPassageId);
    return found || visiblePassages[0] || initialPassage || CURATED_DOKKAI_CATALOG[0];
  }, [initialPassage, visiblePassages, selectedPassageId]);

  // Typography & Reader display settings
  const [showFurigana, setShowFurigana] = useState<boolean>(() => getDefaultShowFurigana());
  const [showBurmeseTranslation, setShowBurmeseTranslation] = useState<boolean>(false);
  const [fontFamily, setFontFamily] = useState<'mincho' | 'gothic'>('mincho');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  // Interactive Highlighter Tool: 'claim' (筆者の主張), 'evidence' (根拠), 'contrast' (逆説・対比), 'eraser'
  const [activeHighlightTool, setActiveHighlightTool] = useState<HighlightTool>('claim');
  const [userSentenceHighlights, setUserSentenceHighlights] = useState<Record<string, HighlightRecord>>({});

  // Questions and Answering State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedEvidenceForQuestion, setRevealedEvidenceForQuestion] = useState<string | null>(null);
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [showSessionSummary, setShowSessionSummary] = useState<boolean>(false);

  // Timer & CPM Tracking
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const timerRef = useRef<any>(null);

  // Vocab Miner Popover State
  const [minerPopover, setMinerPopover] = useState<{
    item: DokkaiGlossaryItem;
    sentenceContext: string;
    position: { x: number; y: number };
  } | null>(null);
  const [minedCardIds, setMinedCardIds] = useState<Set<string>>(new Set());
  const [miningStatus, setMiningStatus] = useState<string | null>(null);
  const [miningError, setMiningError] = useState<string | null>(null);
  const [isSavingWord, setIsSavingWord] = useState<boolean>(false);
  const miningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cachedCrossLessonGlossary, setCachedCrossLessonGlossary] = useState<DokkaiGlossaryItem[]>([]);

  const showMiningToast = useCallback((msg: string) => {
    setMiningError(null);
    setMiningStatus(msg);
    if (miningTimerRef.current) clearTimeout(miningTimerRef.current);
    miningTimerRef.current = setTimeout(() => {
      setMiningStatus(null);
      miningTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (miningTimerRef.current) {
        clearTimeout(miningTimerRef.current);
        miningTimerRef.current = null;
      }
    };
  }, []);

  // Load previously cached cross-lesson vocabulary locally (zero network)
  useEffect(() => {
    let cancelled = false;
    loadCachedCrossLessonGlossary()
      .then((items) => {
        if (!cancelled) setCachedCrossLessonGlossary(items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activePassage.id]);

  // Merge curated reading.glossary + lesson vocab + cached cross-lesson vocab,
  // filtered to this passage and deduplicated so overlapping chips never repeat.
  const matchedPassageGlossary = useMemo<DokkaiGlossaryItem[]>(() => {
    const combined = mergeGlossaryItems(
      extraGlossary,
      mergeGlossaryItems(activePassage.glossary, cachedCrossLessonGlossary)
    );
    const matched = filterGlossaryForPassage(activePassage.fullText, combined);
    const priorityTerms = new Set(
      [...extraGlossary, ...activePassage.glossary].map((g) => g.term.normalize('NFKC').trim())
    );
    return dedupePassageGlossaryChips(matched, priorityTerms);
  }, [activePassage.fullText, activePassage.glossary, extraGlossary, cachedCrossLessonGlossary]);

  // Hydrate saved SRS badges from IndexedDB across reloads and passage switches
  useEffect(() => {
    let cancelled = false;
    const terms = matchedPassageGlossary.map((g) => g.term);
    if (terms.length === 0) {
      setMinedCardIds(new Set());
      return;
    }
    loadMinedWordTerms(terms)
      .then((savedSet) => {
        if (!cancelled) setMinedCardIds(savedSet);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activePassage.id, matchedPassageGlossary]);

  // Kanji Slide-Over Drawer State
  const [selectedKanji, setSelectedKanji] = useState<KanjiDetail | null>(null);
  const [selectedKanjiContext, setSelectedKanjiContext] = useState<string | undefined>(undefined);

  // Sentence DOM element refs for smooth scrolling to evidence
  const sentenceRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  // Reset state when passage changes
  useEffect(() => {
    setElapsedSeconds(0);
    setIsTimerRunning(true);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setRevealedEvidenceForQuestion(null);
    setSubmittedQuestions({});
    setShowSessionSummary(false);
    setUserSentenceHighlights({});
    setMinerPopover(null);
    setSelectedKanji(null);
    setSelectedKanjiContext(undefined);
    setShowBurmeseTranslation(false);
  }, [activePassage.id]);

  // Timer tick (pause reading CPM timer & stop TTS when view is inactive)
  useEffect(() => {
    if (!isViewActive) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (isTimerRunning && !showSessionSummary) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isViewActive, isTimerRunning, showSessionSummary]);

  // Compute live character count and CPM
  const totalCharacters = useMemo(() => {
    return activePassage.fullText.replace(/[\s\n\r]/g, '').length;
  }, [activePassage.fullText]);

  const currentCpm = useMemo(() => {
    if (elapsedSeconds < 2) return 0;
    const minutes = elapsedSeconds / 60;
    return Math.round(totalCharacters / minutes);
  }, [totalCharacters, elapsedSeconds]);

  // CPM pace analysis
  const cpmAssessment = useMemo(() => {
    const target = activePassage.targetCpm || 300;
    if (elapsedSeconds < 5) return { label: 'တိုင်းတာနေသည်...', color: 'text-muted-foreground' };
    if (currentCpm < target * 0.6) {
      return { label: 'အသေးစိတ်ဖတ်နှုန်း (Deliberate)', color: 'text-sky-400', badge: '精読' };
    }
    if (currentCpm >= target * 0.6 && currentCpm <= target * 1.35) {
      return { label: `စံနှုန်းဖတ်နှုန်း (${target} CPM)`, color: 'text-emerald-400', badge: '適正' };
    }
    return { label: 'အမြန်ဖတ်နှုန်း (Skimming)', color: 'text-amber-400', badge: '速読' };
  }, [currentCpm, activePassage.targetCpm, elapsedSeconds]);

  // Format MM:SS
  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Sentence Click: Apply active highlight tool
  const handleSentenceClick = (sentence: DokkaiSentence) => {
    if (!activeHighlightTool) return;

    if (activeHighlightTool === 'eraser') {
      setUserSentenceHighlights((prev) => {
        const next = { ...prev };
        delete next[sentence.id];
        return next;
      });
      return;
    }

    setUserSentenceHighlights((prev) => ({
      ...prev,
      [sentence.id]: {
        type: activeHighlightTool,
      },
    }));
  };

  // Inspect Kanji: Open Kanji Slide-Over Drawer
  const handleInspectKanji = (char: string, sentenceText: string) => {
    if (!isKanjiChar(char)) return;
    const detail = getOrDecomposeKanji(char, sentenceText);
    setSelectedKanji(detail);
    setSelectedKanjiContext(sentenceText);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(40);
      } catch {
        // Ignore vibration error
      }
    }
  };

  // Vocab click: Open vocab miner popover
  const handleWordClick = (
    e: React.MouseEvent,
    item: DokkaiGlossaryItem,
    sentenceText: string
  ) => {
    e.stopPropagation();
    const normalizedItem: DokkaiGlossaryItem = {
      ...item,
      meaningEn: item.meaningEn || (item as unknown as { meaning?: string }).meaning || '',
      meaningMy:
        item.meaningMy || (item as unknown as { meaningMyanmar?: string }).meaningMyanmar || '',
    };
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMinerPopover({
      item: normalizedItem,
      sentenceContext: sentenceText,
      position: {
        x: Math.min(window.innerWidth - 320, Math.max(16, rect.left)),
        y: rect.bottom + window.scrollY + 8,
      },
    });
  };

  // 1-Click Mine to SRS (deduplicated local IndexedDB write)
  const handleMineToSRS = async (item: DokkaiGlossaryItem, sentenceContext: string) => {
    if (isSavingWord) return;
    setIsSavingWord(true);
    setMiningError(null);
    try {
      const { alreadyExisted } = await saveWordToSrs(item, activePassage.id, sentenceContext);
      setMinedCardIds((prev) => new Set([...prev, item.term]));
      showMiningToast(
        alreadyExisted
          ? `「${item.term}」သည် SRS ထဲတွင် ရှိပြီးဖြစ်ပါသည်`
          : `「${item.term}」ကို SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ`
      );
    } catch (err) {
      console.error('Failed to mine vocab card to SRS:', err);
      setMiningError(`「${item.term}」ကို သိမ်းဆည်းမရပါ။ ထပ်မံကြိုးစားပါ။`);
    } finally {
      setIsSavingWord(false);
    }
  };

  // Question Answer Selection
  const activeQuestion = activePassage.questions[currentQuestionIndex];

  const handleSelectOption = (choice: string) => {
    if (!activeQuestion) return;
    if (submittedQuestions[activeQuestion.id]) return; // Already submitted

    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: choice,
    }));
  };

  const handleSubmitAnswer = () => {
    if (!activeQuestion) return;
    const chosen = selectedAnswers[activeQuestion.id];
    if (!chosen) return;

    setSubmittedQuestions((prev) => ({
      ...prev,
      [activeQuestion.id]: true,
    }));

    // Auto-reveal evidence linking upon submission
    setRevealedEvidenceForQuestion(activeQuestion.id);

    // Scroll to the evidence sentence in the passage
    const firstEvidenceId = activeQuestion.evidenceSentenceIds[0];
    if (firstEvidenceId && sentenceRefs.current[firstEvidenceId]) {
      sentenceRefs.current[firstEvidenceId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }

    // Check if this was the last question
    const allSubmitted =
      activePassage.questions.every((q) => q.id === activeQuestion.id || submittedQuestions[q.id]);

    if (allSubmitted) {
      setIsTimerRunning(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < activePassage.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      const nextQ = activePassage.questions[currentQuestionIndex + 1];
      // Keep or reset evidence reveal for next question
      setRevealedEvidenceForQuestion(submittedQuestions[nextQ?.id] ? nextQ.id : null);
    } else {
      setShowSessionSummary(true);
    }
  };

  useGlobalShortcuts();

  const handleSelectChoiceByIndex = useCallback(
    (idx: number) => {
      if (showSessionSummary || !activeQuestion) return;
      if (activeQuestion.choices[idx]) {
        handleSelectOption(activeQuestion.choices[idx]);
      }
    },
    [showSessionSummary, activeQuestion, handleSelectOption]
  );

  // Scoped keyboard shortcut listener via centralized GlobalShortcutContext
  useScopedShortcuts({
    scopeId: 'dokkai_workbench',
    handlers: {
      SELECT_CHOICE_1: () => handleSelectChoiceByIndex(0),
      SELECT_CHOICE_2: () => handleSelectChoiceByIndex(1),
      SELECT_CHOICE_3: () => handleSelectChoiceByIndex(2),
      SELECT_CHOICE_4: () => handleSelectChoiceByIndex(3),
      SUBMIT_ANSWER: () => {
        if (!activeQuestion) return;
        if (!submittedQuestions[activeQuestion.id] && selectedAnswers[activeQuestion.id]) {
          handleSubmitAnswer();
        } else if (submittedQuestions[activeQuestion.id]) {
          handleNextQuestion();
        }
      },
      NEXT_ITEM: () => {
        if (!activeQuestion) return;
        if (submittedQuestions[activeQuestion.id]) {
          handleNextQuestion();
        } else if (selectedAnswers[activeQuestion.id]) {
          handleSubmitAnswer();
        }
      },
      CYCLE_MARKER: () => {
        setActiveHighlightTool((prev: HighlightTool) => {
          if (prev === 'claim') return 'evidence';
          if (prev === 'evidence') return 'contrast';
          if (prev === 'contrast') return 'eraser';
          return 'claim';
        });
      },
      TOGGLE_TRANSLATION: () => {
        setShowFurigana((prev) => !prev);
      },
    },
    priority: 20,
    enabled: isViewActive && !showSessionSummary && Boolean(activeQuestion),
  });

  // Compute accuracy summary
  const summaryMetrics = useMemo(() => {
    let correctCount = 0;
    activePassage.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.answer) {
        correctCount += 1;
      }
    });
    const totalQuestions = activePassage.questions.length;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    return {
      correctCount,
      totalQuestions,
      accuracy,
      cpm: currentCpm,
      elapsedSeconds,
      minedCount: minedCardIds.size,
    };
  }, [activePassage.questions, selectedAnswers, currentCpm, elapsedSeconds, minedCardIds]);

  return (
    <div data-component="dokkai-workbench" className={`flex flex-col h-full bg-card text-foreground ${embeddedMode ? 'rounded-2xl border border-border overflow-hidden' : ''}`}>
      {/* 1. WORKBENCH TOP COMMAND BAR */}
      <header className="px-5 py-3 border-b border-border bg-[var(--surface-subtle)] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
            <h1 className="text-sm font-semibold tracking-wide text-foreground font-myanmar leading-relaxed">
              ဖတ်ရှုနားလည်မှု လေ့ကျင့်ခန်း (Dokkai Reader)
            </h1>
          </div>
          <span className="text-xs text-muted-foreground font-mono">·</span>
          <StatusBadge tone="rose" size="xs" className="font-mono font-medium">
            {activePassage.formatLabel}
          </StatusBadge>
          <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
            JLPT {activePassage.level}
          </span>
        </div>

        {/* Level Filter + Passage Switcher (if multiple available) */}
        {availablePassages.length > 1 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-wrap">
            <div
              data-testid="dokkai-level-filter"
              className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border text-xs shadow-2xs"
            >
              {(['ALL', 'N5', 'N4', 'N3', 'N2'] as const).map((lvl) => {
                const count =
                  lvl === 'ALL'
                    ? availablePassages.length
                    : availablePassages.filter((p) => p.level === lvl).length;
                if (lvl !== 'ALL' && count === 0) return null;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleSelectDokkaiLevel(lvl)}
                    className={`px-2 py-1 rounded-lg font-mono text-[11px] font-semibold transition cursor-pointer ${
                      dokkaiLevelFilter === lvl
                        ? 'bg-primary text-primary-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {lvl === 'ALL' ? `All (${count})` : `${lvl} (${count})`}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border text-xs font-myanmar shadow-2xs flex-wrap">
              {visiblePassages.map((p) => {
                const shortLabel =
                  availablePassages.length <= 4
                    ? p.format === 'tanki'
                      ? 'စာပိုဒ်တို (Tanki)'
                      : p.format === 'chuki'
                      ? 'စာပိုဒ်လတ် (Chuki)'
                      : 'စာပိုဒ်ရှည် (Choubun)'
                    : `[${p.level}] ${p.titleJa.split('（')[0]}`;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPassageId(p.id)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer font-japanese ${
                      activePassage.id === p.id
                        ? 'bg-primary text-primary-foreground font-semibold shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Controls & Reader Tools */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Timed Reading Pacing & CPM Stopwatch HUD */}
          <div
            data-testid="dokkai-pacing-hud"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-mono shadow-2xs"
          >
            <span className="font-semibold text-foreground tabular-nums">
              ⏱ {formatDokkaiDuration(elapsedSeconds)}
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="text-[var(--tone-indigo-fg)] font-semibold tabular-nums">
              {currentCpm} CPM
            </span>
            <span className={`hidden xl:inline text-[10px] ${cpmAssessment.color}`}>
              ({cpmAssessment.label})
            </span>
            <button
              type="button"
              onClick={() => setIsTimerRunning((prev) => !prev)}
              className="ml-1 px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] hover:bg-muted border border-border text-[10px] cursor-pointer"
              title={isTimerRunning ? 'Pause Reading Timer' : 'Resume Reading Timer'}
            >
              {isTimerRunning ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={() => setElapsedSeconds(0)}
              className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] hover:bg-muted border border-border text-[10px] cursor-pointer"
              title="Reset Reading Stopwatch"
            >
              Reset
            </button>
          </div>

          <Button
            variant={showFurigana ? 'tint-rose' : 'secondary'}
            size="xs"
            onClick={() => setShowFurigana((v) => !v)}
            title="ဖူရိဂါနာ ပြောင်းလဲရန်"
            leftIcon={showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          >
            <span>ふりがな</span>
          </Button>

          <Button
            variant="secondary"
            size="xs"
            onClick={() => setFontFamily((f) => (f === 'mincho' ? 'gothic' : 'mincho'))}
            title="Switch Japanese Font (Mincho / Gothic)"
            leftIcon={<Type className="w-3.5 h-3.5 text-muted-foreground" />}
          >
            <span>{fontFamily === 'mincho' ? '明朝体' : 'ゴシック'}</span>
          </Button>

          {/* Font Size Selector */}
          <div className="flex items-center bg-card rounded-lg border border-border text-xs text-muted-foreground overflow-hidden">
            {(['sm', 'base', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`px-2.5 py-1 cursor-pointer transition ${
                  fontSize === sz
                    ? 'text-foreground font-bold bg-[var(--surface-subtle)]'
                    : 'hover:text-foreground hover:bg-[var(--surface-subtle)]'
                }`}
                title={sz === 'sm' ? 'Small Text' : sz === 'base' ? 'Regular Text' : 'Large Text'}
              >
                {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
              </button>
            ))}
          </div>

          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
              title="Exit Dokkai Workbench"
              aria-label="Exit Dokkai Workbench"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* MINING STATUS NOTIFICATION */}
      <AnimatePresence>
        {miningStatus && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-[var(--tone-emerald-bg)] border-b border-[var(--tone-emerald-border)] px-4 py-2 flex items-center justify-between text-xs text-[var(--tone-emerald-fg)] z-20 font-myanmar"
          >
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 shrink-0" />
              <span>{miningStatus}</span>
            </div>
            <span className="text-[10px] font-mono">SRS သို့ ထည့်ပြီးပါပြီ</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. MAIN SPLIT-PANE BODY */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* LEFT PANE: JAPANESE PASSAGE & ANNOTATION WORKBENCH */}
        <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-border bg-card overflow-hidden">
          {/* Left Toolbar: Sentence Highlighter palette */}
          <div className="px-5 py-2.5 bg-[var(--surface-subtle)] border-b border-border flex items-center justify-between gap-3 text-xs font-myanmar">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-foreground font-semibold mr-1 flex items-center gap-1">
                <Highlighter className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" />
                မီးမောင်းထိုးရန်:
              </span>

              <button
                type="button"
                onClick={() => setActiveHighlightTool(activeHighlightTool === 'claim' ? null : 'claim')}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer border ${
                  activeHighlightTool === 'claim'
                    ? 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)] font-semibold shadow-2xs'
                    : 'text-foreground border-transparent hover:bg-muted'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-destructive" />
                <span>စာရေးသူ၏ သဘောထား (Claim)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveHighlightTool(activeHighlightTool === 'evidence' ? null : 'evidence')}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer border ${
                  activeHighlightTool === 'evidence'
                    ? 'bg-[var(--tone-sky-bg)] text-[var(--tone-sky-fg)] border-[var(--tone-sky-border)] font-semibold shadow-2xs'
                    : 'text-foreground border-transparent hover:bg-muted'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-info" />
                <span>အထောက်အထား/အကြောင်းပြချက် (Evidence)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveHighlightTool(activeHighlightTool === 'contrast' ? null : 'contrast')}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer border ${
                  activeHighlightTool === 'contrast'
                    ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)] font-semibold shadow-2xs'
                    : 'text-foreground border-transparent hover:bg-muted'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span>ဆန့်ကျင်ဘက်/နှိုင်းယှဉ်ချက် (Contrast)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveHighlightTool(activeHighlightTool === 'eraser' ? null : 'eraser')}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition cursor-pointer border ${
                  activeHighlightTool === 'eraser'
                    ? 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)] font-semibold shadow-2xs'
                    : 'text-foreground border-transparent hover:bg-muted'
                }`}
                title="Click a sentence to erase its highlight"
              >
                <Eraser className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" />
                <span>ဖျက်ဆေး (Eraser)</span>
              </button>
            </div>

            {Object.keys(userSentenceHighlights).length > 0 && (
              <button
                type="button"
                onClick={() => setUserSentenceHighlights({})}
                className="text-[11px] text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                အားလုံးဖျက်မည် ({Object.keys(userSentenceHighlights).length})
              </button>
            )}
          </div>

          {/* Reading Passage Body */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="border-b border-border pb-4">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider block mb-1">
                {activePassage.formatLabel} · JLPT {activePassage.level}
              </span>
              <h2
                className={`text-lg sm:text-xl font-bold text-foreground leading-snug ${
                  fontFamily === 'mincho' ? 'font-japanese-serif' : 'font-japanese'
                }`}
              >
                {activePassage.titleJa}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">{activePassage.title}</p>
            </div>

            <div
              className={`space-y-6 leading-relaxed ${
                fontFamily === 'mincho'
                  ? 'font-japanese-serif tracking-wide'
                  : 'font-japanese tracking-normal'
              } ${fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-base'}`}
            >
              {activePassage.paragraphs.map((paragraph) => (
                <div key={paragraph.index} className="relative pl-7 group">
                  <span className="absolute left-0 top-1 text-xs font-mono text-muted-foreground select-none group-hover:text-foreground transition font-sans">
                    ¶{paragraph.index}
                  </span>

                  <div className="inline">
                    {paragraph.sentences.map((sentence) => {
                      const userHighlight = userSentenceHighlights[sentence.id];
                      const isEvidenceRevealed =
                        revealedEvidenceForQuestion &&
                        activeQuestion?.evidenceSentenceIds.includes(sentence.id);

                      let highlightStyle = '';
                      if (isEvidenceRevealed) {
                        highlightStyle =
                          'bg-[var(--tone-amber-bg)] ring-2 ring-warning/70 rounded px-1 py-0.5 shadow-sm';
                      } else if (userHighlight?.type === 'claim') {
                        highlightStyle = 'bg-[var(--tone-rose-bg)] border-b-2 border-destructive/80 px-1 py-0.5 rounded-sm';
                      } else if (userHighlight?.type === 'evidence') {
                        highlightStyle = 'bg-[var(--tone-sky-bg)] border-b-2 border-info/80 px-1 py-0.5 rounded-sm';
                      } else if (userHighlight?.type === 'contrast') {
                        highlightStyle = 'bg-[var(--tone-indigo-bg)] border-b-2 border-primary/80 px-1 py-0.5 rounded-sm';
                      }

                      return (
                        <span
                          key={sentence.id}
                          ref={(el) => {
                            sentenceRefs.current[sentence.id] = el;
                          }}
                          onClick={() => handleSentenceClick(sentence)}
                          className={`inline transition cursor-pointer hover:bg-[var(--surface-subtle)] rounded-sm relative ${highlightStyle}`}
                          title={
                            activeHighlightTool
                              ? `Click to apply ${activeHighlightTool}`
                              : 'Click sentence to highlight'
                          }
                        >
                          {isEvidenceRevealed && (
                            <span className="inline-flex items-center gap-1 bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] font-sans font-bold text-[10px] px-1.5 py-0.5 rounded mr-1.5 align-middle select-none shadow-2xs">
                              <Target className="w-3 h-3 inline" />
                              မေးခွန်း {toBurmeseNumeral(currentQuestionIndex + 1)} အထောက်အထား
                            </span>
                          )}

                          {/* Render sentence content with interactive glossary tokens & kanji inspector */}
                          {renderSentenceWithGlossary(
                            sentence.text,
                            matchedPassageGlossary,
                            showFurigana,
                            (e, item) => handleWordClick(e, item, sentence.text),
                            minedCardIds,
                            handleInspectKanji
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Passage Footer & Instructions */}
            <div className="pt-6 border-t border-border space-y-3 font-myanmar">
              <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-2">
                <div className="flex items-center gap-3 font-mono">
                  <span>စာလုံးရေ: {totalCharacters} လုံး</span>
                  <span>·</span>
                  <span>စာပိုဒ်ရေ: {activePassage.paragraphs.length}</span>
                  <span>·</span>
                  <span>အဓိကဝေါဟာရ: {matchedPassageGlossary.length} လုံး</span>
                </div>
                <div className="text-[11px] text-muted-foreground leading-[1.68] py-0.5">
                  💡 ဝေါဟာရကို နှိပ်၍ SRS ထဲသို့ ထည့်သွင်းနိုင်သည် • ခန်ဂျီကို နှိပ်၍ အသေးစိတ်ကြည့်နိုင်ပါသည်
                </div>
              </div>

              {matchedPassageGlossary.length > 0 && (
                <div
                  data-testid="reader-matched-words"
                  className="rounded-xl bg-[var(--surface-subtle)] border border-border p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-foreground leading-[1.68] py-0.5">
                      စာပိုဒ်ပါ ဝေါဟာရများ (Tap to save)
                    </span>
                    <StatusBadge tone="emerald" size="xs" className="font-mono">
                      Saved {matchedPassageGlossary.filter((g) => minedCardIds.has(g.term)).length}/
                      {matchedPassageGlossary.length}
                    </StatusBadge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedPassageGlossary.map((g) => {
                      const isSaved = minedCardIds.has(g.term);
                      const fallbackSentence =
                        activePassage.paragraphs
                          .flatMap((p) => p.sentences)
                          .find(
                            (s) =>
                              s.text.includes(g.term) ||
                              (g.term.endsWith('ます') &&
                                g.term.length >= 4 &&
                                s.text.includes(g.term.slice(0, -2))) ||
                              (/[うくぐすつぬぶむる]$/.test(g.term) &&
                                g.term.length >= 3 &&
                                s.text.includes(g.term.slice(0, -1)))
                          )?.text || activePassage.fullText.slice(0, 80);
                      return (
                        <button
                          key={g.term}
                          type="button"
                          onClick={(e) => handleWordClick(e, g, fallbackSentence)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs border transition cursor-pointer font-japanese ${
                            isSaved
                              ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
                              : 'bg-card text-foreground border-border hover:border-primary/60'
                          }`}
                        >
                          {isSaved && <BookmarkCheck className="w-3 h-3 shrink-0" />}
                          <span>{g.term}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {(() => {
                const activeTranslationMy =
                  (initialPassage?.id === activePassage.id
                    ? passageTranslationMy
                    : undefined) ?? passageTranslationsMyById?.[activePassage.id];
                if (!activeTranslationMy) return null;
                return (
                  <div className="pt-3 border-t border-border/60 font-myanmar space-y-2">
                    <button
                      type="button"
                      data-testid="dokkai-burmese-translation-toggle"
                      aria-expanded={showBurmeseTranslation}
                      onClick={() => setShowBurmeseTranslation((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-[var(--surface-subtle)] hover:bg-muted text-foreground transition cursor-pointer leading-[1.68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>
                        {showBurmeseTranslation
                          ? 'မြန်မာဘာသာပြန် ပိတ်မည်'
                          : 'မြန်မာဘာသာပြန် ပြရန်'}
                      </span>
                    </button>
                    {showBurmeseTranslation && (
                      <div
                        data-testid="dokkai-burmese-translation-body"
                        className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-border text-sm text-foreground leading-[1.68] whitespace-pre-line"
                      >
                        {activeTranslationMy}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* RIGHT PANE: CPM SPEED METER & COMPREHENSION QUESTIONS */}
        <div className="w-full lg:w-[480px] xl:w-[520px] flex flex-col bg-[var(--surface-subtle)] overflow-hidden shrink-0 font-myanmar">
          <div className="p-4 bg-card border-b border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-[var(--surface-subtle)] border border-border px-3 py-1.5 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" />
                  <span className="font-mono font-bold text-sm text-foreground tabular-nums">
                    {formatTimer(elapsedSeconds)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">ဖတ်နှုန်း (CPM)</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono font-bold text-base text-foreground tabular-nums">
                        {currentCpm}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">လုံး/မိနစ်</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-xs font-semibold ${cpmAssessment.color}`}>
                  {cpmAssessment.label}
                </span>
                <span className="text-[10px] text-muted-foreground block font-mono">
                  စံနှုန်း: ~{activePassage.targetCpm} CPM
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 pt-1">
              <span className="text-xs text-muted-foreground font-mono">
                မေးခွန်း {toBurmeseNumeral(currentQuestionIndex + 1)} / {toBurmeseNumeral(activePassage.questions.length)}
              </span>
              <div className="flex items-center gap-1.5">
                {activePassage.questions.map((q, idx) => {
                  const isSubmitted = submittedQuestions[q.id];
                  const isCorrect = isSubmitted && selectedAnswers[q.id] === q.answer;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentQuestionIndex(idx);
                        if (submittedQuestions[q.id]) {
                          setRevealedEvidenceForQuestion(q.id);
                        }
                      }}
                      className={`w-6 h-6 rounded-md text-xs font-mono font-semibold transition cursor-pointer ${
                        currentQuestionIndex === idx
                          ? 'ring-2 ring-primary bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)]'
                          : isSubmitted
                          ? isCorrect
                            ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border border-[var(--tone-emerald-border)]'
                            : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border border-[var(--tone-rose-border)]'
                          : 'bg-[var(--surface-subtle)] border border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {toBurmeseNumeral(idx + 1)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Question / Summary Content Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {!showSessionSummary && activeQuestion ? (
              <div className="space-y-5">
                <PaperCard padding="sm" className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[var(--tone-rose-fg)] uppercase font-semibold">
                      မေးခွန်း {toBurmeseNumeral(currentQuestionIndex + 1)}
                    </span>
                    {submittedQuestions[activeQuestion.id] && (
                      <span
                        className={`text-xs font-mono font-semibold flex items-center gap-1 ${
                          selectedAnswers[activeQuestion.id] === activeQuestion.answer
                            ? 'text-[var(--tone-emerald-fg)]'
                            : 'text-[var(--tone-rose-fg)]'
                        }`}
                      >
                        {selectedAnswers[activeQuestion.id] === activeQuestion.answer ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> အဖြေမှန် (Correct)
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> အဖြေမှား (Incorrect)
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground font-japanese leading-relaxed">
                    {renderTextWithKanji(
                      (activeQuestion as any).promptMy || (activeQuestion as any).questionMy || activeQuestion.prompt,
                      activeQuestion.prompt,
                      handleInspectKanji
                    )}
                  </h3>
                  {activeQuestion.promptJa && activeQuestion.promptJa !== activeQuestion.prompt && (
                    <p className="text-xs text-muted-foreground font-japanese">
                      {renderTextWithKanji(activeQuestion.promptJa, activeQuestion.promptJa, handleInspectKanji)}
                    </p>
                  )}
                </PaperCard>

                {/* Choices (with 1-4 shortcut badges) */}
                <div className="space-y-2.5">
                  {activeQuestion.choices.map((choice, cIdx) => {
                    const isSelected = selectedAnswers[activeQuestion.id] === choice;
                    const isSubmitted = submittedQuestions[activeQuestion.id];
                    const isCorrectAnswer = choice === activeQuestion.answer;

                    let choiceStyle =
                      'bg-card border-border text-foreground hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]';

                    if (isSelected && !isSubmitted) {
                      choiceStyle = 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] ring-1 ring-primary shadow-2xs';
                    } else if (isSubmitted) {
                      if (isCorrectAnswer) {
                        choiceStyle = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-medium ring-1 ring-success/50';
                      } else if (isSelected && !isCorrectAnswer) {
                        choiceStyle = 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
                      } else {
                        choiceStyle = 'bg-card/60 border-border text-muted-foreground opacity-60';
                      }
                    }

                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleSelectOption(choice)}
                        disabled={isSubmitted}
                        className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${choiceStyle}`}
                      >
                        <span className="w-5 h-5 rounded bg-[var(--surface-subtle)] border border-border text-foreground text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {cIdx + 1}
                        </span>
                        <span className="text-xs sm:text-sm font-japanese leading-relaxed flex-1">
                          {choice}
                        </span>
                        {isSubmitted && isCorrectAnswer && (
                          <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-0.5" />
                        )}
                        {isSubmitted && isSelected && !isCorrectAnswer && (
                          <X className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Evidence Linking & Explanation Card */}
                {submittedQuestions[activeQuestion.id] && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 pt-2"
                  >
                    <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0" />
                        <span className="text-xs font-medium text-[var(--tone-amber-fg)]">
                          စာပိုဒ်ပါ အထောက်အထား
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const willReveal = revealedEvidenceForQuestion !== activeQuestion.id;
                          setRevealedEvidenceForQuestion(willReveal ? activeQuestion.id : null);
                          if (willReveal) {
                            const firstId = activeQuestion.evidenceSentenceIds[0];
                            if (firstId && sentenceRefs.current[firstId]) {
                              sentenceRefs.current[firstId]?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                            }
                          }
                        }}
                        className="text-xs font-semibold text-[var(--tone-amber-fg)] underline underline-offset-2 flex items-center gap-1 transition cursor-pointer"
                      >
                        <span>{revealedEvidenceForQuestion === activeQuestion.id ? 'အထောက်အထားကို ပြသထားပါသည်' : 'စာပိုဒ်တွင် စစ်ဆေးရန်'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <PaperCard padding="sm" className="space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 text-foreground font-semibold">
                        <HelpCircle className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" />
                        <span>အဖြေမှန် ရှင်းလင်းချက်</span>
                      </div>
                      <p className="text-foreground font-japanese leading-relaxed">
                        {renderTextWithKanji(
                          (activeQuestion as any).explanationMy || activeQuestion.explanation,
                          activeQuestion.prompt,
                          handleInspectKanji
                        )}
                      </p>

                      {activeQuestion.strategyTip && (
                        <div className="mt-2 pt-2 border-t border-border text-[11px] text-[var(--tone-amber-fg)] font-japanese">
                          <span className="font-semibold">⚡ ဖြေဆိုနည်း: </span>
                          {activeQuestion.strategyTip === '設問で問われている主語と述語を特定し、該当箇所の前後の接続詞（しかし、だから等）に注意してください。'
                            ? 'မေးခွန်းရှိ ကတ္တရာနှင့် ကြိယာကို ရှာဖွေပြီး၊ ရှေ့နောက် စကားဆက်များကို သတိပြုပါ။'
                            : activeQuestion.strategyTip}
                        </div>
                      )}
                    </PaperCard>
                  </motion.div>
                )}

                {/* Question Action Bottom Bar */}
                <div className="pt-3 border-t border-border flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-[11px] text-muted-foreground font-mono">
                    ကီးဘုတ်: <kbd className="bg-card px-1 py-0.5 rounded border border-border text-foreground">1-4</kbd> ရွေးချယ်ရန် / <kbd className="bg-card px-1 py-0.5 rounded border border-border text-foreground">Enter</kbd>
                  </div>

                  {!submittedQuestions[activeQuestion.id] ? (
                    <Button
                      variant="urgent"
                      size="xs"
                      onClick={handleSubmitAnswer}
                      disabled={!selectedAnswers[activeQuestion.id]}
                      rightIcon={<ChevronRight className="w-4 h-4" />}
                    >
                      အဖြေစစ်ဆေးမည် (Submit)
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="xs"
                      onClick={handleNextQuestion}
                      rightIcon={<ChevronRight className="w-4 h-4" />}
                    >
                      {currentQuestionIndex < activePassage.questions.length - 1
                        ? 'နောက်မေးခွန်းသို့ (Next)'
                        : 'ရလဒ်ကို ကြည့်မည် (View Results)'}
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              /* Dokkai Session Summary */
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5"
              >
                <div className="text-center space-y-2 py-2">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] flex items-center justify-center mx-auto shadow-2xs">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-foreground font-japanese">
                    စာဖတ်စွမ်းရည် လေ့ကျင့်ခန်း ပြီးဆုံးပါပြီ
                  </h3>
                  <p className="text-xs text-muted-foreground font-japanese">
                    {activePassage.titleJa}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <PaperCard padding="sm" className="text-center space-y-1">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">မှန်ကန်မှုနှုန်း (Accuracy)</span>
                    <div className="text-xl font-bold font-mono text-[var(--tone-emerald-fg)] tabular-nums">
                      {summaryMetrics.accuracy}%
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {summaryMetrics.correctCount} / {summaryMetrics.totalQuestions} ပုစ္ဆာမှန်ကန်
                    </span>
                  </PaperCard>

                  <PaperCard padding="sm" className="text-center space-y-1">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">ဖတ်နှုန်း (CPM)</span>
                    <div className="text-xl font-bold font-mono text-[var(--tone-rose-fg)] tabular-nums">
                      {summaryMetrics.cpm}
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      ကြာချိန်: {formatTimer(summaryMetrics.elapsedSeconds)}
                    </span>
                  </PaperCard>
                </div>

                <PaperCard padding="sm" className="space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-foreground font-semibold">
                    <TrendingUp className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                    <span>JLPT စာဖတ်စွမ်းရည် သုံးသပ်ချက်</span>
                  </div>
                  <p className="text-foreground font-myanmar leading-relaxed py-0.5">
                    {summaryMetrics.accuracy >= 80 && summaryMetrics.cpm >= 250
                      ? 'အလွန်ကောင်းမွန်သော စာဖတ်နှုန်း ဖြစ်ပါသည်။ အမှန်တကယ် JLPT N2 စာမေးပွဲတွင်လည်း အချိန်လုံလောက်စွာဖြင့် တိကျမှန်ကန်စွာ ဖြေဆိုနိုင်မည့် စွမ်းရည်ရှိပါသည်။'
                      : summaryMetrics.accuracy >= 70
                      ? 'စာပိုဒ်ဖွဲ့စည်းပုံကို ကောင်းစွာ နားလည်နိုင်ပါသည်။ စကားဆက်များနှင့် စာရေးသူ၏ သဘောထားဖော်ပြချက်များကို သတိပြု၍ စာဖတ်နှုန်းကို တဖြည်းဖြည်း မြှင့်တင်သွားပါ။'
                      : 'မေးခွန်း၏ အထောက်အထားစာကြောင်းကို တိကျစွာ ရှာဖွေဖတ်ရှုသည့် လေ့ကျင့်မှုကို ပိုမိုလုပ်ဆောင်ပါ။ မှားယွင်းစေရန် ထောင်ထားသော အဖြေမှားများကို ချန်လှပ်ဖြေဆိုသည့် နည်းလမ်းကို အသုံးပြုပါ။'}
                  </p>
                  <div className="pt-2 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border">
                    <span>SRS ထဲသို့ ထည့်သွင်းထားသော ဝေါဟာရ:</span>
                    <span className="font-mono font-bold text-[var(--tone-amber-fg)]">{minedCardIds.size} လုံး</span>
                  </div>
                </PaperCard>

                <div className="space-y-2 pt-2">
                  <Button
                    variant="urgent"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      if (onComplete) {
                        onComplete({
                          passageId: activePassage.id,
                          elapsedSeconds: summaryMetrics.elapsedSeconds,
                          cpm: summaryMetrics.cpm,
                          accuracy: summaryMetrics.accuracy,
                          correctCount: summaryMetrics.correctCount,
                          totalQuestions: summaryMetrics.totalQuestions,
                          minedCardsCount: summaryMetrics.minedCount,
                        });
                      }
                      if (onExit) onExit();
                    }}
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    ရလဒ်မှတ်တမ်းတင်ပြီး အဆုံးသတ်မည် (Finish)
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      setShowSessionSummary(false);
                      setCurrentQuestionIndex(0);
                      setSelectedAnswers({});
                      setSubmittedQuestions({});
                      setElapsedSeconds(0);
                      setIsTimerRunning(true);
                    }}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    နောက်တစ်ကြိမ် ပြန်ဖြေမည် (Retry Passage)
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE VOCAB MINER POPOVER */}
      <ModalShell
        isOpen={Boolean(minerPopover)}
        onClose={() => setMinerPopover(null)}
        size="sm"
        ariaLabel="Vocabulary definition"
        bodyClassName="space-y-4"
        title={
          minerPopover ? (
            <span className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold font-japanese text-foreground">
                {minerPopover.item.term}
              </span>
              <span className="text-sm font-japanese text-[var(--tone-rose-fg)] font-medium">
                【{minerPopover.item.reading}】
              </span>
            </span>
          ) : undefined
        }
        subtitle={
          minerPopover ? (
            <span className="flex items-center gap-2 font-mono">
              <span>{minerPopover.item.pos || '語彙'}</span>
              <span>·</span>
              <span className="text-[var(--tone-amber-fg)] font-bold">
                {minerPopover.item.level || activePassage.level}
              </span>
            </span>
          ) : undefined
        }
      >
        {minerPopover && (
          <>
            <div className="space-y-1.5 bg-[var(--surface-subtle)] border border-border rounded-xl p-3 text-xs font-myanmar">
              {minerPopover.item.meaningMy && (
                <div>
                  <span className="text-[10px] text-muted-foreground font-mono block">မြန်မာ အဓိပ္ပာယ်</span>
                  <p className="text-[var(--tone-amber-fg)] font-medium text-sm leading-[1.68] py-0.5">
                    {minerPopover.item.meaningMy}
                  </p>
                </div>
              )}
              {minerPopover.item.meaningEn && (
                <div className={minerPopover.item.meaningMy ? 'pt-1.5 border-t border-border' : ''}>
                  <span className="text-[10px] text-muted-foreground font-mono block">English Definition</span>
                  <p className="text-foreground font-sans">{minerPopover.item.meaningEn}</p>
                </div>
              )}
              {!minerPopover.item.meaningMy && !minerPopover.item.meaningEn && (
                <p className="text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  အဓိပ္ပာယ် မပါဝင်သေးပါ။
                </p>
              )}
            </div>

            {miningError && (
              <div className="rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] text-xs px-3 py-2 font-myanmar leading-[1.68]">
                {miningError}
              </div>
            )}

            <div className="space-y-1 bg-[var(--surface-subtle)] border border-border rounded-xl p-3 text-xs font-myanmar">
              <span className="text-[10px] text-muted-foreground font-mono block">
                စာပိုဒ်ပါ အသုံးအနှုန်း နမူနာ (Context)
              </span>
              <p className="text-foreground font-japanese leading-relaxed italic">
                「{minerPopover.sentenceContext}」
              </p>
            </div>

            <div className="font-myanmar">
              {minedCardIds.has(minerPopover.item.term) ? (
                <div
                  data-testid="reader-saved-srs-badge"
                  className="w-full py-2.5 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-semibold flex items-center justify-center gap-2 leading-[1.68]"
                >
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                  <span>✓ SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ (In SRS)</span>
                </div>
              ) : (
                <Button
                  data-testid="reader-save-srs-btn"
                  variant="urgent"
                  size="sm"
                  fullWidth
                  disabled={isSavingWord}
                  onClick={() => {
                    handleMineToSRS(minerPopover.item, minerPopover.sentenceContext);
                  }}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  <span className="leading-[1.68] py-0.5">
                    {isSavingWord ? 'သိမ်းဆည်းနေသည်...' : 'SRS ထဲသို့ ထည့်မည် (Add to SRS)'}
                  </span>
                </Button>
              )}
            </div>
          </>
        )}
      </ModalShell>

      {/* Kanji Slide-Over Inspector Drawer */}
      <KanjiDrawer
        kanji={selectedKanji}
        isOpen={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
        sentenceContext={selectedKanjiContext}
        onMined={(char) => {
          showMiningToast(`「${char}」ကို SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ`);
        }}
      />
    </div>
  );
};

interface InteractiveKanjiSpanProps {
  char: string;
  sentenceText: string;
  onInspect: (char: string, sentenceText: string) => void;
  allowClick?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const InteractiveKanjiSpan: React.FC<InteractiveKanjiSpanProps> = ({
  char,
  sentenceText,
  onInspect,
  allowClick = true,
  className = '',
  children,
}) => {
  const timerRef = useRef<any>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };

    timerRef.current = setTimeout(() => {
      onInspect(char, sentenceText);
    }, 500);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartPos.current) return;
    const touch = e.touches[0];
    const dx = Math.abs(touch.clientX - touchStartPos.current.x);
    const dy = Math.abs(touch.clientY - touchStartPos.current.y);
    if (dx > 10 || dy > 10) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      touchStartPos.current = null;
    }
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    touchStartPos.current = null;
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onInspect(char, sentenceText);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onInspect(char, sentenceText);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!allowClick) return;
    e.stopPropagation();
    onInspect(char, sentenceText);
  };

  return (
    <span
      role={allowClick ? 'button' : undefined}
      tabIndex={allowClick ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={
        allowClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onInspect(char, sentenceText);
              }
            }
          : undefined
      }
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      className={`inline cursor-pointer transition-colors duration-150 hover:text-rose-300 hover:underline decoration-rose-400/50 decoration-1 underline-offset-2 ${className}`}
      title={allowClick ? `漢字: ${char} (タップ/長押しで詳細)` : `漢字: ${char} (長押し/ダブルクリック/右クリックで詳細)`}
    >
      {children || char}
    </span>
  );
};

function renderTextWithKanji(
  text: string,
  sentenceText: string,
  onInspectKanji: (char: string, sentenceText: string) => void
): React.ReactNode {
  const chars = Array.from(text);
  return chars.map((ch, idx) => {
    if (isKanjiChar(ch)) {
      return (
        <InteractiveKanjiSpan
          key={idx}
          char={ch}
          sentenceText={sentenceText}
          onInspect={onInspectKanji}
        />
      );
    }
    return ch;
  });
}

/**
 * Helper to highlight recognized vocabulary terms in sentences and render ruby furigana
 */
function renderSentenceWithGlossary(
  sentenceText: string,
  glossary: DokkaiGlossaryItem[],
  showFurigana: boolean,
  onWordClick: (e: React.MouseEvent, item: DokkaiGlossaryItem) => void,
  minedSet: Set<string>,
  onInspectKanji: (char: string, sentenceText: string) => void
): React.ReactNode {
  if (!glossary || glossary.length === 0) {
    return renderTextWithKanji(sentenceText, sentenceText, onInspectKanji);
  }

  const tokens = tokenizeSentenceWithGlossary(sentenceText, glossary);

  return tokens.map((token, index) => {
    const matchedItem = token.item;

    if (matchedItem) {
      const isMined = minedSet.has(matchedItem.term);
      const termChars = Array.from(token.text);
      return (
        <span
          key={index}
          role="button"
          tabIndex={0}
          onClick={(e) => onWordClick(e, matchedItem)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onWordClick(e as unknown as React.MouseEvent, matchedItem);
            }
          }}
          className={`cursor-pointer inline-flex flex-col items-center mx-0.5 px-1 py-0.5 rounded transition ${
            isMined
              ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] underline decoration-success/60'
              : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] hover:brightness-95 underline decoration-destructive/50'
          }`}
          title={`Click to view definition: ${matchedItem.term} (${matchedItem.reading})`}
        >
          {showFurigana && matchedItem.reading && token.text === matchedItem.term ? (
            <ruby className="leading-tight">
              {termChars.map((ch, chIdx) =>
                isKanjiChar(ch) ? (
                  <InteractiveKanjiSpan
                    key={chIdx}
                    char={ch}
                    sentenceText={sentenceText}
                    onInspect={onInspectKanji}
                    allowClick={false}
                  >
                    {ch}
                  </InteractiveKanjiSpan>
                ) : (
                  ch
                )
              )}
              <rt className="text-[10px] text-rose-600 dark:text-rose-300 select-none font-japanese font-normal pointer-events-none">
                {matchedItem.reading}
              </rt>
            </ruby>
          ) : (
            <span>
              {termChars.map((ch, chIdx) =>
                isKanjiChar(ch) ? (
                  <InteractiveKanjiSpan
                    key={chIdx}
                    char={ch}
                    sentenceText={sentenceText}
                    onInspect={onInspectKanji}
                    allowClick={false}
                  >
                    {ch}
                  </InteractiveKanjiSpan>
                ) : (
                  ch
                )
              )}
            </span>
          )}
        </span>
      );
    }

    return (
      <span key={index}>
        {renderTextWithKanji(token.text, sentenceText, onInspectKanji)}
      </span>
    );
  });
}
