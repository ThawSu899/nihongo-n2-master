import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  Check,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import {
  LessonPack,
  Question,
  QuestionSkill,
  MasteryRecord,
  SRSCard,
  UserProfile,
} from '../../domain/models/types';
import { useAudioPlayer, cleanJapanesePrompt } from '../hooks/useAudioPlayer';
import { GrammarContrastModal } from '../components/GrammarContrastModal';
import { KanjiDrawer } from '../components/KanjiDrawer';
import { InteractiveKanjiText } from '../components/InteractiveKanjiText';
import { isKanjiChar, getOrDecomposeKanji, KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import {
  BLIND_LISTENING_STORAGE_KEY,
  AUDIO_SPEED_STORAGE_KEY,
  speakDirectJapanese,
  play3xLoopTts,
  Shadowing3xController,
} from '../../domain/audio/tts-engine';
import {
  ActiveRecallMaskingBar,
  ActiveRecallMaskState,
  loadSavedMaskState,
  saveMaskState,
  cycleActiveRecallMask,
} from '../components/ActiveRecallMaskingBar';
import { LessonNotesDrawer } from '../components/LessonNotesDrawer';
import { Stage9ListeningPanel, getNextLessonAudioSpeed } from '../components/lesson/Stage9ListeningPanel';
import { Stage12SrsCreationCard } from '../components/lesson/Stage12SrsCreationCard';
import { Stage14OutcomeSection } from '../components/lesson/Stage14OutcomeSection';
import { LessonAudioToolbar } from '../components/lesson/LessonAudioToolbar';
import { LessonExerciseQuestionView } from '../components/lesson/LessonExerciseQuestionView';
import { extractSpeakableJapaneseForStage } from '../components/lesson/lesson-speakable-text';
import { NotebookLmBridgeModal } from '../components/NotebookLmBridgeModal';
import {
  buildLessonSyncPayload,
  isValidWebhookUrl,
  loadNotebookLmSyncConfig,
  syncLessonToOneNotebookHub,
} from '../../services/notebooklm-bridge';
import {
  getLessonNote,
  toggleLessonBookmark,
} from '../../domain/notes/lesson-notes';
import { chunkVocabulary } from '../../domain/curriculum/vocabulary-pagination';
import { checkAnswer, deriveSRSRating } from '../../domain/assessment/answer-checker';
import { AssessmentSession, ShuffledOption } from '../../domain/assessment/shuffler';
import { MasteryEngine, TestAttemptScore } from '../../domain/mastery/mastery-engine';
import { RemediationEngine } from '../../domain/remediation/remediation-engine';
import { SystemClock } from '../../domain/common/clock';
import { EventRepository } from '../../data/repositories/event-repository';
import { db } from '../../data/db/dexie-db';
import { DokkaiReaderWorkbench } from '../components/DokkaiReaderWorkbench';
import { buildGlossaryFromReadingPack } from '../../services/reader-mining';
import { StageMinimap } from '../components/StageMinimap';
import { Stage1To4LearningSection } from '../components/Stage1To4LearningSection';
import { Stage5SentencesSection } from '../components/Stage5SentencesSection';
import { ShadowingPracticeScreen } from '../components/ShadowingPracticeScreen';
import { N5ReferenceWorkbench } from '../components/N5ReferenceWorkbench';
import {
  STAGE_NAMES,
  getMatchingMistakes,
  getMatchingMistakeForQuestion,
} from '../components/lesson/lesson-stage-helpers';
import { LessonHeaderBar } from '../components/lesson/LessonHeaderBar';
import {
  convertLessonReadingToDokkai,
  CURATED_DOKKAI_CATALOG,
} from '../../domain/assessment/dokkai-catalog';
import { useGlobalShortcuts, useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { HankoStamp } from '../components/ui/HankoStamp';
import { triggerCelebrationConfetti } from '../../services/celebration';
import {
  saveLessonCheckpoint,
  loadLessonCheckpoint,
  clearLessonCheckpoint,
} from '../../services/session-recovery';

export function getListeningQuestions(pack: LessonPack): Question[] {
  const qIds = pack.listening?.questionIds || [];
  return qIds
    .map((id) => pack.questions.find((q) => q.id === id))
    .filter((q): q is Question => Boolean(q));
}

export function resolveStage9NextStep(
  exerciseIndex: number,
  totalListeningQuestions: number
): { completeStage: boolean; nextStage: number | null; nextExerciseIndex: number } {
  if (totalListeningQuestions <= 0 || exerciseIndex >= totalListeningQuestions - 1) {
    return { completeStage: true, nextStage: 10, nextExerciseIndex: 0 };
  }
  return {
    completeStage: false,
    nextStage: null,
    nextExerciseIndex: exerciseIndex + 1,
  };
}

export function getStage9NextButtonLabel(
  exerciseIndex: number,
  totalListeningQuestions: number
): string {
  if (totalListeningQuestions > 0 && exerciseIndex >= totalListeningQuestions - 1) {
    return 'အဆင့် ၁၀: လိုက်ဆိုလေ့ကျင့်ရန် →';
  }
  return 'နောက်မေးခွန်းသို့ (Next) →';
}

interface LessonPlayerScreenProps {
  pack: LessonPack;
  profile: UserProfile;
  masteryRecord?: MasteryRecord;
  onMasteryUpdated: (record: MasteryRecord) => void;
  onExit: () => void;
  onLessonCompleted?: (lessonId: string) => void | Promise<void>;
  onBlockProgress?: (minutes: number) => void;
  onTestActiveChange?: (active: boolean) => void;
  initialStage?: number;
  isViewActive?: boolean;
}

export const LessonPlayerScreen: React.FC<LessonPlayerScreenProps> = ({
  pack,
  profile,
  masteryRecord,
  onMasteryUpdated,
  onExit,
  onLessonCompleted,
  onBlockProgress: _onBlockProgress,
  onTestActiveChange,
  initialStage,
  isViewActive = true,
}) => {
  const [currentStage, setCurrentStage] = useState<number>(initialStage ?? 1);
  const [isReferenceOpen, setIsReferenceOpen] = useState<boolean>(false);
  const [referenceTab, setReferenceTab] = useState<'counters' | 'expressions' | 'mistakes'>('counters');

  // Personal Notes Drawer & Bookmark State
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState<boolean>(false);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);
  const notebookLmSyncedKeysRef = useRef<Set<string>>(new Set());
  const [isBookmarked, setIsBookmarked] = useState<boolean>(() => {
    return Boolean(getLessonNote(pack.id).bookmarked);
  });

  useEffect(() => {
    setIsBookmarked(Boolean(getLessonNote(pack.id).bookmarked));
  }, [pack.id]);

  const handleToggleBookmark = useCallback(() => {
    const updated = toggleLessonBookmark(pack.id);
    setIsBookmarked(Boolean(updated.bookmarked));
  }, [pack.id]);
  const {
    play,
    play3xShadowingLoop,
    isShadowing3x,
    shadowing3xIteration,
    stop,
    isPlaying,
    currentPlayingText,
    playbackRate,
    setPlaybackRate,
    replayCount,
    isShadowingLoop,
    shadowingTurnDelay,
    setShadowingTurnDelay,
    activeTurnIndex,
    startShadowingLoop,
    stopShadowingLoop,
    playShadowingRamp,
    isRamping,
    rampPhase,
  } = useAudioPlayer();
  const clock = useRef(new SystemClock()).current;
  const masteryEngine = useRef(new MasteryEngine(clock)).current;

  const prevTestActiveRef = useRef<boolean>(false);
  useEffect(() => {
    const isTestStage = currentStage === 13;
    if (onTestActiveChange && prevTestActiveRef.current !== isTestStage) {
      prevTestActiveRef.current = isTestStage;
      onTestActiveChange(isTestStage);
    }
    return () => {
      if (onTestActiveChange && prevTestActiveRef.current) {
        prevTestActiveRef.current = false;
        onTestActiveChange(false);
      }
    };
  }, [currentStage, onTestActiveChange]);

  const hasCompletedRef = useRef<Record<string, boolean>>({});
  const hasCelebratedRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (currentStage === 15 && !hasCelebratedRef.current[pack.id]) {
      hasCelebratedRef.current[pack.id] = true;
      void triggerCelebrationConfetti();
    }
    if (currentStage === 15 && onLessonCompleted && !hasCompletedRef.current[pack.id]) {
      hasCompletedRef.current[pack.id] = true;
      onLessonCompleted(pack.id);
      const cfg = loadNotebookLmSyncConfig();
      if (cfg.enabled && isValidWebhookUrl(cfg.syncWebhookUrl)) {
        const syncKey = `${pack.id}:stage15`;
        if (!notebookLmSyncedKeysRef.current.has(syncKey)) {
          notebookLmSyncedKeysRef.current.add(syncKey);
          const { payload, updatedHistory } = buildLessonSyncPayload(pack, cfg, {
            missedItems: testIncorrectRef.current,
          });
          void syncLessonToOneNotebookHub(payload, cfg, { updatedHistory });
        }
      }
    }
  }, [currentStage, pack, onLessonCompleted]);

  // Reset scroll to top whenever lesson stage transitions (only when view is active)
  useEffect(() => {
    if (isViewActive && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [currentStage, isViewActive]);

  // Active exercises state
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [userTypedInput, setUserTypedInput] = useState('');
  const [selectedOption, setSelectedOption] = useState<ShuffledOption | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [assessmentSession, setAssessmentSession] = useState(() => new AssessmentSession());

  // Test Attempt Aggregator
  const [testScores, setTestScores] = useState<Record<QuestionSkill, { correct: number; total: number }>>({
    vocab: { correct: 0, total: 0 },
    kanji: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    listening: { correct: 0, total: 0 },
  });
  const [testFailedItemIds, setTestFailedItemIds] = useState<string[]>([]);
  const [testIncorrectQuestions, setTestIncorrectQuestions] = useState<
    Array<{ prompt: string; answer: string; explanation?: string; promptMy?: string; questionMy?: string; explanationMy?: string }>
  >([]);
  const [lastTestResult, setLastTestResult] = useState<any>(null);
  const testIncorrectRef = useRef(testIncorrectQuestions);
  useEffect(() => {
    testIncorrectRef.current = testIncorrectQuestions;
  }, [testIncorrectQuestions]);

  const triggerNotebookLmAutoSync = useCallback(
    (triggerStage: 9 | 15) => {
      const cfg = loadNotebookLmSyncConfig();
      if (!cfg.enabled || !isValidWebhookUrl(cfg.syncWebhookUrl)) return;
      const syncKey = `${pack.id}:stage${triggerStage}`;
      if (notebookLmSyncedKeysRef.current.has(syncKey)) return;
      notebookLmSyncedKeysRef.current.add(syncKey);

      const { payload, updatedHistory } = buildLessonSyncPayload(pack, cfg, {
        missedItems: testIncorrectRef.current,
      });
      void syncLessonToOneNotebookHub(payload, cfg, { updatedHistory });
    },
    [pack]
  );

  // Listening state: audio-first gating + transcript hidden until played/answered
  const [hasPlayedListeningAudio, setHasPlayedListeningAudio] = useState(false);
  const [hasAnsweredListening, setHasAnsweredListening] = useState(false);

  // Vocabulary view index & sub-batch pagination
  const [vocabIndex, setVocabIndex] = useState(0);
  const [activePartIndex, setActivePartIndex] = useState(0);
  const [restoredFromStage, setRestoredFromStage] = useState<number | null>(null);
  const hasCheckedRecoveryRef = useRef<boolean>(false);
  const vocabContainerRef = useRef<HTMLDivElement>(null);
  const [selectedKanji, setSelectedKanji] = useState<KanjiDetail | null>(null);
  const [selectedKanjiContext, setSelectedKanjiContext] = useState<string | undefined>(undefined);
  const isKanjiDrawerOpen = Boolean(selectedKanji);
  const [contrastPairId, setContrastPairId] = useState<string | null>(null);

  const handleInspectKanji = useCallback((char: string, contextSentence: string) => {
    if (!isKanjiChar(char)) return;
    setSelectedKanji(getOrDecomposeKanji(char, contextSentence));
    setSelectedKanjiContext(contextSentence);
  }, []);

  // Blind Listening Mode preference & Active TTS Loop Controller
  const [isSpeakingTts, setIsSpeakingTts] = useState<boolean>(false);
  const [isLooping3x, setIsLooping3x] = useState<boolean>(false);
  const loopControllerRef = useRef<Shadowing3xController | null>(null);

  // Stage 5 Example Sentences sequential 1x auto-play state
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [isAutoPlayingSentences, setIsAutoPlayingSentences] = useState<boolean>(false);
  const sentenceRowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sentenceAutoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentenceSeqRunIdRef = useRef<number>(0);

  const [blindListeningMode, setBlindListeningMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem(BLIND_LISTENING_STORAGE_KEY) === 'true';
      } catch {
        return false;
      }
    }
    return false;
  });

  // 15-Stage Minimap Completion & Accuracies (strictly tracks actually completed stages, never skipped ones)
  const [completedStages, setCompletedStages] = useState<Set<number>>(() => new Set<number>());
  const [stageAccuracies, setStageAccuracies] = useState<Record<number, number | undefined>>({});
  const stageCorrectCount = useRef<Record<number, { correct: number; total: number }>>({});
  const [showListeningKana, setShowListeningKana] = useState<boolean>(true);
  const [showListeningTranscript, setShowListeningTranscript] = useState<boolean>(false);

  const markStageComplete = useCallback((stage: number) => {
    setCompletedStages((prev) => {
      if (prev.has(stage)) return prev;
      const next = new Set(prev);
      next.add(stage);
      return next;
    });
  }, []);

  const [blindRevealed, setBlindRevealed] = useState<boolean>(false);

  // Reset blind revealed status on stage, exercise, or vocab change
  useEffect(() => {
    setBlindRevealed(false);
  }, [currentStage, exerciseIndex, vocabIndex]);

  // When audio finishes playing in blind mode, auto reveal text
  const wasPlayingAudioRef = useRef<boolean>(false);
  useEffect(() => {
    if (wasPlayingAudioRef.current && !isPlaying && blindListeningMode) {
      setBlindRevealed(true);
    }
    wasPlayingAudioRef.current = isPlaying;
  }, [isPlaying, blindListeningMode]);

  // Multi-Layer Active Recall Masking State
  const [maskState, setMaskState] = useState<ActiveRecallMaskState>(() => loadSavedMaskState());
  const [revealedItems, setRevealedItems] = useState<
    Record<string, { furigana?: boolean; burmese?: boolean; kanji?: boolean }>
  >({});

  const handleToggleFurigana = useCallback(() => {
    setMaskState((prev) => {
      const next = { ...prev, hideFurigana: !prev.hideFurigana };
      saveMaskState(next);
      return next;
    });
  }, []);

  const handleToggleBurmese = useCallback(() => {
    setMaskState((prev) => {
      const next = { ...prev, hideBurmese: !prev.hideBurmese };
      saveMaskState(next);
      return next;
    });
  }, []);

  const handleToggleKanji = useCallback(() => {
    setMaskState((prev) => {
      const next = { ...prev, hideKanji: !prev.hideKanji };
      saveMaskState(next);
      return next;
    });
  }, []);

  const handleResetMasks = useCallback(() => {
    const next = { hideFurigana: false, hideBurmese: false, hideKanji: false };
    setMaskState(next);
    saveMaskState(next);
    setRevealedItems({});
  }, []);

  const handleCycleMask = useCallback(() => {
    setMaskState((prev) => {
      const next = cycleActiveRecallMask(prev);
      saveMaskState(next);
      return next;
    });
  }, []);

  const toggleRevealItem = useCallback((id: string, field: 'furigana' | 'burmese' | 'kanji') => {
    setRevealedItems((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: !prev[id]?.[field],
      },
    }));
  }, []);

  // Keyboard shortcut: 'M' to cycle masking modes when not in input fields
  useEffect(() => {
    const handleMaskShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleCycleMask();
      }
    };

    window.addEventListener('keydown', handleMaskShortcut);
    return () => window.removeEventListener('keydown', handleMaskShortcut);
  }, [handleCycleMask]);

  const vocabChunks = useMemo(
    () => chunkVocabulary(pack.vocabularies, 15),
    [pack.vocabularies]
  );

  const dokkaiPassage = useMemo(
    () => convertLessonReadingToDokkai(pack),
    [pack]
  );

  const dokkaiExtraGlossary = useMemo(
    () => buildGlossaryFromReadingPack(pack),
    [pack]
  );

  const dokkaiAvailablePassages = useMemo(
    () => [dokkaiPassage, ...CURATED_DOKKAI_CATALOG.filter((p) => p.level === pack.level)],
    [dokkaiPassage, pack.level]
  );

  const handleDokkaiComplete = useCallback(({ accuracy }: { accuracy: number }) => {
    setStageAccuracies((prev) => ({ ...prev, 8: accuracy }));
    setCompletedStages((prev) => new Set(prev).add(8));
    setTestScores((prev) => ({
      ...prev,
      reading: {
        correct: prev.reading.correct + (accuracy >= 80 ? 4 : accuracy >= 60 ? 3 : 2),
        total: prev.reading.total + 4,
      },
    }));
    setCurrentStage(9);
    setExerciseIndex(0);
  }, []);

  // Reset stage and vocab pagination when pack.id changes
  useEffect(() => {
    setCurrentStage(1);
    setVocabIndex(0);
    setActivePartIndex(0);
    setExerciseIndex(0);
    setHasPlayedListeningAudio(false);
    setHasAnsweredListening(false);
    setShowListeningTranscript(false);
  }, [pack.id]);

  // Reset exercise state when stage changes
  useEffect(() => {
    setExerciseIndex(0);
    setUserTypedInput('');
    setSelectedOption(null);
    setUsedHint(false);
    setFeedback(null);
    setQuestionStartTime(Date.now());
    setAssessmentSession(new AssessmentSession());
    setTestIncorrectQuestions([]);
    if (currentStage === 9) {
      setHasPlayedListeningAudio(false);
      setHasAnsweredListening(false);
      setShowListeningTranscript(false);
    }
    EventRepository.record('stage_completed', { stage: currentStage }, pack.id, currentStage);
  }, [currentStage, pack.id]);

  const listeningQuestions = useMemo(() => getListeningQuestions(pack), [pack]);

  const getCurrentQuestion = (): Question | null => {
    if (currentStage === 6) {
      // Guided practice (first 6 questions)
      return pack.questions[exerciseIndex % 6] || null;
    }
    if (currentStage === 7) {
      // Active recall (typed questions)
      const typed = pack.questions.filter((q) => q.type === 'typed_recall');
      if (typed.length === 0) {
        const vocabPool = pack.questions.filter((q) => q.skill === 'vocab');
        const pool = vocabPool.length > 0 ? vocabPool : pack.questions;
        return pool[exerciseIndex % pool.length] || null;
      }
      return typed[exerciseIndex % typed.length] || null;
    }
    if (currentStage === 8) {
      // Reading questions
      const readingQs = pack.questions.filter((q) => pack.reading.questionIds.includes(q.id));
      return readingQs[exerciseIndex % readingQs.length] || null;
    }
    if (currentStage === 9) {
      // Listening questions in exact declared listening.questionIds order (no wrap-around)
      return listeningQuestions[exerciseIndex] || null;
    }
    if (currentStage === 11) {
      // Mastery questions
      return pack.questions[exerciseIndex % pack.questions.length] || null;
    }
    if (currentStage === 13) {
      // Lesson test
      return pack.questions[exerciseIndex % pack.questions.length] || null;
    }
    return null;
  };

  // Smart Japanese Text Extractor Across All Stages 1–15
  const getCurrentSpeakableJapanese = useCallback((): string => {
    return extractSpeakableJapaneseForStage({
      currentStage,
      pack,
      vocabIndex,
      exerciseIndex,
      currentQuestion: getCurrentQuestion(),
      dokkaiFullText: dokkaiPassage?.fullText,
      testIncorrectQuestions,
    });
  }, [currentStage, pack, vocabIndex, exerciseIndex, dokkaiPassage, testIncorrectQuestions]);

  const clearSentenceAutoTimer = useCallback(() => {
    if (sentenceAutoTimerRef.current) {
      clearTimeout(sentenceAutoTimerRef.current);
      sentenceAutoTimerRef.current = null;
    }
  }, []);

  const stopSentenceAutoPlay = useCallback(
    (stopAudio = true) => {
      sentenceSeqRunIdRef.current += 1;
      clearSentenceAutoTimer();
      setIsAutoPlayingSentences(false);
      if (stopAudio) {
        stop();
      }
    },
    [clearSentenceAutoTimer, stop]
  );

  const playSentenceStep = useCallback(
    (idx: number, runId: number) => {
      if (sentenceSeqRunIdRef.current !== runId) return;
      const sentences = pack.sentences;
      if (idx < 0 || idx >= sentences.length) {
        setIsAutoPlayingSentences(false);
        return;
      }

      const sentence = sentences[idx];
      setActiveSentenceIndex(idx);

      const advanceToNext = () => {
        if (sentenceSeqRunIdRef.current !== runId) return;
        if (idx + 1 >= sentences.length) {
          setIsAutoPlayingSentences(false);
          return;
        }
        clearSentenceAutoTimer();
        sentenceAutoTimerRef.current = setTimeout(() => {
          sentenceAutoTimerRef.current = null;
          playSentenceStep(idx + 1, runId);
        }, 850);
      };

      if (!cleanJapanesePrompt(sentence.ja)) {
        advanceToNext();
        return;
      }

      play(sentence.ja, sentence.audio, undefined, undefined, advanceToNext);
    },
    [pack.sentences, clearSentenceAutoTimer, play]
  );

  const handleToggleSentenceAutoPlay = useCallback(() => {
    if (isAutoPlayingSentences) {
      stopSentenceAutoPlay(true);
      return;
    }
    if (pack.sentences.length === 0) return;

    if (loopControllerRef.current) {
      loopControllerRef.current.cancel();
      loopControllerRef.current = null;
      setIsLooping3x(false);
      setIsSpeakingTts(false);
    }

    const startIdx =
      activeSentenceIndex !== null &&
      activeSentenceIndex >= 0 &&
      activeSentenceIndex < pack.sentences.length - 1
        ? activeSentenceIndex
        : 0;

    sentenceSeqRunIdRef.current += 1;
    const runId = sentenceSeqRunIdRef.current;
    clearSentenceAutoTimer();
    setIsAutoPlayingSentences(true);
    playSentenceStep(startIdx, runId);
  }, [
    isAutoPlayingSentences,
    stopSentenceAutoPlay,
    pack.sentences.length,
    activeSentenceIndex,
    clearSentenceAutoTimer,
    playSentenceStep,
  ]);

  const speakCurrentSpeech = useCallback((textToSpeak?: string, targetRate?: number) => {
    stopSentenceAutoPlay(false);
    if (loopControllerRef.current) {
      loopControllerRef.current.cancel();
      loopControllerRef.current = null;
      setIsLooping3x(false);
    }

    const text = textToSpeak || getCurrentSpeakableJapanese();
    if (!text) return;

    const rate = targetRate ?? playbackRate;
    setIsSpeakingTts(true);

    speakDirectJapanese(text, {
      rate,
      onStart: () => setIsSpeakingTts(true),
      onEnd: () => {
        setIsSpeakingTts(false);
        if (blindListeningMode) {
          setBlindRevealed(true);
        }
      },
      onError: () => setIsSpeakingTts(false),
    });
  }, [stopSentenceAutoPlay, getCurrentSpeakableJapanese, playbackRate, blindListeningMode]);

  const handleToggle3xLoop = useCallback(() => {
    stopSentenceAutoPlay(false);
    if (isLooping3x) {
      if (loopControllerRef.current) {
        loopControllerRef.current.cancel();
        loopControllerRef.current = null;
      }
      setIsLooping3x(false);
      setIsSpeakingTts(false);
      return;
    }

    const text = getCurrentSpeakableJapanese();
    if (!text) return;

    setIsLooping3x(true);
    setIsSpeakingTts(true);

    loopControllerRef.current = play3xLoopTts(
      text,
      {
        rate: playbackRate,
        onStart: () => setIsSpeakingTts(true),
        onEnd: () => {
          setIsLooping3x(false);
          setIsSpeakingTts(false);
          if (blindListeningMode) {
            setBlindRevealed(true);
          }
        },
        onError: () => {
          setIsLooping3x(false);
          setIsSpeakingTts(false);
        },
      }
    );
  }, [stopSentenceAutoPlay, isLooping3x, getCurrentSpeakableJapanese, playbackRate, blindListeningMode]);

  const handleSelectSpeed = useCallback((newRate: number) => {
    setPlaybackRate(newRate);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUDIO_SPEED_STORAGE_KEY, String(newRate));
      } catch {
        // ignore
      }
    }
    const jaText = getCurrentSpeakableJapanese();
    if (jaText) {
      speakCurrentSpeech(jaText, newRate);
    }
  }, [setPlaybackRate, getCurrentSpeakableJapanese, speakCurrentSpeech]);

  const toggleBlindListeningMode = useCallback(() => {
    setBlindListeningMode((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(BLIND_LISTENING_STORAGE_KEY, String(next));
        } catch {
          // ignore
        }
      }
      if (next) {
        const jaText = getCurrentSpeakableJapanese();
        if (jaText) {
          speakCurrentSpeech(jaText, playbackRate);
        }
      }
      return next;
    });
  }, [getCurrentSpeakableJapanese, playbackRate, speakCurrentSpeech]);

  // When Blind Listening Mode is ON, automatically speak new Japanese text on stage or question index change
  const prevNavRef = useRef({ stage: currentStage, ex: exerciseIndex, voc: vocabIndex });
  useEffect(() => {
    const prev = prevNavRef.current;
    const changed = prev.stage !== currentStage || prev.ex !== exerciseIndex || prev.voc !== vocabIndex;
    prevNavRef.current = { stage: currentStage, ex: exerciseIndex, voc: vocabIndex };

    if (changed) {
      if (loopControllerRef.current) {
        loopControllerRef.current.cancel();
        loopControllerRef.current = null;
        setIsLooping3x(false);
      }

      if (blindListeningMode) {
        const jaText = getCurrentSpeakableJapanese();
        if (jaText) {
          speakCurrentSpeech(jaText, playbackRate);
        }
      }
    }
  }, [currentStage, exerciseIndex, vocabIndex, blindListeningMode, getCurrentSpeakableJapanese, playbackRate, speakCurrentSpeech]);

  // Keyboard shortcut: 'R' to immediately speak current stage's Japanese text
  useEffect(() => {
    const handleKeyR = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea' || (document.activeElement as HTMLElement)?.isContentEditable) {
          return;
        }
        e.preventDefault();
        speakCurrentSpeech();
      }
    };
    window.addEventListener('keydown', handleKeyR);
    return () => window.removeEventListener('keydown', handleKeyR);
  }, [speakCurrentSpeech]);

  // Auto-scroll active Stage 5 sentence row into view when sequential index advances
  useEffect(() => {
    if (currentStage !== 5 || activeSentenceIndex === null) return;
    const rowEl = sentenceRowRefs.current[activeSentenceIndex];
    if (rowEl && typeof rowEl.scrollIntoView === 'function') {
      rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStage, activeSentenceIndex]);

  // Stop sequential Stage 5 sentence playback when leaving Stage 5 or switching packs
  const wasStage5Ref = useRef<boolean>(currentStage === 5);
  useEffect(() => {
    if (wasStage5Ref.current && currentStage !== 5) {
      stopSentenceAutoPlay(true);
      setActiveSentenceIndex(null);
    }
    wasStage5Ref.current = currentStage === 5;
  }, [currentStage, stopSentenceAutoPlay]);

  useEffect(() => {
    sentenceRowRefs.current = [];
    stopSentenceAutoPlay(false);
    setActiveSentenceIndex(null);
  }, [pack.id, stopSentenceAutoPlay]);

  // Unmount cleanup to cancel active speech synthesis and loops
  useEffect(() => {
    return () => {
      sentenceSeqRunIdRef.current += 1;
      if (sentenceAutoTimerRef.current) {
        clearTimeout(sentenceAutoTimerRef.current);
        sentenceAutoTimerRef.current = null;
      }
      stop();
      if (loopControllerRef.current) {
        loopControllerRef.current.cancel();
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stop]);

  // Auto-pause/stop audio, shadowing loops & sequential TTS when LessonPlayerScreen becomes inactive
  useEffect(() => {
    if (isViewActive) return;
    sentenceSeqRunIdRef.current += 1;
    if (sentenceAutoTimerRef.current) {
      clearTimeout(sentenceAutoTimerRef.current);
      sentenceAutoTimerRef.current = null;
    }
    stopSentenceAutoPlay(true);
    stop();
    stopShadowingLoop();
    if (loopControllerRef.current) {
      loopControllerRef.current.cancel();
    }
    setIsLooping3x(false);
    setIsSpeakingTts(false);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive, stop, stopShadowingLoop, stopSentenceAutoPlay]);

  const handleCheckAnswer = async () => {
    const q = getCurrentQuestion();
    if (!q || feedback) return;

    const isMultipleChoice = Boolean(q.choices && q.choices.length > 0);
    if (isMultipleChoice && !selectedOption) return;

    let isCorrect = false;
    if (isMultipleChoice && selectedOption) {
      isCorrect = assessmentSession.checkOption(selectedOption, q.answer);
    } else {
      const checkResult = checkAnswer(userTypedInput, q.answer, q.acceptedAnswers || []);
      isCorrect = checkResult.isCorrect;
    }

    const elapsedMs = Date.now() - questionStartTime;

    const srsRating = deriveSRSRating({
      isCorrect,
      usedHint,
      elapsedMs,
      medianResponseMs: 4000,
      isTypedRecall: q.type === 'typed_recall',
    });

    setFeedback({
      isCorrect,
      explanation: q.explanation,
    });

    // Update real-time stage accuracy for StageMinimap
    const stageStats = stageCorrectCount.current[currentStage] || { correct: 0, total: 0 };
    stageStats.total += 1;
    if (isCorrect) stageStats.correct += 1;
    stageCorrectCount.current[currentStage] = stageStats;
    setStageAccuracies((prev) => ({
      ...prev,
      [currentStage]: Math.round((stageStats.correct / stageStats.total) * 100),
    }));

    if (currentStage === 9) {
      setHasAnsweredListening(true);
    }

    // Record attempt event
    await EventRepository.record('exercise_attempted', {
      questionId: q.id,
      skill: q.skill,
      isCorrect,
      usedHint,
      elapsedMs,
      srsRating,
    }, pack.id, currentStage);

    // Track for Lesson Test (Stage 13)
    if (currentStage === 13) {
      setTestScores((prev) => ({
        ...prev,
        [q.skill]: {
          correct: prev[q.skill].correct + (isCorrect ? 1 : 0),
          total: prev[q.skill].total + 1,
        },
      }));

      if (!isCorrect) {
        setTestFailedItemIds((prev) => [...prev, ...q.linkedItemIds]);
        setTestIncorrectQuestions((prev) => [
          ...prev,
          {
            prompt: q.prompt,
            promptMy: (q as any).promptMy || (q as any).questionMy,
            questionMy: (q as any).questionMy,
            answer: q.answer,
            explanation: q.explanation,
            explanationMy: (q as any).explanationMy,
          },
        ]);
        await scheduleFailedItemIntoSRS(q);
      }
    }
  };

  const scheduleFailedItemIntoSRS = async (q: Question) => {
    for (const itemId of q.linkedItemIds) {
      const cardId = `${itemId}:recall`;
      const existing: SRSCard | undefined = await db.srs_cards.get(cardId);
      const nowIso = clock.nowIso();
      const currentLapses = existing ? existing.lapses : 0;
      const newLapses = currentLapses + 1;

      const card: SRSCard = existing
        ? {
            ...existing,
            lapses: newLapses,
            isLeech: newLapses >= 8,
            due: nowIso,
            state: 'learning',
            intervalDays: 0.007,
          }
        : {
            id: cardId,
            itemId,
            lessonId: pack.id,
            itemType: q.skill === 'kanji' ? 'kanji' : q.skill === 'grammar' ? 'grammar' : 'vocab',
            facet: 'recall',
            prompt: q.promptMy || q.prompt,
            promptMy: q.promptMy,
            meaning: q.answer,
            meaningMyanmar: q.explanationMy,
            meaningMy: q.explanationMy,
            state: 'learning',
            intervalDays: 0.007,
            repetition: 0,
            stability: 2,
            difficulty: 5,
            lapses: newLapses,
            isLeech: newLapses >= 8,
            due: nowIso,
          };

      await db.srs_cards.put(card);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setSelectedOption(null);
    setUserTypedInput('');
    setUsedHint(false);
    setQuestionStartTime(Date.now());

    const testTotal = pack.questions.length <= 32 ? pack.questions.length : 32;
    if (currentStage === 6 && exerciseIndex >= 5) {
      markStageComplete(6);
      setCurrentStage(7);
    } else if (currentStage === 7 && exerciseIndex >= 4) {
      markStageComplete(7);
      setCurrentStage(8);
    } else if (currentStage === 8 && exerciseIndex >= 4) {
      markStageComplete(8);
      setCurrentStage(9);
    } else if (currentStage === 9) {
      const step = resolveStage9NextStep(exerciseIndex, listeningQuestions.length);
      if (step.completeStage && step.nextStage !== null) {
        markStageComplete(9);
        triggerNotebookLmAutoSync(9);
        setCurrentStage(step.nextStage);
      } else {
        setExerciseIndex(step.nextExerciseIndex);
      }
    } else if (currentStage === 11 && exerciseIndex >= 9) {
      markStageComplete(11);
      setCurrentStage(12);
    } else if (currentStage === 13 && exerciseIndex >= testTotal - 1) {
      evaluateCompletedTest();
    } else {
      setExerciseIndex((prev) => prev + 1);
    }
  };

  const evaluateCompletedTest = async () => {
    const attemptScore: TestAttemptScore = {
      bySkill: testScores,
      failedItemIds: testFailedItemIds,
    };

    const currentRec = masteryRecord || {
      lessonId: pack.id,
      state: 'learning',
      scores: { vocab: 0, kanji: 0, grammar: 0, reading: 0, listening: 0, overall: 0 },
      evidenceCounts: { vocab: 0, kanji: 0, grammar: 0, reading: 0, listening: 0 },
      passedThresholds: false,
      failedSkills: [],
      consecutiveFailures: 0,
      isProvisional: false,
      needsRefresh: false,
      history: [],
    };

    const result = masteryEngine.processTestAttempt(currentRec, attemptScore);
    setLastTestResult(result);
    onMasteryUpdated(result.updatedRecord);
    await db.mastery_records.put(result.updatedRecord);

    if (!result.passed) {
      const remediationEngine = new RemediationEngine(clock);
      const plan = remediationEngine.generateRemediationPlan(
        pack,
        testFailedItemIds,
        result.updatedRecord.failedSkills,
        `attempt_${Date.now()}`
      );
      await db.remediations.add(plan);
    }

    markStageComplete(13);
    setCurrentStage(14);
  };

  const generateLessonCards = async () => {
    for (const v of pack.vocabularies) {
      const vBurmese = v.meaningMyanmar || v.my || v.meaningMy || v.en;
      await db.srs_cards.put({
        id: `${v.id}:recog`,
        itemId: v.id,
        lessonId: pack.id,
        itemType: 'vocab',
        facet: 'recog',
        prompt: v.ja,
        reading: v.kana,
        meaning: vBurmese,
        meaningMyanmar: vBurmese,
        meaningMy: vBurmese,
        audio: v.audio,
        state: 'new',
        intervalDays: 0,
        repetition: 0,
        stability: 2,
        difficulty: 5,
        lapses: 0,
        isLeech: false,
        due: clock.nowIso(),
      });
      await db.srs_cards.put({
        id: `${v.id}:recall`,
        itemId: v.id,
        lessonId: pack.id,
        itemType: 'vocab',
        facet: 'recall',
        prompt: vBurmese,
        promptMy: vBurmese,
        meaning: v.ja,
        reading: v.kana,
        meaningMyanmar: vBurmese,
        meaningMy: vBurmese,
        state: 'new',
        intervalDays: 0,
        repetition: 0,
        stability: 2,
        difficulty: 5,
        lapses: 0,
        isLeech: false,
        due: clock.nowIso(),
      });
    }

    for (const k of pack.kanjis) {
      const kBurmese = k.meaningMyanmar || k.meaningMy || k.meaning;
      await db.srs_cards.put({
        id: `${k.id}:meaning`,
        itemId: k.id,
        lessonId: pack.id,
        itemType: 'kanji',
        facet: 'meaning',
        prompt: k.char,
        meaning: kBurmese,
        meaningMyanmar: kBurmese,
        meaningMy: kBurmese,
        reading: k.onyomi.join(', '),
        state: 'new',
        intervalDays: 0,
        repetition: 0,
        stability: 2,
        difficulty: 5,
        lapses: 0,
        isLeech: false,
        due: clock.nowIso(),
      });
    }

    markStageComplete(12);
    setCurrentStage(13);
  };

  const handlePlayAudio = useCallback(() => {
    speakCurrentSpeech();
  }, [speakCurrentSpeech]);

  const handleNextCard = useCallback(() => {
    if (currentStage === 1) {
      markStageComplete(1);
      setCurrentStage(2);
    } else if (currentStage === 2) {
      if (vocabIndex < pack.vocabularies.length - 1) {
        const nextIdx = vocabIndex + 1;
        setVocabIndex(nextIdx);
        setActivePartIndex(Math.floor(nextIdx / 15));
      } else {
        markStageComplete(2);
        setCurrentStage(3);
      }
    } else if (currentStage === 3) {
      markStageComplete(3);
      setCurrentStage(4);
    } else if (currentStage === 4) {
      markStageComplete(4);
      setCurrentStage(5);
    } else if (currentStage === 5) {
      markStageComplete(5);
      setCurrentStage(6);
    } else if ([6, 7, 9, 11, 13].includes(currentStage)) {
      if (feedback) {
        handleNextQuestion();
      } else if (selectedOption || userTypedInput.trim()) {
        handleCheckAnswer();
      }
    } else if (currentStage === 8) {
      setCurrentStage(9);
      setExerciseIndex(0);
    } else if (currentStage === 10) {
      markStageComplete(10);
      setCurrentStage(11);
    } else if (currentStage === 12) {
      generateLessonCards();
    } else if (currentStage === 14) {
      markStageComplete(14);
      setCurrentStage(15);
    } else if (currentStage === 15) {
      markStageComplete(15);
      if (onLessonCompleted && !hasCompletedRef.current[pack.id]) {
        hasCompletedRef.current[pack.id] = true;
        onLessonCompleted(pack.id);
      }
      onExit();
    }
  }, [
    currentStage,
    vocabIndex,
    pack.vocabularies.length,
    pack.id,
    feedback,
    selectedOption,
    userTypedInput,
    handleCheckAnswer,
    handleNextQuestion,
    generateLessonCards,
    onLessonCompleted,
    onExit,
  ]);

  // Restore interrupted lesson checkpoint from IndexedDB on mount (unless explicit initialStage)
  useEffect(() => {
    if (initialStage !== undefined) {
      hasCheckedRecoveryRef.current = true;
      return;
    }
    let isCancelled = false;
    loadLessonCheckpoint(pack.id)
      .then((cp) => {
        if (isCancelled) return;
        hasCheckedRecoveryRef.current = true;
        if (cp && cp.currentStage > 1 && cp.currentStage < 15) {
          setCurrentStage(cp.currentStage);
          const safeVocabIdx = Math.min(cp.vocabIndex || 0, Math.max(0, pack.vocabularies.length - 1));
          setVocabIndex(safeVocabIdx);
          setActivePartIndex(cp.activePartIndex || 0);
          setExerciseIndex(cp.exerciseIndex || 0);
          setRestoredFromStage(cp.currentStage);
        }
      })
      .catch(() => {
        hasCheckedRecoveryRef.current = true;
      });
    return () => {
      isCancelled = true;
    };
  }, [pack.id, pack.vocabularies.length, initialStage]);

  // Persist current stage & progress to IndexedDB for refresh recovery
  useEffect(() => {
    if (!hasCheckedRecoveryRef.current) return;
    if (currentStage >= 15) {
      clearLessonCheckpoint().catch(() => {});
      return;
    }
    if (currentStage > 1 || vocabIndex > 0 || exerciseIndex > 0 || restoredFromStage !== null) {
      saveLessonCheckpoint({
        lessonId: pack.id,
        lessonTitle: pack.title,
        currentStage,
        vocabIndex,
        activePartIndex,
        exerciseIndex,
      }).catch(() => {});
    }
  }, [pack.id, pack.title, currentStage, vocabIndex, activePartIndex, exerciseIndex, restoredFromStage]);

  const handlePrevCard = useCallback(() => {
    if (currentStage === 2) {
      if (vocabIndex > 0) {
        const prevIdx = vocabIndex - 1;
        setVocabIndex(prevIdx);
        setActivePartIndex(Math.floor(prevIdx / 15));
      } else {
        setCurrentStage(1);
      }
    } else if (currentStage > 1 && currentStage <= 15) {
      setCurrentStage((p) => Math.max(1, p - 1));
      setExerciseIndex(0);
    }
  }, [currentStage, vocabIndex]);

  const { getDisplayBadge } = useGlobalShortcuts();

  const handleSelectChoiceByIndex = useCallback(
    (choiceIdx: number) => {
      if (feedback || ![6, 7, 9, 11, 13].includes(currentStage)) return;
      const currentQ = getCurrentQuestion();
      if (currentQ?.choices && currentQ.choices.length > 0) {
        const opts = assessmentSession.getOptions(currentQ);
        if (opts[choiceIdx]) {
          setSelectedOption(opts[choiceIdx]);
        }
      }
    },
    [feedback, currentStage, exerciseIndex, pack, assessmentSession]
  );

  // Scoped keyboard shortcut listener via centralized GlobalShortcutContext
  useScopedShortcuts({
    scopeId: 'lesson_player',
    handlers: {
      PLAY_AUDIO: () => {
        handlePlayAudio();
      },
      NEXT_ITEM: () => {
        handleNextCard();
      },
      PREV_ITEM: () => {
        handlePrevCard();
      },
      SUBMIT_ANSWER: () => {
        handleNextCard();
      },
      SELECT_CHOICE_1: () => handleSelectChoiceByIndex(0),
      SELECT_CHOICE_2: () => handleSelectChoiceByIndex(1),
      SELECT_CHOICE_3: () => handleSelectChoiceByIndex(2),
      SELECT_CHOICE_4: () => handleSelectChoiceByIndex(3),
      TOGGLE_HINT: () => {
        if (currentStage === 6 && !usedHint && !feedback) {
          setUsedHint(true);
        }
      },
    },
    priority: 10,
    allowInInputs: false,
    enabled: isViewActive && currentStage !== 8 && currentStage !== 10 && !isKanjiDrawerOpen && !isNotesDrawerOpen && !isNotebookLmOpen,
  });

  const progressPct = Math.round(((currentStage - 1) / (STAGE_NAMES.length - 1)) * 100);

  return (
    <PageContainer size="standard" spacing="normal" className="lg:max-w-6xl pb-20 sm:pb-12">
      {/* Learning Header, Stage Minimap & Audio Controls */}
      {restoredFromStage !== null && (
        <PaperCard
          data-testid="lesson-recovery-banner"
          variant="subtle"
          padding="sm"
          radius="2xl"
          accent="indigo"
          className="flex items-center justify-between gap-3 bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)]"
        >
          <span className="text-xs font-myanmar leading-[1.68] py-0.5 text-foreground">
            🔄 Refresh ဖြစ်သွားသောကြောင့် အဆင့် {restoredFromStage}/15 မှ အလိုအလျောက် ပြန်လည်ဆက်လက်ပေးထားပါသည်။
          </span>
          <button
            type="button"
            onClick={() => setRestoredFromStage(null)}
            className="text-xs font-mono text-[var(--tone-indigo-fg)] hover:underline shrink-0 cursor-pointer"
          >
            OK
          </button>
        </PaperCard>
      )}
      <PaperCard variant="default" radius="3xl" padding="sm" accent="indigo" className="sm:p-5 space-y-4">
        {/* Row 1: Back/Exit, Level & Title Hierarchy, Quick Reference & Stage Stepper */}
        <LessonHeaderBar
          pack={pack}
          currentStage={currentStage}
          isBookmarked={isBookmarked}
          onExit={async () => {
            if (currentStage === 15 && onLessonCompleted && !hasCompletedRef.current[pack.id]) {
              hasCompletedRef.current[pack.id] = true;
              await onLessonCompleted(pack.id);
            }
            await clearLessonCheckpoint().catch(() => {});
            onExit();
          }}
          onToggleBookmark={handleToggleBookmark}
          onOpenNotes={() => setIsNotesDrawerOpen(true)}
          onOpenN5Ref={() => {
            setReferenceTab('counters');
            setIsReferenceOpen(true);
          }}
          onPrevStage={() => setCurrentStage((p) => Math.max(1, p - 1))}
          onNextStage={() => setCurrentStage((p) => Math.min(15, p + 1))}
        />

        {/* Mobile/Tablet Active Stage Title & Overall Progress Readout */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground lg:hidden">
          <span className="font-myanmar leading-[1.68] py-0.5 break-words">{STAGE_NAMES[currentStage - 1]}</span>
          <span className="font-mono font-semibold text-foreground shrink-0 tabular-nums">{progressPct}%</span>
        </div>

        {/* 15-Stage Interactive Minimap with Completion Ticks & Accuracies */}
        <StageMinimap
          currentStage={currentStage}
          completedStages={completedStages}
          stageAccuracies={stageAccuracies}
          onJumpToStage={(s) => {
            setCurrentStage(s);
            setExerciseIndex(0);
          }}
        />

        {/* Audio Toolbar: Multi-Speed TTS & Blind Listening Mode */}
        <LessonAudioToolbar
          blindListeningMode={blindListeningMode}
          isSpeakingTts={isSpeakingTts}
          isLooping3x={isLooping3x}
          playbackRate={playbackRate}
          onToggleBlindMode={toggleBlindListeningMode}
          onPlayCurrent={() => speakCurrentSpeech()}
          onToggle3xLoop={handleToggle3xLoop}
          onOpenNotebookLm={() => setIsNotebookLmOpen(true)}
          onSelectSpeed={handleSelectSpeed}
        />
      </PaperCard>

      {/* Sticky Multi-Layer Active Recall Masking Bar */}
      {[2, 3, 4, 5, 6, 7, 10, 12].includes(currentStage) && (
        <ActiveRecallMaskingBar
          maskState={maskState}
          onToggleFurigana={handleToggleFurigana}
          onToggleBurmese={handleToggleBurmese}
          onToggleKanji={handleToggleKanji}
          onResetAll={handleResetMasks}
          sticky={true}
        />
      )}

      {/* STAGE CONTAINER WITH ANIMATED TRANSITIONS */}
      <AnimatePresence mode="wait">
        <m.div
          key={currentStage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <Stage1To4LearningSection
            currentStage={currentStage}
            setCurrentStage={(nextStage) => {
              if (
                typeof nextStage === 'number' &&
                nextStage === currentStage + 1 &&
                currentStage >= 1 &&
                currentStage <= 4
              ) {
                markStageComplete(currentStage);
              }
              setCurrentStage(nextStage);
            }}
            pack={pack}
            profile={profile}
            vocabContainerRef={vocabContainerRef}
            vocabIndex={vocabIndex}
            setVocabIndex={setVocabIndex}
            vocabChunks={vocabChunks}
            activePartIndex={activePartIndex}
            setActivePartIndex={setActivePartIndex}
            playbackRate={playbackRate}
            setPlaybackRate={setPlaybackRate}
            blindListeningMode={blindListeningMode}
            blindRevealed={blindRevealed}
            setBlindRevealed={setBlindRevealed}
            maskState={maskState}
            revealedItems={revealedItems}
            toggleRevealItem={toggleRevealItem}
            isPlaying={isPlaying}
            currentPlayingText={currentPlayingText}
            stop={stop}
            play={play}
            isShadowing3x={isShadowing3x}
            play3xShadowingLoop={play3xShadowingLoop}
            shadowing3xIteration={shadowing3xIteration}
            replayCount={replayCount}
            getDisplayBadge={getDisplayBadge}
            getMatchingMistakes={getMatchingMistakes}
            onOpenTrapsReference={() => {
              setReferenceTab('mistakes');
              setIsReferenceOpen(true);
            }}
            onOpenGrammarContrast={(pairId) => setContrastPairId(pairId)}
            onSelectKanji={handleInspectKanji}
          />

          {/* STAGE 5: EXAMPLE SENTENCES */}
          {currentStage === 5 && (
            <Stage5SentencesSection
              sentences={pack.sentences}
              activeSentenceIndex={activeSentenceIndex}
              setActiveSentenceIndex={setActiveSentenceIndex}
              isAutoPlayingSentences={isAutoPlayingSentences}
              onToggleSentenceAutoPlay={handleToggleSentenceAutoPlay}
              onStopSentenceAutoPlay={stopSentenceAutoPlay}
              blindListeningMode={blindListeningMode}
              blindRevealed={blindRevealed}
              onRevealBlind={() => setBlindRevealed(true)}
              maskState={maskState}
              revealedItems={revealedItems}
              onToggleRevealItem={toggleRevealItem}
              isPlaying={isPlaying}
              isShadowing3x={isShadowing3x}
              shadowing3xIteration={shadowing3xIteration}
              currentPlayingText={currentPlayingText}
              onPlay={(text, audioUrl) => play(text, audioUrl)}
              onPlay3xLoop={(text, audioUrl) => play3xShadowingLoop(text, audioUrl)}
              onStopAudio={stop}
              onAdvanceStage={() => {
                markStageComplete(5);
                setCurrentStage(6);
              }}
              sentenceRowRefs={sentenceRowRefs}
              onInspectKanji={handleInspectKanji}
            />
          )}

          {/* STAGE 8: INTERACTIVE DOKKAI (READING COMPREHENSION) WORKBENCH */}
          {currentStage === 8 && (
            <div className="space-y-4">
              <DokkaiReaderWorkbench
                passage={dokkaiPassage}
                initialLevel={pack.level}
                passageTranslationMy={pack.reading.translationMy}
                extraGlossary={dokkaiExtraGlossary}
                availablePassages={dokkaiAvailablePassages}
                embeddedMode={true}
                isViewActive={isViewActive && currentStage === 8}
                onComplete={handleDokkaiComplete}
              />
              <div className="flex justify-between items-center px-1">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStage(7);
                    setExerciseIndex(0);
                  }}
                  className="px-4 py-2 rounded-xl bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>အဆင့် ၇: အလွတ်ပြန်လည်မှတ်မိခြင်း (Active Recall)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentStage(9);
                    setExerciseIndex(0);
                  }}
                  className="px-4 py-2 rounded-xl bg-primary hover:brightness-95 text-primary-foreground text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <span>အဆင့် ၉: နားထောင်စွမ်းရည် လေ့ကျင့်ခန်း (Listening) →</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGES 6, 7, 9, 11, 13: EXERCISE RUNNER */}
          {[6, 7, 9, 11, 13].includes(currentStage) && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div className="space-y-1">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                    {currentStage === 6 && 'အဆင့် ၆ • လမ်းညွှန် လေ့ကျင့်ခန်း (Guided Practice)'}
                    {currentStage === 7 && 'အဆင့် ၇ • အလွတ်ပြန်လည်မှတ်မိခြင်း (Active Recall)'}
                    {currentStage === 9 && 'အဆင့် ၉ • နားထောင်စွမ်းရည် လေ့ကျင့်ခန်း (Listening Comprehension)'}
                    {currentStage === 11 && 'အဆင့် ၁၁ • ကျွမ်းကျင်မှု စစ်ဆေးမေးခွန်းများ (Mastery Questions)'}
                    {currentStage === 13 && 'အဆင့် ၁၃ • တရားဝင် သင်ခန်းစာ စာမေးပွဲ (Mastery Test • အချိန်ကန့်သတ်)'}
                  </StatusBadge>
                  <h2
                    data-testid="lesson-question-counter"
                    className="text-base sm:text-lg font-bold text-foreground font-myanmar"
                  >
                    {currentStage === 9 && listeningQuestions.length > 0
                      ? `မေးခွန်း ${Math.min(exerciseIndex + 1, listeningQuestions.length)} / ${listeningQuestions.length}`
                      : `မေးခွန်း ${exerciseIndex + 1}`}
                  </h2>
                </div>
                {currentStage === 13 && (
                  <StatusBadge tone="indigo" size="sm" className="font-mono font-semibold">
                    စာမေးပွဲ စနစ် (Test Mode)
                  </StatusBadge>
                )}
              </div>

              {/* Listening audio control if Stage 9 */}
              {currentStage === 9 && (
                <Stage9ListeningPanel
                  listening={pack.listening}
                  isPlaying={isPlaying}
                  isShadowing3x={isShadowing3x}
                  shadowing3xIteration={shadowing3xIteration}
                  currentPlayingText={currentPlayingText}
                  hasPlayedAudio={hasPlayedListeningAudio}
                  hasAnsweredListening={hasAnsweredListening}
                  showTranscript={showListeningTranscript}
                  showKana={showListeningKana}
                  playbackRate={playbackRate}
                  onCycleSpeed={() => handleSelectSpeed(getNextLessonAudioSpeed(playbackRate))}
                  onToggleTranscript={() => {
                    if (hasPlayedListeningAudio || hasAnsweredListening) {
                      setShowListeningTranscript((prev) => !prev);
                    }
                  }}
                  onToggleKana={() => setShowListeningKana((prev) => !prev)}
                  onPlay={(text, audio) => {
                    setHasPlayedListeningAudio(true);
                    play(text, audio);
                  }}
                  onPlay3xLoop={(text, audio) => {
                    setHasPlayedListeningAudio(true);
                    play3xShadowingLoop(text, audio);
                  }}
                  onStop={stop}
                  onInspectKanji={handleInspectKanji}
                />
              )}

              {/* Question Box */}
              {(() => {
                const q = getCurrentQuestion();
                return (
                  <LessonExerciseQuestionView
                    question={q}
                    currentStage={currentStage}
                    stage9NextLabel={getStage9NextButtonLabel(exerciseIndex, listeningQuestions.length)}
                    options={q ? assessmentSession.getOptions(q) : []}
                    selectedOption={selectedOption}
                    userTypedInput={userTypedInput}
                    usedHint={usedHint}
                    feedback={feedback}
                    isPlaying={isPlaying}
                    currentPlayingText={currentPlayingText}
                    audioFirstLocked={currentStage === 9 && !hasPlayedListeningAudio && !hasAnsweredListening}
                    onPlayAudioFirst={() => {
                      setHasPlayedListeningAudio(true);
                      play(pack.listening.transcript, pack.listening.audio);
                    }}
                    matchingTrap={q ? getMatchingMistakeForQuestion(q) : null}
                    playAudioBadge={getDisplayBadge('PLAY_AUDIO')}
                    submitBadge={getDisplayBadge('SUBMIT_ANSWER')}
                    nextBadge={getDisplayBadge('NEXT_ITEM')}
                    onSelectOption={setSelectedOption}
                    onTypedInputChange={setUserTypedInput}
                    onShowHint={() => setUsedHint(true)}
                    onOpenMistakesRef={() => {
                      setReferenceTab('mistakes');
                      setIsReferenceOpen(true);
                    }}
                    onPlayQuestionAudio={(targetText, audio) => play(targetText, audio)}
                    onStopAudio={stop}
                    onCheckAnswer={handleCheckAnswer}
                    onNextQuestion={handleNextQuestion}
                  />
                );
              })()}
            </PaperCard>
          )}

          {/* STAGE 10: SHADOWING PRACTICE */}
          {currentStage === 10 && (
            <ShadowingPracticeScreen
              pack={pack}
              isPlaying={isPlaying}
              currentPlayingText={currentPlayingText}
              play={play}
              stop={stop}
              isShadowingLoop={isShadowingLoop}
              shadowingTurnDelay={shadowingTurnDelay}
              setShadowingTurnDelay={setShadowingTurnDelay}
              activeTurnIndex={activeTurnIndex}
              startShadowingLoop={startShadowingLoop}
              stopShadowingLoop={stopShadowingLoop}
              playbackRate={playbackRate}
              setPlaybackRate={setPlaybackRate}
              playShadowingRamp={playShadowingRamp}
              isRamping={isRamping}
              rampPhase={rampPhase}
              isViewActive={isViewActive && currentStage === 10}
              onProceed={() => {
                markStageComplete(10);
                setCurrentStage(11);
              }}
            />
          )}

          {/* STAGE 12: SRS CARD CREATION */}
          {currentStage === 12 && (
            <Stage12SrsCreationCard onGenerateCards={generateLessonCards} />
          )}

          {/* STAGE 14: REMEDIATION / OUTCOME */}
          {currentStage === 14 && (
            <Stage14OutcomeSection
              lessonTitle={pack.titleMyanmar || pack.title}
              lastTestResult={lastTestResult}
              testScores={testScores}
              testIncorrectQuestions={testIncorrectQuestions}
              onRetryTest={() => {
                setTestScores({
                  vocab: { correct: 0, total: 0 },
                  kanji: { correct: 0, total: 0 },
                  grammar: { correct: 0, total: 0 },
                  reading: { correct: 0, total: 0 },
                  listening: { correct: 0, total: 0 },
                });
                setTestFailedItemIds([]);
                setTestIncorrectQuestions([]);
                setExerciseIndex(0);
                setAssessmentSession(new AssessmentSession());
                setCurrentStage(13);
              }}
              onContinueToStage15={() => {
                markStageComplete(14);
                setCurrentStage(15);
              }}
            />
          )}

          {/* STAGE 15: PROGRESS UPDATE */}
          {currentStage === 15 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="emerald" className="text-center space-y-6 font-myanmar">
              <div className="flex items-center justify-center gap-4">
                <div className="w-20 h-20 rounded-full bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] flex items-center justify-center text-[var(--tone-emerald-fg)] shadow-2xs">
                  <Check className="w-10 h-10" />
                </div>
                <HankoStamp label="済" subLabel="修了" />
              </div>

              <div className="space-y-2.5">
                <StatusBadge tone="indigo" size="sm" uppercase className="font-mono font-semibold">
                  အဆင့် ၁၅ • သင်ယူမှု တိုးတက်မှု သိမ်းဆည်းခြင်း
                </StatusBadge>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  အဆင့် ၁၅ ဆင့်စလုံး ပြီးမြောက်ပါပြီ
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed py-0.5">
                  သင်၏ စာမေးပွဲမှတ်တမ်း၊ SRS ကတ်များနှင့် သင်ယူမှု အချက်အလက်များကို IndexedDB တွင် အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။
                </p>
              </div>

              <div
                data-testid="stage-15-weak-recap"
                className="max-w-lg mx-auto p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-border text-left space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-foreground">
                    {testIncorrectQuestions.length > 0
                      ? `Stage 13 Test Weak Items (${testIncorrectQuestions.length})`
                      : 'Stage 13 Test: Clean Mastery (0 Missed)'}
                  </span>
                  <Button
                    type="button"
                    data-testid="stage-15-bookmark-btn"
                    variant={isBookmarked ? 'tint-amber' : 'secondary'}
                    size="xs"
                    onClick={handleToggleBookmark}
                  >
                    {isBookmarked ? '★ Bookmarked Lesson' : 'Bookmark Lesson'}
                  </Button>
                </div>
                {testIncorrectQuestions.length > 0 && (
                  <div className="space-y-1">
                    {testIncorrectQuestions.slice(0, 3).map((q, idx) => (
                      <div key={idx} className="text-[11px] text-muted-foreground truncate font-japanese">
                        •{' '}
                        <InteractiveKanjiText
                          text={q.prompt}
                          sentenceContext={q.prompt}
                          onInspectKanji={handleInspectKanji}
                          kanjiClassName="hover:text-primary"
                        />{' '}
                        → <strong className="text-foreground">{q.answer}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2 relative z-20">
                <button
                  type="button"
                  data-testid="stage-15-return-btn"
                  onClick={async () => {
                    if (onLessonCompleted && !hasCompletedRef.current[pack.id]) {
                      hasCompletedRef.current[pack.id] = true;
                      await onLessonCompleted(pack.id);
                    }
                    onExit();
                  }}
                  className="px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs tracking-wide transition shadow-2xs cursor-pointer pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  ပြီးဆုံး၍ ပင်မစာမျက်နှာသို့ ပြန်သွားမည်
                </button>
              </div>
            </PaperCard>
          )}
        </m.div>
      </AnimatePresence>

      {/* N5 Reference Workbench Modal */}
      <N5ReferenceWorkbench
        isOpen={isReferenceOpen}
        onClose={() => setIsReferenceOpen(false)}
        initialTab={referenceTab}
      />

      {/* Personal Lesson Notes Drawer */}
      <LessonNotesDrawer
        isOpen={isNotesDrawerOpen}
        onClose={() => setIsNotesDrawerOpen(false)}
        lessonId={pack.id}
        lessonTitle={pack.titleMyanmar || (pack as any).titleMy || pack.title}
        isBookmarked={isBookmarked}
        onToggleBookmark={handleToggleBookmark}
      />

      <GrammarContrastModal
        isOpen={Boolean(contrastPairId)}
        highlightPairId={contrastPairId || undefined}
        onClose={() => setContrastPairId(null)}
      />

      <KanjiDrawer
        kanji={selectedKanji}
        isOpen={isKanjiDrawerOpen}
        onClose={() => setSelectedKanji(null)}
        sentenceContext={selectedKanjiContext}
        lessonId={pack?.id}
      />

      <NotebookLmBridgeModal
        isOpen={isNotebookLmOpen}
        onClose={() => setIsNotebookLmOpen(false)}
        pack={pack}
        missedItems={testIncorrectQuestions}
      />
    </PageContainer>
  );
};
