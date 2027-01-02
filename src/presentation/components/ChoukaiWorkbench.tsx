import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  Headphones,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  Check,
  X,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  Plus,
  Repeat,
  FileText,
  Target,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  ChoukaiScenario,
  CHOUKAI_SCENARIOS,
} from '../../domain/assessment/choukai-catalog';
import { ChoukaiSpeed } from '../../domain/audio/choukai-audio-engine';
import { useChoukaiAudio } from '../hooks/useChoukaiAudio';
import { db } from '../../data/db/dexie-db';
import { SRSCard } from '../../domain/models/types';
import { KanjiDrawer } from './KanjiDrawer';
import { InteractiveKanjiSpan, renderTextWithKanji, InteractiveKanjiText } from './InteractiveKanjiText';
import { isKanjiChar, getOrDecomposeKanji, KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PitchAccentVisualizer } from './PitchAccentVisualizer';
import { VoiceMissingBanner } from './VoiceMissingBanner';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { SoundEqualizer } from './ui/SoundEqualizer';

export type VisibilityMode = 'blind' | 'script' | 'clue';

const CHOUKAI_SPEED_ORDER: readonly ChoukaiSpeed[] = [0.75, 1.0, 1.25, 1.5];

export function getNextChoukaiSpeed(current: ChoukaiSpeed): ChoukaiSpeed {
  const idx = CHOUKAI_SPEED_ORDER.indexOf(current);
  return CHOUKAI_SPEED_ORDER[(idx + 1) % CHOUKAI_SPEED_ORDER.length];
}

export const CHOUKAI_BOOKMARKS_STORAGE_KEY = 'nihongo_choukai_bookmarks_v1';

export function loadChoukaiBookmarks(): string[] {
  if (typeof globalThis.localStorage === 'undefined') return [];
  try {
    const raw = globalThis.localStorage.getItem(CHOUKAI_BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveChoukaiBookmarks(ids: string[]): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(
      CHOUKAI_BOOKMARKS_STORAGE_KEY,
      JSON.stringify(Array.from(new Set(ids)))
    );
  } catch {
    // ignore storage errors
  }
}

interface ChoukaiWorkbenchProps {
  initialScenarioId?: string;
  onExit?: () => void;
  onComplete?: (result: {
    score: number;
    accuracy: number;
    correct: number;
    total: number;
    scenarioId: string;
  }) => void;
  embeddedMode?: boolean;
  isViewActive?: boolean;
}

export const ChoukaiWorkbench: React.FC<ChoukaiWorkbenchProps> = ({
  initialScenarioId,
  onExit,
  onComplete,
  embeddedMode = false,
  isViewActive = true,
}) => {
  // Scenario state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    initialScenarioId || CHOUKAI_SCENARIOS[0].id
  );

  const scenario =
    CHOUKAI_SCENARIOS.find((s) => s.id === selectedScenarioId) || CHOUKAI_SCENARIOS[0];

  // 3-Stage Visibility Toggle: 'blind' | 'script' | 'clue'
  const [visibilityMode, setVisibilityMode] = useState<VisibilityMode>('blind');
  const [blindQuestionsRevealed, setBlindQuestionsRevealed] = useState<boolean>(false);
  const [bookmarkedLineIds, setBookmarkedLineIds] = useState<string[]>(() => loadChoukaiBookmarks());
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState<boolean>(false);

  const scenarioBookmarkedCount = scenario.dialogue.filter((l) =>
    bookmarkedLineIds.includes(`${scenario.id}:${l.id}`)
  ).length;

  const toggleLineBookmark = (lineId: string) => {
    const key = `${scenario.id}:${lineId}`;
    setBookmarkedLineIds((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      saveChoukaiBookmarks(next);
      return next;
    });
  };

  // Question answering state
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [minedCardTerms, setMinedCardTerms] = useState<Set<string>>(new Set());
  const [minerPopover, setMinerPopover] = useState<{
    vocab: {
      term: string;
      reading: string;
      pos: string;
      meaningEn: string;
      meaningMy?: string;
    };
    lineContext: string;
  } | null>(null);
  const [miningStatus, setMiningStatus] = useState<string | null>(null);
  const miningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (miningTimerRef.current) {
        clearTimeout(miningTimerRef.current);
        miningTimerRef.current = null;
      }
    };
  }, []);
  const [selectedKanji, setSelectedKanji] = useState<KanjiDetail | null>(null);
  const [selectedKanjiContext, setSelectedKanjiContext] = useState<string | undefined>(undefined);

  const handleInspectKanji = (char: string, sentenceText: string) => {
    if (!isKanjiChar(char)) return;
    const detail = getOrDecomposeKanji(char, sentenceText);
    setSelectedKanji(detail);
    setSelectedKanjiContext(sentenceText);
    if (isPlaying) {
      pause();
    }
  };

  // Audio Hook
  const {
    isPlaying,
    isPaused,
    currentLineIndex,
    playbackRate,
    isShadowingLoop,
    shadowingTurnDelay,
    waveformAmplitude,
    play,
    playSingleLine,
    pause,
    resume,
    stop,
    setSpeed,
    toggleShadowingLoop,
    setShadowingTurnDelay,
    loadScenario,
  } = useChoukaiAudio(scenario);

  // Auto-pause/stop audio & TTS when host screen becomes inactive
  useEffect(() => {
    if (isViewActive) return;
    if (isPlaying) {
      pause();
    } else {
      stop();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive, isPlaying, pause, stop]);

  // Line element refs for scrolling into view
  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Reset answer states when changing scenario
  useEffect(() => {
    loadScenario(scenario);
    setSelectedChoiceIndex(null);
    setIsAnswerSubmitted(false);
    setVisibilityMode('blind');
    setMinerPopover(null);
  }, [scenario.id, loadScenario]);

  // Scroll active line into view in script mode
  useEffect(() => {
    if (visibilityMode !== 'blind' && isPlaying) {
      const activeLine = scenario.dialogue[currentLineIndex];
      if (activeLine && lineRefs.current[activeLine.id]) {
        lineRefs.current[activeLine.id]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [currentLineIndex, isPlaying, visibilityMode, scenario.dialogue]);

  // Handle choice submission
  const handleSubmitAnswer = () => {
    if (selectedChoiceIndex === null) return;
    setIsAnswerSubmitted(true);
    // Automatically reveal Clue Breakdown Mode post-submission for pedagogical insight
    setVisibilityMode('clue');

    if (onComplete) {
      const isCorrect = selectedChoiceIndex === scenario.answerIndex;
      onComplete({
        score: isCorrect ? 100 : 0,
        accuracy: isCorrect ? 1 : 0,
        correct: isCorrect ? 1 : 0,
        total: 1,
        scenarioId: scenario.id,
      });
    }
  };

  // Centralized scoped keyboard shortcuts (1-4 choices, Enter submit, Space play/pause, R replay line, S cycle speed)
  useScopedShortcuts({
    scopeId: 'choukai_workbench',
    priority: 20,
    enabled: isViewActive,
    handlers: {
      PLAY_AUDIO: (e) => {
        if (e.code === 'KeyR' || e.key.toLowerCase() === 'r') {
          playSingleLine(Math.max(0, currentLineIndex));
          return;
        }
        if (isPlaying) pause();
        else if (isPaused) resume();
        else play(0);
      },
      SPEED_CYCLE: () => {
        setSpeed(getNextChoukaiSpeed(playbackRate));
      },
      SELECT_CHOICE_1: () => {
        if (!isAnswerSubmitted && scenario.choices.length > 0) setSelectedChoiceIndex(0);
      },
      SELECT_CHOICE_2: () => {
        if (!isAnswerSubmitted && scenario.choices.length > 1) setSelectedChoiceIndex(1);
      },
      SELECT_CHOICE_3: () => {
        if (!isAnswerSubmitted && scenario.choices.length > 2) setSelectedChoiceIndex(2);
      },
      SELECT_CHOICE_4: () => {
        if (!isAnswerSubmitted && scenario.choices.length > 3) setSelectedChoiceIndex(3);
      },
      SUBMIT_ANSWER: () => {
        if (!isAnswerSubmitted && selectedChoiceIndex !== null) {
          handleSubmitAnswer();
        }
      },
    },
  });

  // 1-Click Mine to SRS
  const handleMineVocab = async (
    vocab: {
      term: string;
      reading: string;
      pos: string;
      meaningEn: string;
      meaningMy?: string;
    },
    lineContext: string
  ) => {
    const cardId = `choukai_mine_${vocab.term}_${Date.now()}`;
    const card: SRSCard = {
      id: cardId,
      itemId: `choukai_v_${vocab.term}`,
      lessonId: scenario.id,
      itemType: 'vocab',
      facet: 'meaning',
      prompt: vocab.term,
      reading: vocab.reading,
      meaning: vocab.meaningMy || vocab.meaningEn,
      meaningMyanmar: vocab.meaningMy,
      exampleSentence: lineContext,
      state: 'new',
      intervalDays: 1,
      repetition: 0,
      stability: 1.0,
      difficulty: 3,
      lapses: 0,
      isLeech: false,
      due: new Date().toISOString(),
    };

    try {
      await db.srs_cards.put(card);
      await db.study_events.add({
        id: `evt_choukai_mine_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'exercise_attempted',
        lessonId: scenario.id,
        data: {
          term: vocab.term,
          source: 'choukai_audio_miner',
          scenarioId: scenario.id,
        },
      });

      setMinedCardTerms((prev) => new Set([...prev, vocab.term]));
      setMiningStatus(`「${vocab.term}」ကို SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ`);
      if (miningTimerRef.current) clearTimeout(miningTimerRef.current);
      miningTimerRef.current = setTimeout(() => {
        setMiningStatus(null);
        miningTimerRef.current = null;
      }, 3000);
    } catch (err) {
      console.error('Failed to mine choukai vocab:', err);
    }
  };

  const isCurrentChoiceCorrect =
    selectedChoiceIndex !== null && selectedChoiceIndex === scenario.answerIndex;

  return (
    <div
      data-component="choukai-workbench"
      className={`flex flex-col h-full bg-card text-foreground ${
        embeddedMode ? 'rounded-2xl border border-border overflow-hidden shadow-xs' : ''
      }`}
    >
      {/* 1. TOP HEADER & SCENARIO SELECTOR */}
      <header className="px-3.5 sm:px-5 py-3 border-b border-border bg-card flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <h1 className="text-sm font-semibold tracking-wide text-foreground font-japanese flex items-center gap-1.5 font-myanmar leading-relaxed py-0.5">
              <Headphones className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>နားထောင်စွမ်းရည် လေ့ကျင့်ခန်း (Choukai Lab)</span>
            </h1>
          </div>
          <span className="text-xs text-muted-foreground font-mono">·</span>
          <StatusBadge tone="rose" size="xs" className="font-mono">
            {scenario.typeLabel}
          </StatusBadge>
          <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
            JLPT {scenario.level}
          </span>
        </div>

        {/* Scenario Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1 max-w-full bg-[var(--surface-subtle)] p-1 rounded-xl border border-border text-xs font-myanmar">
          {CHOUKAI_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedScenarioId(s.id)}
              className={`px-3 py-1 rounded-lg font-medium transition cursor-pointer ${
                selectedScenarioId === s.id
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {s.type === 'kadai_rikai'
                ? 'တာဝန်နားလည်ခြင်း'
                : s.type === 'point_rikai'
                ? 'အဓိကအချက်'
                : 'ချက်ချင်းတုံ့ပြန်'}
            </button>
          ))}
        </div>

        {onExit && (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              stop();
              onExit();
            }}
            title="Exit Choukai Lab"
            aria-label="Exit Choukai Lab"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </header>

      {/* MINING STATUS TOAST */}
      <AnimatePresence>
        {miningStatus && (
          <m.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-[var(--tone-emerald-bg)] border-b border-[var(--tone-emerald-border)] px-4 py-2 flex items-center justify-between text-xs text-[var(--tone-emerald-fg)] z-20 shrink-0 font-myanmar"
          >
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 shrink-0" />
              <span>{miningStatus}</span>
            </div>
            <span className="text-[10px] font-mono font-semibold">SRS သို့ ထည့်ပြီးပါပြီ</span>
          </m.div>
        )}
      </AnimatePresence>

      {/* 2. SPLIT-PANE CONTAINER */}
      <VoiceMissingBanner className="mx-4 mt-3 shrink-0" />
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* ========================================================= */}
        {/* LEFT PANE: AUDIO STUDIO & 3-STAGE TRANSCRIPT VIEWER      */}
        {/* ========================================================= */}
        <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-border bg-card overflow-hidden">
          {/* Audio Player Studio Bar */}
          <div className="p-4 bg-[var(--surface-subtle)] border-b border-border space-y-3 shrink-0">
            {/* Top row: Play/Pause, Waveform & Shadowing Loop */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) pause();
                    else if (isPaused) resume();
                    else play(0);
                  }}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-primary-foreground transition shadow-sm cursor-pointer ${
                    isPlaying
                      ? 'bg-destructive hover:brightness-95 ring-2 ring-destructive/35'
                      : 'bg-primary hover:brightness-95'
                  }`}
                  title={isPlaying ? 'Pause Audio [Space]' : 'Play Audio Scenario [Space]'}
                  aria-label={isPlaying ? 'Pause Audio' : 'Play Audio Scenario'}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-white" />
                  ) : (
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  )}
                </button>

                {/* Animated Waveform Display */}
                <div className="flex items-center gap-1 h-8 px-3 py-1 bg-card rounded-xl border border-border">
                  {[0.4, 0.7, 1.0, 0.6, 0.9, 0.3, 0.8, 0.5, 0.95, 0.4].map((baseHeight, i) => {
                    const dynamicHeight = isPlaying
                      ? Math.max(0.15, Math.min(1.0, baseHeight * waveformAmplitude * 1.8))
                      : 0.15;
                    return (
                      <div
                        key={i}
                        className={`w-1 rounded-full transition-all duration-100 ${
                          isPlaying ? 'bg-rose-500 dark:bg-rose-400' : 'bg-[var(--border-strong)]'
                        }`}
                        style={{ height: `${Math.round(dynamicHeight * 24)}px` }}
                      />
                    );
                  })}
                </div>

                {/* Current Speaker / Status Pill */}
                <div className="hidden sm:flex flex-col font-myanmar">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">
                    စကားပြောသူ
                  </span>
                  <span className="text-xs font-semibold text-foreground font-japanese">
                    {scenario.dialogue[currentLineIndex]
                      ? scenario.speakers.find(
                          (s) => s.id === scenario.dialogue[currentLineIndex].speakerId
                        )?.nameJa || 'Speaker'
                      : 'အဆင်သင့်'}
                  </span>
                </div>
              </div>

              {/* Right tools: Sound Equalizer, Speed selector, Replay Line & Shadowing Loop toggle */}
              <div className="flex items-center gap-2 flex-wrap">
                <SoundEqualizer isPlaying={isPlaying && !isPaused} />
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  data-testid="choukai-replay-line-btn"
                  onClick={() => playSingleLine(Math.max(0, currentLineIndex))}
                  leftIcon={<RotateCcw className="w-3 h-3" />}
                  title="Replay active dialogue line [R]"
                >
                  <span>Replay Line</span>
                  <kbd className="hidden sm:inline ml-1 px-1 py-0.2 rounded bg-[var(--surface-subtle)] border border-border text-[10px] font-mono text-muted-foreground">
                    R
                  </kbd>
                </Button>

                {/* Speed Selection */}
                <div
                  data-testid="choukai-speed-controls"
                  title="Cycle playback speed [S]"
                  className="flex items-center bg-card p-1 rounded-lg border border-border text-xs font-mono"
                >
                  {CHOUKAI_SPEED_ORDER.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpeed(spd)}
                      aria-pressed={playbackRate === spd}
                      className={`px-2 py-0.5 rounded transition cursor-pointer ${
                        playbackRate === spd
                          ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                  <kbd className="hidden sm:inline ml-1 mr-0.5 px-1 py-0.2 rounded bg-[var(--surface-subtle)] border border-border text-[10px] font-mono text-muted-foreground">
                    S
                  </kbd>
                </div>

                {/* Shadowing Loop (Continuous Echo) Button */}
                <button
                  type="button"
                  onClick={toggleShadowingLoop}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border font-myanmar cursor-pointer ${
                    isShadowingLoop
                      ? 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)] ring-2 ring-amber-400/25'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground'
                  }`}
                  title="စဉ်ဆက်မပြတ် လိုက်ဆိုလေ့ကျင့်ခြင်း"
                >
                  <Repeat className={`w-3.5 h-3.5 ${isShadowingLoop ? 'animate-spin' : ''}`} />
                  <span>လိုက်ဆိုလေ့ကျင့်ခြင်း (Shadowing Loop)</span>
                </button>

                {/* Configurable Speaker Turn Delay (1s - 3s) */}
                {isShadowingLoop && (
                  <div className="flex items-center space-x-1 bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] p-1 rounded-lg text-xs font-mono">
                    <span className="text-[10px] text-[var(--tone-amber-fg)] font-myanmar px-1">ကြားကာလ:</span>
                    {[1000, 1500, 2000, 2500, 3000].map((delayMs) => (
                      <button
                        key={delayMs}
                        type="button"
                        onClick={() => setShadowingTurnDelay(delayMs)}
                        className={`px-1.5 py-0.5 rounded text-[11px] transition cursor-pointer ${
                          shadowingTurnDelay === delayMs
                            ? 'bg-card text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] font-bold shadow-xs'
                            : 'text-[var(--tone-amber-fg)]/80 hover:text-[var(--tone-amber-fg)] hover:bg-card/60'
                        }`}
                      >
                        {delayMs / 1000}s
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Situation Context Banner (hidden in Blind mode to keep listening authentic) */}
            {visibilityMode !== 'blind' && (
              <div className="bg-card border border-border rounded-xl px-3.5 py-2 text-xs text-foreground flex items-center gap-2 font-myanmar">
                <span className="text-[10px] font-mono text-[var(--tone-rose-fg)] uppercase font-semibold shrink-0">
                  အခြေအနေ အကြောင်းအရာ:
                </span>
                <p className="font-japanese truncate">{scenario.situation}</p>
              </div>
            )}
          </div>

          {/* 3-Stage Visibility Segmented Control Bar */}
          <div className="px-3.5 sm:px-5 py-2 bg-[var(--surface-subtle)] border-b border-border flex items-center justify-between gap-3 flex-wrap text-xs font-myanmar">
            <span className="text-muted-foreground font-medium">စာသား ပြသမည့် ပုံစံ:</span>
            <div className="flex items-center bg-card p-1 rounded-xl border border-border text-xs flex-wrap gap-1">
              {/* 1. Blind Exam Mode */}
              <button
                type="button"
                onClick={() => setVisibilityMode('blind')}
                className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  visibilityMode === 'blind'
                    ? 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border border-[var(--tone-rose-border)] shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="အမှန်တကယ် စာမေးပွဲပုံစံ စာသားမပါဘဲ နားထောင်ရန်"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>၁။ နားထောင်စစ်ဆေးခြင်း (Blind)</span>
              </button>

              {/* 2. Script Mode */}
              <button
                type="button"
                onClick={() => setVisibilityMode('script')}
                className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  visibilityMode === 'script'
                    ? 'bg-[var(--surface-subtle)] text-foreground shadow-xs border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="ဂျပန်စာသား အပြည့်အစုံ ကြည့်ရှုရန်"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>၂။ စကားပြောစာသား (Script)</span>
              </button>

              {/* 3. Clue Breakdown Mode */}
              <button
                type="button"
                onClick={() => setVisibilityMode('clue')}
                className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  visibilityMode === 'clue'
                    ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border border-[var(--tone-emerald-border)] shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="အဖြေမှန်၏ အထောက်အထားစာကြောင်းကို ပြသရန်"
              >
                <Target className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" />
                <span>၃။ အထောက်အထားနှင့် ရှင်းလင်းချက် (Clue)</span>
              </button>

              {/* Hard-Line Bookmark Filter */}
              <button
                type="button"
                data-testid="choukai-bookmarks-filter-btn"
                onClick={() => {
                  if (visibilityMode === 'blind') setVisibilityMode('script');
                  setShowBookmarkedOnly((prev) => !prev);
                }}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition cursor-pointer ${
                  showBookmarkedOnly
                    ? 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="ခက်သည့် စကားပြောစာကြောင်း Bookmark များသာ ပြရန်"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span className="font-mono text-[11px]">★ {scenarioBookmarkedCount}</span>
              </button>
            </div>
          </div>

          {/* Transcript Content Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 relative">
            {/* 1. BLIND EXAM OVERLAY */}
            {visibilityMode === 'blind' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card md:bg-card/95 md:backdrop-blur-md p-4 sm:p-6 text-center space-y-4 font-myanmar">
                <div className="w-16 h-16 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] flex items-center justify-center shadow-xs">
                  <Headphones className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 max-w-md">
                  <h3 className="text-base font-bold text-foreground leading-relaxed py-0.5">
                    စစ်မှန်သော နားထောင်စစ်ဆေးမှု ပုံစံ
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    အမှန်တကယ် JLPT စာမေးပွဲပုံစံအတိုင်း စာသားကို မကြည့်ဘဲ နားထောင်လေ့ကျင့်ပါ။ ညာဘက်ရှိ မေးခွန်းကို ဖြေဆိုနိုင်သလို၊ အောက်ပါခလုတ်ဖြင့် စာသားကို ဖွင့်ကြည့်နိုင်ပါသည်။
                  </p>
                </div>
                <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
                  <Button
                    variant="urgent"
                    size="sm"
                    onClick={() => {
                      if (!isPlaying) play(0);
                    }}
                    leftIcon={<Play className="w-4 h-4 fill-white" />}
                  >
                    အသံဖွင့်မည်
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setVisibilityMode('script')}
                    leftIcon={<Eye className="w-4 h-4 text-muted-foreground" />}
                  >
                    စာသားကြည့်မည် (Reveal)
                  </Button>
                </div>
              </div>
            )}

            {/* 2 & 3. SCRIPT & CLUE BREAKDOWN LIST */}
            <div className="space-y-4">
              {showBookmarkedOnly && scenarioBookmarkedCount === 0 && (
                <div className="rounded-2xl border border-border bg-[var(--surface-subtle)] p-4 text-center space-y-2 font-myanmar">
                  <p className="text-xs text-muted-foreground leading-[1.68] py-0.5">
                    ဤစကားဝိုင်းတွင် Bookmark မှတ်ထားသော ခက်သည့်စာကြောင်း မရှိသေးပါ။
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => setShowBookmarkedOnly(false)}
                  >
                    Show All Lines
                  </Button>
                </div>
              )}
              {scenario.dialogue.map((line, idx) => {
                const isBookmarked = bookmarkedLineIds.includes(`${scenario.id}:${line.id}`);
                if (showBookmarkedOnly && !isBookmarked) return null;
                const speaker = scenario.speakers.find((s) => s.id === line.speakerId);
                const isCurrentActive = currentLineIndex === idx && isPlaying;
                const isClue = line.isAnswerClue && visibilityMode === 'clue';

                let cardStyle =
                  'bg-[var(--surface-subtle)] border-border hover:border-foreground/30 text-foreground';

                if (isCurrentActive) {
                  cardStyle =
                    'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] ring-2 ring-rose-500/25 text-foreground shadow-sm';
                } else if (isClue) {
                  cardStyle =
                    'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] ring-2 ring-emerald-500/30 shadow-sm text-foreground';
                }

                return (
                  <div
                    key={line.id}
                    ref={(el) => {
                      lineRefs.current[line.id] = el;
                    }}
                    className={`p-4 rounded-2xl border transition relative space-y-2.5 ${cardStyle}`}
                  >
                    {/* Speaker Header & Jump Audio Button */}
                    <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                            speaker?.avatarBg || 'bg-muted-foreground'
                          }`}
                        >
                          {speaker?.gender === 'female' ? 'မ' : speaker?.gender === 'male' ? 'ကျား' : 'ကြေညာ'}
                        </span>
                        <span className="font-semibold text-foreground font-japanese">
                          {speaker?.nameJa || 'စကားပြောသူ'}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          · {speaker?.role}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 font-myanmar">
                        {isClue && (
                          <StatusBadge
                            tone="emerald"
                            size="xs"
                            icon={<Target className="w-3 h-3" />}
                            className="font-mono font-bold"
                          >
                            အဖြေမှန်၏ အထောက်အထား (Answer Clue)
                          </StatusBadge>
                        )}
                        <button
                          type="button"
                          data-testid={`choukai-bookmark-${line.id}`}
                          aria-pressed={isBookmarked}
                          aria-label={isBookmarked ? 'Remove hard-line bookmark' : 'Bookmark hard line'}
                          onClick={() => toggleLineBookmark(line.id)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isBookmarked
                              ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                              : 'bg-card border-border text-muted-foreground hover:text-foreground'
                          }`}
                          title={isBookmarked ? 'Bookmark ဖယ်ရှားရန်' : 'ခက်သည့် စာကြောင်းအဖြစ် Bookmark မှတ်ရန်'}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => playSingleLine(idx)}
                          leftIcon={<Volume2 className="w-3 h-3 text-rose-600 dark:text-rose-400" />}
                          title="Play this sentence"
                          className="font-mono"
                        >
                          ဖွင့်မည်
                        </Button>
                      </div>
                    </div>

                    {/* Japanese Text (with clickable vocabulary tokens & kanji inspector) */}
                    <div className="text-sm sm:text-base font-japanese leading-relaxed text-foreground">
                      {renderLineWithTokens(
                        line.japanese,
                        scenario.keyVocabulary,
                        (vocab) => setMinerPopover({ vocab, lineContext: line.japanese }),
                        minedCardTerms,
                        handleInspectKanji
                      )}
                    </div>

                    {/* Pitch Accent Badge (only shown when explicit word/turn metadata exists) */}
                    {line.pitchAccent && (
                      <div className="pt-0.5">
                        <PitchAccentVisualizer
                          text={line.reading || line.japanese}
                          pattern={line.pitchAccent}
                          dropMora={line.dropMora}
                          compact={true}
                          showBadge={true}
                          showContour={false}
                        />
                      </div>
                    )}

                    {/* English & Burmese Subtitles */}
                    <div className="space-y-1 text-xs pt-1 border-t border-border/60 font-myanmar">
                      {line.burmese ? (
                        <>
                          <p className="text-[var(--tone-amber-fg)] font-myanmar text-xs leading-relaxed py-0.5">
                            {line.burmese}
                          </p>
                          {line.english && (
                            <p className="text-muted-foreground text-[11px] font-sans">
                              {line.english}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-muted-foreground font-sans">{line.english}</p>
                      )}
                    </div>

                    {/* Clue Rationale Box (Visible in Clue mode for the clue line) */}
                    {isClue && (line.clueRationaleEn || line.clueRationaleMy) && (
                      <m.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 p-3 bg-card border border-[var(--tone-emerald-border)] rounded-xl space-y-1.5 text-xs text-foreground font-myanmar"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-[var(--tone-emerald-fg)]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>အဖြေမှန်ဖြစ်ရသည့် အကြောင်းပြချက် (Clue Rationale):</span>
                        </div>
                        {line.clueRationaleMy ? (
                          <>
                            <p className="text-foreground font-myanmar text-xs leading-relaxed py-0.5">
                              {line.clueRationaleMy}
                            </p>
                            {line.clueRationaleEn && (
                              <p className="text-muted-foreground text-[11px] pt-1 border-t border-border font-sans">
                                {line.clueRationaleEn}
                              </p>
                            )}
                          </>
                        ) : (
                          line.clueRationaleEn && (
                            <p className="leading-relaxed font-sans">{line.clueRationaleEn}</p>
                          )
                        )}
                      </m.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANE: QUESTION PANEL & DISTRACTOR TRAP ANALYSIS      */}
        {/* ========================================================= */}
        <div className="w-full lg:w-[480px] xl:w-[520px] flex flex-col bg-[var(--surface-subtle)] overflow-hidden shrink-0 font-myanmar relative">
          {visibilityMode === 'blind' && !blindQuestionsRevealed && !isAnswerSubmitted && (
            <div
              data-testid="choukai-blind-question-shield"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-card/98 md:backdrop-blur-md p-6 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] flex items-center justify-center">
                <Headphones className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="text-sm font-bold text-foreground">Blind Listening First</h3>
                <p className="text-xs text-muted-foreground leading-[1.78]">
                  အသံကို အရင်နားထောင်ပြီးမှ မေးခွန်းနှင့် ရွေးချယ်စရာများကို ဖွင့်ကြည့်ပါ။
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setBlindQuestionsRevealed(true)}
                leftIcon={<Eye className="w-4 h-4" />}
              >
                မေးခွန်း ကြည့်မည် (Show Question)
              </Button>
            </div>
          )}
          <div className="p-5 border-b border-border bg-card space-y-1 shrink-0">
            <span className="text-[10px] font-mono text-[var(--tone-rose-fg)] uppercase font-semibold">
              JLPT N2 မေးခွန်း
            </span>
            <h2 className="text-base font-bold text-foreground font-japanese leading-snug">
              <InteractiveKanjiText
                text={scenario.questionPromptJa}
                sentenceContext={scenario.questionPromptJa}
                onInspectKanji={handleInspectKanji}
                kanjiClassName="hover:text-rose-600 dark:hover:text-rose-300"
              />
            </h2>
            <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-relaxed py-0.5">
              {(scenario as any).questionPromptMy || scenario.questionPromptEn}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Choices list */}
            <div className="space-y-3">
              {scenario.choices.map((choice, cIdx) => {
                const isSelected = selectedChoiceIndex === cIdx;
                const isCorrect = cIdx === scenario.answerIndex;

                let choiceStyle =
                  'bg-card border-border text-foreground hover:border-foreground/30 hover:bg-[var(--surface-subtle)]';

                if (isSelected && !isAnswerSubmitted) {
                  choiceStyle =
                    'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-foreground ring-1 ring-rose-500/40 shadow-xs';
                } else if (isAnswerSubmitted) {
                  if (isCorrect) {
                    choiceStyle =
                      'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-medium ring-1 ring-emerald-500/40';
                  } else if (isSelected && !isCorrect) {
                    choiceStyle =
                      'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
                  } else {
                    choiceStyle = 'bg-card/70 border-border text-muted-foreground opacity-65';
                  }
                }

                return (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => {
                      if (!isAnswerSubmitted) {
                        setSelectedChoiceIndex(cIdx);
                      }
                    }}
                    disabled={isAnswerSubmitted}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${choiceStyle}`}
                  >
                    <span className="w-5 h-5 rounded bg-[var(--surface-subtle)] border border-border text-foreground text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {cIdx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-japanese leading-relaxed flex-1">
                      <InteractiveKanjiText
                        text={choice}
                        sentenceContext={choice}
                        onInspectKanji={handleInspectKanji}
                        kanjiClassName="hover:text-rose-600 dark:hover:text-rose-300"
                      />
                    </span>
                    {isAnswerSubmitted && isCorrect && (
                      <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-0.5" />
                    )}
                    {isAnswerSubmitted && isSelected && !isCorrect && (
                      <X className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Submit Action Button */}
            {!isAnswerSubmitted ? (
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-[11px] text-muted-foreground font-mono">
                  ကီးဘုတ်: <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">Space</kbd> / <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">R</kbd> / <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">S</kbd> · <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">1-4</kbd> / <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">Enter</kbd>
                </span>
                <Button
                  variant="urgent"
                  size="sm"
                  onClick={handleSubmitAnswer}
                  disabled={selectedChoiceIndex === null}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  အဖြေစစ်ဆေးမည် (Submit)
                </Button>
              </div>
            ) : (
              /* POST-SUBMISSION ANALYSIS CARD */
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 pt-2"
              >
                {/* Result Indicator */}
                <div
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    isCurrentChoiceCorrect
                      ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                      : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isCurrentChoiceCorrect ? (
                      <Check className="w-5 h-5 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 shrink-0" />
                    )}
                    <div>
                      <h4 className="font-bold text-sm">
                        {isCurrentChoiceCorrect ? 'အဖြေမှန် (Correct)' : 'အဖြေမှား (Incorrect)'}
                      </h4>
                      <p className="text-xs opacity-90 font-japanese">
                        အဖြေမှန်: ရွေးချယ်မှု {scenario.answerIndex + 1}「{scenario.correctAnswer}」
                      </p>
                    </div>
                  </div>
                </div>

                {/* Full Distractor Trap Breakdown */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase font-mono tracking-wider">
                    အဖြေမှားထောင်ချောက်များနှင့် အသေးစိတ်ရှင်းလင်းချက် (Distractor Trap Analysis):
                  </h4>
                  {scenario.distractorAnalyses.map((analysis, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                        analysis.isCorrect
                          ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-foreground'
                          : 'bg-card border-border text-foreground'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-japanese font-semibold">
                          ရွေးချယ်မှု {idx + 1}: {analysis.choiceText}
                        </span>
                        {analysis.trapType && (
                          <StatusBadge tone="rose" size="xs" className="font-mono shrink-0">
                            {analysis.trapType}
                          </StatusBadge>
                        )}
                      </div>
                      {analysis.explanationMy ? (
                        <>
                          <p className="text-[var(--tone-amber-fg)] font-myanmar text-xs leading-relaxed py-0.5">
                            {analysis.explanationMy}
                          </p>
                          {analysis.explanationEn && (
                            <p className="text-muted-foreground text-[11px] pt-1 border-t border-border/60 font-sans">
                              {analysis.explanationEn}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-muted-foreground leading-relaxed font-sans">{analysis.explanationEn}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Strategy Tip Box */}
                <PaperCard variant="default" padding="sm" className="space-y-1.5 text-xs">
                  <span className="font-bold text-[var(--tone-amber-fg)] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>⚡ JLPT နားထောင်စွမ်းရည် ဖြေဆိုနည်း:</span>
                  </span>
                  <p className="text-[var(--tone-amber-fg)] font-myanmar text-xs leading-relaxed py-0.5">
                    {(scenario as any).strategyTipMy || scenario.strategyTipEn}
                  </p>
                  {scenario.strategyTipJa && (
                    <p className="text-muted-foreground font-japanese text-[11px] pt-1 border-t border-border/60">
                      {scenario.strategyTipJa}
                    </p>
                  )}
                </PaperCard>

                {/* Scenario Navigation Footer */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setIsAnswerSubmitted(false);
                      setSelectedChoiceIndex(null);
                      setVisibilityMode('blind');
                      play(0);
                    }}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    နောက်တစ်ကြိမ် ပြန်ဖြေမည် (Retry)
                  </Button>

                  <Button
                    variant="urgent"
                    size="sm"
                    onClick={() => {
                      const curIdx = CHOUKAI_SCENARIOS.findIndex((s) => s.id === scenario.id);
                      const nextScenario =
                        CHOUKAI_SCENARIOS[(curIdx + 1) % CHOUKAI_SCENARIOS.length];
                      setSelectedScenarioId(nextScenario.id);
                    }}
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    နောက်မေးခွန်းသို့ (Next)
                  </Button>
                </div>
              </m.div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. VOCAB MINER POPOVER                                    */}
      {/* ========================================================= */}
      <ModalShell
        isOpen={Boolean(minerPopover)}
        onClose={() => setMinerPopover(null)}
        size="sm"
        title={
          minerPopover ? (
            <span className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-japanese text-foreground">
                {minerPopover.vocab.term}
              </span>
              <span className="text-sm font-japanese text-[var(--tone-rose-fg)] font-medium">
                【{minerPopover.vocab.reading}】
              </span>
            </span>
          ) : undefined
        }
        subtitle={minerPopover?.vocab.pos}
        closeLabel="Close vocab detail"
      >
        {minerPopover && (
          <div className="space-y-4">
            {/* Definitions */}
            <div className="space-y-1.5 bg-[var(--surface-subtle)] border border-border rounded-xl p-3 text-xs font-myanmar">
              <div>
                <span className="text-[10px] text-muted-foreground font-mono block">မြန်မာ အဓိပ္ပာယ်</span>
                <p className="text-[var(--tone-amber-fg)] font-medium text-sm leading-relaxed py-0.5">
                  {minerPopover.vocab.meaningMy || minerPopover.vocab.meaningEn}
                </p>
              </div>
              {minerPopover.vocab.meaningEn && minerPopover.vocab.meaningMy && (
                <div className="pt-1.5 border-t border-border/80">
                  <span className="text-[10px] text-muted-foreground font-mono block">English Meaning</span>
                  <p className="text-muted-foreground font-sans">{minerPopover.vocab.meaningEn}</p>
                </div>
              )}
            </div>

            {/* Spoken Line Context */}
            <div className="space-y-1 bg-[var(--surface-subtle)] border border-border rounded-xl p-3 text-xs font-myanmar">
              <span className="text-[10px] text-muted-foreground font-mono block">
                စကားပြော အသုံးအနှုန်း နမူနာ (Context)
              </span>
              <p className="text-foreground font-japanese leading-relaxed italic">
                「{minerPopover.lineContext}」
              </p>
            </div>

            {/* 1-Click Mine to SRS Button */}
            <div className="font-myanmar">
              {minedCardTerms.has(minerPopover.vocab.term) ? (
                <div className="w-full py-2.5 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-semibold flex items-center justify-center gap-2">
                  <BookmarkCheck className="w-4 h-4" />
                  <span>✓ SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ (In SRS)</span>
                </div>
              ) : (
                <Button
                  variant="urgent"
                  size="sm"
                  fullWidth
                  onClick={() => {
                    handleMineVocab(minerPopover.vocab, minerPopover.lineContext);
                  }}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  SRS ထဲသို့ ထည့်မည် (Add to SRS)
                </Button>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Kanji Drawer for Instant Inspection */}
      <KanjiDrawer
        kanji={selectedKanji}
        isOpen={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
        sentenceContext={selectedKanjiContext}
        onMined={(char) => {
          setMiningStatus(`「${char}」ကို SRS ထဲသို့ ထည့်သွင်းပြီးပါပြီ`);
          if (miningTimerRef.current) clearTimeout(miningTimerRef.current);
          miningTimerRef.current = setTimeout(() => {
            setMiningStatus(null);
            miningTimerRef.current = null;
          }, 3000);
        }}
      />
    </div>
  );
};

/**
 * Tokenizes sentence text to highlight recognized vocabulary words for inline mining
 * and allows instant kanji inspection via long-press, double-click, or right-click.
 */
function renderLineWithTokens(
  text: string,
  vocabularies: ChoukaiScenario['keyVocabulary'],
  onVocabClick: (vocab: ChoukaiScenario['keyVocabulary'][0]) => void,
  minedSet: Set<string>,
  onInspectKanji: (char: string, sentenceText: string) => void
): React.ReactNode {
  if (!vocabularies || vocabularies.length === 0) {
    return renderTextWithKanji(text, text, onInspectKanji);
  }

  const sorted = [...vocabularies].sort((a, b) => b.term.length - a.term.length);
  const regex = new RegExp(`(${sorted.map((v) => v.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  const parts = text.split(regex);

  return parts.map((part, index) => {
    const matched = sorted.find((v) => v.term === part);
    if (matched) {
      const isMined = minedSet.has(matched.term);
      const termChars = Array.from(matched.term);
      return (
        <span
          key={index}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onVocabClick(matched);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onVocabClick(matched);
            }
          }}
          className={`cursor-pointer inline-block mx-0.5 px-1 py-0.5 rounded transition ${
            isMined
              ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] underline decoration-emerald-500/60'
              : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] hover:opacity-90 underline decoration-rose-500/50'
          }`}
          title={`Click to view definition: ${matched.reading} · Double-click kanji for Kanji Drawer`}
        >
          {termChars.map((ch, chIdx) =>
            isKanjiChar(ch) ? (
              <InteractiveKanjiSpan
                key={chIdx}
                char={ch}
                sentenceText={text}
                onInspect={onInspectKanji}
              >
                {ch}
              </InteractiveKanjiSpan>
            ) : (
              ch
            )
          )}
        </span>
      );
    }
    return (
      <span key={index}>
        {renderTextWithKanji(part, text, onInspectKanji)}
      </span>
    );
  });
}
