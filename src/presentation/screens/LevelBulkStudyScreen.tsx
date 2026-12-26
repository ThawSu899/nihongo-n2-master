import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Search,
  X,
  BookOpen,
  Sparkles,
  Layers,
  Trophy,
  Star,
} from 'lucide-react';
import { Vocabulary } from '../../domain/models/types';
import { ContentLoader } from '../../data/content/content-loader';
import { quarantineCard } from '../../domain/fsrs/quarantine-engine';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { KanjiCardItem, extractKanjiForLevel } from '../../domain/curriculum/kanji-extractor';
import { KanjiDetailModal } from '../components/KanjiDetailModal';
import { StarScrambleTrainer } from '../components/StarScrambleTrainer';
import { LevelBulkKanjiSection } from '../components/LevelBulkKanjiSection';
import { LevelBulkVocabSection } from '../components/LevelBulkVocabSection';
import {
  ActiveRecallMaskingBar,
  ActiveRecallMaskState,
  loadSavedMaskState,
  saveMaskState,
  cycleActiveRecallMask,
} from '../components/ActiveRecallMaskingBar';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { selectUnmasteredSprintItems } from '../../services/bulk-sprint';
import { enqueueBulkKanjiToSrs, enqueueBulkVocabToSrs } from '../../services/bulk-study-backup';
import { useAppSessionOptional, LevelDecksFilterState } from '../context/AppSessionContext';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import vocabSupplementsJson from '../../../content/supplements/vocab-supplements.json';
import kanjiSupplementsJson from '../../../content/supplements/kanji-supplements.json';

export const SUPPLEMENT_VOCABULARIES: Vocabulary[] = (
  (vocabSupplementsJson as { vocabularies?: Vocabulary[] }).vocabularies ?? []
);

export const SUPPLEMENT_KANJIS: KanjiCardItem[] = (
  (kanjiSupplementsJson as { kanjis?: KanjiCardItem[] }).kanjis ?? []
);

export function mergeSupplementVocabForLevel(loaded: Vocabulary[], level: JLPTLevel): Vocabulary[] {
  const seenJa = new Set(loaded.map((v) => v.ja.trim()));
  const extras = SUPPLEMENT_VOCABULARIES.filter(
    (v) => v.level === level && !seenJa.has(v.ja.trim())
  );
  return extras.length > 0 ? [...loaded, ...extras] : loaded;
}

export function mergeSupplementKanjiForLevel(loaded: KanjiCardItem[], level: JLPTLevel): KanjiCardItem[] {
  const seenLiterals = new Set(loaded.map((k) => k.literal.trim()));
  const extras = SUPPLEMENT_KANJIS.filter(
    (k) => k.jlptLevel === level && !seenLiterals.has(k.literal.trim())
  );
  return extras.length > 0 ? [...loaded, ...extras] : loaded;
}

export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2';
export type StudyMode = 'list' | 'drill' | 'quiz';
export type BulkTab = 'vocab' | 'kanji';
export type KanjiViewMode = 'grid' | 'flashcard' | 'quiz';
export type KanjiFilter = 'all' | 'unmastered' | 'mastered';
export type KanjiSort = 'default' | 'strokes_asc' | 'strokes_desc';

export interface QuizQuestion {
  vocab: Vocabulary;
  correctAnswer: string;
  options: string[];
}

export interface KanjiQuizQuestion {
  kanji: KanjiCardItem;
  type: 'kanji_to_reading' | 'kanji_to_meaning' | 'meaning_to_kanji';
  prompt: string;
  promptSub?: string;
  correctAnswer: string;
  options: string[];
}

interface LevelBulkStudyScreenProps {
  onBack: () => void;
  className?: string;
  initialLevel?: JLPTLevel;
  initialTab?: BulkTab;
}

const JLPT_LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];
const PAGE_SIZE = 60;

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatKanjiReadings(k: KanjiCardItem): string {
  const parts: string[] = [];
  if (k.onyomi && k.onyomi.length > 0) {
    parts.push(`音: ${k.onyomi.join('、')}`);
  }
  if (k.kunyomi && k.kunyomi.length > 0) {
    parts.push(`訓: ${k.kunyomi.join('、')}`);
  }
  return parts.length > 0 ? parts.join(' | ') : '—';
}

export function generateKanjiQuizSession(
  kanjiPool: KanjiCardItem[],
  questionCount = 10
): KanjiQuizQuestion[] {
  if (!Array.isArray(kanjiPool) || kanjiPool.length === 0) return [];

  const validPool = kanjiPool.filter(
    (k) => k.literal && k.meaningBurmese && (k.onyomi.length > 0 || k.kunyomi.length > 0)
  );
  if (validPool.length === 0) return [];

  const shuffledPool = shuffleArray(validPool);
  const selected = shuffledPool.slice(0, Math.min(questionCount, shuffledPool.length));

  const types: ('kanji_to_reading' | 'kanji_to_meaning' | 'meaning_to_kanji')[] = [
    'kanji_to_reading',
    'kanji_to_meaning',
    'meaning_to_kanji',
  ];

  return selected.map((k, idx) => {
    const qType = types[idx % types.length];

    if (qType === 'kanji_to_reading') {
      const correctAnswer = formatKanjiReadings(k);
      const otherReadings = validPool
        .filter((other) => other.literal !== k.literal)
        .map((other) => formatKanjiReadings(other))
        .filter((r) => r !== correctAnswer && r !== '—');
      const uniqueDistractors = Array.from(new Set(otherReadings));
      const distractors = shuffleArray(uniqueDistractors).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(`音: カン${distractors.length + 1}`);
      }
      const options = shuffleArray([correctAnswer, ...distractors]);
      return {
        kanji: k,
        type: qType,
        prompt: k.literal,
        promptSub: 'မှန်ကန်သော အသံထွက် (Reading) ကို ရွေးချယ်ပါ',
        correctAnswer,
        options,
      };
    } else if (qType === 'kanji_to_meaning') {
      const correctAnswer = k.meaningBurmese;
      const otherMeanings = validPool
        .filter((other) => other.literal !== k.literal && other.meaningBurmese !== correctAnswer)
        .map((other) => other.meaningBurmese);
      const uniqueDistractors = Array.from(new Set(otherMeanings));
      const distractors = shuffleArray(uniqueDistractors).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(`အဓိပ္ပာယ် နမူနာ ${distractors.length + 1}`);
      }
      const options = shuffleArray([correctAnswer, ...distractors]);
      return {
        kanji: k,
        type: qType,
        prompt: k.literal,
        promptSub: 'မှန်ကန်သော မြန်မာအဓိပ္ပာယ် (Meaning) ကို ရွေးချယ်ပါ',
        correctAnswer,
        options,
      };
    } else {
      // meaning_to_kanji
      const readings = formatKanjiReadings(k);
      const correctAnswer = k.literal;
      const otherLiterals = validPool
        .filter((other) => other.literal !== k.literal)
        .map((other) => other.literal);
      const uniqueDistractors = Array.from(new Set(otherLiterals));
      const distractors = shuffleArray(uniqueDistractors).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(String.fromCharCode(0x4e00 + distractors.length));
      }
      const options = shuffleArray([correctAnswer, ...distractors]);
      return {
        kanji: k,
        type: qType,
        prompt: k.meaningBurmese,
        promptSub: `အသံထွက်: ${readings} • သက်ဆိုင်ရာ ခန်းဂျီးစာလုံးကို ရွေးပါ`,
        correctAnswer,
        options,
      };
    }
  });
}

export function getBurmeseMeaning(v: Vocabulary): string {
  return (
    v.meaningMyanmar ||
    v.meaningMy ||
    v.my ||
    (v as any).meaningBurmese ||
    v.myanmar ||
    v.en ||
    ''
  );
}

export function generateQuizSession(vocabPool: Vocabulary[], questionCount = 10): QuizQuestion[] {
  if (!Array.isArray(vocabPool) || vocabPool.length === 0) return [];

  const validPool = vocabPool.filter((v) => getBurmeseMeaning(v).trim().length > 0);
  if (validPool.length === 0) return [];

  const shuffledPool = shuffleArray(validPool);
  const selectedVocab = shuffledPool.slice(0, Math.min(questionCount, shuffledPool.length));
  const allMeanings = Array.from(new Set(validPool.map((v) => getBurmeseMeaning(v))));

  return selectedVocab.map((vocab) => {
    const correctAnswer = getBurmeseMeaning(vocab);
    const distractors = shuffleArray(allMeanings.filter((m) => m !== correctAnswer)).slice(0, 3);
    const options = shuffleArray([correctAnswer, ...distractors]);

    return {
      vocab,
      correctAnswer,
      options,
    };
  });
}

export const LevelBulkStudyScreen: React.FC<LevelBulkStudyScreenProps> = ({
  onBack,
  className = '',
  initialLevel = 'N5',
  initialTab = 'vocab',
}) => {
  const appSession = useAppSessionOptional();
  const [localSelectedLevel, setLocalSelectedLevel] = useState<JLPTLevel>(initialLevel);
  const [localStudyMode, setLocalStudyMode] = useState<StudyMode>('list');
  const [localSearchQuery, setLocalSearchQuery] = useState<string>('');

  const updateFilter = useCallback(
    <K extends keyof LevelDecksFilterState>(
      key: K,
      value: LevelDecksFilterState[K] | ((prev: LevelDecksFilterState[K]) => LevelDecksFilterState[K])
    ) => {
      if (!appSession) return;
      appSession.setLevelDecksFilter((prev) => ({
        ...prev,
        [key]:
          typeof value === 'function'
            ? (value as (p: LevelDecksFilterState[K]) => LevelDecksFilterState[K])(prev[key])
            : value,
      }));
    },
    [appSession]
  );

  const selectedLevel = appSession ? appSession.levelDecksFilter.selectedLevel : localSelectedLevel;
  const setSelectedLevel = useCallback(
    (next: JLPTLevel | ((prev: JLPTLevel) => JLPTLevel)) => {
      if (appSession) updateFilter('selectedLevel', next);
      else setLocalSelectedLevel(next);
    },
    [appSession, updateFilter]
  );

  const studyMode = appSession ? appSession.levelDecksFilter.studyMode : localStudyMode;
  const setStudyMode = useCallback(
    (next: StudyMode | ((prev: StudyMode) => StudyMode)) => {
      if (appSession) updateFilter('studyMode', next);
      else setLocalStudyMode(next);
    },
    [appSession, updateFilter]
  );

  const searchQuery = appSession ? appSession.levelDecksFilter.searchQuery : localSearchQuery;
  const setSearchQuery = useCallback(
    (next: string | ((prev: string) => string)) => {
      if (appSession) updateFilter('searchQuery', next);
      else setLocalSearchQuery(next);
    },
    [appSession, updateFilter]
  );

  const [words, setWords] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [displayCount, setDisplayCount] = useState<number>(PAGE_SIZE);

  // Flashcard Drill State
  const [drillIndex, setDrillIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [drillDeck, setDrillDeck] = useState<Vocabulary[]>([]);

  // Quick Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizCurrentIndex, setQuizCurrentIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<string | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);
  const [isQuizCompleted, setIsQuizCompleted] = useState<boolean>(false);

  // Kanji Deck State
  const [localBulkTab, setLocalBulkTab] = useState<BulkTab>(initialTab);
  const bulkTab = appSession ? appSession.levelDecksFilter.bulkTab : localBulkTab;
  const setBulkTab = useCallback(
    (next: BulkTab | ((prev: BulkTab) => BulkTab)) => {
      if (appSession) updateFilter('bulkTab', next);
      else setLocalBulkTab(next);
    },
    [appSession, updateFilter]
  );

  const [kanjiList, setKanjiList] = useState<KanjiCardItem[]>([]);
  const [kanjiLoading, setKanjiLoading] = useState<boolean>(true);
  const [selectedKanji, setSelectedKanji] = useState<KanjiCardItem | null>(null);
  const [localKanjiSearchQuery, setLocalKanjiSearchQuery] = useState<string>('');
  const kanjiSearchQuery = appSession
    ? appSession.levelDecksFilter.kanjiSearchQuery
    : localKanjiSearchQuery;
  const setKanjiSearchQuery = useCallback(
    (next: string | ((prev: string) => string)) => {
      if (appSession) updateFilter('kanjiSearchQuery', next);
      else setLocalKanjiSearchQuery(next);
    },
    [appSession, updateFilter]
  );

  // Kanji Modes, Filtering & Mastery State
  const [localKanjiViewMode, setLocalKanjiViewMode] = useState<KanjiViewMode>('grid');
  const [localKanjiFilter, setLocalKanjiFilter] = useState<KanjiFilter>('all');
  const [localSelectedLessonFilter, setLocalSelectedLessonFilter] = useState<string>('all');

  const kanjiViewMode = appSession ? appSession.levelDecksFilter.kanjiViewMode : localKanjiViewMode;
  const setKanjiViewMode = useCallback(
    (next: KanjiViewMode | ((prev: KanjiViewMode) => KanjiViewMode)) => {
      if (appSession) updateFilter('kanjiViewMode', next);
      else setLocalKanjiViewMode(next);
    },
    [appSession, updateFilter]
  );

  const kanjiFilter = appSession ? appSession.levelDecksFilter.kanjiFilter : localKanjiFilter;
  const setKanjiFilter = useCallback(
    (next: KanjiFilter | ((prev: KanjiFilter) => KanjiFilter)) => {
      if (appSession) updateFilter('kanjiFilter', next);
      else setLocalKanjiFilter(next);
    },
    [appSession, updateFilter]
  );

  const selectedLessonFilter = appSession
    ? appSession.levelDecksFilter.selectedLessonFilter
    : localSelectedLessonFilter;
  const setSelectedLessonFilter = useCallback(
    (next: string | ((prev: string) => string)) => {
      if (appSession) updateFilter('selectedLessonFilter', next);
      else setLocalSelectedLessonFilter(next);
    },
    [appSession, updateFilter]
  );

  const [kanjiSort, setKanjiSort] = useState<KanjiSort>('default');
  const [isStarScrambleOpen, setIsStarScrambleOpen] = useState<boolean>(false);

  const [masteredKanji, setMasteredKanji] = useState<Set<string>>(() => {
    const startLvl = appSession ? appSession.levelDecksFilter.selectedLevel : initialLevel;
    try {
      const saved =
        typeof window !== 'undefined'
          ? localStorage.getItem(`nihongo_mastered_kanji_${startLvl}`)
          : null;
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Keep in sync with selectedLevel
  useEffect(() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? localStorage.getItem(`nihongo_mastered_kanji_${selectedLevel}`)
          : null;
      setMasteredKanji(saved ? new Set(JSON.parse(saved)) : new Set());
    } catch {
      setMasteredKanji(new Set());
    }
  }, [selectedLevel]);

  // Flashcard Drill State for Kanji
  const [kanjiDrillIndex, setKanjiDrillIndex] = useState<number>(0);
  const [isKanjiRevealed, setIsKanjiRevealed] = useState<boolean>(false);
  const [isKanjiShuffled, setIsKanjiShuffled] = useState<boolean>(false);
  const [kanjiDrillDeck, setKanjiDrillDeck] = useState<KanjiCardItem[]>([]);

  // Kanji Quiz State
  const [kanjiQuizQuestions, setKanjiQuizQuestions] = useState<KanjiQuizQuestion[]>([]);
  const [kanjiQuizCurrentIndex, setKanjiQuizCurrentIndex] = useState<number>(0);
  const [kanjiQuizScore, setKanjiQuizScore] = useState<number>(0);
  const [kanjiQuizSelectedOption, setKanjiQuizSelectedOption] = useState<string | null>(null);
  const [isKanjiQuizSubmitted, setIsKanjiQuizSubmitted] = useState<boolean>(false);
  const [isKanjiQuizCompleted, setIsKanjiQuizCompleted] = useState<boolean>(false);
  const [missedKanjiList, setMissedKanjiList] = useState<KanjiCardItem[]>([]);

  // Quarantine Feedback Toast
  const [toastMessage, setToastMessage] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const { play, stop, isPlaying, currentPlayingText } = useAudioPlayer();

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

  // Load and aggregate vocabulary across all lesson packs for selectedLevel
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setDisplayCount(PAGE_SIZE);

    ContentLoader.getVocabularyForLevel(selectedLevel)
      .then((loadedWords) => {
        if (!isCancelled) {
          setWords(mergeSupplementVocabForLevel(loadedWords, selectedLevel));
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(`[LevelBulkStudyScreen] Failed to load words for ${selectedLevel}:`, err);
        if (!isCancelled) {
          setWords([]);
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedLevel]);

  // Search filtering by Kanji, Kana, English, or Burmese
  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return words;

    return words.filter((v) => {
      const ja = (v.ja || '').toLowerCase();
      const kana = (v.kana || '').toLowerCase();
      const en = (v.en || '').toLowerCase();
      const burmese = getBurmeseMeaning(v).toLowerCase();

      return ja.includes(q) || kana.includes(q) || en.includes(q) || burmese.includes(q);
    });
  }, [words, searchQuery]);

  // Load and aggregate Kanji across all lesson packs for selectedLevel
  useEffect(() => {
    let isCancelled = false;
    setKanjiLoading(true);

    extractKanjiForLevel(selectedLevel)
      .then((loaded) => {
        if (!isCancelled) {
          setKanjiList(mergeSupplementKanjiForLevel(loaded, selectedLevel));
          setKanjiLoading(false);
        }
      })
      .catch((err) => {
        console.error(`[LevelBulkStudyScreen] Failed to load kanji for ${selectedLevel}:`, err);
        if (!isCancelled) {
          setKanjiList([]);
          setKanjiLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedLevel]);

  // Available lessons from kanjiList
  const availableLessons = useMemo(() => {
    const set = new Set<string>();
    for (const k of kanjiList) {
      if (k.lessonId) set.add(k.lessonId);
    }
    return Array.from(set).sort();
  }, [kanjiList]);

  // Search, Filter & Sort for Kanji
  const filteredKanji = useMemo(() => {
    let result = kanjiList;

    // 1. Search filtering (supports Literal, Onyomi, Kunyomi, Burmese, English, and compound examples)
    const q = kanjiSearchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((k) => {
        const literal = (k.literal || '').toLowerCase();
        const onyomi = (k.onyomi || []).join(' ').toLowerCase();
        const kunyomi = (k.kunyomi || []).join(' ').toLowerCase();
        const burmese = (k.meaningBurmese || '').toLowerCase();
        const en = (k.meaningEn || '').toLowerCase();
        const inExamples = (k.examples || []).some(
          (ex) =>
            ex.word.toLowerCase().includes(q) ||
            ex.reading.toLowerCase().includes(q) ||
            ex.meaningBurmese.toLowerCase().includes(q)
        );

        return (
          literal.includes(q) ||
          onyomi.includes(q) ||
          kunyomi.includes(q) ||
          burmese.includes(q) ||
          en.includes(q) ||
          inExamples
        );
      });
    }

    // 2. Mastery Filter
    if (kanjiFilter === 'mastered') {
      result = result.filter((k) => masteredKanji.has(k.literal));
    } else if (kanjiFilter === 'unmastered') {
      result = result.filter((k) => !masteredKanji.has(k.literal));
    }

    // 3. Lesson Filter
    if (selectedLessonFilter !== 'all') {
      result = result.filter((k) => k.lessonId === selectedLessonFilter);
    }

    // 4. Sort
    if (kanjiSort === 'strokes_asc') {
      result = [...result].sort((a, b) => a.strokeCount - b.strokeCount);
    } else if (kanjiSort === 'strokes_desc') {
      result = [...result].sort((a, b) => b.strokeCount - a.strokeCount);
    }

    return result;
  }, [kanjiList, kanjiSearchQuery, kanjiFilter, selectedLessonFilter, kanjiSort, masteredKanji]);

  // Mastery counts
  const masteredCount = useMemo(
    () => kanjiList.filter((k) => masteredKanji.has(k.literal)).length,
    [kanjiList, masteredKanji]
  );
  const masteryPercent =
    kanjiList.length > 0 ? Math.round((masteredCount / kanjiList.length) * 100) : 0;

  const [srsActionNotice, setSrsActionNotice] = useState<string | null>(null);
  const srsNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleNoticeClear = useCallback(() => {
    if (srsNoticeTimerRef.current) {
      clearTimeout(srsNoticeTimerRef.current);
    }
    srsNoticeTimerRef.current = setTimeout(() => {
      setSrsActionNotice(null);
      srsNoticeTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (srsNoticeTimerRef.current) {
        clearTimeout(srsNoticeTimerRef.current);
        srsNoticeTimerRef.current = null;
      }
    };
  }, []);

  const handleSendKanjiToSrs = useCallback(
    async (items: KanjiCardItem[]) => {
      try {
        const res = await enqueueBulkKanjiToSrs(items, selectedLevel);
        setSrsActionNotice(
          res.added > 0
            ? `✓ Added ${res.added} Kanji card(s) to FSRS queue.`
            : 'Already in FSRS queue.'
        );
      } catch {
        setSrsActionNotice('Could not queue Kanji cards.');
      }
      scheduleNoticeClear();
    },
    [selectedLevel, scheduleNoticeClear]
  );

  const handleSendVocabToSrs = useCallback(
    async (items: Vocabulary[]) => {
      try {
        const res = await enqueueBulkVocabToSrs(items, selectedLevel);
        setSrsActionNotice(
          res.added > 0
            ? `✓ Added ${res.added} Vocabulary card(s) to FSRS queue.`
            : 'Already in FSRS queue.'
        );
      } catch {
        setSrsActionNotice('Could not queue Vocabulary cards.');
      }
      scheduleNoticeClear();
    },
    [selectedLevel, scheduleNoticeClear]
  );

  // Toggle or mark Mastered kanji
  const toggleMastery = useCallback(
    (literal: string) => {
      setMasteredKanji((prev) => {
        const next = new Set(prev);
        if (next.has(literal)) {
          next.delete(literal);
        } else {
          next.add(literal);
        }
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(
              `nihongo_mastered_kanji_${selectedLevel}`,
              JSON.stringify(Array.from(next))
            );
          }
        } catch (err) {
          console.error('Failed to save kanji mastery to localStorage', err);
        }
        return next;
      });
    },
    [selectedLevel]
  );

  const markMastered = useCallback(
    (literal: string) => {
      setMasteredKanji((prev) => {
        if (prev.has(literal)) return prev;
        const next = new Set(prev);
        next.add(literal);
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(
              `nihongo_mastered_kanji_${selectedLevel}`,
              JSON.stringify(Array.from(next))
            );
          }
        } catch (err) {
          console.error('Failed to save kanji mastery to localStorage', err);
        }
        return next;
      });
    },
    [selectedLevel]
  );

  // Synchronize Kanji flashcard drill deck
  useEffect(() => {
    if (isKanjiShuffled) {
      setKanjiDrillDeck(shuffleArray(filteredKanji));
    } else {
      setKanjiDrillDeck(filteredKanji);
    }
    setKanjiDrillIndex(0);
    setIsKanjiRevealed(false);
  }, [filteredKanji, isKanjiShuffled]);

  // Flashcard keyboard navigation
  useEffect(() => {
    if (bulkTab !== 'kanji' || kanjiViewMode !== 'flashcard') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsKanjiRevealed((prev) => !prev);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setKanjiDrillIndex((prev) => Math.max(0, prev - 1));
        setIsKanjiRevealed(false);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setKanjiDrillIndex((prev) => Math.min(kanjiDrillDeck.length - 1, prev + 1));
        setIsKanjiRevealed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bulkTab, kanjiViewMode, kanjiDrillDeck.length]);

  // Start new Kanji Quiz session helper
  const startNewKanjiQuiz = useCallback((pool: KanjiCardItem[]) => {
    const qs = generateKanjiQuizSession(pool, 10);
    setKanjiQuizQuestions(qs);
    setKanjiQuizCurrentIndex(0);
    setKanjiQuizScore(0);
    setKanjiQuizSelectedOption(null);
    setIsKanjiQuizSubmitted(false);
    setIsKanjiQuizCompleted(false);
    setMissedKanjiList([]);
  }, []);

  const retryMissedKanji = useCallback(() => {
    if (missedKanjiList.length === 0) return;
    startNewKanjiQuiz(missedKanjiList);
  }, [missedKanjiList, startNewKanjiQuiz]);

  const startUnmasteredKanjiSprint = useCallback(() => {
    const pool = kanjiList.length > 0 ? kanjiList : filteredKanji;
    const sprint = selectUnmasteredSprintItems(
      pool,
      (k) => masteredKanji.has(k.literal),
      10
    );
    if (sprint.length === 0) return;
    setKanjiDrillDeck(sprint);
    setKanjiDrillIndex(0);
    setIsKanjiRevealed(false);
    setKanjiViewMode('flashcard');
  }, [kanjiList, filteredKanji, masteredKanji, setKanjiViewMode]);

  const handleSelectKanjiQuizOption = useCallback(
    (option: string) => {
      if (isKanjiQuizSubmitted || !kanjiQuizQuestions[kanjiQuizCurrentIndex]) return;

      setKanjiQuizSelectedOption(option);
      setIsKanjiQuizSubmitted(true);

      const currentQ = kanjiQuizQuestions[kanjiQuizCurrentIndex];
      const isCorrect = option === currentQ.correctAnswer;

      if (isCorrect) {
        setKanjiQuizScore((prev) => prev + 1);
        markMastered(currentQ.kanji.literal);
      } else {
        setMissedKanjiList((prev) => {
          if (prev.some((k) => k.literal === currentQ.kanji.literal)) return prev;
          return [...prev, currentQ.kanji];
        });
      }
    },
    [isKanjiQuizSubmitted, kanjiQuizQuestions, kanjiQuizCurrentIndex, markMastered]
  );

  const handleNextKanjiQuizQuestion = useCallback(() => {
    if (kanjiQuizCurrentIndex < kanjiQuizQuestions.length - 1) {
      setKanjiQuizCurrentIndex((prev) => prev + 1);
      setKanjiQuizSelectedOption(null);
      setIsKanjiQuizSubmitted(false);
    } else {
      setIsKanjiQuizCompleted(true);
    }
  }, [kanjiQuizCurrentIndex, kanjiQuizQuestions.length]);

  const currentKanjiDrill = kanjiDrillDeck[kanjiDrillIndex] || kanjiDrillDeck[0];
  const currentKanjiQuizQ = kanjiQuizQuestions[kanjiQuizCurrentIndex];

  // Synchronize drill deck with filtered words
  useEffect(() => {
    if (isShuffled) {
      setDrillDeck(shuffleArray(filteredWords));
    } else {
      setDrillDeck(filteredWords);
    }
    setDrillIndex(0);
    setIsRevealed(false);
  }, [filteredWords, isShuffled]);

  // Start new quiz session helper
  const startNewQuiz = useCallback((pool: Vocabulary[]) => {
    const qs = generateQuizSession(pool, 10);
    setQuizQuestions(qs);
    setQuizCurrentIndex(0);
    setQuizScore(0);
    setQuizSelectedOption(null);
    setIsQuizSubmitted(false);
    setIsQuizCompleted(false);
  }, []);

  // When switching levels or words change while in quiz mode, regenerate questions
  useEffect(() => {
    if (studyMode === 'quiz' && words.length > 0) {
      startNewQuiz(filteredWords.length > 0 ? filteredWords : words);
    }
  }, [selectedLevel, studyMode, words, filteredWords, startNewQuiz]);

  // Sliced view for snappy rendering performance in list view
  const displayedWords = useMemo(() => {
    return filteredWords.slice(0, displayCount);
  }, [filteredWords, displayCount]);

  const handleTogglePlay = useCallback(
    (vocab: Vocabulary) => {
      if (isPlaying && (currentPlayingText === vocab.ja || currentPlayingText === vocab.kana)) {
        stop();
      } else {
        play(vocab.ja, vocab.audio, undefined, vocab.kana);
      }
    },
    [isPlaying, currentPlayingText, play, stop]
  );

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + PAGE_SIZE);
  };

  const handleNextDrill = useCallback(() => {
    if (drillIndex < drillDeck.length - 1) {
      setDrillIndex((prev) => prev + 1);
      setIsRevealed(false);
    }
  }, [drillIndex, drillDeck.length]);

  const handlePrevDrill = useCallback(() => {
    if (drillIndex > 0) {
      setDrillIndex((prev) => prev - 1);
      setIsRevealed(false);
    }
  }, [drillIndex]);

  const handleHardLapseDrill = useCallback(() => {
    const currentWord = drillDeck[drillIndex];
    if (!currentWord) return;

    // 1. Optimistic & Non-blocking Quarantine write
    quarantineCard({
      id: currentWord.id,
      itemType: 'vocabulary',
      wordOrPattern: currentWord.ja,
      reading: currentWord.kana,
      meaningBurmese: getBurmeseMeaning(currentWord),
      meaningEn: currentWord.en,
      jlptLevel: selectedLevel,
      quarantineReason: 'HIGH_LAPSE_COUNT',
      pitchPattern: currentWord.pitchPattern,
      dropIndex: currentWord.dropIndex,
    }).catch((err) => {
      console.warn('[LevelBulkStudyScreen] Failed to quarantine lapsed card:', err);
    });

    // 2. Push back into session queue for immediate reinforcement
    setDrillDeck((prev) => [...prev, currentWord]);

    // 3. Show subtle notification
    setToastMessage({
      id: Date.now(),
      text: `👻 "${currentWord.ja}" ကို Ghost Card ထဲသို့ ထည့်သွင်းပြီး`,
    });

    // 4. Advance to the next card and reset reveal state
    setDrillIndex((prev) => prev + 1);
    setIsRevealed(false);
  }, [drillDeck, drillIndex, selectedLevel]);

  const handleToggleShuffle = () => {
    if (isShuffled) {
      setIsShuffled(false);
      setDrillDeck(filteredWords);
    } else {
      setIsShuffled(true);
      setDrillDeck(shuffleArray(filteredWords));
    }
    setDrillIndex(0);
    setIsRevealed(false);
  };

  // Automatic audio pronunciation when card is revealed in Flashcard Drill Mode
  useEffect(() => {
    if (studyMode === 'drill' && isRevealed) {
      const v = drillDeck[drillIndex];
      if (v) {
        play(v.ja, v.audio, undefined, v.kana);
      }
    }
  }, [studyMode, isRevealed, drillIndex, drillDeck, play]);

  // Global keyboard shortcuts for Flashcard Drill Mode & Quiz Mode (Vocab tab)
  useEffect(() => {
    if (bulkTab !== 'vocab') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (studyMode === 'drill' && drillDeck.length > 0) {
        if (e.code === 'Space') {
          e.preventDefault();
          setIsRevealed((prev) => !prev);
        } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
          e.preventDefault();
          handleNextDrill();
        } else if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
          e.preventDefault();
          handlePrevDrill();
        } else if (e.key.toLowerCase() === 'h' || e.code === 'KeyH') {
          e.preventDefault();
          handleHardLapseDrill();
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          const v = drillDeck[drillIndex];
          if (v) {
            play(v.ja, v.audio, undefined, v.kana);
          }
        }
      } else if (studyMode === 'quiz' && quizQuestions.length > 0 && !isQuizCompleted) {
        const currentQ = quizQuestions[quizCurrentIndex];
        if (!isQuizSubmitted && currentQ) {
          if (['1', '2', '3', '4'].includes(e.key)) {
            const optIdx = parseInt(e.key, 10) - 1;
            if (currentQ.options[optIdx]) {
              e.preventDefault();
              handleSelectQuizOption(currentQ.options[optIdx]);
            }
          }
        } else if (isQuizSubmitted) {
          if (e.code === 'Space' || e.key === 'Enter') {
            e.preventDefault();
            handleNextQuizQuestion();
          }
        }

        if (e.key.toLowerCase() === 'r' && currentQ) {
          e.preventDefault();
          play(currentQ.vocab.ja, currentQ.vocab.audio, undefined, currentQ.vocab.kana);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    bulkTab,
    studyMode,
    drillIndex,
    drillDeck,
    handleNextDrill,
    handlePrevDrill,
    handleHardLapseDrill,
    quizQuestions,
    quizCurrentIndex,
    isQuizSubmitted,
    isQuizCompleted,
    play,
  ]);

  // Quiz Option Click Handler
  const handleSelectQuizOption = (option: string) => {
    if (isQuizSubmitted) return;

    const currentQ = quizQuestions[quizCurrentIndex];
    if (!currentQ) return;

    setQuizSelectedOption(option);
    setIsQuizSubmitted(true);

    const isCorrect = option === currentQ.correctAnswer;
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
      // Play speech synthesis on correct answer
      play(currentQ.vocab.ja, currentQ.vocab.audio, undefined, currentQ.vocab.kana);
    } else {
      // Optimistic & non-blocking quarantine write
      quarantineCard({
        id: currentQ.vocab.id,
        itemType: 'vocabulary',
        wordOrPattern: currentQ.vocab.ja,
        reading: currentQ.vocab.kana,
        meaningBurmese: getBurmeseMeaning(currentQ.vocab),
        meaningEn: currentQ.vocab.en,
        jlptLevel: selectedLevel,
        quarantineReason: 'MOCK_TEST_REPEATED_MISS',
        pitchPattern: currentQ.vocab.pitchPattern,
        dropIndex: currentQ.vocab.dropIndex,
      }).catch((err) => {
        console.warn('[LevelBulkStudyScreen] Failed to quarantine missed quiz card:', err);
      });

      setToastMessage({
        id: Date.now(),
        text: `👻 "${currentQ.vocab.ja}" ကို Ghost Card ထဲသို့ ထည့်သွင်းပြီး`,
      });
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizCurrentIndex < quizQuestions.length - 1) {
      setQuizCurrentIndex((prev) => prev + 1);
      setQuizSelectedOption(null);
      setIsQuizSubmitted(false);
    } else {
      setIsQuizCompleted(true);
    }
  };

  const currentDrillWord: Vocabulary | undefined = drillDeck[drillIndex];
  const currentQuizQ: QuizQuestion | undefined = quizQuestions[quizCurrentIndex];

  if (isStarScrambleOpen) {
    return (
      <PageContainer size="standard" className={`pb-28 ${className}`}>
        <StarScrambleTrainer
          initialLevel={selectedLevel}
          onExit={() => setIsStarScrambleOpen(false)}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer size="full" className={`pb-28 ${className}`}>
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col gap-3 border-b border-border pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={onBack}
              title="Back to Dashboard"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <StatusBadge tone="indigo" size="xs" icon={<BookOpen className="w-3.5 h-3.5" />} className="font-bold">
                  Level Decks (単語帳)
                </StatusBadge>
                <span className="text-xs font-mono text-muted-foreground">
                  {`JLPT ${selectedLevel} Bulk Study`}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mt-0.5">
                {bulkTab === 'vocab'
                  ? `${selectedLevel} Comprehensive Vocabulary Deck`
                  : `${selectedLevel} Kanji Deck & Stroke Visualizer`}
              </h1>
            </div>
          </div>

          {/* Primary Segmented Mode Selector: Vocabulary vs Kanji */}
          <SegmentedControl
            variant="primary"
            size="md"
            layout="wrap"
            ariaLabel="Deck category"
            value={bulkTab}
            onChange={setBulkTab}
            className="font-myanmar self-start md:self-auto shrink-0"
            options={[
              { value: 'vocab', label: '📖 ဝေါဟာရ (Vocabulary)' },
              { value: 'kanji', label: '🈁 ခန်းဂျီး (Kanji Deck)' },
            ]}
          />
        </div>

        {/* Row 2: Total Count Badge, Star Puzzle & Segmented 3-Mode Switcher */}
        {bulkTab === 'vocab' ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center flex-wrap gap-2">
              <StatusBadge tone="neutral" size="md" icon={<Layers className="w-3.5 h-3.5 text-primary" />} className="font-mono">
                {`${selectedLevel} Deck: ${words.length} words`}
              </StatusBadge>

              <Button
                variant="tint-amber"
                size="xs"
                onClick={() => setIsStarScrambleOpen(true)}
                leftIcon={<Star className="w-3.5 h-3.5" />}
                title="★ JLPT Star Grammar Puzzle (ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း)"
              >
                <span className="font-myanmar leading-[1.68] py-0.5">Star Puzzle (ဝါကျစီ)</span>
              </Button>
            </div>

            {/* 3-Mode Segmented Switcher */}
            <SegmentedControl
              variant="primary"
              size="sm"
              layout="wrap"
              ariaLabel="Vocabulary study mode"
              value={studyMode}
              onChange={(nextMode) => {
                setStudyMode(nextMode);
                if (nextMode === 'drill') {
                  setIsRevealed(false);
                } else if (nextMode === 'quiz') {
                  startNewQuiz(filteredWords.length > 0 ? filteredWords : words);
                }
              }}
              className="font-myanmar w-full sm:w-auto justify-center sm:justify-start"
              options={[
                { value: 'list', label: '📜 စာရင်းကြည့် (List View)' },
                { value: 'drill', label: '🎴 Flashcard လေ့ကျင့်ရန် (Drill Mode)' },
                { value: 'quiz', label: '⚡ အမြန်စစ်ဆေးမေးခွန်း (Quiz Mode)' },
              ]}
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center flex-wrap gap-2">
              <StatusBadge tone="neutral" size="md" icon={<Sparkles className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" />} className="font-mono">
                {`${selectedLevel} Kanji: ${kanjiList.length} 字`}
              </StatusBadge>

              <Button
                variant="tint-amber"
                size="xs"
                onClick={() => setIsStarScrambleOpen(true)}
                leftIcon={<Star className="w-3.5 h-3.5" />}
                title="★ JLPT Star Grammar Puzzle (ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း)"
              >
                <span className="font-myanmar leading-[1.68] py-0.5">Star Puzzle (ဝါကျစီ)</span>
              </Button>
            </div>

            {/* Kanji 3-Mode Segmented Switcher */}
            <SegmentedControl
              variant="primary"
              size="sm"
              layout="wrap"
              ariaLabel="Kanji view mode"
              value={kanjiViewMode}
              onChange={(nextView) => {
                setKanjiViewMode(nextView);
                if (nextView === 'flashcard') {
                  setIsKanjiRevealed(false);
                } else if (nextView === 'quiz') {
                  startNewKanjiQuiz(filteredKanji.length > 0 ? filteredKanji : kanjiList);
                }
              }}
              options={[
                { value: 'grid', label: '一覧 (Grid View)' },
                { value: 'flashcard', label: '🎴 フラッシュカード (Flashcards)' },
                { value: 'quiz', label: '⚡ クイズ (Kanji Quiz)' },
              ]}
            />
          </div>
        )}
      </div>

      {/* Header Controls: Level Selector & Sticky Search Bar */}
      <PaperCard variant="default" radius="2xl" padding="sm" className="sticky top-0 z-30 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Level Selector Pills */}
          <SegmentedControl
            variant="primary"
            size="sm"
            layout="scroll"
            ariaLabel="JLPT level selector"
            value={selectedLevel}
            onChange={(lvl) => {
              setSelectedLevel(lvl);
              setSearchQuery('');
              setKanjiSearchQuery('');
            }}
            className="font-mono"
            options={JLPT_LEVELS.map((lvl) => ({
              value: lvl,
              label: `JLPT ${lvl}`,
            }))}
          />

          {/* Results Summary Counter */}
          <div className="text-xs font-mono text-muted-foreground shrink-0">
            {bulkTab === 'vocab' ? (
              studyMode === 'quiz' ? (
                <span>
                  Active Quiz: <strong className="text-foreground">{quizQuestions.length}</strong> questions sampled from {words.length} words
                </span>
              ) : searchQuery.trim() ? (
                <span>
                  Matching: <strong className="text-foreground">{filteredWords.length}</strong> / {words.length} words
                </span>
              ) : (
                <span>
                  Showing: <strong className="text-foreground">{Math.min(displayCount, words.length)}</strong> of {words.length} words
                </span>
              )
            ) : kanjiSearchQuery.trim() ? (
              <span>
                Matching: <strong className="text-foreground">{filteredKanji.length}</strong> / {kanjiList.length} kanji
              </span>
            ) : (
              <span>
                Total: <strong className="text-foreground">{kanjiList.length}</strong> kanji characters
              </span>
            )}
          </div>
        </div>

        {/* Search Bar with Instant Clear */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            aria-label={bulkTab === 'vocab' ? `Search ${selectedLevel} vocabulary` : `Search ${selectedLevel} kanji`}
            value={bulkTab === 'vocab' ? searchQuery : kanjiSearchQuery}
            onChange={(e) => {
              if (bulkTab === 'vocab') {
                setSearchQuery(e.target.value);
              } else {
                setKanjiSearchQuery(e.target.value);
              }
            }}
            placeholder={
              bulkTab === 'vocab'
                ? `Search ${selectedLevel} words by Kanji (例: 行く), Kana (例: いく), English, or Burmese...`
                : `Search ${selectedLevel} kanji by Character (例: 学), Onyomi (例: ガク), Kunyomi, or Burmese...`
            }
            className="w-full bg-[var(--surface-subtle)] border border-border focus:border-primary rounded-xl pl-10 pr-10 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 transition font-sans shadow-2xs"
          />
          {(bulkTab === 'vocab' ? searchQuery : kanjiSearchQuery) && (
            <button
              type="button"
              onClick={() => {
                if (bulkTab === 'vocab') {
                  setSearchQuery('');
                } else {
                  setKanjiSearchQuery('');
                }
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition cursor-pointer"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Kanji Deck Specific Controls */}
        {bulkTab === 'kanji' && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[var(--surface-subtle)] p-3 rounded-2xl border border-border">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0" />
                <span className="text-xs font-semibold text-foreground font-myanmar">
                  Mastered (တတ်မြောက်ပြီး):
                </span>
                <span className="text-xs font-mono font-bold text-[var(--tone-emerald-fg)] tabular-nums">
                  {masteredCount} / {kanjiList.length} ({masteryPercent}%)
                </span>
              </div>
              <div className="w-full sm:w-56">
                <ProgressBar value={masteryPercent} size="sm" tone="emerald" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <SegmentedControl
                variant="surface"
                size="sm"
                ariaLabel="Kanji mastery filter"
                value={kanjiFilter}
                onChange={setKanjiFilter}
                className="font-myanmar"
                options={[
                  { value: 'all', label: 'All (အားလုံး)' },
                  { value: 'unmastered', label: 'Unmastered (လေ့လာဆဲ)' },
                  { value: 'mastered', label: 'Mastered (တတ်မြောက်ပြီး)' },
                ]}
              />

              <div className="flex items-center gap-2 flex-wrap font-sans">
                {availableLessons.length > 0 && (
                  <select
                    aria-label="Filter kanji by lesson"
                    value={selectedLessonFilter}
                    onChange={(e) => setSelectedLessonFilter(e.target.value)}
                    className="bg-[var(--surface-subtle)] border border-border text-foreground rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring/20 cursor-pointer shadow-2xs"
                  >
                    <option value="all">All Lessons (သင်ခန်းစာအားလုံး)</option>
                    {availableLessons.map((lId) => (
                      <option key={lId} value={lId}>
                        {lId.toUpperCase()}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  aria-label="Sort kanji order"
                  value={kanjiSort}
                  onChange={(e) => setKanjiSort(e.target.value as KanjiSort)}
                  className="bg-[var(--surface-subtle)] border border-border text-foreground rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring/20 cursor-pointer shadow-2xs"
                >
                  <option value="default">Default Order (မူလအစဉ်)</option>
                  <option value="strokes_asc">Strokes: Low → High (ရေးချက် နည်း → များ)</option>
                  <option value="strokes_desc">Strokes: High → Low (ရေးချက် များ → နည်း)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </PaperCard>

      {/* Sticky Multi-Layer Active Recall Masking Bar */}
      {srsActionNotice && (
        <div
          data-testid="bulk-srs-notice"
          className="px-3.5 py-2 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-mono"
        >
          {srsActionNotice}
        </div>
      )}
      {bulkTab === 'vocab' && studyMode !== 'quiz' && (
        <ActiveRecallMaskingBar
          maskState={maskState}
          onToggleFurigana={handleToggleFurigana}
          onToggleBurmese={handleToggleBurmese}
          onToggleKanji={handleToggleKanji}
          onResetAll={handleResetMasks}
          sticky={true}
        />
      )}

      {/* =========================================================================
          MAIN TAB 2: KANJI DECK VIEW
          ========================================================================= */}
      {bulkTab === 'kanji' ? (
        <LevelBulkKanjiSection
          selectedLevel={selectedLevel}
          kanjiLoading={kanjiLoading}
          kanjiList={kanjiList}
          filteredKanji={filteredKanji}
          kanjiSearchQuery={kanjiSearchQuery}
          kanjiFilter={kanjiFilter}
          selectedLessonFilter={selectedLessonFilter}
          kanjiViewMode={kanjiViewMode}
          masteredKanji={masteredKanji}
          kanjiDrillIndex={kanjiDrillIndex}
          isKanjiRevealed={isKanjiRevealed}
          isKanjiShuffled={isKanjiShuffled}
          kanjiDrillDeck={kanjiDrillDeck}
          currentKanjiDrill={currentKanjiDrill}
          kanjiQuizQuestions={kanjiQuizQuestions}
          kanjiQuizCurrentIndex={kanjiQuizCurrentIndex}
          kanjiQuizScore={kanjiQuizScore}
          kanjiQuizSelectedOption={kanjiQuizSelectedOption}
          isKanjiQuizSubmitted={isKanjiQuizSubmitted}
          isKanjiQuizCompleted={isKanjiQuizCompleted}
          missedKanjiList={missedKanjiList}
          currentKanjiQuizQ={currentKanjiQuizQ}
          formatKanjiReadings={formatKanjiReadings}
          onClearFilters={() => {
            setKanjiSearchQuery('');
            setKanjiFilter('all');
            setSelectedLessonFilter('all');
          }}
          onSetKanjiViewMode={setKanjiViewMode}
          onToggleKanjiShuffle={() => setIsKanjiShuffled((prev) => !prev)}
          onToggleKanjiReveal={() => setIsKanjiRevealed((prev) => !prev)}
          onPrevKanjiDrill={() => {
            setKanjiDrillIndex((prev) => Math.max(0, prev - 1));
            setIsKanjiRevealed(false);
          }}
          onNextKanjiDrill={() => {
            setKanjiDrillIndex((prev) => Math.min(kanjiDrillDeck.length - 1, prev + 1));
            setIsKanjiRevealed(false);
          }}
          onToggleMastery={toggleMastery}
          onSelectKanji={setSelectedKanji}
          onRetryMissedKanji={retryMissedKanji}
          onStartNewKanjiQuiz={startNewKanjiQuiz}
          onStartUnmasteredSprint={startUnmasteredKanjiSprint}
          onSendToSrs={handleSendKanjiToSrs}
          onSelectKanjiQuizOption={handleSelectKanjiQuizOption}
          onNextKanjiQuizQuestion={handleNextKanjiQuizQuestion}
          onPlayAudio={(word, reading) => play(word, undefined, undefined, reading)}
        />
      ) : (
        <LevelBulkVocabSection
          selectedLevel={selectedLevel}
          loading={loading}
          words={words}
          filteredWords={filteredWords}
          displayedWords={displayedWords}
          displayCount={displayCount}
          searchQuery={searchQuery}
          studyMode={studyMode}
          drillIndex={drillIndex}
          isRevealed={isRevealed}
          isShuffled={isShuffled}
          drillDeck={drillDeck}
          currentDrillWord={currentDrillWord}
          quizQuestions={quizQuestions}
          quizCurrentIndex={quizCurrentIndex}
          quizScore={quizScore}
          quizSelectedOption={quizSelectedOption}
          isQuizSubmitted={isQuizSubmitted}
          isQuizCompleted={isQuizCompleted}
          currentQuizQ={currentQuizQ}
          isPlaying={isPlaying}
          currentPlayingText={currentPlayingText}
          maskState={maskState}
          revealedItems={revealedItems}
          getBurmeseMeaning={getBurmeseMeaning}
          onClearSearch={() => setSearchQuery('')}
          onSetStudyMode={(mode) => {
            setStudyMode(mode);
            if (mode === 'drill') setIsRevealed(false);
          }}
          onStartNewQuiz={startNewQuiz}
          onSelectQuizOption={handleSelectQuizOption}
          onNextQuizQuestion={handleNextQuizQuestion}
          onTogglePlay={handleTogglePlay}
          onToggleShuffle={handleToggleShuffle}
          onResetDrillIndex={() => {
            setDrillIndex(0);
            setIsRevealed(false);
          }}
          onToggleReveal={() => setIsRevealed((prev) => !prev)}
          onOpenReveal={() => setIsRevealed(true)}
          onSendToSrs={handleSendVocabToSrs}
          onPrevDrill={handlePrevDrill}
          onNextDrill={handleNextDrill}
          onHardLapseDrill={handleHardLapseDrill}
          onToggleRevealItem={toggleRevealItem}
          onLoadMore={handleLoadMore}
        />
      )}

      {/* Interactive Kanji Detail & Stroke Visualizer Modal */}
      <KanjiDetailModal
        kanji={selectedKanji}
        isOpen={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
      />

      {/* Subtle Floating Toast Notification for Ghost Card Quarantine */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm px-4 py-3 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] shadow-xl text-[var(--tone-rose-fg)] text-xs font-medium flex items-center space-x-2.5"
          >
            <span className="text-base">👻</span>
            <span className="font-myanmar leading-relaxed">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </PageContainer>
  );
};
