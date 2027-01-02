import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import {
  CheckSquare,
  AlertCircle,
  Award,
  Clock,
  Check,
  X,
  BarChart3,
  Zap,
  Bug,
  ShieldCheck,
  Play,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Flame,
  BookOpen,
  Headphones,
  Star,
  Volume2,
  GitCompare,
  Keyboard,
} from 'lucide-react';
import {
  MasteryRecord,
  UserProfile,
  AssessmentResult,
  AssessmentType,
  Question,
  QuestionSkill,
  N2ReadinessMetric,
} from '../../domain/models/types';
import { AssessmentEngine } from '../../domain/assessment/assessment-engine';
import { SystemClock } from '../../domain/common/clock';
import { db } from '../../data/db/dexie-db';
import { useAppSessionOptional } from '../context/AppSessionContext';
import { calculateTrueRetention } from '../../domain/srs/srs-scheduler';
import { ContentLoader } from '../../data/content/content-loader';
import {
  AssessmentSession,
  ShuffledOption,
  fisherYatesShuffle,
} from '../../domain/assessment/shuffler';
import {
  WeaknessRemediator,
  WeakPointDrillSession,
  LeechItem,
  WeaknessReport,
} from '../../domain/assessment/weakness-remediator';
const TestAnalyticsScreen = lazy(() =>
  import('./TestAnalyticsScreen').then((m) => ({ default: m.TestAnalyticsScreen }))
);
const DokkaiReaderWorkbench = lazy(() =>
  import('../components/DokkaiReaderWorkbench').then((m) => ({ default: m.DokkaiReaderWorkbench }))
);
const ChoukaiWorkbench = lazy(() =>
  import('../components/ChoukaiWorkbench').then((m) => ({ default: m.ChoukaiWorkbench }))
);
const StarScrambleTrainer = lazy(() =>
  import('../components/StarScrambleTrainer').then((m) => ({ default: m.StarScrambleTrainer }))
);
const OfficialMockExamScreen = lazy(() =>
  import('./OfficialMockExamScreen').then((m) => ({ default: m.OfficialMockExamScreen }))
);
const GhostQuarantineHub = lazy(() =>
  import('../components/GhostQuarantineHub').then((m) => ({ default: m.GhostQuarantineHub }))
);
const GrammarCramLab = lazy(() =>
  import('../components/GrammarCramLab').then((m) => ({ default: m.GrammarCramLab }))
);
const PitchContrastTrainer = lazy(() =>
  import('../components/PitchContrastTrainer').then((m) => ({ default: m.PitchContrastTrainer }))
);
const ConjugationKeigoLab = lazy(() =>
  import('../components/ConjugationKeigoLab').then((m) => ({ default: m.ConjugationKeigoLab }))
);
const GrammarCompareLab = lazy(() =>
  import('../components/GrammarCompareLab').then((m) => ({ default: m.GrammarCompareLab }))
);
const KanjiConfusionDrill = lazy(() =>
  import('../components/KanjiConfusionDrill').then((m) => ({ default: m.KanjiConfusionDrill }))
);
const DictationLab = lazy(() =>
  import('../components/DictationLab').then((m) => ({ default: m.DictationLab }))
);
const ActiveRecallLab = lazy(() =>
  import('../components/ActiveRecallLab').then((m) => ({ default: m.ActiveRecallLab }))
);

const TestsTabFallback: React.FC = () => (
  <LoadingState
    testId="tests-tab-fallback"
    size="md"
    className="min-h-[30vh]"
    label="LOADING WORKBENCH..."
    labelClassName="text-xs font-mono tracking-wider text-muted-foreground"
  />
);
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import {
  SUPPLEMENT_DOKKAI_PASSAGES,
  ALL_DOKKAI_PASSAGES,
} from '../components/tests/dokkai-supplements';
import { DOKKAI_TRANSLATIONS_MY } from '../components/tests/dokkai-translations-my';

export { SUPPLEMENT_DOKKAI_PASSAGES, ALL_DOKKAI_PASSAGES };
import { PageContainer } from '../components/ui/PageContainer';
import { LoadingState } from '../components/ui/LoadingState';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { ProgressBar, ProgressRing } from '../components/ui/ProgressBar';
import { isKanjiChar, getOrDecomposeKanji, KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { InteractiveKanjiText } from '../components/InteractiveKanjiText';
import { KanjiDrawer } from '../components/KanjiDrawer';
import {
  GrammarContrastModal,
  findMatchingGrammarContrastPair,
} from '../components/GrammarContrastModal';

export type TestsScreenTab =
  | 'tests'
  | 'cram'
  | 'analytics'
  | 'quarantine'
  | 'dokkai'
  | 'choukai'
  | 'scramble'
  | 'pitch'
  | 'conjugation'
  | 'compare'
  | 'kanji_confusion'
  | 'dictation'
  | 'recall';

interface TestsScreenProps {
  profile: UserProfile;
  masteryRecord?: MasteryRecord;
  onStartLessonTest: (lessonId: string) => void;
  onTestActiveChange?: (active: boolean) => void;
  onDrillActiveChange?: (active: boolean) => void;
  isViewActive?: boolean;
  defaultTab?: TestsScreenTab;
}

export const TestsScreen: React.FC<TestsScreenProps> = ({
  profile,
  masteryRecord,
  onStartLessonTest,
  onTestActiveChange,
  onDrillActiveChange,
  isViewActive = true,
  defaultTab = 'tests',
}) => {
  const appSession = useAppSessionOptional();
  const clock = new SystemClock();
  const engine = new AssessmentEngine(clock);

  const [localActiveTab, setLocalActiveTab] = useState<TestsScreenTab>(defaultTab);
  const activeTab = appSession ? appSession.testsFilter.activeTab : localActiveTab;
  const setActiveTab = (next: TestsScreenTab | ((prev: TestsScreenTab) => TestsScreenTab)) => {
    if (appSession) {
      appSession.setTestsFilter((prev) => ({
        ...prev,
        activeTab: typeof next === 'function' ? next(prev.activeTab) : next,
      }));
    } else {
      setLocalActiveTab(next);
    }
  };
  const [activeTestType, setActiveTestType] = useState<AssessmentType | null>(null);
  const [isMockExamActive, setIsMockExamActive] = useState<boolean>(false);

  // Active assessment test execution state
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [assessmentSession, setAssessmentSession] = useState(() => new AssessmentSession());
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<{ question: Question; isCorrect: boolean }>>([]);
  const [testStartMs, setTestStartMs] = useState<number>(Date.now());
  const [testResult, setTestResult] = useState<AssessmentResult | null>(null);

  // Active Weak-Point / Leech Drill execution state
  const [activeDrill, setActiveDrill] = useState<WeakPointDrillSession | null>(null);
  const [drillKanji, setDrillKanji] = useState<KanjiDetail | null>(null);
  const [drillKanjiContext, setDrillKanjiContext] = useState<string | undefined>(undefined);
  const [drillContrastPairId, setDrillContrastPairId] = useState<string | null>(null);
  const [drillAnswers, setDrillAnswers] = useState<Array<{ question: Question; isCorrect: boolean }>>([]);
  const [currentDrillIndex, setCurrentDrillIndex] = useState(0);
  const [drillStartMs, setDrillStartMs] = useState<number>(Date.now());
  const [drillResult, setDrillResult] = useState<{
    score: number;
    accuracy: number;
    rehabilitatedCount: number;
    drillResult: AssessmentResult;
  } | null>(null);
  const [drillSelectedChoice, setDrillSelectedChoice] = useState<string | null>(null);
  const [drillAnswerSubmitted, setDrillAnswerSubmitted] = useState(false);

  // General assessment data
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentResult[]>([]);
  const [readiness, setReadiness] = useState<N2ReadinessMetric | null>(() => {
    return engine.calculateReadiness({
      totalCurriculumLessons: 174,
      masteredLessonsCount: 0,
      retainedLessonsCount: 0,
      srs30DayRetention: 0,
      recentWeeklyTestAccuracies: [],
      skillRollingAccuracies: {
        vocab: masteryRecord?.scores.vocab || 0.85,
        kanji: masteryRecord?.scores.kanji || 0.85,
        grammar: masteryRecord?.scores.grammar || 0.85,
        reading: masteryRecord?.scores.reading || 0.8,
        listening: masteryRecord?.scores.listening || 0.8,
      },
      srsBacklogCount: 0,
      srsDailyCap: profile.dailyReviewCap || 200,
      levelTestPassed: false,
      hasSrsData: false,
    });
  });
  const feedback = useUIFeedbackOptional();
  const [weaknessReport, setWeaknessReport] = useState<WeaknessReport | null>(null);
  const [quarantineLeeches, setQuarantineLeeches] = useState<LeechItem[]>([]);
  const [rehabilitatingCardId, setRehabilitatingCardId] = useState<string | null>(null);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  const isMountedRef = useRef<boolean>(true);
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
        notificationTimerRef.current = null;
      }
    };
  }, []);

  const showStatusNotification = (message: string, durationMs = 4000) => {
    if (!isMountedRef.current) return;
    if (feedback) {
      feedback.showToast(message, 'success', durationMs);
      return;
    }
    setStatusNotification(message);
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }
    notificationTimerRef.current = setTimeout(() => {
      notificationTimerRef.current = null;
      if (isMountedRef.current) {
        setStatusNotification(null);
      }
    }, durationMs);
  };

  const prevIsAnyActiveRef = useRef<boolean>(false);
  useEffect(() => {
    const isAnyActive = activeTestType !== null || activeDrill !== null || isMockExamActive;
    if (onTestActiveChange && prevIsAnyActiveRef.current !== isAnyActive) {
      prevIsAnyActiveRef.current = isAnyActive;
      onTestActiveChange(isAnyActive);
    }
    return () => {
      if (onTestActiveChange && prevIsAnyActiveRef.current) {
        prevIsAnyActiveRef.current = false;
        onTestActiveChange(false);
      }
    };
  }, [activeTestType, activeDrill, isMockExamActive, onTestActiveChange]);

  const prevDrillKeepAliveRef = useRef<boolean>(false);
  useEffect(() => {
    const hasActiveDrillOrTool =
      activeTestType !== null ||
      activeDrill !== null ||
      isMockExamActive ||
      ['cram', 'quarantine', 'dokkai', 'choukai', 'scramble', 'pitch', 'compare', 'dictation', 'recall'].includes(activeTab);

    if (onDrillActiveChange && prevDrillKeepAliveRef.current !== hasActiveDrillOrTool) {
      prevDrillKeepAliveRef.current = hasActiveDrillOrTool;
      onDrillActiveChange(hasActiveDrillOrTool);
    }
    return () => {
      if (onDrillActiveChange && prevDrillKeepAliveRef.current) {
        prevDrillKeepAliveRef.current = false;
        onDrillActiveChange(false);
      }
    };
  }, [activeTestType, activeDrill, isMockExamActive, activeTab, onDrillActiveChange]);

  // Auto-stop TTS when hidden in keep-alive, and do lightweight stats refresh on return
  const wasViewActiveRef = useRef<boolean>(isViewActive);
  useEffect(() => {
    if (!isViewActive) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else if (!wasViewActiveRef.current) {
      loadAssessmentData().catch(() => {});
    }
    wasViewActiveRef.current = isViewActive;
  }, [isViewActive]);

  const curriculumMap = ContentLoader.getCurriculumMap();
  const activeLesson =
    curriculumMap.find((m) => m.id === (profile.currentLessonId || 'n5.l01')) ||
    curriculumMap[0];

  useEffect(() => {
    loadAssessmentData();
  }, []);

  const loadAssessmentData = async () => {
    const history = await db.assessments.orderBy('takenAt').reverse().toArray();
    if (!isMountedRef.current) return;
    setAssessmentHistory(history);

    const records = await db.mastery_records.toArray();
    if (!isMountedRef.current) return;
    const masteredCount = records.filter(
      (r) => r.state === 'mastered' || r.state === 'retained'
    ).length;
    const retainedCount = records.filter((r) => r.state === 'retained').length;

    const cards = await db.srs_cards.toArray();
    if (!isMountedRef.current) return;
    const dueCount = cards.filter((c) => new Date(c.due).getTime() <= Date.now()).length;

    const logs = await db.review_logs.toArray();
    if (!isMountedRef.current) return;
    const hasSrsData = logs.length > 0;
    const srsRetention = hasSrsData ? (calculateTrueRetention(logs, clock) ?? 0) : 0;

    const weeklyAccuracies = history.filter((h) => h.type === 'weekly').map((h) => h.accuracy);
    const levelPassed = history.some((h) => h.type === 'level' && h.passed);

    const calculated = engine.calculateReadiness({
      totalCurriculumLessons: 174,
      masteredLessonsCount: masteredCount,
      retainedLessonsCount: retainedCount,
      srs30DayRetention: srsRetention,
      recentWeeklyTestAccuracies: weeklyAccuracies,
      skillRollingAccuracies: {
        vocab: masteryRecord?.scores.vocab || 0.85,
        kanji: masteryRecord?.scores.kanji || 0.85,
        grammar: masteryRecord?.scores.grammar || 0.85,
        reading: masteryRecord?.scores.reading || 0.8,
        listening: masteryRecord?.scores.listening || 0.8,
      },
      srsBacklogCount: dueCount,
      srsDailyCap: profile.dailyReviewCap || 200,
      levelTestPassed: levelPassed,
      hasSrsData,
    });

    setReadiness(calculated);

    // Load weakness analysis
    const report = await WeaknessRemediator.analyzeWeaknesses();
    if (!isMountedRef.current) return;
    setWeaknessReport(report);
    setQuarantineLeeches(report.leeches);
  };

  const isBrandNewLearner = Boolean(
    readiness &&
    readiness.lessonMasteryPct === 0 &&
    !readiness.hasSrsData &&
    readiness.weeklyTestsAvgPct === 0 &&
    !readiness.levelTestPassed
  );

  const getRecommendedNextStep = () => {
    if (!readiness) return null;

    const gate1Passed = readiness.lessonMasteryPct >= 90;
    const gate2Passed = readiness.lessonRetentionPct >= 50;
    const gate3Passed = Boolean(readiness.hasSrsData && readiness.srs30DayRetentionPct >= 85);
    const gate4Passed = readiness.weeklyTestsAvgPct >= 75;
    const gate5Passed = Boolean(readiness.levelTestPassed);

    if (gate1Passed && gate2Passed && gate3Passed && gate4Passed && gate5Passed) {
      return {
        gateName: 'All 5 Gates Passed (သတ်မှတ်ချက် ၅ ချက်စလုံး ပြည့်မီပြီး)',
        title: 'Ready for Official Mock Exam (တကယ့်စာမေးပွဲပုံစံ စတင်ဖြေဆိုနိုင်ပါပြီ)',
        descriptionEn: 'You have satisfied all 5 curriculum, retention, and assessment benchmark gates. Test your endurance in a timed official mock simulation.',
        descriptionMy: 'သတ်မှတ်ထားသော အရည်အချင်းစစ် အဆင့် ၅ ချက်စလုံးကို အောင်မြင်ပြီးဖြစ်ပါသည်။ တကယ့်စာမေးပွဲ အချိန်သတ်မှတ်ချက်အတိုင်း စတင်ဖြေဆိုပါ။',
        actionLabel: 'Launch Full Mock Exam (本番模試)',
        actionIcon: Play,
        onClick: () => setIsMockExamActive(true),
        badgeText: 'Official Qualification · အရည်အချင်းပြည့်မီ',
      };
    }

    if (!gate1Passed) {
      return {
        gateName: 'Gate 1: Lesson Curriculum Mastery (သင်ရိုးပြီးမြောက်မှု)',
        title: `Complete Current Lesson ${activeLesson.number} (${activeLesson.title})`,
        descriptionEn: `Curriculum mastery is currently at ${readiness.lessonMasteryPct}% (target: 90%). Complete Lesson ${activeLesson.number} to advance syllabus coverage.`,
        descriptionMy: `လက်ရှိ သင်ရိုးပြီးမြောက်မှုမှာ ${readiness.lessonMasteryPct}% ဖြစ်ပြီး သတ်မှတ်ချက် ၉၀% ပြည့်မီရန် သင်ခန်းစာ ${activeLesson.number} ကို ဆက်လက်လေ့လာပါ။`,
        actionLabel: `Start Lesson ${activeLesson.number} Assessment`,
        actionIcon: BookOpen,
        onClick: () => onStartLessonTest(activeLesson.id),
        badgeText: 'Highest Priority · အဓိကဦးစားပေး',
      };
    }

    if (!gate3Passed) {
      const isZero = !readiness.hasSrsData;
      return {
        gateName: 'Gate 3: SRS 30-Day True Retention (ရက် ၃၀ SRS မှတ်ဉာဏ်ထိန်းသိမ်းမှု)',
        title: isZero
          ? 'Start First SRS Flashcard Reviews (SRS ကတ်များ စတင်လေ့ကျင့်ပါ)'
          : 'Reinforce SRS Retention & Clear Backlog (SRS မှတ်မိမှုနှုန်း မြှင့်တင်ပါ)',
        descriptionEn: isZero
          ? 'No SRS review data recorded yet. Practice flashcards in the Cram Lab to activate spaced repetition toward the 85% benchmark.'
          : `Current 30-day retention is ${readiness.srs30DayRetentionPct}% (target: 85%). Clear due flashcards and eliminate leeches.`,
        descriptionMy: isZero
          ? 'SRS ပြန်လှန်လေ့ကျင့်မှု ဒေတာ မရှိသေးပါ။ ၈၅% ပြည့်မီရန် Cram Lab တွင် ဝေါဟာရနှင့် သဒ္ဒါကတ်များကို စတင်လေ့ကျင့်ပါ။'
          : `လက်ရှိ ရက် ၃၀ မှတ်မိမှုနှုန်းမှာ ${readiness.srs30DayRetentionPct}% ဖြစ်ပြီး ၈၅% ပြည့်မီရန် မှတ်ဉာဏ်ကတ်များကို ပြန်လည်လေ့ကျင့်ပါ။`,
        actionLabel: 'Open Grammar & Vocab Cram Lab',
        actionIcon: Zap,
        onClick: () => setActiveTab('cram'),
        badgeText: 'SRS Memory Gate · မှတ်ဉာဏ်အဆင့်',
      };
    }

    if (!gate2Passed) {
      return {
        gateName: 'Gate 2: Lesson Retention Rate (သင်ခန်းစာ မှတ်မိမှုနှုန်း)',
        title: 'Strengthen Retained Lessons (သင်ခန်းစာများ ပြန်လည်စစ်ဆေးပါ)',
        descriptionEn: `Lesson retention rate is at ${readiness.lessonRetentionPct}% (target: 50%). Re-test previously studied units to lock in long-term mastery.`,
        descriptionMy: `သင်ခန်းစာ မှတ်မိမှုနှုန်းမှာ ${readiness.lessonRetentionPct}% ဖြစ်ပြီး သတ်မှတ်ချက် ၅၀% ပြည့်မီရန် ယခင်သင်ခန်းစာများကို ပြန်လည်ဖြေဆိုပါ။`,
        actionLabel: `Take Lesson ${activeLesson.number} Assessment`,
        actionIcon: RotateCcw,
        onClick: () => onStartLessonTest(activeLesson.id),
        badgeText: 'Retention Prerequisite · မှတ်မိမှုလိုအပ်ချက်',
      };
    }

    if (!gate4Passed) {
      return {
        gateName: 'Gate 4: Weekly Tests Avg Score (အပတ်စဉ် စာမေးပွဲ ပျမ်းမျှရမှတ်)',
        title: 'Take Multi-Skill Weekly Review Test (အပတ်စဉ် စာမေးပွဲ ဖြေဆိုပါ)',
        descriptionEn: `Weekly tests average score is ${readiness.weeklyTestsAvgPct}% (target: 75%). Complete a comprehensive 45-minute multi-skill test to raise your benchmark.`,
        descriptionMy: `အပတ်စဉ် စာမေးပွဲ ပျမ်းမျှရမှတ်မှာ ${readiness.weeklyTestsAvgPct}% ဖြစ်ပြီး သတ်မှတ်ချက် ၇၅% ပြည့်မီရန် ၄၅ မိနစ် စာမေးပွဲကို ဖြေဆိုပါ။`,
        actionLabel: 'Start Weekly Review Test',
        actionIcon: Clock,
        onClick: () => startAssessment('weekly'),
        badgeText: 'Audit Benchmark · အပတ်စဉ်စစ်ဆေးမှု',
      };
    }

    return {
      gateName: `Gate 5: JLPT ${profile.level} Level Readiness Test (${profile.level} အဆင့်စစ် စာမေးပွဲ)`,
      title: `Pass Official ${profile.level} Level Evaluation (အဆင့်စစ် စာမေးပွဲ ဖြေဆိုပါ)`,
      descriptionEn: `All syllabus and retention requirements met! Complete the official ${profile.level} evaluation test to unlock honban mock simulation readiness.`,
      descriptionMy: `သင်ရိုးနှင့် မှတ်မိမှု လိုအပ်ချက်များ ပြည့်မီပါပြီ။ အဆင့်စစ် စာမေးပွဲ ဖြေဆိုအောင်မြင်ပါက အပြည့်အဝ အရည်အချင်းပြည့်မီပါမည်။`,
      actionLabel: `Take ${profile.level} Level Evaluation Test`,
      actionIcon: Award,
      onClick: () => startAssessment('level'),
      badgeText: 'Final Prerequisite · နောက်ဆုံးလိုအပ်ချက်',
    };
  };

  // --- Formal Assessment Handlers ---
  const startAssessment = async (type: AssessmentType) => {
    const publishedMap = new Map(ContentLoader.getCurriculumMap().map((m) => [m.id, m.status]));
    const packs = (await db.lesson_packs.toArray()).filter(
      (p) =>
        p.level === profile.level &&
        p.status === 'published' &&
        publishedMap.get(p.id) === 'published'
    );
    const allQuestions = packs.flatMap((p) => p.questions);

    const qPool =
      allQuestions.length >= 10
        ? allQuestions
        : [
            {
              id: 'sample_v1',
              lessonId: 'n5.l01',
              skill: 'vocab' as const,
              type: 'multiple_choice' as const,
              prompt: 'What does 「学生」 mean?',
              choices: ['Student', 'Teacher', 'Book', 'Water'],
              answer: 'Student',
              explanation: '学生 means student.',
              difficulty: 1,
              linkedItemIds: [],
              generated: false,
            },
            {
              id: 'sample_k1',
              lessonId: 'n5.l01',
              skill: 'kanji' as const,
              type: 'multiple_choice' as const,
              prompt: 'What is the reading of 「学」?',
              choices: ['がく', 'せい', 'せん', 'ほん'],
              answer: 'がく',
              explanation: '学 is read がく.',
              difficulty: 1,
              linkedItemIds: [],
              generated: false,
            },
            {
              id: 'sample_g1',
              lessonId: 'n5.l01',
              skill: 'grammar' as const,
              type: 'multiple_choice' as const,
              prompt: 'Complete: わたし ___ がくせいです。',
              choices: ['は', 'の', 'を', 'に'],
              answer: 'は',
              explanation: 'Topic particle は.',
              difficulty: 1,
              linkedItemIds: [],
              generated: false,
            },
            {
              id: 'sample_r1',
              lessonId: 'n5.l01',
              skill: 'reading' as const,
              type: 'multiple_choice' as const,
              prompt: 'Reading check: Who is Tanaka-san?',
              choices: ['Teacher', 'Student', 'Doctor', 'Tourist'],
              answer: 'Teacher',
              explanation: 'Tanaka is the teacher.',
              difficulty: 1,
              linkedItemIds: [],
              generated: false,
            },
            {
              id: 'sample_l1',
              lessonId: 'n5.l01',
              skill: 'listening' as const,
              type: 'multiple_choice' as const,
              prompt: 'Greeting question: Morning greeting?',
              choices: ['おはようございます', 'こんにちは', 'こんばんは', 'さようなら'],
              answer: 'おはようございます',
              explanation: 'Good morning.',
              difficulty: 1,
              linkedItemIds: [],
              generated: false,
            },
          ];

    setTestQuestions(fisherYatesShuffle(qPool).slice(0, 10));
    setAssessmentSession(new AssessmentSession());
    setCurrentQIndex(0);
    setAnswers([]);
    setTestStartMs(Date.now());
    setTestResult(null);
    setActiveTestType(type);
  };

  const handleSelectOption = async (option: ShuffledOption) => {
    const q = testQuestions[currentQIndex];
    const isCorrect = assessmentSession.checkOption(option, q.answer);
    const updatedAnswers = [...answers, { question: q, isCorrect }];
    setAnswers(updatedAnswers);

    if (currentQIndex < testQuestions.length - 1) {
      setCurrentQIndex((p) => p + 1);
    } else {
      const blueprint = engine.getBlueprint(activeTestType!, profile.level);
      const durationSec = Math.round((Date.now() - testStartMs) / 1000);
      const prior = assessmentHistory.find((h) => h.type === activeTestType);
      const result = engine.evaluateAssessment(blueprint, updatedAnswers, durationSec, prior);

      await db.assessments.add(result);
      setTestResult(result);
      await loadAssessmentData();
    }
  };

  // Centralized scoped keyboard shortcuts (1-4 for choices) in formal tests
  useScopedShortcuts({
    scopeId: 'tests_screen',
    enabled:
      isViewActive &&
      Boolean(activeTestType) &&
      !testResult &&
      Boolean(testQuestions[currentQIndex]),
    priority: 15,
    handlers: {
      SELECT_CHOICE_1: () => {
        const currentQ = testQuestions[currentQIndex];
        if (currentQ) {
          const opts = assessmentSession.getOptions(currentQ);
          if (opts[0]) handleSelectOption(opts[0]);
        }
      },
      SELECT_CHOICE_2: () => {
        const currentQ = testQuestions[currentQIndex];
        if (currentQ) {
          const opts = assessmentSession.getOptions(currentQ);
          if (opts[1]) handleSelectOption(opts[1]);
        }
      },
      SELECT_CHOICE_3: () => {
        const currentQ = testQuestions[currentQIndex];
        if (currentQ) {
          const opts = assessmentSession.getOptions(currentQ);
          if (opts[2]) handleSelectOption(opts[2]);
        }
      },
      SELECT_CHOICE_4: () => {
        const currentQ = testQuestions[currentQIndex];
        if (currentQ) {
          const opts = assessmentSession.getOptions(currentQ);
          if (opts[3]) handleSelectOption(opts[3]);
        }
      },
    },
  });

  // --- Weak-Point Drill & Leech Remediation Handlers ---
  const startWeakPointDrill = async (focusSkill?: QuestionSkill | 'mixed_leeches') => {
    const drillSession = await WeaknessRemediator.generateWeakPointDrill({
      focusSkill: focusSkill || weaknessReport?.weakestSkill || 'grammar',
      count: 12,
      userLevel: profile.level,
    });

    setActiveDrill(drillSession);
    setDrillAnswers([]);
    setCurrentDrillIndex(0);
    setDrillStartMs(Date.now());
    setDrillResult(null);
    setDrillSelectedChoice(null);
    setDrillAnswerSubmitted(false);
  };

  const handleSelectDrillChoice = (choice: string) => {
    if (drillAnswerSubmitted) return;
    setDrillSelectedChoice(choice);
  };

  const handleSubmitDrillAnswer = async () => {
    if (!activeDrill || !drillSelectedChoice || drillAnswerSubmitted) return;

    const q = activeDrill.questions[currentDrillIndex];
    const isCorrect = drillSelectedChoice.trim().toLowerCase() === q.answer.trim().toLowerCase();

    setDrillAnswerSubmitted(true);
    const updated = [...drillAnswers, { question: q, isCorrect }];
    setDrillAnswers(updated);
  };

  const handleNextDrillQuestion = async () => {
    if (!activeDrill) return;

    if (currentDrillIndex < activeDrill.questions.length - 1) {
      setCurrentDrillIndex((prev) => prev + 1);
      setDrillSelectedChoice(null);
      setDrillAnswerSubmitted(false);
    } else {
      // Completed drill session!
      const durationSec = Math.round((Date.now() - drillStartMs) / 1000);
      const res = await WeaknessRemediator.recordDrillCompletion(activeDrill, drillAnswers, durationSec);
      setDrillResult(res);
      await loadAssessmentData();
    }
  };

  const handleRehabilitateItem = async (cardId: string) => {
    setRehabilitatingCardId(cardId);
    await WeaknessRemediator.rehabilitateLeech(cardId);
    await loadAssessmentData();
    if (!isMountedRef.current) return;
    setRehabilitatingCardId(null);
    showStatusNotification('Item rehabilitated and returned to review pool.', 3000);
  };

  const handleSeedQuarantine = async () => {
    await WeaknessRemediator.seedSampleLeechesIfEmpty();
    await loadAssessmentData();
    showStatusNotification('Diagnostic leech cards loaded into Quarantine.', 3000);
  };

  if (isMockExamActive) {
    return (
      <Suspense fallback={<TestsTabFallback />}>
        <OfficialMockExamScreen
          isViewActive={isViewActive}
          onExit={() => {
            setIsMockExamActive(false);
            onTestActiveChange?.(false);
          }}
          onExamCompleted={async (report) => {
            await loadAssessmentData();
            showStatusNotification(
              report.passed
                ? `【合格】公式模試スコア ${report.totalScaledScore}/180 点！レーダーチャートが更新されました。`
                : `公式模試結果が保存されました（${report.totalScaledScore}/180 点）。弱点補強ドリルで復習しましょう。`,
              5000
            );
          }}
          onLaunchRemediationDrill={async () => {
            setIsMockExamActive(false);
            onTestActiveChange?.(false);
            await startWeakPointDrill();
          }}
        />
      </Suspense>
    );
  }

  return (
    <PageContainer size="standard" className="pb-28">
      {/* Toast Notification */}
      {statusNotification && (
        <div
          role="status"
          className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 shrink-0" />
            <span className="font-myanmar leading-relaxed">{statusNotification}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotification(null)}
            aria-label="Dismiss notification"
            className="text-[var(--tone-emerald-fg)] hover:opacity-75 transition cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header & Segmented Tabs */}
      <div className="flex flex-col gap-4 border-b border-border pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                {profile.level} Assessment Center
              </StatusBadge>
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight mt-1.5">
              Assessments, Radar &amp; Remediation
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 leading-relaxed">
              Blueprint-driven tests, conjunctive skill radar, and 1-click targeted weak-point drills.
            </p>
          </div>
        </div>

        {/* Multi-Tab Grouped Navigation (Practice / Skills / Review) */}
        <div
          data-testid="tests-tab-groups"
          className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-2 space-y-2 shadow-2xs"
        >
          {[
            {
              groupId: 'practice',
              groupLabel: 'Practice · လေ့ကျင့်',
              tabs: [
                { id: 'tests' as const, label: 'Tests & Blueprints', icon: <CheckSquare className="w-3.5 h-3.5" /> },
                { id: 'cram' as const, label: 'သဒ္ဒါ Cram Lab', icon: <Flame className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" /> },
                { id: 'recall' as const, label: 'Active Recall (တက်ကြွ)', icon: <Zap className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" /> },
                { id: 'scramble' as const, label: '★ Star Puzzle (ကြယ်ပွင့်)', icon: <Star className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" /> },
              ],
            },
            {
              groupId: 'skills',
              groupLabel: 'Skills · ကျွမ်းကျင်မှု',
              tabs: [
                { id: 'dokkai' as const, label: 'Dokkai Workbench (読解)', icon: <BookOpen className="w-3.5 h-3.5" /> },
                { id: 'choukai' as const, label: 'Choukai Lab (聴解)', icon: <Headphones className="w-3.5 h-3.5" /> },
                { id: 'dictation' as const, label: 'နားထောင်ပြီး ရိုက် (Dictation)', icon: <Keyboard className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" /> },
                { id: 'pitch' as const, label: 'Pitch Trainer (アクセント)', icon: <Volume2 className="w-3.5 h-3.5" /> },
                { id: 'conjugation' as const, label: '動詞・敬語 Conjugation & Keigo', icon: <Sparkles className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" /> },
                { id: 'compare' as const, label: 'သဒ္ဒါ နှိုင်းယှဉ် (Compare)', icon: <GitCompare className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" /> },
                { id: 'kanji_confusion' as const, label: 'ခန်းဂျီး တူအတွဲ (Look-alike)', icon: <Sparkles className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" /> },
              ],
            },
            {
              groupId: 'review',
              groupLabel: 'Review · သုံးသပ်',
              tabs: [
                { id: 'analytics' as const, label: 'Radar Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
                { id: 'quarantine' as const, label: `Leech Quarantine (${quarantineLeeches.length})`, icon: <Bug className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" /> },
              ],
            },
          ].map((group) => (
            <div
              key={group.groupId}
              data-testid={`tests-tab-group-${group.groupId}`}
              className="flex flex-col sm:flex-row sm:items-center gap-1.5"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-myanmar leading-[1.68] py-0.5 px-2 sm:w-36 shrink-0">
                {group.groupLabel}
              </span>
              <div className="flex items-center flex-wrap gap-1 relative flex-1 min-w-0">
                {group.tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer flex items-center space-x-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {isActive && (
                        <m.div
                          layoutId="activeTestTab"
                          className="absolute inset-0 bg-primary rounded-xl shadow-xs"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center space-x-1.5 font-myanmar leading-[1.68] py-0.5">
                        {tab.icon}
                        <span>{tab.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVE WEAK-POINT / LEECH DRILL RUNNER MODAL */}
      {activeDrill && (
        <PaperCard accent="indigo" padding="lg" className="space-y-5 animate-in zoom-in-95 duration-200">
          {!drillResult ? (
            <div className="space-y-4">
              {/* Drill Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border text-xs">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <StatusBadge tone="indigo" size="sm" icon={<Zap className="w-3 h-3" />} uppercase className="font-mono font-bold">
                    {activeDrill.title}
                  </StatusBadge>
                  {activeDrill.isLeechDrill && (
                    <StatusBadge tone="amber" size="xs" className="font-mono">
                      Leech Remediation
                    </StatusBadge>
                  )}
                </div>

                <div className="flex items-center space-x-3 text-muted-foreground font-mono">
                  <span className="tabular-nums">Question {currentDrillIndex + 1} of {activeDrill.questions.length}</span>
                  <Button variant="ghost" size="xs" onClick={() => setActiveDrill(null)}>
                    Exit Drill
                  </Button>
                </div>
              </div>

              <ProgressBar
                value={currentDrillIndex + 1}
                max={activeDrill.questions.length}
                size="xs"
                tone="indigo"
              />

              {/* Current Question */}
              {activeDrill.questions[currentDrillIndex] && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[11px] font-mono text-muted-foreground uppercase">
                        Skill Focus: {activeDrill.questions[currentDrillIndex].skill}
                      </span>
                      {activeDrill.questions[currentDrillIndex].hint && (
                        <span className="text-[11px] text-[var(--tone-amber-fg)] font-mono italic">
                          Hint: {activeDrill.questions[currentDrillIndex].hint}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-foreground font-japanese tracking-wide leading-relaxed">
                      <InteractiveKanjiText
                        text={activeDrill.questions[currentDrillIndex].prompt}
                        sentenceContext={activeDrill.questions[currentDrillIndex].prompt}
                        onInspectKanji={(char, ctx) => {
                          if (!isKanjiChar(char)) return;
                          setDrillKanji(getOrDecomposeKanji(char, ctx));
                          setDrillKanjiContext(ctx);
                        }}
                        kanjiClassName="hover:text-primary"
                      />
                    </h3>
                  </div>

                  {/* 2x2 Options Tile Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(activeDrill.questions[currentDrillIndex].choices || [
                      activeDrill.questions[currentDrillIndex].answer,
                      'Other option A',
                      'Other option B',
                      'Other option C',
                    ]).map((choice, i) => {
                      const isSelected = drillSelectedChoice === choice;
                      const isCorrectAnswer =
                        choice.trim().toLowerCase() ===
                        activeDrill.questions[currentDrillIndex].answer.trim().toLowerCase();

                      let btnStyle =
                        'bg-card border-border text-foreground hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] shadow-2xs';

                      if (drillAnswerSubmitted) {
                        if (isCorrectAnswer) {
                          btnStyle = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]';
                        } else if (isSelected && !isCorrectAnswer) {
                          btnStyle = 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
                        } else {
                          btnStyle = 'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
                        }
                      } else if (isSelected) {
                        btnStyle = 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] ring-1 ring-primary shadow-xs';
                      }

                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSelectDrillChoice(choice)}
                          disabled={drillAnswerSubmitted}
                          className={`p-3.5 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${btnStyle}`}
                        >
                          <span className="flex items-center space-x-2.5">
                            <span className="w-5 h-5 rounded-full bg-[var(--surface-subtle)] text-muted-foreground border border-border text-[10px] flex items-center justify-center font-mono shrink-0">
                              {i + 1}
                            </span>
                            <span className="font-japanese text-sm">{choice}</span>
                          </span>

                          {drillAnswerSubmitted && (
                            <span>
                              {isCorrectAnswer ? (
                                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                              ) : isSelected ? (
                                <X className="w-4 h-4 text-[var(--tone-rose-fg)]" />
                              ) : null}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Immediate Feedback Banner */}
                  {drillAnswerSubmitted && (
                    <PaperCard variant="subtle" padding="sm" className="space-y-2 animate-in fade-in duration-150">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        {drillSelectedChoice?.trim().toLowerCase() ===
                        activeDrill.questions[currentDrillIndex].answer.trim().toLowerCase() ? (
                          <div className="flex items-center space-x-1.5 text-[var(--tone-emerald-fg)] text-xs font-bold font-mono font-myanmar">
                            <Check className="w-4 h-4" />
                            <span>အဖြေမှန် (Correct)</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1.5 text-[var(--tone-rose-fg)] text-xs font-bold font-mono font-myanmar">
                            <X className="w-4 h-4" />
                            <span>အဖြေမှား (Incorrect)</span>
                          </div>
                        )}
                        <span className="text-[11px] text-muted-foreground font-mono">
                          • အဖြေမှန်: {activeDrill.questions[currentDrillIndex].answer}
                        </span>
                      </div>
                      <p className="text-xs text-foreground leading-relaxed font-myanmar py-0.5">
                        <InteractiveKanjiText
                          text={activeDrill.questions[currentDrillIndex].explanation}
                          sentenceContext={activeDrill.questions[currentDrillIndex].prompt}
                          onInspectKanji={(char, ctx) => {
                            if (!isKanjiChar(char)) return;
                            setDrillKanji(getOrDecomposeKanji(char, ctx));
                            setDrillKanjiContext(ctx);
                          }}
                          kanjiClassName="hover:text-primary"
                        />
                      </p>
                      {(() => {
                        const q = activeDrill.questions[currentDrillIndex];
                        const pair = findMatchingGrammarContrastPair(`${q.prompt} ${q.answer} ${q.explanation}`);
                        if (!pair) return null;
                        return (
                          <button
                            type="button"
                            data-testid="drill-compare-grammar-btn"
                            onClick={() => setDrillContrastPairId(pair.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-mono bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] hover:brightness-95 transition cursor-pointer"
                          >
                            <span>{`Compare: ${pair.leftPattern} vs ${pair.rightPattern}`}</span>
                          </button>
                        );
                      })()}
                    </PaperCard>
                  )}

                  {/* Drill Bottom Actions */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-muted-foreground font-mono">
                      Keys 1-4 for quick selection
                    </span>

                    {!drillAnswerSubmitted ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleSubmitDrillAnswer}
                        disabled={!drillSelectedChoice}
                      >
                        <span className="font-myanmar leading-[1.68] py-0.5">အဖြေစစ်ဆေးမည် (Check)</span>
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleNextDrillQuestion}
                        rightIcon={<ChevronRight className="w-4 h-4" />}
                      >
                        <span className="font-myanmar leading-[1.68] py-0.5">
                          {currentDrillIndex < activeDrill.questions.length - 1
                            ? 'နောက်မေးခွန်းသို့ (Next)'
                            : 'ရလဒ်ကို ကြည့်မည် (View Results)'}
                        </span>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Drill Completed Screen */
            <div className="space-y-5 text-center py-4">
              <div
                className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center shadow-xs border ${
                  drillResult.score >= 80
                    ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
                    : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]'
                }`}
              >
                {drillResult.score >= 80 ? (
                  <Check className="w-8 h-8" />
                ) : (
                  <Flame className="w-8 h-8" />
                )}
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">
                  {drillResult.score >= 80 ? 'Targeted Drill Cleared!' : 'Remediation Session Completed'}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Target: {activeDrill.skillLabel} • Score: {drillResult.score}% (
                  {drillAnswers.filter((a) => a.isCorrect).length}/{drillAnswers.length} correct)
                </p>
              </div>

              {drillResult.rehabilitatedCount > 0 && (
                <div className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] rounded-xl p-3 max-w-md mx-auto text-xs text-[var(--tone-emerald-fg)] flex items-center justify-center space-x-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Successfully rehabilitated <strong>{drillResult.rehabilitatedCount} stubborn leech item(s)</strong>!
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setActiveDrill(null);
                    setActiveTab('analytics');
                  }}
                >
                  View Radar Analytics Progress
                </Button>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => startWeakPointDrill(activeDrill.focusSkill)}
                >
                  <span className="font-myanmar">ထပ်မံလေ့ကျင့်မည် (Drill Again)</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setActiveDrill(null)}>
                  <span className="font-myanmar">ပိတ်မည် (Close)</span>
                </Button>
              </div>
            </div>
          )}
        </PaperCard>
      )}

      {/* TAB CONTENT: Dokkai Reading Workbench */}
      {activeTab === 'dokkai' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <DokkaiReaderWorkbench
              availablePassages={ALL_DOKKAI_PASSAGES}
              initialLevel={profile.level}
              passageTranslationsMyById={DOKKAI_TRANSLATIONS_MY}
              isViewActive={isViewActive && activeTab === 'dokkai'}
              onExit={() => setActiveTab('tests')}
              onComplete={async (summary) => {
                const assessmentResult: AssessmentResult = {
                  id: `asmt_dokkai_${Date.now()}`,
                  type: 'weekly',
                  level: profile.level,
                  takenAt: new Date().toISOString(),
                  score: Math.round(summary.accuracy),
                  accuracy: Math.round(summary.accuracy) / 100,
                  totalQuestions: summary.totalQuestions,
                  correctQuestions: summary.correctCount,
                  durationSeconds: summary.elapsedSeconds,
                  bySkill: {
                    vocab: { correct: 0, total: 0, accuracy: 0 },
                    kanji: { correct: 0, total: 0, accuracy: 0 },
                    grammar: { correct: 0, total: 0, accuracy: 0 },
                    reading: {
                      correct: summary.correctCount,
                      total: summary.totalQuestions,
                      accuracy: summary.totalQuestions > 0 ? summary.correctCount / summary.totalQuestions : 0,
                    },
                    listening: { correct: 0, total: 0, accuracy: 0 },
                  },
                  passed: summary.accuracy >= 80,
                  weakSkills: summary.accuracy < 80 ? ['reading'] : [],
                  failedItemIds: [],
                };
                await db.assessments.add(assessmentResult);
                await loadAssessmentData();
                showStatusNotification(
                  summary.accuracy >= 80
                    ? `読解スコア（${summary.cpm} CPM）が正常に記録され、レーダーチャートが更新されました！`
                    : `読解スコア（${summary.cpm} CPM）が記録されました。弱点補強ドリルで読解力を鍛えましょう。`,
                  4000
                );
              }}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Choukai Listening Studio */}
      {activeTab === 'choukai' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <ChoukaiWorkbench
              isViewActive={isViewActive && activeTab === 'choukai'}
              onExit={() => setActiveTab('tests')}
              onComplete={async (result) => {
                const assessmentResult: AssessmentResult = {
                  id: `asmt_choukai_${Date.now()}`,
                  type: 'weekly',
                  level: profile.level,
                  takenAt: new Date().toISOString(),
                  score: result.score,
                  accuracy: result.accuracy,
                  totalQuestions: result.total,
                  correctQuestions: result.correct,
                  durationSeconds: 90,
                  bySkill: {
                    vocab: { correct: 0, total: 0, accuracy: 0 },
                    kanji: { correct: 0, total: 0, accuracy: 0 },
                    grammar: { correct: 0, total: 0, accuracy: 0 },
                    reading: { correct: 0, total: 0, accuracy: 0 },
                    listening: {
                      correct: result.correct,
                      total: result.total,
                      accuracy: result.accuracy,
                    },
                  },
                  passed: result.accuracy >= 0.8,
                  weakSkills: result.accuracy < 0.8 ? ['listening'] : [],
                  failedItemIds: result.accuracy < 0.8 ? [result.scenarioId] : [],
                };
                await db.assessments.add(assessmentResult);
                await loadAssessmentData();
                showStatusNotification(
                  result.accuracy >= 0.8
                    ? '聴解スコアが正常に記録され、レーダーチャートが更新されました！'
                    : '聴解スコアが記録されました。弱点補強ドリルで復習しましょう。',
                  4000
                );
              }}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Star Scramble Lab (★ 文法・並べ替え) */}
      {activeTab === 'scramble' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <StarScrambleTrainer
              isViewActive={isViewActive && activeTab === 'scramble'}
              onExit={() => setActiveTab('tests')}
              onComplete={async (summary) => {
                const assessmentResult: AssessmentResult = {
                  id: `asmt_scramble_${Date.now()}`,
                  type: 'weekly',
                  level: profile.level,
                  takenAt: new Date().toISOString(),
                  score: summary.score,
                  accuracy: summary.accuracy / 100,
                  totalQuestions: summary.totalPuzzles,
                  correctQuestions: Math.round((summary.accuracy / 100) * summary.totalPuzzles),
                  durationSeconds: 150,
                  bySkill: {
                    vocab: { correct: 0, total: 0, accuracy: 0 },
                    kanji: { correct: 0, total: 0, accuracy: 0 },
                    grammar: {
                      correct: Math.round((summary.accuracy / 100) * summary.totalPuzzles),
                      total: summary.totalPuzzles,
                      accuracy: summary.accuracy / 100,
                    },
                    reading: {
                      correct: Math.round((summary.accuracy / 100) * summary.totalPuzzles),
                      total: summary.totalPuzzles,
                      accuracy: summary.accuracy / 100,
                    },
                    listening: { correct: 0, total: 0, accuracy: 0 },
                  },
                  passed: summary.score >= 75,
                  weakSkills: summary.score < 75 ? ['grammar'] : [],
                  failedItemIds: [],
                };
                await db.assessments.add(assessmentResult);
                await loadAssessmentData();
                showStatusNotification(
                  summary.score >= 75
                    ? '★ 文法・並べ替えスコアが正常に記録され、レーダー分析が更新されました！'
                    : '★ 文法・並べ替えスコアが記録されました。接続ルールを確認して再挑戦しましょう。',
                  4000
                );
              }}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Pitch Accent Auditory Contrast Trainer (アクセント対比訓練) */}
      {activeTab === 'pitch' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <PitchContrastTrainer
              isViewActive={isViewActive && activeTab === 'pitch'}
              onClose={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Verb Conjugation & Keigo Drills */}
      {activeTab === 'conjugation' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <ConjugationKeigoLab
              isViewActive={isViewActive && activeTab === 'conjugation'}
              onExit={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Grammar Compare (Side-by-side) */}
      {activeTab === 'compare' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <GrammarCompareLab
              initialLevel={profile.level}
              onExit={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Look-Alike Kanji Confusion Pairs */}
      {activeTab === 'kanji_confusion' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <KanjiConfusionDrill onExit={() => setActiveTab('tests')} />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Listen & Write Dictation */}
      {activeTab === 'dictation' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <DictationLab
              initialLevel={profile.level}
              isViewActive={isViewActive && activeTab === 'dictation'}
              onExit={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Active Recall, Context Cloze, Interleaving & Weakness Practice */}
      {activeTab === 'recall' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <ActiveRecallLab
              initialLevel={profile.level}
              isViewActive={isViewActive && activeTab === 'recall'}
              onExit={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Grammar Cram Lab (သဒ္ဒါ အထူးလေ့ကျင့်ရေး) */}
      {activeTab === 'cram' && (
        <div className="space-y-4">
          <Suspense fallback={<TestsTabFallback />}>
            <GrammarCramLab
              profile={profile}
              isViewActive={isViewActive && activeTab === 'cram'}
              onExit={() => setActiveTab('tests')}
            />
          </Suspense>
        </div>
      )}

      {/* TAB CONTENT: Radar Analytics */}
      {activeTab === 'analytics' && (
        <Suspense fallback={<TestsTabFallback />}>
          <TestAnalyticsScreen
            profile={profile}
            onNavigateToTests={() => setActiveTab('tests')}
            onLaunchDrill={startWeakPointDrill}
          />
        </Suspense>
      )}

      {/* TAB CONTENT: Leech Quarantine */}
      {activeTab === 'quarantine' && (
        <div className="space-y-6">
          {/* Bunpro-Inspired 4-Stage Leech Ghost Quarantine */}
          <Suspense fallback={<TestsTabFallback />}>
            <GhostQuarantineHub />
          </Suspense>

          <PaperCard padding="lg" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <StatusBadge tone="amber" size="xs" uppercase className="font-mono font-bold">
                    Quarantine Sandbox
                  </StatusBadge>
                  <span className="text-xs text-muted-foreground font-mono">
                    {quarantineLeeches.length} items flagged with persistent failure
                  </span>
                </div>
                <h2 className="text-xl font-bold text-foreground flex items-center space-x-2">
                  <Bug className="w-5 h-5 text-[var(--tone-amber-fg)]" />
                  <span>Stubborn Item Quarantine &amp; Isolated Review</span>
                </h2>
                <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                  When a flashcard accumulates high lapse counts (≥3-5 failures), it enters Leech Quarantine. This prevents interference loops from dragging down your regular daily SRS retention. Practice these items in targeted quarantine drills to restore fluency.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <Button
                  variant="urgent"
                  size="sm"
                  onClick={() => startWeakPointDrill('mixed_leeches')}
                  disabled={quarantineLeeches.length === 0}
                  leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                >
                  Drill All Quarantined Items
                </Button>
                <Button
                  variant="tint-amber"
                  size="sm"
                  onClick={() => setActiveTab('cram')}
                  leftIcon={<Flame className="w-3.5 h-3.5" />}
                >
                  <span className="font-myanmar">သဒ္ဒါ Cram Lab သို့</span>
                </Button>
                {quarantineLeeches.length === 0 && (
                  <Button variant="secondary" size="sm" onClick={handleSeedQuarantine}>
                    Simulate Diagnostic Leeches
                  </Button>
                )}
              </div>
            </div>
          </PaperCard>

          {/* Quarantined List */}
          {quarantineLeeches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {quarantineLeeches.map((leech) => (
                <PaperCard
                  key={leech.cardId}
                  padding="sm"
                  className="space-y-3 hover:border-[var(--tone-amber-border)] transition group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                          {leech.itemType}
                        </StatusBadge>
                        <span className="text-[10px] font-mono text-muted-foreground">{leech.lessonId}</span>
                      </div>
                      <h4 className="text-xl font-bold font-japanese text-foreground tracking-wide mt-1">
                        {leech.prompt}
                      </h4>
                      {leech.reading && leech.reading !== leech.prompt && (
                        <p className="text-xs text-[var(--tone-indigo-fg)] font-japanese font-medium">
                          「{leech.reading}」
                        </p>
                      )}
                    </div>

                    <div className="text-right space-y-1 shrink-0">
                      <StatusBadge tone="rose" size="xs" icon={<AlertCircle className="w-3 h-3" />} className="font-mono font-bold">
                        {leech.lapses} Lapses
                      </StatusBadge>
                      <div className="text-[10px] font-mono text-muted-foreground">
                        {leech.errorCount} failures / {leech.reviewCount || leech.lapses} reviews
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[var(--surface-subtle)] border border-border text-xs text-foreground space-y-1">
                    <div className="text-foreground">
                      <strong>Meaning:</strong> {leech.meaning}
                    </div>
                    {leech.exampleSentence && (
                      <div className="text-[11px] text-muted-foreground font-japanese italic truncate">
                        {leech.exampleSentence}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => startWeakPointDrill('mixed_leeches')}
                      className="text-[var(--tone-amber-fg)] hover:underline font-medium flex items-center space-x-1 transition cursor-pointer"
                    >
                      <span>Practice in Isolation</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <Button
                      variant="tint-emerald"
                      size="xs"
                      onClick={() => handleRehabilitateItem(leech.cardId)}
                      disabled={rehabilitatingCardId === leech.cardId}
                      leftIcon={
                        rehabilitatingCardId === leech.cardId ? (
                          <RotateCcw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )
                      }
                    >
                      Rehabilitate
                    </Button>
                  </div>
                </PaperCard>
              ))}
            </div>
          ) : (
            <PaperCard variant="outline" className="text-center py-12 space-y-3">
              <ShieldCheck className="w-12 h-12 text-[var(--tone-emerald-fg)] mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-foreground">Quarantine Zone Clean</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  No stubborn leech items currently detected with repetitive failure lapses.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={handleSeedQuarantine}>
                Populate Diagnostic Leeches for Demonstration
              </Button>
            </PaperCard>
          )}
        </div>
      )}

      {/* TAB CONTENT: Tests & Blueprints */}
      {activeTab === 'tests' && (
        <>
          {/* Official N2 Mock Simulation Hero Card */}
          <PaperCard accent="indigo" padding="lg" radius="3xl" className="group transition">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-4 max-w-2xl">
                <div className="flex items-center space-x-3 flex-wrap gap-y-2">
                  {readiness && (
                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[var(--surface-subtle)] border border-border">
                      <ProgressRing
                        percent={readiness.overallReadinessPct || 0}
                        size={34}
                        strokeWidth={3}
                        tone="indigo"
                      >
                        <span className="text-[10px] font-mono font-bold text-foreground tabular-nums">
                          {readiness.overallReadinessPct}%
                        </span>
                      </ProgressRing>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                        Readiness
                      </span>
                    </div>
                  )}

                  <StatusBadge tone="indigo" size="md" icon={<Award className="w-3.5 h-3.5" />} uppercase className="font-mono font-bold">
                    HONBAN SIMULATION · 本番模試
                  </StatusBadge>
                  <StatusBadge tone="indigo" size="sm" className="font-mono">
                    {`Current Level: ${profile.level}`}
                  </StatusBadge>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-japanese">
                    Official JLPT N2 Full Mock Exam Simulator (本番シミュレーション)
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    Test your exam stamina in N2-format dual sessions (your study track: <strong>{profile.level}</strong>): <strong>Section 1 (105 min)</strong> Language Knowledge &amp; split-pane Dokkai reading passages, followed by <strong>Section 2 (50 min)</strong> non-stop Choukai listening tape track. Evaluated under official 180-point scaled algorithms with sectional 19/60 benchmark verification.
                  </p>
                </div>

                {/* Badges / Metrics Pills */}
                <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono pt-1">
                  <StatusBadge tone="neutral" size="md" icon={<Clock className="w-3.5 h-3.5 text-primary" />}>
                    Sec 1: 105 Min (言語知識・読解)
                  </StatusBadge>
                  <StatusBadge tone="neutral" size="md" icon={<Headphones className="w-3.5 h-3.5 text-primary" />}>
                    Sec 2: 50 Min (聴解)
                  </StatusBadge>
                  <StatusBadge tone="neutral" size="md" icon={<Award className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" />}>
                    180 Scaled Points (60 / 60 / 60)
                  </StatusBadge>
                  <StatusBadge tone="amber" size="md">
                    Pass: ≥ 90 Total &amp; ≥ 19/Section
                  </StatusBadge>
                  <Button
                    variant="tint-indigo"
                    size="xs"
                    onClick={() => setActiveTab('analytics')}
                    rightIcon={<ChevronRight className="w-3 h-3" />}
                  >
                    View Sectional Cutoffs (基準点)
                  </Button>
                </div>

                {/* Latest Mock Exam Score banner if taken */}
                {(() => {
                  const latestMock = assessmentHistory.find(
                    (a) => a.id.startsWith('asmt_mock_n2') || (a.type === 'level' && a.durationSeconds && a.durationSeconds > 600)
                  );
                  if (!latestMock) return null;
                  return (
                    <div className="bg-[var(--surface-subtle)] border border-border p-3 rounded-2xl text-xs flex items-center flex-wrap gap-3 text-foreground">
                      <span className="text-[10px] uppercase font-mono text-muted-foreground">Latest Honban Record:</span>
                      <span className="font-mono font-bold text-foreground tabular-nums">
                        {Math.round(latestMock.score * 1.8)} / 180 点
                      </span>
                      <StatusBadge tone={latestMock.passed ? 'emerald' : 'rose'} size="xs" className="font-mono font-bold">
                        {latestMock.passed ? '合格 PASS' : '不合格 FAIL'}
                      </StatusBadge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {new Date(latestMock.takenAt).toLocaleDateString()}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Start Simulation CTA Button */}
              <div className="shrink-0 flex flex-col items-stretch sm:items-center">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    setIsMockExamActive(true);
                    onTestActiveChange?.(true);
                  }}
                  leftIcon={<Sparkles className="w-4 h-4" />}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  <span>Start Full Simulation (本番模試を開始)</span>
                </Button>
                <span className="text-[10px] text-muted-foreground font-mono text-center mt-2">
                  Strict exam rules • Official scoring
                </span>
              </div>
            </div>
          </PaperCard>

          {/* Quick Weak-Point Action Banner (only shown when actual assessment/mastery data exists) */}
          {weaknessReport && weaknessReport.hasPerformanceData && (
            <PaperCard padding="sm" radius="xl" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex items-center justify-center shrink-0 text-[var(--tone-rose-fg)]">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="text-xs font-bold text-foreground">
                      Weak-Point Remediation Available: {weaknessReport.weakestSkillLabel}
                    </span>
                    <StatusBadge tone="rose" size="xs" className="font-mono font-bold">
                      {weaknessReport.weakestSkillScore}% vs {weaknessReport.targetThresholdPct}%
                    </StatusBadge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Launch a 12-question custom practice session targeted at your lowest radar competency.
                  </p>
                </div>
              </div>

              <Button
                variant="urgent"
                size="sm"
                onClick={() => startWeakPointDrill(weaknessReport.weakestSkill)}
                leftIcon={<Zap className="w-3.5 h-3.5" />}
                className="shrink-0"
              >
                Launch Drill
              </Button>
            </PaperCard>
          )}

          {/* Interactive Dokkai Workbench Spotlight Card */}
          <PaperCard padding="sm" radius="xl" interactive className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-center shrink-0 text-[var(--tone-indigo-fg)]">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-foreground font-japanese">
                    Interactive Dokkai (Reading Comprehension) Workbench
                  </h3>
                  <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                    短文 · 中文 · 長文
                  </StatusBadge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                  Train reading stamina with split-pane passages, toggleable Furigana, paragraph numbers (¶), sentence arguments highlighter (筆者の主張), real-time CPM speed metrics, answer evidence-linking, and 1-Click Vocab Mining to SRS.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab('dokkai')}
              leftIcon={<BookOpen className="w-3.5 h-3.5" />}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="shrink-0 self-start md:self-center"
            >
              Launch Dokkai Workbench
            </Button>
          </PaperCard>

          {/* Interactive Choukai & Shadowing Studio Spotlight Card */}
          <PaperCard padding="sm" radius="xl" interactive className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-center shrink-0 text-[var(--tone-indigo-fg)]">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-foreground font-japanese">
                    Choukai (Listening Comprehension) &amp; Shadowing Studio
                  </h3>
                  <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                    課題理解 · ポイント理解 · 即時応答
                  </StatusBadge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                  Train listening acuity with 3-stage visibility (Blind Exam, Script, Clue Breakdown), speaker pitch modulation, speed selection (0.75x–1.25x), sentence-by-sentence shadowing loops (AB-Repeat), and distractor trap breakdowns.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab('choukai')}
              leftIcon={<Headphones className="w-3.5 h-3.5" />}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="shrink-0 self-start md:self-center"
            >
              Launch Choukai Lab
            </Button>
          </PaperCard>

          {/* Interactive Star Scramble Lab Spotlight Card */}
          <PaperCard padding="sm" radius="2xl" interactive className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] flex items-center justify-center shrink-0 text-[var(--tone-amber-fg)]">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-foreground font-japanese">
                    ★ JLPT Star Grammar Puzzle (ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း)
                  </h3>
                  <StatusBadge tone="amber" size="xs" className="font-mono font-bold">
                    配点対象 · 接続連鎖分析
                  </StatusBadge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                  Master the highest-weight grammar question on the JLPT with authentic 4-blank puzzle slots <code className="text-[var(--tone-amber-fg)] font-mono">[ 1 ] [ 2 ] [ ★ ] [ 4 ]</code>, number shortcuts (1–4), instant grammatical connection diagrams (<span className="font-japanese text-foreground">接続の理由</span>), and English &amp; Burmese translations.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab('scramble')}
              leftIcon={<Star className="w-3.5 h-3.5 fill-current" />}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="shrink-0 self-start md:self-center"
            >
              <span className="font-myanmar">★ စတင်လေ့ကျင့်မည် (Launch Star Puzzle)</span>
            </Button>
          </PaperCard>

          {/* Required Honest Readiness Indicator Policy Banner */}
          <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl p-4 flex items-start space-x-3 text-xs text-[var(--tone-amber-fg)]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-foreground">Learning Readiness Indicator Policy:</strong>
              <span>
                This tool provides a <strong>learning readiness indicator — not a prediction of actual JLPT results</strong>. Official JLPT outcomes depend on examination room performance, official test scoring, and broader unscripted exposure.
              </span>
            </div>
          </div>

          {/* Active Formal Assessment Test Modal/View */}
          {activeTestType && (
            <PaperCard padding="lg" className="space-y-4">
              {!testResult ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs text-muted-foreground pb-2 border-b border-border">
                    <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                      {activeTestType.toUpperCase()} ASSESSMENT
                    </StatusBadge>
                    <span className="font-mono tabular-nums">Question {currentQIndex + 1} of {testQuestions.length}</span>
                  </div>

                  <ProgressBar value={currentQIndex + 1} max={testQuestions.length} size="xs" tone="indigo" />

                  {testQuestions[currentQIndex] && (
                    <div className="space-y-4">
                      <h3 className="text-base font-semibold text-foreground font-japanese leading-relaxed">
                        {testQuestions[currentQIndex].prompt}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {assessmentSession.getOptions(testQuestions[currentQIndex]).map((opt, i) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className="p-3 rounded-xl border border-border bg-card hover:border-[var(--tone-indigo-border)] hover:bg-[var(--surface-subtle)] text-foreground text-left text-xs font-medium transition flex items-center justify-between cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="flex items-center">
                              <span className="w-5 h-5 rounded-full bg-[var(--surface-subtle)] border border-border text-muted-foreground text-[10px] flex items-center justify-center mr-2 font-mono">
                                {i + 1}
                              </span>
                              <span className="font-japanese">{opt.text}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <div
                    className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center shadow-xs border ${
                      testResult.passed
                        ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
                        : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]'
                    }`}
                  >
                    {testResult.passed ? <Check className="w-8 h-8" /> : <X className="w-8 h-8" />}
                  </div>
                  <h3 className="text-xl font-bold text-foreground">
                    {testResult.passed ? 'Assessment Passed!' : 'Assessment Not Passed'}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Score: {testResult.score}% • Duration: {Math.round(testResult.durationSeconds / 60)} min
                  </p>

                  {testResult.comparisonWithPrior && (
                    <div className="text-xs text-muted-foreground bg-[var(--surface-subtle)] p-2.5 rounded-lg border border-border inline-block">
                      Comparison vs prior:{' '}
                      {testResult.comparisonWithPrior.scoreDiff >= 0
                        ? `+${testResult.comparisonWithPrior.scoreDiff}%`
                        : `${testResult.comparisonWithPrior.scoreDiff}%`}{' '}
                      score change
                    </div>
                  )}

                  {/* Review of incorrect answers */}
                  {answers.some((a) => !a.isCorrect) && (
                    <div className="text-left mt-4 p-4 bg-[var(--surface-subtle)] border border-border rounded-xl space-y-3 max-w-xl mx-auto">
                      <h4 className="text-xs font-semibold uppercase text-[var(--tone-rose-fg)]">Questions to Review</h4>
                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {answers
                          .filter((a) => !a.isCorrect)
                          .map((item, idx) => (
                            <div key={idx} className="border-b border-border pb-2 last:border-0 text-xs space-y-1">
                              <p className="text-foreground font-medium font-japanese">{item.question.prompt}</p>
                              <p className="text-[var(--tone-rose-fg)] text-[11px]">Correct Answer: {item.question.answer}</p>
                              {item.question.explanation && (
                                <p className="text-muted-foreground text-[10px]">{item.question.explanation}</p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  <Button variant="secondary" size="sm" onClick={() => setActiveTestType(null)}>
                    Close Assessment
                  </Button>
                </div>
              )}
            </PaperCard>
          )}

          {/* Brand-New Learner: Non-Destructive "Start Here" Onboarding Roadmap */}
          {isBrandNewLearner && (
            <PaperCard accent="indigo" padding="lg" radius="3xl" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center flex-wrap gap-2">
                      Start Here · စတင်လေ့လာရန် လမ်းညွှန်
                      <StatusBadge tone="indigo" size="xs" className="font-mono">
                        New Learner Roadmap
                      </StatusBadge>
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 font-myanmar leading-relaxed py-0.5">
                      JLPT {profile.level} အောင်မြင်ရန်အတွက် လိုက်နာရမည့် အခြေခံ အဆင့် ၃ ဆင့်
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onStartLessonTest(activeLesson.id)}
                  leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                  className="shrink-0"
                >
                  Start Step 1 (Lesson {activeLesson.number})
                </Button>
              </div>

              {/* 3-Step Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                <PaperCard variant="subtle" padding="sm" className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-6 h-6 rounded-lg bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] font-bold font-mono text-xs flex items-center justify-center">
                      1
                    </span>
                    <StatusBadge tone="emerald" size="xs" uppercase className="font-mono">
                      Current Step
                    </StatusBadge>
                  </div>
                  <h3 className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                    Step 1: First Lesson (ပထမဆုံး သင်ခန်းစာ)
                  </h3>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Study Lesson {activeLesson.number}: {activeLesson.title}. Complete vocabulary, kanji, and grammar stages, then pass the immediate lesson assessment.
                  </p>
                </PaperCard>

                <PaperCard variant="subtle" padding="sm" className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-6 h-6 rounded-lg bg-card border border-border text-foreground font-bold font-mono text-xs flex items-center justify-center">
                      2
                    </span>
                    <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                      Next Up
                    </StatusBadge>
                  </div>
                  <h3 className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                    Step 2: First SRS Review (ပထမဆုံး SRS ကတ်လေ့ကျင့်မှု)
                  </h3>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Open the Cram Lab or Flashcard deck to review new cards. Spaced repetition solidifies long-term memory toward the 85% retention gate.
                  </p>
                </PaperCard>

                <PaperCard variant="subtle" padding="sm" className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-6 h-6 rounded-lg bg-card border border-border text-foreground font-bold font-mono text-xs flex items-center justify-center">
                      3
                    </span>
                    <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                      Milestone
                    </StatusBadge>
                  </div>
                  <h3 className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                    Step 3: First Assessment (ပထမဆုံး အကဲဖြတ် စာမေးပွဲ)
                  </h3>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Take a Weekly Review Test or Chapter Audit to test reading, listening, vocabulary, and grammar under exam conditions.
                  </p>
                </PaperCard>
              </div>
            </PaperCard>
          )}

          {/* Recommended Next Step Action Panel */}
          {readiness && (() => {
            const recommendation = getRecommendedNextStep();
            if (!recommendation) return null;
            const ActionIcon = recommendation.actionIcon;

            return (
              <PaperCard accent="amber" padding="lg" radius="3xl" className="space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--tone-amber-fg)] block">
                        Recommended Next Step · အကြံပြုထားသော နောက်တစ်ဆင့်
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                        {recommendation.title}
                      </h3>
                    </div>
                  </div>
                  <StatusBadge tone="neutral" size="xs" className="self-start sm:self-auto font-mono font-semibold shrink-0">
                    {recommendation.badgeText}
                  </StatusBadge>
                </div>

                <div className="text-xs space-y-1 text-muted-foreground">
                  <p>{recommendation.descriptionEn}</p>
                  <p className="font-myanmar text-[11px] text-muted-foreground leading-relaxed py-0.5">
                    {recommendation.descriptionMy}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Target: <strong className="text-foreground">{recommendation.gateName}</strong>
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={recommendation.onClick}
                    leftIcon={<ActionIcon className="w-3.5 h-3.5" />}
                  >
                    {recommendation.actionLabel}
                  </Button>
                </div>
              </PaperCard>
            );
          })()}

          {/* JLPT Learning Readiness Engine Gauge */}
          {readiness && (
            <PaperCard accent="emerald" padding="lg" radius="3xl" className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
                <div className="flex items-center space-x-4">
                  <ProgressRing
                    percent={readiness.overallReadinessPct || 0}
                    size={64}
                    strokeWidth={5}
                    tone="emerald"
                  >
                    <span className="text-sm font-mono font-bold text-foreground tabular-nums">
                      {readiness.overallReadinessPct}%
                    </span>
                  </ProgressRing>

                  <div>
                    <h2 className="text-lg font-bold text-foreground flex items-center space-x-2">
                      <Award className="w-5 h-5 text-[var(--tone-emerald-fg)]" />
                      <span>JLPT {profile.level} Conjunctive Readiness Engine</span>
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Overall composite requires meeting all 5 prerequisite retention &amp; score gates.
                    </p>
                  </div>
                </div>

                <StatusBadge
                  tone={
                    readiness.status === 'ready'
                      ? 'emerald'
                      : readiness.status === 'approaching_readiness'
                      ? 'indigo'
                      : 'neutral'
                  }
                  size="md"
                  uppercase
                  className="self-start sm:self-auto font-mono font-semibold"
                >
                  {readiness.status.replace('_', ' ')}
                </StatusBadge>
              </div>

              {/* All 5 Prerequisite Readiness Gates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {[
                  {
                    label: 'Lesson Curriculum Mastery (သင်ရိုးပြီးမြောက်မှု)',
                    passed: readiness.lessonMasteryPct >= 90,
                    progressText: `${readiness.lessonMasteryPct}% / 90%`,
                    pct: readiness.lessonMasteryPct,
                    tone: 'indigo' as const,
                    spanFull: false,
                  },
                  {
                    label: 'Lesson Retention Rate (သင်ခန်းစာ မှတ်မိမှုနှုန်း)',
                    passed: readiness.lessonRetentionPct >= 50,
                    progressText: `${readiness.lessonRetentionPct}% / 50%`,
                    pct: readiness.lessonRetentionPct,
                    tone: 'indigo' as const,
                    spanFull: false,
                  },
                  {
                    label: 'SRS 30-Day True Retention (ရက် ၃၀ SRS မှတ်ဉာဏ်ထိန်းသိမ်းမှု)',
                    passed: readiness.hasSrsData && readiness.srs30DayRetentionPct >= 85,
                    progressText: readiness.hasSrsData
                      ? `${readiness.srs30DayRetentionPct}% / 85%`
                      : 'No data yet (ဒေတာမရှိသေးပါ)',
                    pct: readiness.hasSrsData ? readiness.srs30DayRetentionPct : 0,
                    tone: 'emerald' as const,
                    spanFull: false,
                  },
                  {
                    label: 'Weekly Tests Avg Score (အပတ်စဉ် စာမေးပွဲ ပျမ်းမျှရမှတ်)',
                    passed: readiness.weeklyTestsAvgPct >= 75,
                    progressText:
                      readiness.weeklyTestsAvgPct > 0
                        ? `${readiness.weeklyTestsAvgPct}% / 75%`
                        : 'No tests yet (0%) / 75%',
                    pct: readiness.weeklyTestsAvgPct,
                    tone: 'amber' as const,
                    spanFull: false,
                  },
                  {
                    label: `JLPT ${profile.level} Level Readiness Test (${profile.level} အဆင့်စစ် စာမေးပွဲ အောင်မြင်မှု)`,
                    passed: readiness.levelTestPassed,
                    progressText: readiness.levelTestPassed
                      ? 'Passed (အောင်မြင်ပြီး) · 100% / Pass'
                      : 'Pending Examination (မဖြေရသေး/မအောင်သေး) · 0% / Pass',
                    pct: readiness.levelTestPassed ? 100 : 0,
                    tone: 'indigo' as const,
                    spanFull: true,
                  },
                ].map((gate) => (
                  <PaperCard
                    key={gate.label}
                    variant="subtle"
                    padding="sm"
                    className={`space-y-2 ${gate.spanFull ? 'sm:col-span-2' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-foreground font-myanmar leading-relaxed">
                        {gate.label}
                      </span>
                      <StatusBadge
                        tone={gate.passed ? 'emerald' : 'amber'}
                        size="xs"
                        icon={gate.passed ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        className="font-mono font-semibold shrink-0"
                      >
                        {gate.passed ? 'Pass (အောင်မြင်ပြီး)' : 'Pending (လိုအပ်နေသေးသည်)'}
                      </StatusBadge>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground font-mono">
                      <span>Progress / Target:</span>
                      <span className="text-foreground font-bold font-myanmar">{gate.progressText}</span>
                    </div>
                    <ProgressBar value={Math.min(100, gate.pct)} size="sm" tone={gate.tone} />
                  </PaperCard>
                ))}
              </div>
            </PaperCard>
          )}

          {/* Assessment Battery Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {/* Dynamic Current Lesson Test Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="emerald" size="xs" uppercase className="font-mono">
                    Immediate
                  </StatusBadge>
                  <BookOpen className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Current Lesson Test</h3>
                <p className="text-xs text-muted-foreground">
                  Lesson {activeLesson.number}: {activeLesson.title}
                </p>
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onStartLessonTest(activeLesson.id)}
              >
                Start Lesson {activeLesson.number}
              </Button>
            </PaperCard>

            {/* Weekly Test Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                    Audit
                  </StatusBadge>
                  <Clock className="w-4 h-4 text-muted-foreground" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Weekly Review Test</h3>
                <p className="text-xs text-muted-foreground">
                  45 min • 33 questions covering all 5 skills across recent units.
                </p>
              </div>

              <Button variant="subtle" size="sm" fullWidth onClick={() => startAssessment('weekly')}>
                Start Weekly
              </Button>
            </PaperCard>

            {/* Monthly Test Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono">
                    Stage
                  </StatusBadge>
                  <Clock className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Monthly Synthesis</h3>
                <p className="text-xs text-muted-foreground">
                  75 min • 51 questions with mixed synthesis &amp; recall.
                </p>
              </div>

              <Button variant="subtle" size="sm" fullWidth onClick={() => startAssessment('monthly')}>
                Start Monthly
              </Button>
            </PaperCard>

            {/* Dokkai Reading Stamina Benchmark Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="rose" size="xs" uppercase className="font-mono">
                    Stamina
                  </StatusBadge>
                  <BookOpen className="w-4 h-4 text-[var(--tone-rose-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Dokkai Lab</h3>
                <p className="text-xs text-muted-foreground">
                  55 min • Tanki, Chuki &amp; Choubun with live CPM speed gauge.
                </p>
              </div>

              <Button
                variant="subtle"
                size="sm"
                fullWidth
                onClick={() => setActiveTab('dokkai')}
                leftIcon={<BookOpen className="w-3.5 h-3.5" />}
              >
                Open Reading
              </Button>
            </PaperCard>

            {/* Choukai Listening Studio Benchmark Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono">
                    Aural
                  </StatusBadge>
                  <Headphones className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Choukai Lab</h3>
                <p className="text-xs text-muted-foreground">
                  Kadai, Point &amp; Sokuji scenarios with 3-stage visibility.
                </p>
              </div>

              <Button
                variant="subtle"
                size="sm"
                fullWidth
                onClick={() => setActiveTab('choukai')}
                leftIcon={<Headphones className="w-3.5 h-3.5" />}
              >
                Open Listening
              </Button>
            </PaperCard>

            {/* Star Question Scramble Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="amber" size="xs" uppercase className="font-mono">
                    ★ Grammar
                  </StatusBadge>
                  <Star className="w-4 h-4 text-[var(--tone-amber-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">★ JLPT Star Grammar Puzzle</h3>
                <p className="text-xs text-muted-foreground font-myanmar leading-relaxed">
                  ကြယ်ပွင့် ဝါကျစီ လေ့ကျင့်ခန်း • JLPT sentence reordering with grammatical connection chains.
                </p>
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => setActiveTab('scramble')}
                leftIcon={<Star className="w-3.5 h-3.5 fill-current" />}
              >
                <span className="font-myanmar">★ စတင်လေ့ကျင့်မည် (Star Puzzle)</span>
              </Button>
            </PaperCard>

            {/* Level Test (Test Out) Card */}
            <PaperCard padding="sm" interactive className="space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="indigo" size="xs" uppercase className="font-mono">
                    Simulation
                  </StatusBadge>
                  <Clock className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground">{profile.level} Level Test</h3>
                <p className="text-xs text-muted-foreground">
                  90 min • 70 questions • Full JLPT readiness verification.
                </p>
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => startAssessment('level')}
              >
                Take Level Test
              </Button>
            </PaperCard>
          </div>
        </>
      )}

      <KanjiDrawer
        kanji={drillKanji}
        isOpen={Boolean(drillKanji)}
        onClose={() => setDrillKanji(null)}
        sentenceContext={drillKanjiContext}
      />

      <GrammarContrastModal
        isOpen={Boolean(drillContrastPairId)}
        highlightPairId={drillContrastPairId || undefined}
        onClose={() => setDrillContrastPairId(null)}
      />
    </PageContainer>
  );
};
