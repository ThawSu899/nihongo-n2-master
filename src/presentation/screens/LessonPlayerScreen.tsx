import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  AlertCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  BookOpen,
  Headphones,
  Award,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Star,
  FileText,
  Play,
  Square,
} from 'lucide-react';
import {
  LessonPack,
  Question,
  QuestionSkill,
  MasteryRecord,
  SRSCard,
  UserProfile,
} from '../../domain/models/types';
import { FuriganaRuby } from '../components/FuriganaRuby';
import { PitchAccentVisualizer } from '../components/PitchAccentVisualizer';
import { useAudioPlayer, cleanJapanesePrompt, parseDialogueTranscript } from '../hooks/useAudioPlayer';
import {
  TTS_SPEED_PRESETS,
  BLIND_LISTENING_STORAGE_KEY,
  AUDIO_SPEED_STORAGE_KEY,
  speakDirectJapanese,
  extractPureJapaneseText,
  extractSpeakableJapaneseFromQuestion,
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
import {
  getLessonNote,
  toggleLessonBookmark,
} from '../../domain/notes/lesson-notes';
import { chunkVocabulary, formatPartBadge, VocabularyChunk } from '../../domain/curriculum/vocabulary-pagination';
import { checkAnswer, deriveSRSRating } from '../../domain/assessment/answer-checker';
import { AssessmentSession, ShuffledOption } from '../../domain/assessment/shuffler';
import { MasteryEngine, TestAttemptScore } from '../../domain/mastery/mastery-engine';
import { RemediationEngine } from '../../domain/remediation/remediation-engine';
import { SystemClock } from '../../domain/common/clock';
import { EventRepository } from '../../data/repositories/event-repository';
import { db } from '../../data/db/dexie-db';
import { DokkaiReaderWorkbench } from '../components/DokkaiReaderWorkbench';
import { StageMinimap } from '../components/StageMinimap';
import { ShadowingPracticeScreen } from '../components/ShadowingPracticeScreen';
import { N5ReferenceWorkbench } from '../components/N5ReferenceWorkbench';
import {
  N5_COMMON_MISTAKES_CATALOG,
  N5CommonMistake,
} from '../../domain/curriculum/n5-common-mistakes-catalog';
import {
  convertLessonReadingToDokkai,
  CURATED_DOKKAI_CATALOG,
} from '../../domain/assessment/dokkai-catalog';
import { useGlobalShortcuts, useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';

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
}

const STAGE_NAMES = [
  'မိတ်ဆက်နှင့် ရည်မှန်းချက် (Goals)',
  'ဝေါဟာရ လေ့လာခြင်း (Vocabulary)',
  'အကြောင်းအရာနှင့် ကန်ဂျီ (Kanji)',
  'သဒ္ဒါပုံစံများ (Grammar)',
  'နမူနာဝါကျများ (Sentences)',
  'လမ်းညွှန် လေ့ကျင့်ခန်း (Guided Practice)',
  'အလွတ်ပြန်လည်မှတ်မိခြင်း (Active Recall)',
  'စာဖတ်စွမ်းရည် လေ့ကျင့်ခန်း (Reading)',
  'နားထောင်စွမ်းရည် လေ့ကျင့်ခန်း (Listening)',
  'လိုက်ဆိုလေ့ကျင့်ခြင်း (Shadowing)',
  'ကျွမ်းကျင်မှု စစ်ဆေးမေးခွန်းများ (Mastery Questions)',
  'SRS ကတ်များ ထုတ်ယူခြင်း (SRS Cards)',
  'ကျွမ်းကျင်မှု စာမေးပွဲ (Mastery Test)',
  'အားနည်းချက် ပြန်လည်ကုစားခြင်း (Remediation)',
  'တိုးတက်မှု အခြေအနေ (Progress Update)',
];

function getMatchingMistakes(pack: LessonPack): N5CommonMistake[] {
  if (pack.level !== 'N5') return [];
  const textCorpus = [
    pack.title,
    pack.module,
    ...pack.grammars.map((g) => `${g.pattern} ${g.formation} ${g.meaning} ${g.meaningMy || ''} ${g.explanation.en} ${g.explanation.my || ''} ${g.commonMistakes.join(' ')}`),
    ...pack.questions.map((q) => `${q.prompt} ${q.choices?.join(' ') || ''}`),
  ].join(' ').toLowerCase();

  const matched = N5_COMMON_MISTAKES_CATALOG.filter((m) => {
    if (m.category === 'i_adjective' && (textCorpus.includes('い') || textCorpus.includes('寒') || textCorpus.includes('adjective') || textCorpus.includes('かった') || textCorpus.includes('でした'))) {
      return true;
    }
    if (m.category === 'na_adjective' && (textCorpus.includes('きれい') || textCorpus.includes('好き') || textCorpus.includes('綺麗') || textCorpus.includes('な-adj'))) {
      return true;
    }
    if (m.category === 'verb_state' && (textCorpus.includes('知っ') || textCorpus.includes('しって') || textCorpus.includes('てい'))) {
      return true;
    }
    if (m.category === 'wear_verb' && (textCorpus.includes('着る') || textCorpus.includes('かぶる') || textCorpus.includes('帽子') || textCorpus.includes('服'))) {
      return true;
    }
    if (m.category === 'particle_reciprocal' && (textCorpus.includes('結婚') || textCorpus.includes('と') || textCorpus.includes('particle'))) {
      return true;
    }
    if (m.category === 'particle_motion' && (textCorpus.includes('道') || textCorpus.includes('行く') || textCorpus.includes('ကို') || textCorpus.includes('သို့'))) {
      return true;
    }
    if (m.category === 'irregular_verb' && (textCorpus.includes('来る') || textCorpus.includes('くる') || textCorpus.includes('こない') || textCorpus.includes('きない'))) {
      return true;
    }
    if (m.category === 'manner_particle' && (textCorpus.includes('歩い') || textCorpus.includes('で') || textCorpus.includes('manner'))) {
      return true;
    }
    return false;
  });

  return matched.length > 0 ? matched : [N5_COMMON_MISTAKES_CATALOG[0]];
}

function getMatchingMistakeForQuestion(q?: Question): N5CommonMistake | null {
  if (!q) return null;
  const qText = `${q.prompt} ${q.choices?.join(' ') || ''} ${q.explanation || ''}`.toLowerCase();
  for (const m of N5_COMMON_MISTAKES_CATALOG) {
    if (
      qText.includes(m.incorrect.replace('× ', '').toLowerCase()) ||
      qText.includes(m.correct.replace('○ ', '').toLowerCase()) ||
      (m.category === 'i_adjective' && (qText.includes('寒い') || qText.includes('かった') || qText.includes('でした'))) ||
      (m.category === 'na_adjective' && (qText.includes('きれい') || qText.includes('好き'))) ||
      (m.category === 'verb_state' && qText.includes('知っ')) ||
      (m.category === 'wear_verb' && (qText.includes('帽子') || qText.includes('かぶる') || qText.includes('着る'))) ||
      (m.category === 'particle_reciprocal' && qText.includes('結婚')) ||
      (m.category === 'particle_motion' && (qText.includes('道') || qText.includes('橋'))) ||
      (m.category === 'irregular_verb' && (qText.includes('来ない') || qText.includes('くる'))) ||
      (m.category === 'manner_particle' && qText.includes('歩いて'))
    ) {
      return m;
    }
  }
  return null;
}

export const LessonPlayerScreen: React.FC<LessonPlayerScreenProps> = ({
  pack,
  profile,
  masteryRecord,
  onMasteryUpdated,
  onExit,
  onLessonCompleted,
  onBlockProgress,
  onTestActiveChange,
  initialStage,
}) => {
  const [currentStage, setCurrentStage] = useState<number>(initialStage ?? 1);
  const [isReferenceOpen, setIsReferenceOpen] = useState<boolean>(false);
  const [referenceTab, setReferenceTab] = useState<'counters' | 'expressions' | 'mistakes'>('counters');

  // Personal Notes Drawer & Bookmark State
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState<boolean>(false);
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

  useEffect(() => {
    if (currentStage === 15 && onLessonCompleted && !hasCompletedRef.current[pack.id]) {
      hasCompletedRef.current[pack.id] = true;
      onLessonCompleted(pack.id);
    }
  }, [currentStage, pack.id, onLessonCompleted]);

  // Reset scroll to top whenever lesson stage transitions
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [currentStage]);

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

  // Listening state: transcript hidden until answered
  const [hasAnsweredListening, setHasAnsweredListening] = useState(false);

  // Vocabulary view index & sub-batch pagination
  const [vocabIndex, setVocabIndex] = useState(0);
  const [activePartIndex, setActivePartIndex] = useState(0);
  const vocabContainerRef = useRef<HTMLDivElement>(null);
  const [isKanjiDrawerOpen, setIsKanjiDrawerOpen] = useState(false);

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

  // 15-Stage Minimap Completion & Accuracies
  const [completedStages, setCompletedStages] = useState<Set<number>>(() => new Set([1]));
  const [stageAccuracies, setStageAccuracies] = useState<Record<number, number | undefined>>({});
  const stageCorrectCount = useRef<Record<number, { correct: number; total: number }>>({});

  useEffect(() => {
    setCompletedStages((prev) => {
      const next = new Set(prev);
      for (let s = 1; s < currentStage; s++) {
        next.add(s);
      }
      return next;
    });
  }, [currentStage]);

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

  const dokkaiAvailablePassages = useMemo(
    () => [dokkaiPassage, ...CURATED_DOKKAI_CATALOG],
    [dokkaiPassage]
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
    EventRepository.record('stage_completed', { stage: currentStage }, pack.id, currentStage);
  }, [currentStage, pack.id]);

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
      // Listening questions
      const listeningQs = pack.questions.filter((q) => pack.listening.questionIds.includes(q.id));
      return listeningQs[exerciseIndex % listeningQs.length] || null;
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
    // Stage 1: Goals & Introduction
    if (currentStage === 1) {
      const fromTitle = extractPureJapaneseText(pack.title);
      if (fromTitle) return fromTitle;
      const firstGrammar = pack.grammars?.[0]?.pattern;
      if (firstGrammar) return extractPureJapaneseText(firstGrammar);
      const firstVocab = pack.vocabularies?.[0];
      return firstVocab ? (firstVocab.kana || firstVocab.ja) : '日本語';
    }

    // Stage 2: Vocabulary
    if (currentStage === 2) {
      const v = pack.vocabularies[vocabIndex] || pack.vocabularies[0];
      return v ? (v.kana || v.ja) : '';
    }

    // Stage 3: Kanji
    if (currentStage === 3) {
      const k = pack.kanjis?.[0];
      if (k) {
        const reading = k.onyomi?.[0] || k.kunyomi?.[0] || '';
        return reading ? `${k.char}、${reading}` : k.char;
      }
      return '';
    }

    // Stage 4: Grammar
    if (currentStage === 4) {
      const g = pack.grammars?.[0];
      if (g) {
        if (g.examples?.[0]?.sentenceId) {
          const sent = pack.sentences.find((s) => s.id === g.examples[0].sentenceId);
          if (sent) return sent.kana || sent.ja;
        }
        return extractPureJapaneseText(g.pattern) || g.pattern;
      }
      return '';
    }

    // Stage 5: Example Sentences
    if (currentStage === 5) {
      const s = pack.sentences[exerciseIndex % Math.max(1, pack.sentences.length)] || pack.sentences[0];
      return s ? (s.kana || s.ja) : '';
    }

    // Stages with questions: Guided Practice (6), Active Recall (7), Mastery Questions (11), Lesson Test (13)
    if ([6, 7, 11, 13].includes(currentStage)) {
      const q = getCurrentQuestion();
      const extracted = extractSpeakableJapaneseFromQuestion(q);
      if (extracted) return extracted;
    }

    // Stage 8: Reading Comprehension
    if (currentStage === 8) {
      const q = getCurrentQuestion();
      const qText = extractSpeakableJapaneseFromQuestion(q);
      if (qText) return qText;
      return extractPureJapaneseText(dokkaiPassage?.fullText || pack.reading?.text || '') || pack.reading?.kanaText || '';
    }

    // Stage 9: Listening Comprehension
    if (currentStage === 9) {
      const q = getCurrentQuestion();
      const qText = extractSpeakableJapaneseFromQuestion(q);
      if (qText) return qText;
      return pack.listening?.transcript || '';
    }

    // Stage 10: Shadowing
    if (currentStage === 10) {
      const s = pack.sentences?.[0];
      return s ? (s.kana || s.ja) : pack.listening?.transcript || '';
    }

    // Stage 12: SRS Cards
    if (currentStage === 12) {
      const v = pack.vocabularies[0];
      return v ? (v.kana || v.ja) : '';
    }

    // Stage 14: Remediation
    if (currentStage === 14) {
      if (testIncorrectQuestions.length > 0) {
        const q = testIncorrectQuestions[0];
        const extracted = extractPureJapaneseText(q.prompt || q.promptMy || q.questionMy || '') || extractPureJapaneseText(q.answer);
        if (extracted) return extracted;
      }
      return extractPureJapaneseText(pack.title) || '復習しましょう';
    }

    // Stage 15: Progress Update
    if (currentStage === 15) {
      return extractPureJapaneseText(pack.title) || 'お疲れ様でした';
    }

    const fallbackQ = getCurrentQuestion();
    return extractSpeakableJapaneseFromQuestion(fallbackQ) || pack.vocabularies?.[0]?.ja || '';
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
      setCurrentStage(7);
    } else if (currentStage === 7 && exerciseIndex >= 4) {
      setCurrentStage(8);
    } else if (currentStage === 8 && exerciseIndex >= 4) {
      setCurrentStage(9);
    } else if (currentStage === 9 && exerciseIndex >= 4) {
      setCurrentStage(10);
    } else if (currentStage === 11 && exerciseIndex >= 9) {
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

    setCurrentStage(13);
  };

  const handlePlayAudio = useCallback(() => {
    speakCurrentSpeech();
  }, [speakCurrentSpeech]);

  const handleNextCard = useCallback(() => {
    if (currentStage === 1) {
      setCurrentStage(2);
    } else if (currentStage === 2) {
      if (vocabIndex < pack.vocabularies.length - 1) {
        const nextIdx = vocabIndex + 1;
        setVocabIndex(nextIdx);
        setActivePartIndex(Math.floor(nextIdx / 15));
      } else {
        setCurrentStage(3);
      }
    } else if (currentStage === 3) {
      setCurrentStage(4);
    } else if (currentStage === 4) {
      setCurrentStage(5);
    } else if (currentStage === 5) {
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
      setCurrentStage(11);
    } else if (currentStage === 12) {
      generateLessonCards();
    } else if (currentStage === 14) {
      setCurrentStage(15);
    } else if (currentStage === 15) {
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
    enabled: currentStage !== 8 && currentStage !== 10 && !isKanjiDrawerOpen && !isNotesDrawerOpen,
  });

  const progressPct = Math.round(((currentStage - 1) / (STAGE_NAMES.length - 1)) * 100);

  return (
    <PageContainer size="standard" spacing="normal" className="pb-20 sm:pb-12">
      {/* Learning Header, Stage Minimap & Audio Controls */}
      <PaperCard variant="default" radius="3xl" padding="sm" accent="indigo" className="sm:p-5 space-y-4">
        {/* Row 1: Back/Exit, Level & Title Hierarchy, Quick Reference & Stage Stepper */}
        <div className="flex flex-col gap-2.5 text-xs text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="lesson-player-exit-btn"
              onClick={async () => {
                if (currentStage === 15 && onLessonCompleted && !hasCompletedRef.current[pack.id]) {
                  hasCompletedRef.current[pack.id] = true;
                  await onLessonCompleted(pack.id);
                }
                onExit();
              }}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition py-1.5 px-2.5 -ml-1 rounded-xl hover:bg-muted cursor-pointer pointer-events-auto relative z-20 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium font-myanmar">ထွက်မည် (Exit)</span>
            </button>

            {/* Desktop Inline Lesson Identity & Active Stage Summary */}
            <div className="hidden md:flex items-center gap-2.5 min-w-0 flex-1 justify-center">
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold uppercase shrink-0">
                {pack.level} • {pack.id}
              </StatusBadge>
              <span className="font-semibold text-[var(--tone-indigo-fg)] font-mono text-xs whitespace-nowrap shrink-0">
                အဆင့် {currentStage}/၁၅
              </span>
              <span className="text-foreground font-semibold text-sm truncate">
                {pack.title}
              </span>
              <span className="hidden lg:inline text-muted-foreground">•</span>
              <span className="hidden lg:inline text-muted-foreground text-xs truncate font-myanmar">
                {STAGE_NAMES[currentStage - 1]}
              </span>
            </div>

            {/* Right Toolbar: Bookmark, Notes, N5 Ref, Prev/Next Stage */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Star / Bookmark Toggle (★) */}
              <button
                type="button"
                onClick={handleToggleBookmark}
                className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isBookmarked
                    ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-semibold'
                    : 'bg-card hover:bg-muted border-border text-muted-foreground hover:text-foreground'
                }`}
                title={isBookmarked ? 'Bookmarked lesson (★)' : 'Bookmark lesson (☆)'}
              >
                <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline font-mono">{isBookmarked ? '★ Saved' : '☆ Save'}</span>
              </button>

              {/* Personal Notes Drawer Button */}
              <button
                type="button"
                onClick={() => setIsNotesDrawerOpen(true)}
                className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-xs font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="📝 ကိုယ်ပိုင်မှတ်စု (Personal Grammar & Vocab Notes)"
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">📝 မှတ်စု</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReferenceTab('counters');
                  setIsReferenceOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-xs font-medium transition cursor-pointer flex items-center gap-1.5 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Open N5 Reference Workbench (Counters, Expressions & Common Traps)"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-mono">N5 Ref</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStage((p) => Math.max(1, p - 1))}
                disabled={currentStage === 1}
                className="p-1.5 rounded-lg bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Previous stage"
                aria-label="Previous stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentStage((p) => Math.min(15, p + 1))}
                disabled={currentStage === 15}
                className="p-1.5 rounded-lg bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Next stage"
                aria-label="Next stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile/Compact Lesson Identity Row (Zero collision below Exit & Toolbar) */}
          <div className="flex flex-wrap items-center justify-between gap-2 md:hidden pt-1 border-t border-border/60">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold uppercase shrink-0">
                {pack.level} • {pack.id}
              </StatusBadge>
              <span className="text-foreground font-semibold text-xs truncate">
                {pack.title}
              </span>
            </div>
            <span className="font-semibold text-[var(--tone-indigo-fg)] font-mono text-xs whitespace-nowrap shrink-0">
              အဆင့် {currentStage}/၁၅
            </span>
          </div>
        </div>

        {/* Mobile/Tablet Active Stage Title & Overall Progress Readout */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground lg:hidden">
          <span className="font-myanmar truncate leading-relaxed">{STAGE_NAMES[currentStage - 1]}</span>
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
        <div className="pt-2.5 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center flex-wrap gap-1.5">
            {/* Blind Listening Mode Toggle */}
            <button
              type="button"
              onClick={toggleBlindListeningMode}
              className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                blindListeningMode
                  ? 'bg-primary text-primary-foreground border-primary shadow-2xs font-semibold'
                  : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
              }`}
              title="Blind Listening Mode: Blurs/hides Japanese and Burmese text until audio completes or clicked"
            >
              <span aria-hidden="true">🎧</span>
              <span>Blind Listening Mode (အသံအရင်နားထောင်မည်)</span>
              {blindListeningMode && (
                <span className="ml-1 text-[10px] bg-black/25 text-white px-1.5 py-0.5 rounded-md font-sans">
                  ON
                </span>
              )}
            </button>

            {/* Play Button */}
            <button
              type="button"
              onClick={() => speakCurrentSpeech()}
              className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSpeakingTts && !isLooping3x
                  ? 'bg-primary text-primary-foreground border-primary shadow-2xs animate-pulse'
                  : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
              }`}
              title="🔊 Play Japanese Audio for current stage (Keyboard shortcut: R)"
            >
              <span aria-hidden="true">🔊</span>
              <span>အသံနားထောင်မည် (Play)</span>
              <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded bg-muted text-foreground border border-border font-mono text-[10px]">
                R
              </kbd>
            </button>

            {/* 3x Loop Button */}
            <button
              type="button"
              onClick={handleToggle3xLoop}
              className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isLooping3x
                  ? 'bg-success text-success-foreground border-success shadow-2xs animate-pulse'
                  : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
              }`}
              title="🔁 3x Loop: Plays Japanese text 3 times with a 1200ms pause between repetitions"
            >
              <span className={isLooping3x ? 'animate-spin' : ''} aria-hidden="true">🔁</span>
              <span>{isLooping3x ? '3x Looping...' : '3x Loop'}</span>
            </button>
          </div>

          {/* Speed Presets */}
          <div className="flex items-center gap-1 bg-[var(--surface-subtle)] px-2 py-1 rounded-xl border border-border">
            <span className="text-[10px] text-muted-foreground font-mono mr-1">Speed:</span>
            {TTS_SPEED_PRESETS.map((preset) => (
              <button
                key={preset.rate}
                type="button"
                onClick={() => handleSelectSpeed(preset.rate)}
                className={`px-2 py-0.5 rounded-lg text-[11px] transition cursor-pointer font-myanmar ${
                  playbackRate === preset.rate
                    ? 'bg-primary text-primary-foreground font-bold shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                title={preset.labelBurmese}
              >
                {preset.labelBurmese}
              </button>
            ))}
          </div>
        </div>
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
        <motion.div
          key={currentStage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          {/* STAGE 1: INTRODUCTION & CAN-DO GOALS */}
          {currentStage === 1 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              <div className="space-y-2.5">
                <StatusBadge tone="indigo" size="sm" uppercase className="font-mono font-semibold">
                  အဆင့် ၁ • ရည်မှန်းချက်များ (Can-Do Goals)
                </StatusBadge>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight leading-snug">
                  {pack.titleMyanmar || (pack as any).titleMy || pack.title}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed font-myanmar py-0.5">
                  {pack.descriptionMy || pack.description}
                </p>
              </div>

              <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-3.5">
                <h3 className="text-sm font-semibold text-foreground flex items-center font-myanmar">
                  <Award className="w-4 h-4 mr-2 text-primary shrink-0" /> သင်ခန်းစာ ရည်မှန်းချက်များ
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-foreground font-myanmar leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                    <span>အဓိက ဝေါဟာရများနှင့် လက်တွေ့အသုံးအနှုန်းများကို ကျွမ်းကျင်စွာ တတ်မြောက်စေရန်။</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                    <span>အခြေခံ ကန်ဂျီစာလုံးများကို စကားလုံးတွဲများနှင့် အတူတကွ မှတ်မိနားလည်စေရန်။</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                    <span>သဒ္ဒါပုံစံများ၏ တည်ဆောက်ပုံနှင့် သတိပြုရမည့် အချက်များကို ရှင်းလင်းစွာ သဘောပေါက်စေရန်။</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                    <span>စာဖတ်ခြင်း၊ နားထောင်ခြင်း၊ အလွတ်မှတ်မိခြင်းနှင့် စာမေးပွဲတို့ကို အောင်မြင်စွာ ဖြေဆိုနိုင်စေရန်။</span>
                  </li>
                </ul>
              </PaperCard>

              <button
                type="button"
                onClick={() => setCurrentStage(2)}
                className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-myanmar"
              >
                <span>ဝေါဟာရ စတင်လေ့လာမည်</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </PaperCard>
          )}

          {/* STAGE 2: VOCABULARY */}
          {currentStage === 2 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              <div ref={vocabContainerRef} className="flex items-center justify-between flex-wrap gap-3">
                <div className="space-y-1">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                    အဆင့် ၂ • အဓိက ဝေါဟာရများ (Vocabulary)
                  </StatusBadge>
                  <h2 className="text-xl font-bold text-foreground font-mono">
                    ဝေါဟာရ {vocabIndex + 1} / {pack.vocabularies.length}
                    {vocabChunks.length > 1 && (
                      <span className="text-xs font-normal text-muted-foreground ml-2">
                        (Part {activePartIndex + 1} of {vocabChunks.length})
                      </span>
                    )}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 bg-[var(--surface-subtle)] px-2.5 py-1.5 rounded-xl border border-border shrink-0">
                  <span className="text-xs text-muted-foreground font-myanmar whitespace-nowrap mr-1">အမြန်နှုန်း:</span>
                  {[0.75, 1.0, 1.25, 1.5].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackRate(spd)}
                      className={`px-2 py-0.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                        playbackRate === spd
                          ? 'bg-primary text-primary-foreground font-bold shadow-2xs'
                          : 'bg-card text-muted-foreground hover:text-foreground hover:bg-muted border border-border'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub-Batch Navigation Bar */}
              {vocabChunks.length > 1 && (
                <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-2.5 flex items-center justify-between gap-2 overflow-x-auto">
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs uppercase font-mono text-muted-foreground font-semibold px-2">
                      Batch:
                    </span>
                    {vocabChunks.map((chunk: VocabularyChunk, idx: number) => (
                      <button
                        key={chunk.partNumber}
                        type="button"
                        onClick={() => {
                          setActivePartIndex(idx);
                          setVocabIndex(chunk.startIndex);
                          if (typeof window !== 'undefined') {
                            vocabContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition cursor-pointer flex items-center gap-1.5 ${
                          activePartIndex === idx
                            ? 'bg-primary text-primary-foreground font-bold shadow-2xs border border-primary'
                            : 'bg-card text-foreground hover:bg-muted border border-border'
                        }`}
                      >
                        <span>{formatPartBadge(chunk.partNumber, chunk.startIndex, chunk.endIndex)}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            activePartIndex === idx
                              ? 'bg-black/20 text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {chunk.itemCount}
                        </span>
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground font-mono hidden sm:inline shrink-0 pr-2">
                    {pack.vocabularies.length} Total Words
                  </span>
                </div>
              )}

              {/* Vocabulary Card */}
              {(() => {
                const v = pack.vocabularies[vocabIndex];
                return (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={v.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.18 }}
                      className="bg-[var(--surface-subtle)] border border-border rounded-3xl p-6 sm:p-8 text-center space-y-5"
                    >
                      {/* Blind Mode Reveal Trigger / Indicator */}
                      {blindListeningMode && !blindRevealed && (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => setBlindRevealed(true)}
                            className="px-3.5 py-1.5 rounded-xl bg-[var(--tone-indigo-bg)] hover:brightness-95 text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-2xs font-myanmar"
                          >
                            <span aria-hidden="true">👁️</span>
                            <span>စာသားဖွင့်ကြည့်မည် (Click to Reveal)</span>
                          </button>
                        </div>
                      )}

                      <div
                        onClick={() => {
                          if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                          if (maskState.hideKanji) toggleRevealItem(v.id, 'kanji');
                          if (maskState.hideFurigana) toggleRevealItem(v.id, 'furigana');
                        }}
                        className={`flex flex-col items-center justify-center py-2 space-y-2 transition duration-300 ${
                          (blindListeningMode && !blindRevealed) || (maskState.hideKanji && !revealedItems[v.id]?.kanji)
                            ? 'filter blur-md select-none cursor-pointer'
                            : ''
                        }`}
                        title={maskState.hideKanji && !revealedItems[v.id]?.kanji ? 'Tap to reveal Kanji/word' : undefined}
                      >
                        <FuriganaRuby
                          kanji={v.ja}
                          kana={v.kana}
                          furiganaMode={maskState.hideFurigana && !revealedItems[v.id]?.furigana ? 'never' : 'always'}
                          showRomaji={profile.showRomaji}
                          className="text-4xl sm:text-5xl font-bold font-japanese text-foreground leading-relaxed"
                        />
                        {v.ja !== v.kana && (
                          <span
                            onClick={(e) => {
                              if (maskState.hideFurigana) {
                                e.stopPropagation();
                                toggleRevealItem(v.id, 'furigana');
                              }
                            }}
                            className={`text-sm font-mono text-[var(--tone-indigo-fg)] font-semibold tracking-wider select-none bg-[var(--tone-indigo-bg)] px-3 py-0.5 rounded-full border border-[var(--tone-indigo-border)] transition duration-300 ${
                              maskState.hideFurigana && !revealedItems[v.id]?.furigana
                                ? 'filter blur-md select-none cursor-pointer'
                                : ''
                            }`}
                            title={maskState.hideFurigana && !revealedItems[v.id]?.furigana ? 'Tap to reveal Furigana' : undefined}
                          >
                            【{v.kana}】
                          </span>
                        )}
                      </div>

                      {/* Visual Pitch Accent Stepped Contour Curve */}
                      <div
                        onClick={() => {
                          if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                        }}
                        className={`flex justify-center py-1 transition duration-300 ${
                          blindListeningMode && !blindRevealed ? 'filter blur-md select-none cursor-pointer' : ''
                        }`}
                      >
                        <PitchAccentVisualizer
                          text={v.kana || v.ja}
                          pattern={v.pitchPattern}
                          dropIndex={v.dropIndex}
                          showBadge={true}
                          showContour={true}
                          compact={false}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana)) {
                              stop();
                            } else {
                              play(v.ja, v.audio, undefined, v.kana);
                            }
                          }}
                          className={`px-4 py-2.5 rounded-xl ${
                            isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                              ? 'bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/40 animate-pulse'
                              : 'bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)]'
                          } text-xs font-medium flex items-center gap-2 transition shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                          title="အသံနားထောင်မည် [Space / R]"
                        >
                          <Volume2 className="w-4 h-4 shrink-0" />
                          <span className="font-myanmar">
                            {isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana) ? 'ဖွင့်နေသည်...' : 'နားထောင်မည်'}
                          </span>
                          <kbd className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-card border border-border font-mono text-foreground">
                            {getDisplayBadge('PLAY_AUDIO')}
                          </kbd>
                        </button>

                        {/* 3x Shadowing Loop Button */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isShadowing3x) {
                              stop();
                            } else {
                              play3xShadowingLoop(v.ja, v.audio, undefined, v.kana);
                            }
                          }}
                          className={`px-3 py-2.5 rounded-xl ${
                            isShadowing3x && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                              ? 'bg-warning text-warning-foreground shadow-sm ring-2 ring-warning/40 animate-pulse'
                              : 'bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                          } text-xs font-medium flex items-center gap-1.5 transition shadow-2xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                          title="3x Shadowing Loop (1.5s pause between repetitions)"
                        >
                          <span aria-hidden="true">🔁</span>
                          <span>
                            {isShadowing3x && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                              ? `3x (${shadowing3xIteration}/3)`
                              : '🔁 3x Shadowing Loop'}
                          </span>
                        </button>

                        {(replayCount[v.ja] || replayCount[v.kana]) && (
                          <span className="text-[11px] text-muted-foreground font-mono">
                            ဖွင့်ပြီး: {replayCount[v.ja] || replayCount[v.kana]} ကြိမ်
                          </span>
                        )}
                      </div>

                      <div
                        onClick={() => {
                          if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                          if (maskState.hideBurmese) toggleRevealItem(v.id, 'burmese');
                        }}
                        className={`pt-4 border-t border-border space-y-2 transition duration-300 ${
                          (blindListeningMode && !blindRevealed) || (maskState.hideBurmese && !revealedItems[v.id]?.burmese)
                            ? 'filter blur-md select-none cursor-pointer'
                            : ''
                        }`}
                        title={maskState.hideBurmese && !revealedItems[v.id]?.burmese ? 'Tap to reveal Burmese meaning' : undefined}
                      >
                        <p className="text-xl font-bold text-foreground font-myanmar leading-relaxed py-0.5">
                          {v.meaningMyanmar || v.my || v.meaningMy || v.en}
                        </p>
                        {v.en && (v.meaningMyanmar || v.my) && (
                          <p className="text-xs sm:text-sm text-muted-foreground">{v.en}</p>
                        )}
                        <StatusBadge tone="neutral" size="xs" uppercase className="font-mono tracking-wider">
                          စကားပြောအပိုင်း: {v.pos}
                        </StatusBadge>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                );
              })()}

              {/* Navigation between words */}
              <div className="flex items-center justify-between pt-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const prev = Math.max(0, vocabIndex - 1);
                    setVocabIndex(prev);
                    setActivePartIndex(Math.floor(prev / 15));
                  }}
                  disabled={vocabIndex === 0}
                  className="px-4 py-2.5 rounded-xl bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground text-xs font-medium transition cursor-pointer flex items-center gap-1.5 shadow-2xs font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  title="ရှေ့ဝေါဟာရ [←]"
                >
                  <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-muted-foreground">
                    {getDisplayBadge('PREV_ITEM')}
                  </kbd>
                  <span>ရှေ့ဝေါဟာရ</span>
                </button>
                {vocabIndex < pack.vocabularies.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = vocabIndex + 1;
                      setVocabIndex(next);
                      setActivePartIndex(Math.floor(next / 15));
                    }}
                    className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition shadow-2xs cursor-pointer flex items-center gap-2 font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title={`နောက်ဝေါဟာရ [${getDisplayBadge('NEXT_ITEM')}]`}
                  >
                    <span>နောက်ဝေါဟာရ ({vocabIndex + 1}/{pack.vocabularies.length})</span>
                    <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                      {getDisplayBadge('NEXT_ITEM')}
                    </kbd>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCurrentStage(3)}
                    className="px-5 py-2.5 rounded-xl bg-success hover:brightness-95 text-success-foreground text-xs font-semibold transition shadow-2xs cursor-pointer flex items-center gap-2 font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title={`ကန်ဂျီသို့ ဆက်သွားမည် [${getDisplayBadge('NEXT_ITEM')}]`}
                  >
                    <span>ကန်ဂျီသို့ ဆက်သွားမည် →</span>
                    <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-success-foreground">
                      {getDisplayBadge('NEXT_ITEM')}
                    </kbd>
                  </button>
                )}
              </div>
            </PaperCard>
          )}

          {/* STAGE 3: KANJI IN CONTEXT */}
          {currentStage === 3 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              <div className="space-y-1.5">
                <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                  အဆင့် ၃ • အကြောင်းအရာနှင့် ကန်ဂျီ (Kanji)
                </StatusBadge>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
                  အခြေခံ ကန်ဂျီစာလုံးများ
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-relaxed py-0.5">
                  ကန်ဂျီကို သီးသန့်မဟုတ်ဘဲ စကားလုံးတွဲများနှင့် အတူတကွ လက်တွေ့လေ့လာပါမည်။
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pack.kanjis.map((k) => (
                  <PaperCard
                    key={k.id}
                    variant="subtle"
                    radius="2xl"
                    padding="md"
                    className="space-y-3.5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="text-center space-y-1.5">
                      <div className="text-5xl font-bold font-japanese text-primary leading-none py-1">
                        {k.char}
                      </div>
                      <div className="text-sm font-semibold text-foreground font-myanmar leading-relaxed">
                        {k.meaningMyanmar || k.meaningMy || k.meaning}
                      </div>
                      <StatusBadge tone="neutral" size="xs" className="font-mono">
                        ဆွဲချက်: {k.strokes} ချက်
                      </StatusBadge>
                    </div>

                    <div className="border-t border-border pt-3 text-xs space-y-1.5">
                      <div className="flex flex-wrap justify-between gap-1">
                        <span className="text-muted-foreground font-myanmar">အွန်းယောမိ (Onyomi):</span>
                        <span className="font-japanese text-foreground font-medium">{k.onyomi.join(', ')}</span>
                      </div>
                      <div className="flex flex-wrap justify-between gap-1">
                        <span className="text-muted-foreground font-myanmar">ကွန်းယောမိ (Kunyomi):</span>
                        <span className="font-japanese text-foreground font-medium">{k.kunyomi.join(', ')}</span>
                      </div>
                    </div>

                    <div className="border-t border-border pt-3 space-y-1.5">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider block">
                        စကားလုံးတွဲ အသုံးအနှုန်းများ:
                      </span>
                      {k.exampleVocab.map((ev, i) => (
                        <div
                          key={i}
                          className="text-xs flex justify-between items-baseline gap-2 bg-card px-2.5 py-1.5 rounded-lg border border-border"
                        >
                          <span className="font-japanese text-foreground font-medium shrink-0">{ev.word}</span>
                          <span className="text-muted-foreground text-[11px] font-myanmar text-right leading-relaxed">
                            {ev.meaningMyanmar || ev.meaningMy || ev.meaning}
                          </span>
                        </div>
                      ))}
                    </div>
                  </PaperCard>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentStage(4)}
                className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>သဒ္ဒါပုံစံများသို့ ဆက်သွားမည် →</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </PaperCard>
          )}

          {/* STAGE 4: GRAMMAR */}
          {currentStage === 4 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              <div className="space-y-1.5">
                <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                  အဆင့် ၄ • သဒ္ဒါပုံစံများ (Grammar)
                </StatusBadge>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
                  အဓိက သဒ္ဒါပုံစံများ
                </h2>
              </div>

              <div className="space-y-4">
                {pack.grammars.map((g) => (
                  <PaperCard
                    key={g.id}
                    variant="subtle"
                    radius="2xl"
                    padding="md"
                    className="space-y-3.5"
                  >
                    <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-1.5 md:gap-4">
                      <h3 className="text-lg sm:text-xl font-bold font-japanese text-primary shrink-0 break-words">
                        {g.pattern}
                      </h3>
                      <span className="text-xs sm:text-sm text-foreground font-semibold font-myanmar leading-relaxed py-0.5 md:text-right">
                        {g.meaningMyanmar || g.meaningMy || g.meaning}
                      </span>
                    </div>

                    <div className="bg-card px-3.5 py-2.5 rounded-xl border border-border border-l-2 border-l-primary text-xs font-mono text-foreground break-words">
                      <span className="text-muted-foreground font-myanmar">ဝါကျတည်ဆောက်ပုံ: </span>
                      {g.formation}
                    </div>

                    <p className="text-xs sm:text-sm text-foreground font-myanmar leading-relaxed py-0.5">
                      {g.explanation.my || g.explanationMy || g.explanation.en}
                    </p>
                    {g.nuanceExplanationMy && (
                      <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-relaxed py-0.5">
                        {g.nuanceExplanationMy}
                      </p>
                    )}

                    {g.commonMistakes.length > 0 && (
                      <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl p-3.5 text-xs text-[var(--tone-amber-fg)] space-y-1.5">
                        <span className="font-semibold block font-myanmar">အမှားဖြစ်လေ့ရှိသော အချက်:</span>
                        {g.commonMistakes.map((m, idx) => (
                          <p key={idx} className="leading-relaxed">• {m}</p>
                        ))}
                      </div>
                    )}
                  </PaperCard>
                ))}
              </div>

              {/* Matching Learner Trap Callout Card for Lesson Grammars */}
              {(() => {
                const matchingTraps = getMatchingMistakes(pack);
                if (matchingTraps.length === 0) return null;
                return (
                  <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[var(--tone-amber-fg)] font-bold text-xs font-myanmar">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>⚠️ သတိပြုရန် (Common Learner Trap / 言わない!)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setReferenceTab('mistakes');
                          setIsReferenceOpen(true);
                        }}
                        className="text-[11px] text-[var(--tone-amber-fg)] hover:underline font-mono flex items-center gap-1 cursor-pointer"
                      >
                        <span>All Traps</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-3">
                      {matchingTraps.slice(0, 2).map((m) => (
                        <div key={m.id} className="bg-card border border-[var(--tone-amber-border)] rounded-xl p-3.5 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold font-japanese text-[var(--tone-rose-fg)] bg-[var(--tone-rose-bg)] px-2 py-0.5 rounded border border-[var(--tone-rose-border)] line-through">
                              {m.incorrect}
                            </span>
                            <span className="text-xs font-bold font-japanese text-[var(--tone-emerald-fg)] bg-[var(--tone-emerald-bg)] px-2 py-0.5 rounded border border-[var(--tone-emerald-border)]">
                              {m.correct}
                            </span>
                          </div>
                          <p className="text-xs text-foreground font-myanmar leading-relaxed py-0.5">
                            {m.warningBurmese}
                          </p>
                          <p className="text-[11px] text-muted-foreground font-myanmar leading-relaxed py-0.5">
                            {m.detailedExplanationMy}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={() => setCurrentStage(5)}
                className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>နမူနာဝါကျများသို့ ဆက်သွားမည် →</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </PaperCard>
          )}

          {/* STAGE 5: EXAMPLE SENTENCES */}
          {currentStage === 5 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                    အဆင့် ၅ • နမူနာဝါကျများ (Sentences)
                  </StatusBadge>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
                    ဝါကျတွင်း လက်တွေ့အသုံးများ
                  </h2>
                </div>

                {pack.sentences.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    {activeSentenceIndex !== null && (
                      <StatusBadge
                        tone={isAutoPlayingSentences ? 'indigo' : 'neutral'}
                        size="xs"
                        className="font-mono"
                      >
                        {activeSentenceIndex + 1} / {pack.sentences.length}
                      </StatusBadge>
                    )}
                    <Button
                      variant={isAutoPlayingSentences ? 'danger' : 'primary'}
                      size="sm"
                      onClick={handleToggleSentenceAutoPlay}
                      leftIcon={
                        isAutoPlayingSentences ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )
                      }
                      aria-pressed={isAutoPlayingSentences}
                    >
                      {isAutoPlayingSentences ? 'Stop Auto-Play' : 'Play All (1x)'}
                    </Button>
                  </div>
                )}
              </div>

              {/* Blind Mode Notice in Stage 5 */}
              {blindListeningMode && !blindRevealed && (
                <div className="bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                  <div className="flex items-center gap-2 text-xs text-[var(--tone-indigo-fg)] font-myanmar leading-relaxed">
                    <span aria-hidden="true">🎧</span>
                    <span>Blind Listening Mode ဖွင့်ထားပါသည် — အသံအရင်နားထောင်ပြီးမှ စာသားကို ဖွင့်ကြည့်ပါ</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBlindRevealed(true)}
                    className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shrink-0 cursor-pointer transition font-myanmar shadow-2xs"
                  >
                    စာသားဖွင့်ကြည့်မည်
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {pack.sentences.map((s, idx) => {
                  const isActiveSentence = activeSentenceIndex === idx;
                  const isRowPlayingSingle =
                    isPlaying &&
                    !isShadowing3x &&
                    currentPlayingText === s.ja &&
                    (activeSentenceIndex === null || isActiveSentence);
                  const isRowLooping3x =
                    isShadowing3x &&
                    currentPlayingText === s.ja &&
                    (activeSentenceIndex === null || isActiveSentence);

                  return (
                    <div
                      key={s.id}
                      ref={(el) => {
                        sentenceRowRefs.current[idx] = el;
                      }}
                      data-active-sentence={isActiveSentence ? 'true' : 'false'}
                    >
                      <PaperCard
                        variant={isActiveSentence ? 'default' : 'subtle'}
                        radius="2xl"
                        padding="sm"
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-all ${
                          isActiveSentence
                            ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] ring-2 ring-indigo-500/20 shadow-sm'
                            : 'hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div
                          onClick={() => {
                            if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                          }}
                          className="space-y-1.5 min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-2">
                            <StatusBadge
                              tone={isActiveSentence ? 'indigo' : 'neutral'}
                              size="xs"
                              className="font-mono"
                            >
                              {`#${idx + 1}`}
                            </StatusBadge>
                          </div>
                          <div
                            onClick={(e) => {
                              if (maskState.hideKanji) {
                                e.stopPropagation();
                                toggleRevealItem(s.id, 'kanji');
                              }
                            }}
                            className={`text-base sm:text-lg font-japanese font-medium text-foreground leading-relaxed break-words transition duration-300 ${
                              (blindListeningMode && !blindRevealed) || (maskState.hideKanji && !revealedItems[s.id]?.kanji)
                                ? 'filter blur-md select-none cursor-pointer'
                                : ''
                            }`}
                            title={maskState.hideKanji && !revealedItems[s.id]?.kanji ? 'Tap to reveal sentence' : undefined}
                          >
                            {s.ja}
                          </div>
                          <div
                            onClick={(e) => {
                              if (maskState.hideBurmese) {
                                e.stopPropagation();
                                toggleRevealItem(s.id, 'burmese');
                              }
                            }}
                            className={`text-xs sm:text-sm text-foreground font-myanmar leading-relaxed py-0.5 transition duration-300 ${
                              (blindListeningMode && !blindRevealed) || (maskState.hideBurmese && !revealedItems[s.id]?.burmese)
                                ? 'filter blur-md select-none cursor-pointer'
                                : ''
                            }`}
                            title={maskState.hideBurmese && !revealedItems[s.id]?.burmese ? 'Tap to reveal Burmese' : undefined}
                          >
                            {s.translation.my || s.translationMy || s.translation.en}
                          </div>
                          {s.translation.en && (s.translation.my || s.translationMy) && (
                            <div className="text-[11px] text-muted-foreground leading-relaxed">{s.translation.en}</div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => {
                              stopSentenceAutoPlay(false);
                              if (isRowPlayingSingle) {
                                stop();
                              } else {
                                setActiveSentenceIndex(idx);
                                play(s.ja, s.audio);
                              }
                            }}
                            className={`p-2.5 rounded-xl transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              isRowPlayingSingle
                                ? 'bg-primary text-primary-foreground ring-2 ring-primary/40 shadow-xs animate-pulse'
                                : 'bg-card hover:bg-muted text-foreground border border-border'
                            }`}
                            aria-label="Play sentence audio"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>

                          {/* 3x Shadowing Loop Button */}
                          <button
                            type="button"
                            onClick={() => {
                              stopSentenceAutoPlay(false);
                              if (isRowLooping3x) {
                                stop();
                              } else {
                                setActiveSentenceIndex(idx);
                                play3xShadowingLoop(s.ja, s.audio);
                              }
                            }}
                            className={`px-2.5 py-2 rounded-xl text-xs font-medium border flex items-center gap-1 transition cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              isRowLooping3x
                                ? 'bg-warning text-warning-foreground border-warning shadow-2xs animate-pulse'
                                : 'bg-[var(--tone-amber-bg)] hover:brightness-95 text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
                            }`}
                            aria-label="3x Shadowing Loop"
                            title="Replay 3 times with 1.5s pause for vocal shadowing practice"
                          >
                            <span aria-hidden="true">🔁</span>
                            <span className="text-[11px]">
                              {isRowLooping3x
                                ? `3x (${shadowing3xIteration}/3)`
                                : '3x Loop'}
                            </span>
                          </button>
                        </div>
                      </PaperCard>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentStage(6)}
                className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>လမ်းညွှန်လေ့ကျင့်ခန်း စတင်မည် →</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </PaperCard>
          )}

          {/* STAGE 8: INTERACTIVE DOKKAI (READING COMPREHENSION) WORKBENCH */}
          {currentStage === 8 && (
            <div className="space-y-4">
              <DokkaiReaderWorkbench
                passage={dokkaiPassage}
                availablePassages={dokkaiAvailablePassages}
                embeddedMode={true}
                onComplete={handleDokkaiComplete}
              />
              <div className="flex justify-between items-center px-1">
                <button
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
                  onClick={() => {
                    setCurrentStage(9);
                    setExerciseIndex(0);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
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
                  <h2 className="text-base sm:text-lg font-bold text-foreground font-myanmar">
                    မေးခွန်း {exerciseIndex + 1}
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
                <PaperCard variant="subtle" radius="2xl" padding="md" className="text-center space-y-3 mb-4">
                  <span className="text-[11px] text-muted-foreground uppercase font-mono block">
                    စကားပြောခန်း: {pack.listening.titleMy || pack.listening.title}
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (isPlaying && currentPlayingText === pack.listening.transcript) {
                          stop();
                        } else {
                          play(pack.listening.transcript, pack.listening.audio);
                        }
                      }}
                      className={`px-6 py-3 rounded-2xl text-primary-foreground text-xs font-semibold inline-flex items-center gap-2 transition shadow-2xs cursor-pointer font-myanmar ${
                        isPlaying && currentPlayingText === pack.listening.transcript
                          ? 'bg-primary ring-4 ring-primary/30 animate-pulse'
                          : 'bg-primary hover:bg-primary/90'
                      }`}
                      title="စကားပြောအသံ ဖွင့်မည် [Space]"
                    >
                      <Headphones className="w-4 h-4" />
                      <span>
                        {isPlaying && currentPlayingText === pack.listening.transcript
                          ? 'စကားပြောအသံ ဖွင့်နေသည်...'
                          : 'စကားပြောအသံ ဖွင့်မည်'}
                      </span>
                      <kbd className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                        Space
                      </kbd>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isShadowing3x && currentPlayingText === pack.listening.transcript) {
                          stop();
                        } else {
                          play3xShadowingLoop(pack.listening.transcript, pack.listening.audio);
                        }
                      }}
                      className={`px-4 py-3 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 transition shadow-2xs cursor-pointer border font-myanmar ${
                        isShadowing3x && currentPlayingText === pack.listening.transcript
                          ? 'bg-warning text-warning-foreground border-warning ring-4 ring-warning/30 animate-pulse'
                          : 'bg-[var(--tone-amber-bg)] hover:brightness-95 text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
                      }`}
                      title="🔁 3x Shadowing Loop (1.5-second pause between repetitions)"
                    >
                      <span aria-hidden="true">🔁</span>
                      <span>
                        {isShadowing3x && currentPlayingText === pack.listening.transcript
                          ? `3x Loop (${shadowing3xIteration}/3)`
                          : '🔁 3x Shadowing Loop'}
                      </span>
                    </button>
                  </div>
                  {hasAnsweredListening && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 pt-3 border-t border-border text-left text-xs font-japanese text-foreground whitespace-pre-line bg-card p-4 rounded-xl border shadow-2xs leading-relaxed"
                    >
                      <span className="text-[10px] text-muted-foreground uppercase font-mono block mb-1 font-sans">
                        စကားပြောစာသား (ဖွင့်ပြထားသည်):
                      </span>
                      {pack.listening.transcript}
                    </motion.div>
                  )}
                </PaperCard>
              )}

              {/* Question Box */}
              {(() => {
                const q = getCurrentQuestion();
                if (!q) {
                  return (
                    <div className="text-center py-8 space-y-3">
                      <p className="text-muted-foreground text-xs font-myanmar leading-relaxed">
                        အဆင့်ပြီးဆုံးပါပြီ — နောက်ထပ်မေးခွန်း မရှိတော့ပါ။
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-2xs font-myanmar"
                      >
                        နောက်တစ်ဆင့်သို့ ဆက်သွားမည် →
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    <div className="text-base font-semibold text-foreground flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <span className="leading-relaxed font-myanmar block py-0.5">
                          {q.promptMy || q.questionMy || q.prompt}
                        </span>
                        {q.promptMy && q.prompt !== q.promptMy && (
                          <span className="text-xs sm:text-sm text-muted-foreground font-japanese block leading-relaxed">
                            {q.prompt}
                          </span>
                        )}
                      </div>
                      {q.audio && (
                        <button
                          type="button"
                          onClick={() => {
                            const hasJaInPrompt = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(q.prompt);
                            const targetText = hasJaInPrompt
                              ? q.prompt
                              : (q.explanation && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(q.explanation)
                                  ? q.explanation
                                  : (q.choices?.find((c) => /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(c)) || q.prompt));

                            if (isPlaying && currentPlayingText === targetText) {
                              stop();
                            } else {
                              play(targetText, q.audio);
                            }
                          }}
                          className={`p-2 rounded-xl transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
                            isPlaying && (currentPlayingText === q.prompt || (q.explanation && currentPlayingText === q.explanation))
                              ? 'bg-primary text-primary-foreground ring-2 ring-primary/40 shadow-xs animate-pulse'
                              : 'bg-card hover:bg-muted border border-border text-foreground shadow-2xs'
                          }`}
                          title="Play question audio [Space]"
                        >
                          <Volume2 className="w-4 h-4" />
                          <kbd className="text-[10px] px-1 rounded bg-muted border border-border font-mono text-muted-foreground">
                            {getDisplayBadge('PLAY_AUDIO')}
                          </kbd>
                        </button>
                      )}
                    </div>

                    {/* Multiple choice options (2×2 tactile tiles) */}
                    {q.choices && q.choices.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                        {assessmentSession.getOptions(q).map((opt, i) => {
                          const isSelected = selectedOption?.id === opt.id;
                          const isCorrectTile = Boolean(
                            feedback && (opt.text === q.answer || (isSelected && feedback.isCorrect))
                          );
                          const isWrongSelectedTile = Boolean(
                            feedback && isSelected && !feedback.isCorrect
                          );

                          let tileClass =
                            'bg-card border-border border-b-[var(--border-strong)] text-foreground hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] shadow-2xs';
                          if (isCorrectTile) {
                            tileClass =
                              'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] border-b-emerald-600 text-[var(--tone-emerald-fg)] ring-1 ring-emerald-500/25 shadow-2xs';
                          } else if (isWrongSelectedTile) {
                            tileClass =
                              'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] border-b-rose-600 text-[var(--tone-rose-fg)] shadow-2xs';
                          } else if (feedback) {
                            tileClass =
                              'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
                          } else if (isSelected) {
                            tileClass =
                              'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-indigo-600 text-[var(--tone-indigo-fg)] ring-1 ring-indigo-500/30 shadow-xs';
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => !feedback && setSelectedOption(opt)}
                              disabled={Boolean(feedback)}
                              className={`min-h-[72px] sm:min-h-[80px] p-3.5 sm:p-4 rounded-2xl border border-b-[3px] text-left text-xs font-medium transition-all flex items-center justify-between gap-2 cursor-pointer active:translate-y-[1px] active:border-b-2 disabled:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tileClass}`}
                            >
                              <span className="flex items-center min-w-0">
                                <kbd
                                  className={`w-6 h-6 rounded-lg border text-[11px] flex items-center justify-center mr-2.5 font-mono font-bold shrink-0 ${
                                    isSelected && !feedback
                                      ? 'bg-indigo-600 border-indigo-600 text-white'
                                      : isCorrectTile
                                      ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                                      : isWrongSelectedTile
                                      ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                                      : 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                                  }`}
                                >
                                  {i + 1}
                                </kbd>
                                <span className="font-japanese text-sm leading-relaxed break-words">
                                  {opt.text}
                                </span>
                              </span>
                              {isCorrectTile && <Check className="w-4 h-4 shrink-0" />}
                              {isWrongSelectedTile && <X className="w-4 h-4 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      /* Typed Recall input with romaji -> kana assistance */
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={userTypedInput}
                          onChange={(e) => setUserTypedInput(e.target.value)}
                          placeholder="ဂျပန်ဘာသာဖြင့် ရိုက်ထည့်ပါ (Romaji ရိုက်လျှင် Kana သို့ ပြောင်းလဲပေးပါမည်)..."
                          disabled={Boolean(feedback)}
                          autoFocus
                          className="w-full bg-[var(--surface-subtle)] border border-border rounded-2xl px-4 py-3.5 text-sm text-foreground font-japanese focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary shadow-2xs"
                        />
                        <span className="text-[10px] text-muted-foreground block font-myanmar leading-relaxed">
                          အကြံပြုချက်: Romaji တိုက်ရိုက်ရိုက်နိုင်ပါသည် (ဥပမာ &quot;watashi&quot; -&gt; &quot;わたし&quot;)။
                        </span>
                      </div>
                    )}

                    {/* Hint option if guided practice */}
                    {currentStage === 6 && !usedHint && !feedback && (
                      <button
                        type="button"
                        onClick={() => setUsedHint(true)}
                        className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition cursor-pointer font-myanmar"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>အရိပ်အမြွက် ကြည့်မည် (အမှတ်လျော့နိုင်ပါသည်)</span>
                      </button>
                    )}
                    {usedHint && (q.hintMy || q.hint || q.explanationMy) && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-xs text-[var(--tone-amber-fg)] bg-[var(--tone-amber-bg)] p-3.5 rounded-xl border border-[var(--tone-amber-border)] font-myanmar leading-relaxed"
                      >
                        {q.hintMy || (q.hint ? `အရိပ်အမြွက်: ${q.hint}` : q.explanationMy || q.explanation)}
                      </motion.div>
                    )}

                    {/* Matching Learner Trap Warning Card (言わない!) */}
                    {(() => {
                      const matchingTrap = getMatchingMistakeForQuestion(q);
                      if (!matchingTrap) return null;
                      return (
                        <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-3.5 space-y-1.5 text-xs font-myanmar">
                          <div className="flex items-center justify-between text-[var(--tone-amber-fg)] font-bold">
                            <span className="flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>⚠️ သတိပြုရန် (Common Learner Trap / 言わない!)</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setReferenceTab('mistakes');
                                setIsReferenceOpen(true);
                              }}
                              className="text-[11px] text-[var(--tone-amber-fg)] hover:underline font-mono flex items-center gap-0.5 cursor-pointer"
                            >
                              <span>Rule</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="text-foreground font-medium leading-relaxed py-0.5">
                            {matchingTrap.warningBurmese}
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed py-0.5">
                            {matchingTrap.detailedExplanationMy}
                          </p>
                        </div>
                      );
                    })()}

                    {/* Submit / Docked Full-Width Feedback Bar */}
                    <AnimatePresence mode="wait">
                      {!feedback ? (
                        <div key="check-cta" className="pt-2">
                          <button
                            type="button"
                            onClick={handleCheckAnswer}
                            disabled={q.choices && q.choices.length > 0 ? !selectedOption : !userTypedInput.trim()}
                            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-xs tracking-wide transition border-b-[3px] border-indigo-800 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer font-myanmar flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span>အဖြေစစ်ဆေးမည် (Check)</span>
                            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-white">
                              {getDisplayBadge('SUBMIT_ANSWER')}
                            </kbd>
                          </button>
                        </div>
                      ) : (
                        <motion.div
                          key="docked-feedback-bar"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`-mx-6 -mb-6 sm:-mx-8 sm:-mb-8 mt-4 px-6 sm:px-8 py-4 sm:py-5 border-t rounded-b-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            feedback.isCorrect
                              ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                              : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                          }`}
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="font-bold flex items-center gap-2 text-sm font-myanmar">
                              {feedback.isCorrect ? (
                                <>
                                  <Check className="w-4 h-4 shrink-0" />
                                  <span>အဖြေမှန် (Correct!)</span>
                                </>
                              ) : (
                                <>
                                  <X className="w-4 h-4 shrink-0" />
                                  <span>အဖြေမှား (အဖြေမှန်: {q.answer})</span>
                                </>
                              )}
                            </div>
                            <p className="text-xs leading-relaxed font-myanmar py-0.5 text-foreground">
                              {q.explanationMy || feedback.explanation}
                            </p>
                          </div>

                          <Button
                            type="button"
                            variant={feedback.isCorrect ? 'primary' : 'urgent'}
                            size="md"
                            onClick={handleNextQuestion}
                            className="shrink-0 w-full sm:w-auto font-myanmar"
                          >
                            <span>နောက်မေးခွန်းသို့ (Next) →</span>
                            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-white">
                              {getDisplayBadge('NEXT_ITEM')}
                            </kbd>
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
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
              onProceed={() => setCurrentStage(11)}
            />
          )}

          {/* STAGE 12: SRS CARD CREATION */}
          {currentStage === 12 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6 text-center font-myanmar">
              <div className="w-20 h-20 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] mx-auto flex items-center justify-center text-[var(--tone-indigo-fg)] shadow-2xs">
                <Layers className="w-10 h-10" />
              </div>

              <div className="space-y-2.5">
                <StatusBadge tone="indigo" size="sm" uppercase className="font-mono font-semibold">
                  အဆင့် ၁၂ • SRS စနစ်သို့ ထည့်သွင်းခြင်း
                </StatusBadge>
                <h2 className="text-2xl font-bold text-foreground tracking-tight">
                  SRS ကတ်များ ထုတ်ယူခြင်း
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed py-0.5">
                  ရေရှည်မှတ်မိစေရန်အတွက် ဝေါဟာရနှင့် ခန်ဂျီတစ်ခုချင်းစီကို မှတ်မိစစ်ဆေးခြင်း၊ ရိုက်ထည့်ဖြေဆိုခြင်း နှင့် အသံထွက်ဖတ်ရှုခြင်း SRS ကတ်များအဖြစ် အလိုအလျောက် ခွဲခြမ်းထည့်သွင်းပေးမည် ဖြစ်ပါသည်။
                </p>
              </div>

              <button
                type="button"
                onClick={generateLessonCards}
                className="px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition shadow-2xs inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>SRS ကတ်များ ထုတ်ယူပြီး စာမေးပွဲ စတင်မည် →</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </PaperCard>
          )}

          {/* STAGE 14: REMEDIATION / OUTCOME */}
          {currentStage === 14 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent={lastTestResult?.passed ? 'emerald' : 'amber'} className="space-y-6 font-myanmar">
              <div className="text-center space-y-2.5">
                <div
                  className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-2xs border ${
                    lastTestResult?.passed
                      ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
                      : 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
                  }`}
                >
                  <Award className="w-10 h-10" />
                </div>

                <h2 className="text-2xl font-bold text-foreground tracking-tight leading-snug">
                  {lastTestResult?.passed
                    ? `${pack.titleMyanmar || pack.title} အောင်မြင်ပါပြီ!`
                    : 'စာမေးပွဲ ပြီးဆုံးပါပြီ — အားနည်းချက်များကို ပြန်လည်လေ့လာပါ'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed py-0.5">
                  {lastTestResult?.summary}
                </p>
              </div>

              {/* Score breakdown across all 5 skills */}
              <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-2.5">
                <span className="text-xs uppercase font-semibold text-muted-foreground block mb-2 font-mono">
                  ဘာသာရပ်စွမ်းရည် ၅ မျိုး ရလဒ်ခွဲခြမ်းစိတ်ဖြာချက်
                </span>
                {(['vocab', 'kanji', 'grammar', 'reading', 'listening'] as QuestionSkill[]).map((skill) => {
                  const data = testScores[skill];
                  const pct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
                  const threshold = skill === 'vocab' ? 90 : skill === 'reading' || skill === 'listening' ? 80 : 85;
                  const passed = pct >= threshold;

                  const skillLabelMap: Record<QuestionSkill, string> = {
                    vocab: 'ဝေါဟာရ (Vocab)',
                    kanji: 'ခန်ဂျီ (Kanji)',
                    grammar: 'သဒ္ဒါ (Grammar)',
                    reading: 'စာဖတ် (Reading)',
                    listening: 'နားထောင် (Listening)'
                  };

                  return (
                    <div
                      key={skill}
                      className="flex items-center justify-between text-xs py-2 border-b border-border last:border-0"
                    >
                      <span className="text-foreground font-medium">{skillLabelMap[skill]}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground font-mono text-xs tabular-nums">
                          {data.correct}/{data.total} ({pct}%)
                        </span>
                        <StatusBadge
                          tone={passed ? 'emerald' : 'rose'}
                          size="xs"
                          className="font-bold font-mono"
                        >
                          {passed ? 'အောင်မြင် (PASS)' : `ကျရှုံး (< ${threshold}%)`}
                        </StatusBadge>
                      </div>
                    </div>
                  );
                })}
              </PaperCard>

              {/* Review of incorrect test questions */}
              {testIncorrectQuestions.length > 0 && (
                <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-3 text-left">
                  <span className="text-xs uppercase font-semibold text-[var(--tone-rose-fg)] block font-mono">
                    ပြန်လည်သုံးသပ်ရမည့် မေးခွန်းများ ({testIncorrectQuestions.length})
                  </span>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {testIncorrectQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        className="border-b border-border pb-2.5 last:border-0 text-xs space-y-1"
                      >
                        <p className="text-foreground font-medium font-japanese leading-relaxed">{q.promptMy || q.questionMy || q.prompt}</p>
                        <p className="text-[var(--tone-rose-fg)] text-[11px]">အဖြေမှန်: {q.answer}</p>
                        {(q.explanationMy || q.explanation) && (
                          <p className="text-muted-foreground text-[11px] leading-relaxed">{q.explanationMy || q.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </PaperCard>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {!lastTestResult?.passed && (
                  <button
                    type="button"
                    onClick={() => {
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
                    className="flex-1 py-3.5 rounded-2xl bg-warning hover:brightness-95 text-warning-foreground font-semibold text-xs tracking-wide transition shadow-2xs cursor-pointer"
                  >
                    🔄 မေးခွန်းအသစ်များဖြင့် ပြန်လည်ဖြေဆိုမည်
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCurrentStage(15)}
                  className="flex-1 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs tracking-wide transition shadow-2xs cursor-pointer"
                >
                  အဆင့် ၁၅ တိုးတက်မှုရလဒ် ကြည့်မည် →
                </button>
              </div>
            </PaperCard>
          )}

          {/* STAGE 15: PROGRESS UPDATE */}
          {currentStage === 15 && (
            <PaperCard variant="default" radius="3xl" padding="lg" accent="emerald" className="text-center space-y-6 font-myanmar">
              <div className="w-20 h-20 rounded-full bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] mx-auto flex items-center justify-center text-[var(--tone-emerald-fg)] shadow-2xs">
                <Check className="w-10 h-10" />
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
        </motion.div>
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
    </PageContainer>
  );
};
