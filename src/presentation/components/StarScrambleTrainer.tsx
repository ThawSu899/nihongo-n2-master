import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Volume2,
  Layers,
} from 'lucide-react';
import {
  STAR_SCRAMBLE_CATALOG,
  StarScramblePuzzle,
  StarScrambleEngine,
  ScrambleEvaluation,
  ScrambleToken,
} from '../../domain/assessment/star-scramble-engine';
import { db } from '../../data/db/dexie-db';
import { ContentLoader } from '../../data/content/content-loader';
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import {
  loadDrillStats,
  recordDrillAttempt,
  DrillLifetimeStats,
} from '../../services/drill-stats';
import { addDrillItemToSrs } from '../../services/drill-srs-miner';

interface StarScrambleTrainerProps {
  onExit?: () => void;
  onComplete?: (summary: { score: number; accuracy: number; totalPuzzles: number }) => void;
  initialLevel?: 'N5' | 'N4' | 'N3' | 'N2';
  customPuzzles?: StarScramblePuzzle[];
  isViewActive?: boolean;
}

export const StarScrambleTrainer: React.FC<StarScrambleTrainerProps> = ({
  onExit,
  onComplete,
  initialLevel = 'N2',
  customPuzzles,
  isViewActive = true,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'All' | 'N5' | 'N4' | 'N3' | 'N2'>(initialLevel);
  const [curriculumPuzzles, setCurriculumPuzzles] = useState<StarScramblePuzzle[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  // Current slot allocations: array of 4 (option numbers 1-4, or null)
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [evaluation, setEvaluation] = useState<ScrambleEvaluation | null>(null);
  const [historyScores, setHistoryScores] = useState<number[]>([]);
  const [lifetimeStats, setLifetimeStats] = useState<DrillLifetimeStats>(() =>
    loadDrillStats('star_scramble')
  );
  const [srsAddedIds, setSrsAddedIds] = useState<Set<string>>(() => new Set());
  const [, setShowExplanation] = useState(false);

  // Load example sentences from curriculum packs and generate interactive Star puzzles
  useEffect(() => {
    let isCancelled = false;
    const generateFromCurriculum = async () => {
      try {
        const lvl = selectedLevel === 'All' ? 'N2' : selectedLevel;
        const packs = await ContentLoader.getPacksForLevel(lvl);
        const generated: StarScramblePuzzle[] = [];

        for (const pack of packs) {
          // 1. From grammar example sentences
          if (Array.isArray(pack.grammars)) {
            for (const g of pack.grammars) {
              const sentenceObj = pack.sentences?.find((s) => g.examples?.some((e) => e.sentenceId === s.id));
              const textJa = sentenceObj?.ja || g.clozeSentence;
              if (textJa && textJa.length >= 10) {
                const puzzle = StarScrambleEngine.createFromSentence(
                  `star_${pack.id}_${g.id}`,
                  `${g.pattern} - ${g.meaning}`,
                  textJa,
                  {
                    fullSentenceMy: sentenceObj?.translation?.my || (sentenceObj as any)?.translationMy || g.meaningMy,
                    fullSentenceEn: sentenceObj?.translation?.en || g.meaning,
                    grammarFocus: g.pattern,
                    detailedExplanationMy: g.explanationMy || g.explanation?.my,
                    level: pack.level,
                  }
                );
                if (puzzle) generated.push(puzzle);
              }
            }
          }

          // 2. From pack sentences
          if (Array.isArray(pack.sentences)) {
            for (const s of pack.sentences.slice(0, 3)) {
              if (s.ja && s.ja.length >= 14 && generated.length < 35) {
                const puzzle = StarScrambleEngine.createFromSentence(
                  `star_${s.id}`,
                  s.ja.slice(0, 18) + '...',
                  s.ja,
                  {
                    fullSentenceMy: s.translation?.my || (s as any).translationMy,
                    fullSentenceEn: s.translation?.en,
                    level: pack.level,
                  }
                );
                if (puzzle) generated.push(puzzle);
              }
            }
          }
        }

        if (!isCancelled && generated.length > 0) {
          setCurriculumPuzzles(generated);
        }
      } catch {
        // fallback to catalog
      }
    };

    generateFromCurriculum();
    return () => {
      isCancelled = true;
    };
  }, [selectedLevel]);

  // Combined puzzle pool: custom -> curriculum -> fallback catalog
  const activePuzzlePool = useMemo(() => {
    if (customPuzzles && customPuzzles.length > 0) return customPuzzles;
    if (curriculumPuzzles.length > 0) {
      if (selectedLevel === 'All') return [...curriculumPuzzles, ...STAR_SCRAMBLE_CATALOG];
      const filtered = curriculumPuzzles.filter((p) => p.level === selectedLevel);
      return filtered.length > 0 ? filtered : [...curriculumPuzzles, ...STAR_SCRAMBLE_CATALOG];
    }
    if (selectedLevel === 'All') return STAR_SCRAMBLE_CATALOG;
    const catFiltered = STAR_SCRAMBLE_CATALOG.filter((p) => p.level === selectedLevel);
    return catFiltered.length > 0 ? catFiltered : STAR_SCRAMBLE_CATALOG;
  }, [customPuzzles, curriculumPuzzles, selectedLevel]);

  const currentPuzzle: StarScramblePuzzle =
    activePuzzlePool[currentIndex] || activePuzzlePool[0] || STAR_SCRAMBLE_CATALOG[0];

  // Placed option numbers set
  const placedOptions = new Set(slots.filter((n): n is number => n !== null));

  // Reset when puzzle advances
  const resetPuzzleState = useCallback(() => {
    setSlots([null, null, null, null]);
    setEvaluation(null);
    setShowExplanation(false);
  }, []);

  useEffect(() => {
    resetPuzzleState();
  }, [currentIndex, resetPuzzleState]);

  // Handle assigning an option to the first available slot
  const handleAssignOption = useCallback(
    (optionNumber: number) => {
      if (evaluation) return; // Locked after submission
      if (placedOptions.has(optionNumber)) return;

      const firstEmptyIndex = slots.findIndex((s) => s === null);
      if (firstEmptyIndex === -1) return;

      const newSlots = [...slots];
      newSlots[firstEmptyIndex] = optionNumber;
      setSlots(newSlots);
    },
    [slots, placedOptions, evaluation]
  );

  // Handle clearing a slot
  const handleClearSlot = useCallback(
    (slotIdx: number) => {
      if (evaluation) return;
      if (slots[slotIdx] === null) return;
      const newSlots = [...slots];
      newSlots[slotIdx] = null;
      setSlots(newSlots);
    },
    [slots, evaluation]
  );

  // Handle submitting
  const handleSubmit = useCallback(async () => {
    if (slots.some((s) => s === null)) return;
    const res = StarScrambleEngine.evaluate(currentPuzzle, slots);
    setEvaluation(res);
    setHistoryScores((prev) => [...prev, res.score]);
    setLifetimeStats(recordDrillAttempt('star_scramble', res.isStarCorrect));

    // Save study event
    try {
      await db.study_events.add({
        id: `evt_scramble_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'exercise_attempted',
        lessonId: 'grammar.star_scramble',
        data: {
          puzzleId: currentPuzzle.id,
          score: res.score,
          isStarCorrect: res.isStarCorrect,
          isFullyCorrect: res.isFullyCorrect,
        },
      });
    } catch {
      // Ignore Dexie background write errors
    }
  }, [slots, currentPuzzle]);

  // Centralized scoped keyboard shortcuts (1-4 to assign, Enter to submit/proceed)
  useScopedShortcuts({
    scopeId: 'star_scramble_trainer',
    priority: 20,
    enabled: isViewActive,
    handlers: {
      SELECT_CHOICE_1: () => handleAssignOption(1),
      SELECT_CHOICE_2: () => handleAssignOption(2),
      SELECT_CHOICE_3: () => handleAssignOption(3),
      SELECT_CHOICE_4: () => handleAssignOption(4),
      SUBMIT_ANSWER: () => {
        if (evaluation) {
          handleNextPuzzle();
        } else if (slots.every((s) => s !== null)) {
          handleSubmit();
        }
      },
      NEXT_ITEM: () => {
        if (evaluation) {
          handleNextPuzzle();
        }
      },
      PREV_ITEM: () => {
        for (let i = slots.length - 1; i >= 0; i--) {
          if (slots[i] !== null) {
            handleClearSlot(i);
            break;
          }
        }
      },
    },
  });

  const handleNextPuzzle = () => {
    if (currentIndex < activePuzzlePool.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Completed all puzzles
      const totalScore = historyScores.reduce((a, b) => a + b, 0);
      const avg = Math.round(totalScore / (activePuzzlePool.length || 1));
      if (onComplete) {
        onComplete({
          score: avg,
          accuracy: avg,
          totalPuzzles: activePuzzlePool.length,
        });
      }
    }
  };

  // Helper to get token object by optionNumber
  const getToken = (optNum: number | null): ScrambleToken | undefined => {
    if (optNum === null) return undefined;
    return currentPuzzle.tokens.find((t) => t.optionNumber === optNum);
  };

  const isAllFilled = slots.every((s) => s !== null);

  // Cancel native speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop speech synthesis automatically if the host tab/view becomes inactive
  useEffect(() => {
    if (!isViewActive && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive]);

  // Native Speech
  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;
    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(e.error));
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 select-none">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center space-x-2">
          {onExit && (
            <Button
              variant="secondary"
              size="xs"
              onClick={onExit}
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            >
              Back
            </Button>
          )}
          <span className="font-mono text-[var(--tone-amber-fg)] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>★ JLPT Star Grammar Puzzle (ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း)</span>
            <span className="sr-only">★ 文法・並べ替え (Sentence Scramble)</span>
          </span>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs font-myanmar">
          {/* Level Switcher */}
          <div className="flex items-center p-0.5 bg-[var(--surface-subtle)] rounded-xl border border-border text-[10px]">
            {(['All', 'N5', 'N4', 'N3', 'N2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
                  setCurrentIndex(0);
                  resetPuzzleState();
                }}
                className={`px-2 py-0.5 rounded-lg transition cursor-pointer font-bold ${
                  selectedLevel === lvl
                    ? 'bg-card text-[var(--tone-indigo-fg)] shadow-2xs border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <span className="text-foreground">
            မေးခွန်း {currentIndex + 1} / {activePuzzlePool.length}
          </span>
          <StatusBadge data-testid="star-lifetime-stats" tone="neutral" size="xs" className="font-mono">
            Lifetime: {lifetimeStats.totalCorrect}/{lifetimeStats.totalAnswered} · Best {lifetimeStats.bestStreak}
          </StatusBadge>
          <StatusBadge tone="indigo" size="xs" className="font-mono">
            JLPT {currentPuzzle.level}
          </StatusBadge>
        </div>
      </div>

      {/* Main Puzzle Card */}
      <PaperCard variant="default" radius="3xl" padding="lg" accent="amber" className="space-y-7 font-myanmar">
        {/* Question Header & Title */}
        <div className="space-y-1.5 border-b border-border pb-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-base font-bold text-foreground tracking-tight flex items-center gap-2">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>★ JLPT Star Grammar Puzzle (ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း)</span>
            </h2>
            <StatusBadge tone="amber" size="xs" className="font-mono font-semibold">
              အမှတ်ပေးမည့်နေရာ: 3rd Blank [★] Slot
            </StatusBadge>
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-muted-foreground">
            <span>မေးခွန်း: အောက်ပါဝါကျရှိ ★ နေရာတွင် ဝင်ရမည့် အသင့်တော်ဆုံးကို ရွေးချယ်ပါ။</span>
            <span className="font-japanese font-semibold text-foreground">{currentPuzzle.title}</span>
          </div>
        </div>

        {/* Sentence Target Assembly Zone with 4 Tactile Blank Slots */}
        <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-4">
          <div className="text-lg sm:text-xl md:text-2xl font-japanese leading-loose text-foreground flex flex-wrap items-center gap-x-2 gap-y-3">
            {/* Sentence Prefix */}
            <span className="text-foreground font-medium">{currentPuzzle.prefix}</span>

            {/* 4 Interactive Blank Slots */}
            {slots.map((optNum, slotIdx) => {
              const isStar = slotIdx === currentPuzzle.starSlotIndex;
              const token = getToken(optNum);

              let slotBorder = 'border-dashed border-border bg-card text-muted-foreground';
              if (token) {
                slotBorder =
                  'border-solid border-[var(--tone-indigo-border)] border-b-indigo-600 bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] shadow-xs';
              }
              if (isStar) {
                slotBorder = token
                  ? 'border-solid border-[var(--tone-amber-border)] border-b-amber-500 bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] ring-2 ring-amber-400/35 shadow-xs'
                  : 'border-dashed border-[var(--tone-amber-border)] bg-[var(--tone-amber-bg)]/60 text-[var(--tone-amber-fg)]';
              }

              // After evaluation
              if (evaluation) {
                const correctOptionForThisSlot = currentPuzzle.correctTokenOrder[slotIdx];
                const isThisSlotCorrect = optNum === correctOptionForThisSlot;
                if (isStar) {
                  slotBorder = evaluation.isStarCorrect
                    ? 'border-[var(--tone-emerald-border)] border-b-emerald-600 bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)]'
                    : 'border-[var(--tone-rose-border)] border-b-rose-600 bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)]';
                } else if (isThisSlotCorrect) {
                  slotBorder =
                    'border-[var(--tone-emerald-border)] bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)]';
                } else {
                  slotBorder =
                    'border-[var(--tone-rose-border)] bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)]';
                }
              }

              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={() => handleClearSlot(slotIdx)}
                  disabled={Boolean(evaluation)}
                  className={`min-w-[90px] sm:min-w-[120px] h-12 sm:h-14 px-3 rounded-xl border-2 border-b-[3px] flex items-center justify-center font-bold text-sm sm:text-base transition-all cursor-pointer relative group ${slotBorder}`}
                  title={
                    token
                      ? `နှိပ်၍ ဖယ်ရှားရန် (ရွေးချယ်မှု ${token.optionNumber})`
                      : `အကွက် ${slotIdx + 1}${isStar ? ' ★ ပစ်မှတ်' : ''}`
                  }
                >
                  {isStar && (
                    <span className="absolute -top-3 -right-2 w-6 h-6 rounded-full bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] flex items-center justify-center shadow-xs font-bold text-xs select-none">
                      ★
                    </span>
                  )}

                  {token ? (
                    <span className="flex items-center gap-1 font-japanese">
                      <span className="text-[10px] font-mono opacity-65">({token.optionNumber})</span>
                      <span>{token.text}</span>
                    </span>
                  ) : (
                    <span className="font-mono text-xs opacity-60">
                      {`[ ${slotIdx + 1} ]`}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Sentence Suffix */}
            <span className="text-foreground font-medium">{currentPuzzle.suffix}</span>
          </div>
        </PaperCard>

        {/* Tappable Word-Bank Tray (2×2 Tactile Word Tiles) */}
        <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-4 sm:p-5 space-y-3 font-myanmar">
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-muted-foreground font-mono">
            <span>ရွေးချယ်ရန် စကားစုများ (Word Bank):</span>
            <span className="text-[11px] text-muted-foreground">
              ကီးဘုတ် <kbd className="text-foreground font-bold">[1]</kbd> <kbd className="text-foreground font-bold">[2]</kbd> <kbd className="text-foreground font-bold">[3]</kbd> <kbd className="text-foreground font-bold">[4]</kbd> သို့မဟုတ် ကလစ်နှိပ်၍ ရွေးချယ်နိုင်သည်
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {currentPuzzle.tokens.map((token) => {
              const isUsed = placedOptions.has(token.optionNumber);
              return (
                <button
                  key={token.id}
                  type="button"
                  onClick={() => handleAssignOption(token.optionNumber)}
                  disabled={isUsed || Boolean(evaluation)}
                  className={`min-h-[68px] p-3.5 rounded-2xl border transition-all flex items-center justify-start gap-3 text-left relative ${
                    isUsed
                      ? 'opacity-35 bg-card/40 border-dashed border-border text-muted-foreground cursor-not-allowed'
                      : 'bg-card border-border border-b-[3px] border-b-[var(--border-strong)] hover:bg-[var(--tone-indigo-bg)] hover:border-[var(--tone-indigo-border)] text-foreground shadow-2xs cursor-pointer active:translate-y-[1px] active:border-b-2'
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-[var(--surface-subtle)] border border-border text-[11px] font-mono font-bold text-muted-foreground flex items-center justify-center shrink-0">
                    {token.optionNumber}
                  </span>
                  <span className="text-sm sm:text-base font-bold font-japanese break-words">
                    {token.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Post-Submission Chain Explanation Details (above docked feedback footer) */}
        <AnimatePresence>
          {evaluation && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5 pt-2 font-myanmar"
            >
              {/* Complete Correct Sentence Card */}
              <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--tone-indigo-fg)] font-bold">
                    အဖြေမှန် ဝါကျ အပြည့်အစုံ
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => handleSpeak(currentPuzzle.fullSentenceJa)}
                    title="Speak complete sentence"
                    aria-label="Speak complete sentence"
                  >
                    <Volume2 className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                  </Button>
                </div>
                <p className="text-base sm:text-lg font-bold font-japanese text-foreground leading-relaxed">
                  {currentPuzzle.fullSentenceJa}
                </p>
                {currentPuzzle.fullSentenceMy ? (
                  <>
                    <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-relaxed py-0.5">
                      {currentPuzzle.fullSentenceMy}
                    </p>
                    {currentPuzzle.fullSentenceEn && (
                      <p className="text-xs text-muted-foreground font-sans">
                        {currentPuzzle.fullSentenceEn}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground font-medium">
                    {currentPuzzle.fullSentenceEn}
                  </p>
                )}
              </PaperCard>

              {/* Grammatical Chain Linkage Diagram (接続チェーン解説) */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-xs font-semibold text-foreground font-mono">
                  <Layers className="w-4 h-4 text-[var(--tone-amber-fg)]" />
                  <span>သဒ္ဒါစကားဆက် ဆက်စပ်မှု ရှင်းလင်းချက် (Chain Logic)</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {currentPuzzle.chainReasoning.map((link, idx) => (
                    <PaperCard
                      key={idx}
                      variant="default"
                      radius="xl"
                      padding="sm"
                      className="space-y-1.5"
                    >
                      <div className="flex items-center space-x-2 text-xs font-bold font-japanese text-foreground flex-wrap">
                        <StatusBadge tone="neutral" size="xs" className="font-mono">
                          အဆင့် {idx + 1}
                        </StatusBadge>
                        <span className="text-[var(--tone-indigo-fg)]">{link.fromText}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-[var(--tone-amber-fg)]">{link.toText}</span>
                      </div>

                      <p className="text-xs text-foreground font-japanese leading-relaxed">
                        {link.ruleJa}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-sans">
                        {link.ruleEn}
                      </p>
                    </PaperCard>
                  ))}
                </div>
              </div>

              {/* Detailed Breakdown */}
              <PaperCard variant="subtle" radius="2xl" padding="md" className="text-xs text-muted-foreground space-y-1 leading-relaxed">
                <span className="font-bold text-foreground block font-mono">
                  💡 ဖြေဆိုနည်း အဓိကအချက် (Strategy Insight):
                </span>
                <p>{currentPuzzle.detailedExplanation}</p>
              </PaperCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Footer: Reset + Submit OR Docked Full-Width Feedback Bar */}
        {!evaluation ? (
          <div className="flex items-center justify-between pt-2 font-myanmar">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSlots([null, null, null, null])}
              disabled={slots.every((s) => s === null)}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              className="font-mono"
            >
              ပြန်စမည် (Reset)
            </Button>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleSubmit}
              disabled={!isAllFilled}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              အဖြေစစ်ဆေးမည် (Submit)
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`-mx-6 -mb-6 sm:-mx-8 sm:-mb-8 mt-2 px-6 sm:px-8 py-5 border-t rounded-b-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-myanmar ${
              evaluation.isStarCorrect
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 bg-card ${
                  evaluation.isStarCorrect
                    ? 'border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                    : 'border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                }`}
              >
                {evaluation.isStarCorrect ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="text-sm font-bold">
                    {evaluation.isStarCorrect ? '★ အဖြေမှန် (Correct) !' : '★ အဖြေမှား (Incorrect)'}
                  </span>
                  <StatusBadge
                    tone={evaluation.isStarCorrect ? 'emerald' : 'rose'}
                    size="xs"
                    className="font-mono"
                  >
                    ရမှတ်: {evaluation.score} မှတ်
                  </StatusBadge>
                </div>

                <p className="text-xs text-foreground leading-relaxed">
                  {evaluation.feedbackMessage}
                </p>

                <div className="text-[11px] font-mono text-foreground/80">
                  အဖြေမှန် စီစဉ်မှု (Correct Order):{' '}
                  <strong className="text-foreground">
                    {currentPuzzle.correctTokenOrder.join(' → ')}
                  </strong>{' '}
                  (★ = {currentPuzzle.starOptionNumber})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                data-testid="star-add-srs-btn"
                variant={srsAddedIds.has(currentPuzzle.id) ? 'tint-emerald' : 'secondary'}
                size="sm"
                disabled={srsAddedIds.has(currentPuzzle.id)}
                onClick={async () => {
                  const ok = await addDrillItemToSrs({
                    idSuffix: `star_${currentPuzzle.id}`,
                    lessonId: `${currentPuzzle.level.toLowerCase()}.star`,
                    itemType: 'grammar',
                    prompt: currentPuzzle.fullSentenceJa,
                    reading: currentPuzzle.fullSentenceJa,
                    meaning: currentPuzzle.fullSentenceEn || currentPuzzle.fullSentenceJa,
                    meaningMyanmar: currentPuzzle.fullSentenceMy,
                    exampleSentence: currentPuzzle.fullSentenceJa,
                  });
                  if (ok) {
                    setSrsAddedIds((prev) => new Set(prev).add(currentPuzzle.id));
                  }
                }}
              >
                {srsAddedIds.has(currentPuzzle.id) ? 'Added to SRS' : '+ Add to SRS'}
              </Button>
              <Button
                type="button"
                variant={evaluation.isStarCorrect ? 'primary' : 'urgent'}
                size="md"
                onClick={handleNextPuzzle}
                rightIcon={<ChevronRight className="w-4 h-4" />}
                className="shrink-0 w-full sm:w-auto"
              >
                {currentIndex < STAR_SCRAMBLE_CATALOG.length - 1
                  ? 'နောက်မေးခွန်းသို့ (Next)'
                  : 'ရလဒ်ကို ကြည့်မည် (View Results)'}
              </Button>
            </div>
          </motion.div>
        )}
      </PaperCard>
    </div>
  );
};
