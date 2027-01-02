import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  AlertCircle,
  Flag,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check,
  Layers,
  ListOrdered,
  Volume2,
  LogOut,
} from 'lucide-react';
import {
  JLPTLevel,
  ExamQuestion,
  UserExamAnswer,
  ExamScoreReport,
  JLPT_EXAM_CONFIGS,
  generateMockExam,
  calculateScaledScore,
  quarantineMissedExamQuestions,
  persistExamResult,
} from '../../domain/exam/exam-engine';
import { db, ExamResultRecord } from '../../data/db/dexie-db';
import { SRSCard } from '../../domain/models/types';
import { VoiceMissingBanner } from '../components/VoiceMissingBanner';
import { ExamResultModal } from '../components/ExamResultModal';
import { Button } from '../components/ui/Button';
import { ModalShell } from '../components/ui/ModalShell';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import {
  emitAudioWarning,
  formatAudioFileErrorMessage,
  formatTtsErrorMessage,
} from '../../services/audio-warning';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import {
  ExamSessionCheckpoint,
  saveExamCheckpoint,
  loadExamCheckpoint,
  clearExamCheckpoint,
} from '../../services/session-recovery';
import {
  shouldShowBackupNudge,
  markBackupNudgeShown,
} from '../../services/backup-nudge';

export interface MockExamQuestionWithAudio extends ExamQuestion {
  audioScript?: string;
}

export function buildMockListeningQuestions(level: JLPTLevel): MockExamQuestionWithAudio[] {
  const bank: Record<JLPTLevel, Array<{
    prompt: string;
    promptMy: string;
    audioScript: string;
    choices: string[];
    correctAnswer: string;
  }>> = {
    N5: [
      {
        prompt: '男の人と女の人が話しています。二人は何時に会いますか。',
        promptMy: 'နားထောင်ပြီး မှန်ကန်သော အချိန်ကို ရွေးပါ။',
        audioScript: '男：明日、何時に駅で会いましょうか。女：十時はどうですか。男：すみません、十時はちょっと…。十一時はいいですか。女：はい、十一時にしましょう。',
        choices: ['10時', '11時', '12時', '9時'],
        correctAnswer: '11時',
      },
      {
        prompt: '女の人はこれから何をしますか。',
        promptMy: 'နားထောင်ပြီး မိန်းကလေး ဘာလုပ်မည်ကို ရွေးပါ။',
        audioScript: '男：ちょっと買い物に行ってきます。コーヒーはありますか。女：あ、もうありませんよ。私は今から部屋を掃除します。',
        choices: ['買い物に行く', 'コーヒーを飲む', '部屋を掃除する', '料理を作る'],
        correctAnswer: '部屋を掃除する',
      },
    ],
    N4: [
      {
        prompt: '女の人はどうして遅れましたか。',
        promptMy: 'မိန်းကလေး နောက်ကျရသည့် အကြောင်းရင်းကို ရွေးပါ။',
        audioScript: '男：遅かったですね。寝坊しましたか。女：いいえ、七時に起きたんですが、電車が事故で止まってしまって、バスに乗り換えたんです。',
        choices: ['寝坊したから', '電車が止まったから', 'バスが来なかったから', '道に迷ったから'],
        correctAnswer: '電車が止まったから',
      },
      {
        prompt: '男の人は週末に何をしますか。',
        promptMy: 'အမျိုးသား စနေ/တနင်္ဂနွေတွင် ဘာလုပ်မည်နည်း။',
        audioScript: '女：今度の土曜日、映画を見に行きませんか。男：土曜日は友達の引っ越しを手伝わなければならないんです。日曜日なら大丈夫ですよ。',
        choices: ['映画を見る', '友達の引っ越しを手伝う', '家で休む', 'アルバイトをする'],
        correctAnswer: '友達の引っ越しを手伝う',
      },
    ],
    N3: [
      {
        prompt: '会議の資料は誰がコピーしますか。',
        promptMy: 'အစည်းအဝေး စာရွက်စာတမ်းများကို မည်သူ မိတ္တူကူးမည်နည်း။',
        audioScript: '女：課長、明日の会議の資料、私がコピーしておきましょうか。男：ありがとう。でも内容はまだ変更があるかもしれないから、午後私がチェックしてから、田中さんに頼むよ。',
        choices: ['女の社員', '課長', '田中さん', '社長'],
        correctAnswer: '田中さん',
      },
      {
        prompt: '二人は新しいレストランについてどう思っていますか。',
        promptMy: 'စားသောက်ဆိုင်အသစ်နှင့် ပတ်သက်၍ သဘောထားကို ရွေးပါ။',
        audioScript: '男：駅前にできたレストラン、昨日行ってみたよ。女：どうだった？男：味は悪くなかったんだけど、値段のわりに量が少なかったな。女：そうなんだ、じゃあ別の店にしようか。',
        choices: ['安くて量が多い', '味はおいしいが量が少ない', 'まずくて高い', 'サービスがとても悪い'],
        correctAnswer: '味はおいしいが量が少ない',
      },
    ],
    N2: [
      {
        prompt: '会社は新しい制度をいつから導入しますか。',
        promptMy: 'ကုမ္ပဏီက စနစ်သစ်ကို မည်သည့်အချိန်တွင် စတင်မည်နည်း။',
        audioScript: '男：フレックスタイム制の導入ですが、当初は四月からを予定していました。女：準備が間に合いますか。男：社内システムの調整に時間がかかるため、七月開始に延期することになりました。',
        choices: ['四月から', '五月から', '七月から', '来年から'],
        correctAnswer: '七月から',
      },
      {
        prompt: '部長が最も重視している点は何ですか。',
        promptMy: 'ဌာနမှူး အဓိက အလေးထားသော အချက်မှာ အဘယ်နည်း။',
        audioScript: '男：今回の企画書、コスト削減も大事ですが、それ以上に顧客からの信頼を損なわない安全性を最優先に考えてください。スピードは二の次で構いません。',
        choices: ['コスト削減', '作業スピード', '顧客からの信頼と安全性', '広告のデザイン'],
        correctAnswer: '顧客からの信頼と安全性',
      },
    ],
  };

  return bank[level].map((item, idx) => ({
    id: `mock_listen_${level}_${idx + 1}`,
    originalId: `listen_${level}_${idx + 1}`,
    level,
    section: 'reading',
    sectionTitleJa: '聴解 (Listening)',
    sectionTitleMy: 'နားထောင်စွမ်းရည်',
    prompt: item.prompt,
    promptMy: item.promptMy,
    audioScript: item.audioScript,
    choices: item.choices,
    correctAnswer: item.correctAnswer,
    explanation: item.audioScript,
    explanationMy: `အသံဖိုင်စာသား: ${item.audioScript}`,
    itemType: 'vocabulary',
    wordOrPattern: item.correctAnswer,
  }));
}

/**
 * Detects whether the current browser runtime exposes at least one Japanese TTS voice.
 */
export function checkJapaneseVoiceAvailable(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    if (voices.length === 0) return true; // Voices may load lazily in WebViews; treat unknown list optimistically until loaded
    return voices.some((v) => v.lang?.toLowerCase().startsWith('ja'));
  } catch {
    return false;
  }
}

interface MockExamScreenProps {
  initialLevel?: JLPTLevel;
  onExit: () => void;
  onTestActiveChange?: (active: boolean) => void;
  isViewActive?: boolean;
}

export const MockExamScreen: React.FC<MockExamScreenProps> = ({
  initialLevel = 'N5',
  onExit,
  onTestActiveChange,
  isViewActive = true,
}) => {
  const feedback = useUIFeedbackOptional();
  // Screen Mode: 'lobby' | 'exam' | 'result'
  const [examState, setExamState] = useState<'lobby' | 'exam' | 'result'>('lobby');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>(initialLevel);
  const prevInitialLevelRef = useRef<JLPTLevel>(initialLevel);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync default level whenever the learner's active studying level changes while in lobby
  useEffect(() => {
    if (prevInitialLevelRef.current !== initialLevel) {
      prevInitialLevelRef.current = initialLevel;
      if (examState === 'lobby') {
        setSelectedLevel(initialLevel);
      }
    }
  }, [initialLevel, examState]);

  // Active Exam Data
  const [questions, setQuestions] = useState<MockExamQuestionWithAudio[]>([]);
  const [includeListening, setIncludeListening] = useState<boolean>(true);
  const [isRetryMode, setIsRetryMode] = useState<boolean>(false);
  const [currentSectionIdx, setCurrentSectionIdx] = useState<number>(0);
  const [showNextSectionConfirm, setShowNextSectionConfirm] = useState<boolean>(false);
  const [listeningPlayCount, setListeningPlayCount] = useState<Record<string, number>>({});
  const [showTranscriptIds, setShowTranscriptIds] = useState<Record<string, boolean>>({});
  const [strictOnePlayListening, setStrictOnePlayListening] = useState<boolean>(false);
  const [hasJapaneseVoice, setHasJapaneseVoice] = useState<boolean>(() => checkJapaneseVoiceAvailable());
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, UserExamAnswer>>({});

  // Countdown Timer State (wall-clock targetEndTimeMs per timed section)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const targetEndTimeMsRef = useRef<number>(0);
  const examStartTimeMsRef = useRef<number>(0);
  const sectionAdvancingRef = useRef<boolean>(false);
  const sectionAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (sectionAdvanceTimerRef.current) {
        clearTimeout(sectionAdvanceTimerRef.current);
        sectionAdvanceTimerRef.current = null;
      }
    };
  }, []);
  const timerIntervalRef = useRef<any>(null);
  const listeningAudioRef = useRef<HTMLAudioElement | null>(null);
  const answersRef = useRef<Record<string, UserExamAnswer>>(answers);
  answersRef.current = answers;
  const currentSectionIdxRef = useRef<number>(currentSectionIdx);
  currentSectionIdxRef.current = currentSectionIdx;

  // Build active timed sections for the current session
  const activeTimedSections = React.useMemo(() => {
    if (isRetryMode) {
      return [
        {
          id: 'retry',
          labelJa: '間違い復習 (Retry Missed)',
          labelMy: 'မှားထားသော မေးခွန်းများ ပြန်ဖြေရန်',
          sections: ['vocabulary', 'grammar', 'reading', 'listening'] as const,
          durationMinutes: Math.max(2, Math.ceil(questions.length)),
          durationSeconds: Math.max(120, questions.length * 60),
          questionIndices: questions.map((_, idx) => idx),
        },
      ];
    }
    const baseSections = JLPT_EXAM_CONFIGS[selectedLevel].sectionTimings.filter(
      (sec) => includeListening || !sec.sections.every((s) => s === 'listening')
    );
    return baseSections
      .map((sec) => ({
        ...sec,
        questionIndices: questions
          .map((q, idx) => (sec.sections.includes(q.section) ? idx : -1))
          .filter((idx) => idx >= 0),
      }))
      .filter((sec) => sec.questionIndices.length > 0 || questions.length === 0);
  }, [isRetryMode, selectedLevel, includeListening, questions]);

  const activeTimedSectionsRef = useRef(activeTimedSections);
  activeTimedSectionsRef.current = activeTimedSections;

  const currentSection = activeTimedSections[currentSectionIdx] || activeTimedSections[0];
  const currentSectionQuestionIndices = currentSection?.questionIndices ?? [];
  const positionInSection = currentSectionQuestionIndices.indexOf(currentIndex);
  const isFirstInSection = positionInSection <= 0;
  const isLastInSection =
    positionInSection === -1 || positionInSection >= currentSectionQuestionIndices.length - 1;
  const isLastTimedSection = currentSectionIdx >= activeTimedSections.length - 1;

  // Modals & Drawers
  const [isMatrixOpen, setIsMatrixOpen] = useState<boolean>(false);
  const [matrixFilter, setMatrixFilter] = useState<'all' | 'unanswered' | 'flagged'>('all');
  const [examFontSize, setExamFontSize] = useState<'sm' | 'base' | 'lg'>(() => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'base';
    try {
      const saved = localStorage.getItem('nihongo_mock_jp_font_v1');
      return saved === 'sm' || saved === 'base' || saved === 'lg' ? saved : 'base';
    } catch {
      return 'base';
    }
  });
  const handleSelectExamFontSize = (sz: 'sm' | 'base' | 'lg') => {
    setExamFontSize(sz);
    try {
      localStorage.setItem('nihongo_mock_jp_font_v1', sz);
    } catch {
      // ignore storage errors
    }
  };
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState<boolean>(false);
  const [scoreReport, setScoreReport] = useState<ExamScoreReport | null>(null);
  const [quarantinedCount, setQuarantinedCount] = useState<number>(0);

  // History for selected level
  const [examHistory, setExamHistory] = useState<ExamResultRecord[]>([]);
  const [recoverableExam, setRecoverableExam] = useState<ExamSessionCheckpoint | null>(null);

  // Load history on mount or level change
  const loadHistory = useCallback(async (lvl: JLPTLevel) => {
    try {
      const records = await db.getExamResults(lvl);
      setExamHistory(records);
    } catch (e) {
      console.warn('[MockExam] Error loading history:', e);
    }
  }, []);

  useEffect(() => {
    loadHistory(selectedLevel);
  }, [selectedLevel, loadHistory]);

  // Load any interrupted exam checkpoint from IndexedDB on lobby entry
  useEffect(() => {
    if (examState !== 'lobby') return;
    let isCancelled = false;
    loadExamCheckpoint()
      .then((cp) => {
        if (!isCancelled) setRecoverableExam(cp);
      })
      .catch(() => {});
    return () => {
      isCancelled = true;
    };
  }, [examState]);

  // Persist exam answers/position/wall-clock end time to IndexedDB on every update
  useEffect(() => {
    if (examState !== 'exam' || questions.length === 0 || targetEndTimeMsRef.current <= Date.now()) {
      return;
    }
    saveExamCheckpoint({
      level: selectedLevel,
      questions,
      answers,
      currentIndex,
      currentSectionIdx,
      targetEndTimeMs: targetEndTimeMsRef.current,
    }).catch(() => {});
  }, [examState, selectedLevel, questions, answers, currentIndex, currentSectionIdx]);

  const stopListeningAudio = useCallback(() => {
    if (listeningAudioRef.current) {
      listeningAudioRef.current.onerror = null;
      listeningAudioRef.current.onended = null;
      listeningAudioRef.current.pause();
      listeningAudioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopTimerAndAudio = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    stopListeningAudio();
    sectionAdvancingRef.current = false;
  }, [stopListeningAudio]);

  const handleResumeRecoverableExam = () => {
    const pausedSec = recoverableExam?.pausedRemainingSeconds;
    const hasPausedTime = typeof pausedSec === 'number' && pausedSec > 0;
    if (!recoverableExam || (!hasPausedTime && recoverableExam.targetEndTimeMs <= Date.now())) {
      clearExamCheckpoint().catch(() => {});
      setRecoverableExam(null);
      return;
    }
    setSelectedLevel(recoverableExam.level);
    setIsRetryMode(false);
    setQuestions(recoverableExam.questions);
    setAnswers(recoverableExam.answers);
    const hasListeningQs = recoverableExam.questions.some((q) => q.section === 'listening');
    setIncludeListening(hasListeningQs);
    const safeIdx = Math.min(recoverableExam.currentIndex, Math.max(0, recoverableExam.questions.length - 1));
    setCurrentIndex(safeIdx);
    setCurrentSectionIdx(recoverableExam.currentSectionIdx ?? 0);
    const remainingSec = hasPausedTime
      ? pausedSec
      : Math.max(1, Math.ceil((recoverableExam.targetEndTimeMs - Date.now()) / 1000));
    targetEndTimeMsRef.current = Date.now() + remainingSec * 1000;
    setSecondsRemaining(remainingSec);
    sectionAdvancingRef.current = false;
    setRecoverableExam(null);
    setExamState('exam');
    feedback?.showToast(`${recoverableExam.level} Mock Exam ပြန်လည်ဆက်လက်ဖြေဆိုနေပါသည်။`, 'info');
  };

  const handleDiscardRecoverableExam = async () => {
    await clearExamCheckpoint();
    setRecoverableExam(null);
    feedback?.showToast('ယခင် Mock Exam မှတ်တမ်းကို ရှင်းလင်းပြီးပါပြီ။', 'info');
  };

  const handleLeaveAndResumeLater = async () => {
    const liveRemaining =
      targetEndTimeMsRef.current > Date.now()
        ? Math.ceil((targetEndTimeMsRef.current - Date.now()) / 1000)
        : secondsRemaining;
    const pausedSec = Math.max(1, liveRemaining);
    stopTimerAndAudio();
    targetEndTimeMsRef.current = 0;
    setSecondsRemaining(pausedSec);
    setShowQuitConfirm(false);
    setIsMatrixOpen(false);
    setShowNextSectionConfirm(false);
    setShowSubmitConfirm(false);

    const checkpointPayload = {
      level: selectedLevel,
      questions,
      answers: answersRef.current,
      currentIndex,
      currentSectionIdx: currentSectionIdxRef.current,
      targetEndTimeMs: Date.now() + pausedSec * 1000,
      pausedRemainingSeconds: pausedSec,
    };
    await saveExamCheckpoint(checkpointPayload).catch(() => {});
    setRecoverableExam({
      ...checkpointPayload,
      kind: 'exam',
      savedAtMs: Date.now(),
    });
    setExamState('lobby');
    feedback?.showToast(
      `အချိန် (${formatTime(pausedSec)}) ကို ရပ်နားသိမ်းဆည်းထားပါသည်။ နောက်မှ ပြန်လည်ဆက်ဖြေနိုင်ပါသည်။`,
      'info'
    );
  };

  const handleDiscardAndQuit = async () => {
    stopTimerAndAudio();
    targetEndTimeMsRef.current = 0;
    await clearExamCheckpoint().catch(() => {});
    setRecoverableExam(null);
    setShowQuitConfirm(false);
    setIsMatrixOpen(false);
    setShowNextSectionConfirm(false);
    setShowSubmitConfirm(false);
    setIsRetryMode(false);
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setCurrentSectionIdx(0);
    setSecondsRemaining(0);
    setScoreReport(null);
    setExamState('lobby');
    feedback?.showToast('စာမေးပွဲကို အမှတ်မတွက်ဘဲ ဖျက်သိမ်းထွက်လိုက်ပါပြီ။', 'info');
  };

  // Notify parent if test is active (to hide nav bars)
  useEffect(() => {
    onTestActiveChange?.(examState === 'exam');
    return () => {
      onTestActiveChange?.(false);
    };
  }, [examState, onTestActiveChange]);

  const handleRetryMissedExam = () => {
    if (!scoreReport || scoreReport.missedQuestions.length === 0) return;
    const missedIds = new Set(scoreReport.missedQuestions.map((q) => q.id));
    const retryQuestions = questions.filter((q) => missedIds.has(q.id));
    if (retryQuestions.length === 0) return;
    const resetAnswers: Record<string, UserExamAnswer> = {};
    for (const q of retryQuestions) {
      resetAnswers[q.id] = { selectedChoice: null, isFlagged: false };
    }
    const duration = Math.max(120, retryQuestions.length * 60);
    setIsRetryMode(true);
    setQuestions(retryQuestions);
    setAnswers(resetAnswers);
    setListeningPlayCount({});
    setShowTranscriptIds({});
    setCurrentSectionIdx(0);
    setCurrentIndex(0);
    setSecondsRemaining(duration);
    targetEndTimeMsRef.current = Date.now() + duration * 1000;
    examStartTimeMsRef.current = Date.now();
    sectionAdvancingRef.current = false;
    setScoreReport(null);
    setExamState('exam');
  };

  // Advance to the next timed section (called on section timeout or manual confirm)
  const advanceToNextSection = useCallback(
    (autoExpired: boolean) => {
      const secs = activeTimedSectionsRef.current;
      const nextIdx = currentSectionIdxRef.current + 1;
      if (nextIdx >= secs.length) return;
      const nextSec = secs[nextIdx];
      const nextDuration = nextSec.durationSeconds;
      stopListeningAudio();
      sectionAdvancingRef.current = true;
      setCurrentSectionIdx(nextIdx);
      currentSectionIdxRef.current = nextIdx;
      const firstQIdx = nextSec.questionIndices[0] ?? 0;
      setCurrentIndex(firstQIdx);
      targetEndTimeMsRef.current = Date.now() + nextDuration * 1000;
      setSecondsRemaining(nextDuration);
      setShowNextSectionConfirm(false);
      setIsMatrixOpen(false);
      if (autoExpired) {
        feedback?.showToast(
          `အပိုင်း ${nextIdx} အချိန်ကုန်သွားပါပြီ — ${nextSec.labelMy} (${nextSec.durationMinutes} မိနစ်) သို့ အလိုအလျောက် ကူးပြောင်းပြီးပါပြီ။`,
          'info',
          5000
        );
      } else {
        feedback?.showToast(
          `${nextSec.labelMy} (${nextSec.durationMinutes} မိနစ်) အပိုင်းကို စတင်နေပါပြီ။`,
          'info',
          3500
        );
      }
      if (sectionAdvanceTimerRef.current) clearTimeout(sectionAdvanceTimerRef.current);
      sectionAdvanceTimerRef.current = setTimeout(() => {
        sectionAdvancingRef.current = false;
        sectionAdvanceTimerRef.current = null;
      }, 250);
    },
    [feedback, stopListeningAudio]
  );

  // Start Exam Handler
  const handleStartExam = async () => {
    setIsLoading(true);
    try {
      const generated: MockExamQuestionWithAudio[] = await generateMockExam(selectedLevel, {
        includeListening,
      });
      setIsRetryMode(false);
      setQuestions(generated);
      setListeningPlayCount({});
      setShowTranscriptIds({});
      setCurrentSectionIdx(0);
      currentSectionIdxRef.current = 0;
      setCurrentIndex(0);

      // Initialize answers map
      const initialAnswers: Record<string, UserExamAnswer> = {};
      for (const q of generated) {
        initialAnswers[q.id] = {
          selectedChoice: null,
          isFlagged: false,
        };
      }
      setAnswers(initialAnswers);

      const config = JLPT_EXAM_CONFIGS[selectedLevel];
      const firstSection = config.sectionTimings.find(
        (sec) => includeListening || !sec.sections.every((s) => s === 'listening')
      );
      const duration = firstSection ? firstSection.durationSeconds : config.durationSeconds;
      setSecondsRemaining(duration);
      targetEndTimeMsRef.current = Date.now() + duration * 1000;
      examStartTimeMsRef.current = Date.now();
      sectionAdvancingRef.current = false;

      setExamState('exam');
    } catch (err) {
      console.error('[MockExam] Failed to generate exam:', err);
      const errMsg = 'စာမေးပွဲ မေးခွန်းများ ပြင်ဆင်ရာတွင် အမှားဖြစ်ပေါ်ခဲ့ပါသည်။';
      feedback?.showToast(errMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Submit & Evaluation
  const finalizeExam = useCallback(
    async (currentAnswers: Record<string, UserExamAnswer>) => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }

      const report = calculateScaledScore(currentAnswers, questions, selectedLevel);
      if (examStartTimeMsRef.current > 0) {
        report.durationSeconds = Math.max(1, Math.round((Date.now() - examStartTimeMsRef.current) / 1000));
      }

      // Auto-quarantine missed questions
      let qCount = 0;
      if (report.missedQuestions.length > 0) {
        qCount = await quarantineMissedExamQuestions(report.missedQuestions);
      }
      report.quarantinedCount = qCount;
      setQuarantinedCount(qCount);

      // Persist report & clear recovery checkpoint
      await persistExamResult(report);
      try {
        const vocabSec = report.sections.vocabulary;
        const grammarSec = report.sections.grammar;
        const readingSec = report.sections.reading;
        const listeningSec = report.sections.listening || { correct: 0, total: 0, scaledScore: 0 };
        await db.assessments.put({
          id: report.id,
          type: 'level',
          level: selectedLevel,
          takenAt: report.completedAt || new Date().toISOString(),
          score: Math.round((report.correctQuestions / Math.max(1, report.totalQuestions)) * 100),
          accuracy: report.correctQuestions / Math.max(1, report.totalQuestions),
          totalQuestions: report.totalQuestions,
          correctQuestions: report.correctQuestions,
          durationSeconds: Math.round(report.durationSeconds || 0),
          bySkill: {
            vocab: {
              correct: vocabSec.correct,
              total: vocabSec.total,
              accuracy: vocabSec.total > 0 ? vocabSec.correct / vocabSec.total : 1,
            },
            kanji: { correct: 0, total: 0, accuracy: 1 },
            grammar: {
              correct: grammarSec.correct,
              total: grammarSec.total,
              accuracy: grammarSec.total > 0 ? grammarSec.correct / grammarSec.total : 1,
            },
            reading: {
              correct: readingSec.correct,
              total: readingSec.total,
              accuracy: readingSec.total > 0 ? readingSec.correct / readingSec.total : 1,
            },
            listening: {
              correct: listeningSec.correct,
              total: listeningSec.total,
              accuracy: listeningSec.total > 0 ? listeningSec.correct / listeningSec.total : 1,
            },
          },
          passed: report.passed,
          weakSkills: ([
            vocabSec.total > 0 && vocabSec.correct / vocabSec.total < 0.7 ? 'vocab' : null,
            grammarSec.total > 0 && grammarSec.correct / grammarSec.total < 0.7 ? 'grammar' : null,
            readingSec.total > 0 && readingSec.correct / readingSec.total < 0.7 ? 'reading' : null,
            listeningSec.total > 0 && listeningSec.correct / listeningSec.total < 0.7 ? 'listening' : null,
          ].filter(Boolean)) as Array<'vocab' | 'grammar' | 'reading' | 'listening'>,
          failedItemIds: report.missedQuestions.map((q) => q.id),
        });
      } catch {
        // Non-fatal if assessment_results store is unavailable
      }
      await clearExamCheckpoint().catch(() => {});
      setScoreReport(report);
      setExamState('result');
      setShowSubmitConfirm(false);
      loadHistory(selectedLevel);
      if (shouldShowBackupNudge()) {
        markBackupNudgeShown();
        feedback?.showToast(
          'Reminder: Consider saving a Google Drive or JSON backup in Settings so exam results stay safe.',
          'info',
          6000
        );
      }
    },
    [questions, selectedLevel, loadHistory, feedback]
  );

  // Resilient Wall-Clock Countdown Engine (never pauses when view is backgrounded)
  useEffect(() => {
    if (examState !== 'exam') return;

    const checkTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.ceil((targetEndTimeMsRef.current - now) / 1000));
      setSecondsRemaining(diff);

      if (diff <= 0 && !sectionAdvancingRef.current) {
        if (currentSectionIdxRef.current < activeTimedSectionsRef.current.length - 1) {
          // Section timer expired -> automatically advance to next timed section
          advanceToNextSection(true);
        } else {
          // Final section expired! Auto-submit using latest answers snapshot
          finalizeExam(answersRef.current);
        }
      }
    };

    checkTimer();
    timerIntervalRef.current = setInterval(checkTimer, 500);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkTimer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [examState, finalizeExam, advanceToNextSection]);

  // Immediately re-sync wall-clock remaining display & stop any lingering TTS on view transition
  useEffect(() => {
    if (isViewActive) {
      if (examState === 'exam' && targetEndTimeMsRef.current > 0) {
        const diff = Math.max(0, Math.ceil((targetEndTimeMsRef.current - Date.now()) / 1000));
        setSecondsRemaining(diff);
      }
    } else {
      stopListeningAudio();
    }
  }, [isViewActive, examState, stopListeningAudio]);

  // Hotkeys: 1-4 for choices, F for flag, Arrows for navigation (only when view is active)
  useEffect(() => {
    if (!isViewActive || examState !== 'exam' || questions.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const currentQ = questions[currentIndex];
      if (!currentQ) return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        const choiceIdx = parseInt(e.key, 10) - 1;
        if (currentQ.choices[choiceIdx]) {
          handleSelectChoice(currentQ.id, currentQ.choices[choiceIdx]);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFlag(currentQ.id);
      } else if (e.key === 'ArrowRight') {
        if (!isLastInSection && currentSectionQuestionIndices[positionInSection + 1] !== undefined) {
          setCurrentIndex(currentSectionQuestionIndices[positionInSection + 1]);
        }
      } else if (e.key === 'ArrowLeft') {
        if (!isFirstInSection && currentSectionQuestionIndices[positionInSection - 1] !== undefined) {
          setCurrentIndex(currentSectionQuestionIndices[positionInSection - 1]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isViewActive,
    examState,
    questions,
    currentIndex,
    isFirstInSection,
    isLastInSection,
    positionInSection,
    currentSectionQuestionIndices,
  ]);

  const handleSelectChoice = (questionId: string, choice: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        selectedChoice: choice,
      },
    }));
  };

  const handleToggleFlag = (questionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        isFlagged: !prev[questionId]?.isFlagged,
      },
    }));
  };

  // Stop listening audio/TTS playback when switching questions or unmounting
  useEffect(() => {
    return () => {
      stopListeningAudio();
    };
  }, [currentIndex, examState, stopListeningAudio]);

  const handlePlayListeningPrompt = (questionId: string, script: string, audioUrl?: string) => {
    stopListeningAudio();
    setListeningPlayCount((prev) => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + 1,
    }));

    let fellBack = false;
    const playTtsFallback = (reason?: 'missing' | 'autoplay') => {
      if (fellBack) return;
      fellBack = true;
      if (listeningAudioRef.current) {
        listeningAudioRef.current.onerror = null;
        listeningAudioRef.current.onended = null;
      }
      if (reason) {
        emitAudioWarning(formatAudioFileErrorMessage(reason));
      }
      if (!script) {
        emitAudioWarning('နားထောင်စာသား သို့မဟုတ် အသံဖိုင် မရှိပါ။');
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        emitAudioWarning(formatTtsErrorMessage('unsupported'));
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(script);
      u.lang = 'ja-JP';
      u.rate = 0.92;
      u.onerror = (e) => {
        if (e.error !== 'canceled' && e.error !== 'interrupted') {
          emitAudioWarning(formatTtsErrorMessage(e.error));
        }
      };
      window.speechSynthesis.speak(u);
    };

    if (audioUrl && typeof Audio !== 'undefined') {
      try {
        if (!listeningAudioRef.current) {
          listeningAudioRef.current = new Audio();
        }
        const elem = listeningAudioRef.current;
        elem.src = audioUrl;
        elem.playbackRate = 1.0;
        elem.onerror = () => playTtsFallback('missing');
        elem.onended = () => {
          elem.onerror = null;
          elem.onended = null;
        };
        elem.play().catch((err: any) =>
          playTtsFallback(err?.name === 'NotAllowedError' ? 'autoplay' : 'missing')
        );
        return;
      } catch {
        playTtsFallback('missing');
        return;
      }
    }

    playTtsFallback();
  };

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const currentQ = questions[currentIndex];
  const currentAnswer = currentQ ? answers[currentQ.id] : null;

  // Answered stats for drawer & submit modal
  const answeredCount = Object.values(answers).filter((a) => a.selectedChoice !== null).length;
  const flaggedCount = Object.values(answers).filter((a) => a.isFlagged).length;
  const unansweredCount = questions.length - answeredCount;

  // --------------------------------------------------------------------------
  // 1. LOBBY VIEW
  // --------------------------------------------------------------------------
  if (examState === 'lobby') {
    const config = JLPT_EXAM_CONFIGS[selectedLevel];
    const levels: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];

    return (
      <div className="min-h-screen bg-background text-foreground animate-fade-in">
        <PageContainer size="standard" spacing="normal" className="space-y-8">
          {/* Header Hero */}
          <PaperCard variant="default" padding="lg" radius="3xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <StatusBadge tone="indigo" size="sm" icon={<Award className="w-3.5 h-3.5" />}>
                  JLPT Official-Style Simulator
                </StatusBadge>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  JLPT ပုံစံတူ စာမေးပွဲ (Mock Exam)
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-myanmar py-0.5">
                  တရားဝင် JLPT အချိန်ကန့်သတ်ချက်များ၊ ကဏ္ဍအလိုက် အမှတ်ပေးစည်းမျဉ်းများနှင့် ၁၈၀ မှတ်
                  Scaled Scoring စနစ်ဖြင့် သင့်အရည်အချင်းကို အချိန်နှင့်တပြေးညီ တိုင်းတာပါ။
                </p>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={onExit}
                className="self-start md:self-auto"
              >
                ← ပင်မစာမျက်နှာသို့ (Home)
              </Button>
            </div>
          </PaperCard>

          {/* Interrupted Exam Refresh Recovery Banner */}
          {recoverableExam && (
            <PaperCard
              data-testid="exam-recovery-banner"
              variant="subtle"
              padding="md"
              radius="2xl"
              accent="amber"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)]"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge tone="amber" size="xs" className="font-mono font-bold">
                    INTERRUPTED EXAM FOUND
                  </StatusBadge>
                  <span className="text-xs sm:text-sm font-bold text-foreground">
                    {recoverableExam.level} Mock Exam (
                    {Object.values(recoverableExam.answers).filter((a) => a.selectedChoice !== null).length} /{' '}
                    {recoverableExam.questions.length} answered)
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  စာမေးပွဲဖြေဆိုနေစဉ်{' '}
                  {typeof recoverableExam.pausedRemainingSeconds === 'number' &&
                  recoverableExam.pausedRemainingSeconds > 0
                    ? `ရပ်နားသိမ်းဆည်းထားသည်ကို တွေ့ရှိပါသည်။ ရပ်နားထားချိန် ${formatTime(recoverableExam.pausedRemainingSeconds)} မှ ဆက်ဖြေနိုင်ပါသည်။`
                    : `Page Refresh ဖြစ်သွားသည်ကို IndexedDB မှ ပြန်တွေ့ရှိပါသည်။ ကျန်ရှိချိန် ${formatTime(Math.max(0, Math.ceil((recoverableExam.targetEndTimeMs - Date.now()) / 1000)))} မှ ဆက်ဖြေနိုင်ပါသည်။`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  data-testid="exam-recovery-discard-btn"
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleDiscardRecoverableExam}
                >
                  Discard
                </Button>
                <Button
                  data-testid="exam-recovery-resume-btn"
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleResumeRecoverableExam}
                >
                  Resume Exam
                </Button>
              </div>
            </PaperCard>
          )}

          {/* Level Selector Tabs */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center space-x-2">
              <Layers className="w-4 h-4 text-muted-foreground" />
              <span>JLPT အဆင့် ရွေးချယ်ပါ (Select Target Level)</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {levels.map((lvl) => {
                const active = selectedLevel === lvl;
                const lvlConfig = JLPT_EXAM_CONFIGS[lvl];
                const listeningQs = lvlConfig.sectionDistribution.listening || 0;
                const effectiveTotalQs = includeListening
                  ? lvlConfig.totalQuestions
                  : Math.max(0, lvlConfig.totalQuestions - listeningQs);
                const listeningMins =
                  lvlConfig.sectionTimings.find((s) => s.id === 'listening')?.durationMinutes || 0;
                const effectiveDuration = includeListening
                  ? lvlConfig.durationMinutes
                  : Math.max(0, lvlConfig.durationMinutes - listeningMins);
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between bg-card ${
                      active
                        ? 'border-primary ring-2 ring-ring/20 shadow-sm'
                        : 'border-border hover:border-foreground/30 text-muted-foreground hover:text-foreground shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-2xl font-black font-mono ${
                          active ? 'text-[var(--tone-indigo-fg)]' : 'text-foreground'
                        }`}
                      >
                        {lvl}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
                    </div>
                    <div className="mt-3 text-[11px] space-y-0.5 text-muted-foreground">
                      <div>⏱️ {effectiveDuration} mins</div>
                      <div>
                        📝 {effectiveTotalQs} questions ({includeListening ? 'incl. Listening' : 'Listening OFF'})
                      </div>
                      <div className="text-[var(--tone-emerald-fg)] font-mono font-medium">
                        🎯 Pass: {lvlConfig.passThreshold}/180 (min 19/60)
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Level Exam Specification Card */}
          <VoiceMissingBanner />
          <PaperCard variant="default" padding="lg" radius="3xl" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-foreground flex items-center space-x-2">
                  <span>{config.titleBurmese}</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-1 font-myanmar leading-relaxed py-0.5">
                  {config.descriptionBurmese}
                </p>
              </div>

              <Button
                variant="primary"
                size="lg"
                onClick={handleStartExam}
                disabled={isLoading}
                className="font-extrabold whitespace-nowrap shrink-0"
              >
                {isLoading ? (
                  <span>မေးခွန်းများ ပြင်ဆင်နေသည်...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span>စာမေးပွဲ စတင်မည် (Start Exam)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>

            {/* Optional Timed Listening Section Add-On Toggle */}
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-border">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-center text-[var(--tone-indigo-fg)] shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-foreground block">
                    Include Timed Listening Section (聴解 {config.sectionDistribution.listening} Questions ·{' '}
                    {config.sectionTimings.find((s) => s.id === 'listening')?.durationMinutes} min)
                  </span>
                  <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 block">
                    ဂျပန်စာ နားထောင်စွမ်းရည် (Audio TTS) မေးခွန်းများကို သတ်မှတ်အချိန် သီးခြားဖြင့် စုစုပေါင်းအရေအတွက်ထဲ ထည့်သွင်းဖြေဆိုမည်။
                  </span>
                </div>
              </div>
              <Button
                data-testid="mock-exam-listening-toggle"
                type="button"
                variant={includeListening ? 'tint-indigo' : 'secondary'}
                size="xs"
                onClick={() => setIncludeListening((prev) => !prev)}
                className="shrink-0 font-mono"
              >
                {includeListening ? 'Listening: ON' : 'Listening: OFF'}
              </Button>
            </div>

            {/* Official Timed Section Breakdown Badges */}
            <div className={`grid grid-cols-1 gap-4 text-xs ${config.sectionTimings.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {config.sectionTimings.map((sec, idx) => {
                const secQCount = sec.sections.reduce(
                  (sum, s) => sum + (s === 'listening' && !includeListening ? 0 : config.sectionDistribution[s]),
                  0
                );
                const isListeningOnlyExcluded =
                  !includeListening && sec.sections.every((s) => s === 'listening');
                const displayedSecMinutes = isListeningOnlyExcluded ? 0 : sec.durationMinutes;
                const toneClass = isListeningOnlyExcluded
                  ? 'text-muted-foreground'
                  : idx === 0
                  ? 'text-[var(--tone-emerald-fg)]'
                  : idx === 1
                  ? 'text-[var(--tone-sky-fg)]'
                  : 'text-[var(--tone-amber-fg)]';
                const detailLabel = sec.sections
                  .filter((s) => includeListening || s !== 'listening')
                  .map((s) => `${s}: ${config.sectionDistribution[s]}`)
                  .join(' · ');

                return (
                  <PaperCard key={sec.id} variant="subtle" padding="md" radius="2xl">
                    <div className="text-foreground font-medium font-myanmar leading-[1.68] py-0.5">
                      အပိုင်း {idx + 1}: {sec.labelMy} ({sec.labelJa})
                    </div>
                    <div className={`text-lg font-bold font-mono mt-1 ${toneClass}`}>
                      {displayedSecMinutes} min · {secQCount} မေးခွန်း
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                      {detailLabel || 'Excluded (Listening: OFF)'}
                    </div>
                  </PaperCard>
                );
              })}
            </div>
          </PaperCard>

          {/* Past Exam History */}
          {examHistory.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center space-x-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span>ယခင်ဖြေဆိုခဲ့သော ရလဒ်များ ({selectedLevel} Exam History)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {examHistory.slice(0, 4).map((hist) => (
                  <PaperCard
                    key={hist.id}
                    variant="default"
                    padding="md"
                    radius="2xl"
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <StatusBadge
                          tone={hist.passed ? 'emerald' : 'rose'}
                          size="xs"
                          className="font-bold"
                        >
                          {hist.passed ? '✓ PASS' : '✗ FAIL'}
                        </StatusBadge>
                        <span className="font-mono font-bold text-foreground text-sm">
                          {hist.scaledScore} / 180
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {new Date(hist.completedAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-right text-[11px] text-muted-foreground font-mono">
                      <div>
                        မှန်: {hist.correctQuestions} / {hist.totalQuestions}
                      </div>
                      {hist.quarantinedCount > 0 && (
                        <div className="text-[var(--tone-amber-fg)] text-[10px]">
                          🔥 {hist.quarantinedCount} quarantined
                        </div>
                      )}
                    </div>
                  </PaperCard>
                ))}
              </div>
            </div>
          )}
        </PageContainer>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. ACTIVE EXAM VIEW
  // --------------------------------------------------------------------------
  if (examState === 'exam' && currentQ) {
    const isWarningTime = secondsRemaining <= 300; // < 5 mins
    const isDangerTime = secondsRemaining <= 60; // < 1 min

    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col pb-16">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-40 bg-card border-b border-border px-3 sm:px-4 py-3 shadow-xs">
          <div className="max-w-4xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
            {/* Left: Quit button + Exam tag + Progress */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Button
                data-testid="mock-exam-quit-btn"
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => setShowQuitConfirm(true)}
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
                className="font-myanmar leading-[1.68] shrink-0"
                title="စာမေးပွဲမှ ထွက်မည်"
                aria-label="ထွက်မည်"
              >
                <span className="py-0.5 whitespace-nowrap">ထွက်မည်</span>
              </Button>
              <StatusBadge tone="indigo" size="sm" className="font-mono font-bold">
                {selectedLevel} Mock
              </StatusBadge>
              <div className="text-xs font-mono font-medium text-foreground">
                {currentIndex + 1}{' '}
                <span className="text-muted-foreground font-normal">/ {questions.length}</span>
              </div>
            </div>

            {/* Center: Resilient Countdown Timer */}
            <div
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold transition-all ${
                isDangerTime
                  ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] animate-pulse shadow-xs'
                  : isWarningTime
                  ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                  : 'bg-[var(--surface-subtle)] border-border text-foreground'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(secondsRemaining)}</span>
            </div>

            {/* Right: Matrix Drawer Toggle + Submit */}
            <div className="flex items-center space-x-2">
              <Button
                variant="secondary"
                size="xs"
                onClick={() => setIsMatrixOpen(!isMatrixOpen)}
                leftIcon={<ListOrdered className="w-3.5 h-3.5 text-muted-foreground" />}
                title="မေးခွန်းများ စာရင်း"
              >
                <span className="hidden sm:inline font-myanmar leading-[1.68] py-0.5">မေးခွန်းများ</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[var(--surface-subtle)] text-muted-foreground">
                  {answeredCount}/{questions.length}
                </span>
              </Button>

              <Button
                variant="primary"
                size="xs"
                onClick={() => setShowSubmitConfirm(true)}
                className="font-bold font-myanmar leading-[1.68]"
              >
                <span className="py-0.5">အဖြေလွှာတင်မည်</span>
              </Button>
            </div>
          </div>
          {/* Timed Section Stepper Indicator */}
          {activeTimedSections.length > 1 && (
            <div
              data-testid="mock-exam-section-stepper"
              className="max-w-4xl mx-auto mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            >
              {activeTimedSections.map((sec, idx) => {
                const isActive = idx === currentSectionIdx;
                const isDone = idx < currentSectionIdx;
                return (
                  <div
                    key={sec.id}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-myanmar leading-[1.68] whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold'
                        : isDone
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                        : 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                    }`}
                  >
                    <span>
                      {isDone ? '✓' : idx + 1}. {sec.labelMy}
                    </span>
                    <span className="font-mono text-[10px] opacity-85">{sec.durationMinutes}m</span>
                  </div>
                );
              })}
            </div>
          )}
        </header>

        {/* Main Exam Content Container */}
        <div className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
          {/* Section Indicator Bar */}
          <div className="flex items-center justify-between text-xs text-muted-foreground border-b border-border pb-3 gap-2 flex-wrap">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-bold text-foreground">{currentQ.sectionTitleJa}</span>
              <span className="text-muted-foreground font-myanmar">({currentQ.sectionTitleMy})</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                data-testid="mock-exam-jp-font-toggle"
                className="flex items-center bg-card rounded-lg border border-border text-[11px] font-mono overflow-hidden"
                role="group"
                aria-label="Exam text size"
              >
                {(['sm', 'base', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={examFontSize === sz}
                    onClick={() => handleSelectExamFontSize(sz)}
                    className={`px-2 py-1 transition cursor-pointer ${
                      examFontSize === sz
                        ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] font-bold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                    title={sz === 'sm' ? 'Smaller text' : sz === 'base' ? 'Default text' : 'Larger text'}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>

              <Button
                variant={currentAnswer?.isFlagged ? 'tint-amber' : 'secondary'}
                size="xs"
                onClick={() => handleToggleFlag(currentQ.id)}
                leftIcon={
                  <Flag
                    className={`w-3.5 h-3.5 ${currentAnswer?.isFlagged ? 'fill-current' : ''}`}
                  />
                }
              >
                <span>{currentAnswer?.isFlagged ? 'အလံပြထားသည်' : 'အလံပြရန်'}</span>
                <kbd className="hidden sm:inline text-[10px] bg-[var(--surface-subtle)] px-1 py-0.2 rounded text-muted-foreground border border-border">
                  F
                </kbd>
              </Button>
            </div>
          </div>

          {/* Question Card */}
          <PaperCard variant="default" padding="lg" radius="3xl" className="space-y-6">
            {/* Optional Audio Prompt Player for Mock Listening Questions */}
            {((currentQ as MockExamQuestionWithAudio).audioScript ||
              (currentQ as MockExamQuestionWithAudio).audioUrl) && (
              <div
                data-testid="mock-exam-listening-card"
                className="p-4 rounded-2xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[var(--tone-indigo-fg)] flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4" />
                      <span>聴解音声 (Listening Audio Prompt)</span>
                    </span>
                    <span className="text-[11px] text-muted-foreground font-mono block">
                      Played {listeningPlayCount[currentQ.id] || 0} time(s)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      data-testid="mock-exam-transcript-toggle"
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setShowTranscriptIds((prev) => ({
                          ...prev,
                          [currentQ.id]: !prev[currentQ.id],
                        }))
                      }
                    >
                      {showTranscriptIds[currentQ.id] ? 'Hide Script' : 'Transcript Fallback'}
                    </Button>
                    <Button
                      data-testid="mock-exam-strict-audio-toggle"
                      type="button"
                      variant={strictOnePlayListening ? 'tint-amber' : 'secondary'}
                      size="sm"
                      onClick={() => setStrictOnePlayListening((p) => !p)}
                    >
                      {strictOnePlayListening ? '1x Limit: ON' : 'Unlimited'}
                    </Button>
                    <Button
                      data-testid="mock-exam-audio-btn"
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={strictOnePlayListening && (listeningPlayCount[currentQ.id] || 0) >= 1}
                      onClick={() => {
                        setHasJapaneseVoice(checkJapaneseVoiceAvailable());
                        handlePlayListeningPrompt(
                          currentQ.id,
                          (currentQ as MockExamQuestionWithAudio).audioScript || '',
                          (currentQ as MockExamQuestionWithAudio).audioUrl
                        );
                      }}
                      leftIcon={<Volume2 className="w-4 h-4" />}
                    >
                      Play Listening Audio
                    </Button>
                  </div>
                </div>
                {!hasJapaneseVoice && (
                  <p
                    data-testid="mock-exam-voice-warning"
                    className="text-[11px] text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5"
                  >
                    Japanese TTS voice မတွေ့သဖြင့် အသံမထွက်ပါက Transcript Fallback ကို ဖွင့်ကြည့်နိုင်ပါသည်။
                  </p>
                )}
                {showTranscriptIds[currentQ.id] && (
                  <div
                    data-testid="mock-exam-transcript-body"
                    className="p-3 rounded-xl bg-card/80 border border-border text-xs font-japanese text-foreground leading-relaxed"
                  >
                    {(currentQ as MockExamQuestionWithAudio).audioScript}
                  </div>
                )}
              </div>
            )}

            {/* Reading Passage Box (no answers revealed during exam) */}
            {currentQ.passageText && (
              <div
                data-testid="mock-exam-passage-card"
                className={`p-4 rounded-2xl bg-[var(--surface-subtle)] border border-border ${
                  examFontSize === 'sm' ? 'text-xs' : examFontSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm'
                } font-japanese text-foreground leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto`}
              >
                {currentQ.passageText}
              </div>
            )}

            {/* Prompt */}
            <div className="space-y-2">
              <div
                className={`${
                  examFontSize === 'sm'
                    ? 'text-base sm:text-lg'
                    : examFontSize === 'lg'
                    ? 'text-xl sm:text-3xl'
                    : 'text-lg sm:text-2xl'
                } font-bold text-foreground font-japanese tracking-wide leading-relaxed whitespace-pre-wrap`}
              >
                {currentQ.prompt}
              </div>
              {currentQ.promptMy && (
                <div className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-relaxed py-0.5">
                  {currentQ.promptMy}
                </div>
              )}
            </div>

            {/* 4 Choices Radio Cards */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {currentQ.choices.map((choice, idx) => {
                const isSelected = currentAnswer?.selectedChoice === choice;
                const hotkeyNumber = idx + 1;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectChoice(currentQ.id, choice)}
                    className={`group relative flex items-center justify-between p-4 rounded-2xl border border-b-[3px] text-left transition-all cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-primary ring-2 ring-ring/20 shadow-sm text-foreground'
                        : 'bg-[var(--surface-subtle)] hover:bg-card border-border border-b-[var(--border-strong)] text-foreground shadow-xs'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5">
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-mono font-bold border transition ${
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border text-muted-foreground'
                        }`}
                      >
                        {hotkeyNumber}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-japanese ${
                          isSelected ? 'text-foreground font-bold' : 'font-medium text-foreground'
                        }`}
                      >
                        {choice}
                      </span>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </PaperCard>

          {/* Bottom Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                if (!isFirstInSection && currentSectionQuestionIndices[positionInSection - 1] !== undefined) {
                  setCurrentIndex(currentSectionQuestionIndices[positionInSection - 1]);
                }
              }}
              disabled={isFirstInSection}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              className="font-bold font-myanmar leading-[1.68]"
            >
              <span className="py-0.5">ယခင် (Previous)</span>
            </Button>

            {isLastInSection ? (
              isLastTimedSection ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setShowSubmitConfirm(true)}
                  rightIcon={<Check className="w-4 h-4" />}
                  className="font-extrabold font-myanmar leading-[1.68]"
                >
                  <span className="py-0.5">အဖြေလွှာ စစ်ဆေးတင်မည် (Review &amp; Submit)</span>
                </Button>
              ) : (
                <Button
                  data-testid="mock-exam-next-section-btn"
                  variant="primary"
                  size="md"
                  onClick={() => setShowNextSectionConfirm(true)}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className="font-extrabold font-myanmar leading-[1.68]"
                >
                  <span className="py-0.5">နောက်အပိုင်းသို့ (Next Section)</span>
                </Button>
              )
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  if (currentSectionQuestionIndices[positionInSection + 1] !== undefined) {
                    setCurrentIndex(currentSectionQuestionIndices[positionInSection + 1]);
                  }
                }}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="font-bold font-myanmar leading-[1.68]"
              >
                <span className="py-0.5">နောက်တစ်ခု (Next)</span>
              </Button>
            )}
          </div>
        </div>

        {/* Question Matrix Drawer / Modal */}
        <ModalShell
          isOpen={isMatrixOpen}
          onClose={() => setIsMatrixOpen(false)}
          size="md"
          icon={<ListOrdered className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
          title="မေးခွန်းများ စာရင်း (Question Navigator)"
          subtitle={
            <span>
              ဖြေဆိုပြီး: <strong className="text-[var(--tone-emerald-fg)]">{answeredCount}</strong> /{' '}
              {questions.length} | အလံပြထား: <strong className="text-[var(--tone-amber-fg)]">{flaggedCount}</strong>
            </span>
          }
          footer={
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <div className="flex items-center space-x-3">
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>ဖြေပြီး</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>အလံပြ</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span>မဖြေရသေး</span>
                </span>
              </div>
              <Button variant="secondary" size="xs" onClick={() => setIsMatrixOpen(false)}>
                ပိတ်မည်
              </Button>
            </div>
          }
        >
          <div className="space-y-3">
            <div
              data-testid="mock-matrix-filter"
              className="flex flex-wrap items-center gap-1.5 font-myanmar"
            >
              {(
                [
                  { id: 'all', label: `အားလုံး (${questions.length})` },
                  { id: 'unanswered', label: `မဖြေရသေး (${Math.max(0, questions.length - answeredCount)})` },
                  { id: 'flagged', label: `အလံပြ (${flaggedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={matrixFilter === tab.id}
                  onClick={() => setMatrixFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] leading-[1.68] transition cursor-pointer ${
                    matrixFilter === tab.id
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold'
                      : 'bg-[var(--surface-subtle)] border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5 py-1">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isAnswered = ans?.selectedChoice !== null;
                const isFlagged = ans?.isFlagged;
                if (matrixFilter === 'unanswered' && isAnswered) return null;
                if (matrixFilter === 'flagged' && !isFlagged) return null;
                const isCurrent = idx === currentIndex;
                const inCurrentSection = currentSectionQuestionIndices.includes(idx);

                let bgClass = 'bg-[var(--surface-subtle)] border-border text-muted-foreground';
                if (isFlagged) {
                  bgClass = 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-bold';
                } else if (isAnswered) {
                  bgClass = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={!inCurrentSection}
                    title={inCurrentSection ? undefined : 'Locked outside active timed section'}
                    onClick={() => {
                      if (!inCurrentSection) return;
                      setCurrentIndex(idx);
                      setIsMatrixOpen(false);
                    }}
                    className={`p-3 rounded-xl border text-xs font-mono flex flex-col items-center justify-center transition relative ${bgClass} ${
                      inCurrentSection ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                    } ${
                      isCurrent ? 'ring-2 ring-indigo-600 ring-offset-2 ring-offset-card' : ''
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 absolute top-1.5 right-1.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </ModalShell>

        {/* Next Section Confirmation Modal */}
        <ModalShell
          isOpen={showNextSectionConfirm}
          onClose={() => setShowNextSectionConfirm(false)}
          size="sm"
          icon={<AlertCircle className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
          title="နောက်အပိုင်းသို့ ကူးပြောင်းမည်လား။"
          subtitle="နောက်အပိုင်းသို့ ကူးပြောင်းပြီးပါက လက်ရှိအပိုင်း မေးခွန်းများကို ပြန်ပြင်၍ မရတော့ပါ (အစစ် JLPT စည်းမျဉ်းအတိုင်း)။"
          footer={
            <div className="flex gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => setShowNextSectionConfirm(false)}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">ဆက်လက်စစ်ဆေးမည်</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => advanceToNextSection(false)}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">နောက်အပိုင်း စတင်မည်</span>
              </Button>
            </div>
          }
        >
          <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 space-y-1.5 text-xs font-myanmar leading-[1.68]">
            <div className="flex justify-between text-muted-foreground">
              <span>လက်ရှိအပိုင်း:</span>
              <span className="font-bold text-foreground">{currentSection?.labelMy}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>ကျန်ရှိချိန်:</span>
              <span className="font-bold font-mono text-foreground">{formatTime(secondsRemaining)}</span>
            </div>
          </div>
        </ModalShell>

        {/* Submit Confirmation Modal */}
        <ModalShell
          isOpen={showSubmitConfirm}
          onClose={() => setShowSubmitConfirm(false)}
          size="sm"
          icon={<AlertCircle className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
          title="အဖြေလွှာ တင်သွင်းမည်လား။"
          subtitle="အဖြေလွှာတင်ပြီးပါက အမှတ်များကို တွက်ချက်ကာ အမှားများကို FSRS Quarantine သို့ ပေးပို့သွားမည် ဖြစ်ပါသည်။"
          footer={
            <div className="flex gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => setShowSubmitConfirm(false)}
              >
                ဆက်လက်ဖြေဆိုမည်
              </Button>
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => finalizeExam(answers)}
              >
                အတည်ပြု တင်သွင်းမည်
              </Button>
            </div>
          }
        >
          <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-muted-foreground">
              <span>ဖြေဆိုပြီး မေးခွန်း:</span>
              <span className="font-bold text-[var(--tone-emerald-fg)]">
                {answeredCount} / {questions.length}
              </span>
            </div>
            {unansweredCount > 0 && (
              <div className="flex justify-between text-[var(--tone-rose-fg)]">
                <span>မဖြေရသေးသော မေးခွန်း:</span>
                <span className="font-bold">{unansweredCount}</span>
              </div>
            )}
            {flaggedCount > 0 && (
              <div className="flex justify-between text-[var(--tone-amber-fg)]">
                <span>အလံပြထားသော မေးခွန်း:</span>
                <span className="font-bold">{flaggedCount}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground pt-1 border-t border-border">
              <span>ကျန်ရှိချိန်:</span>
              <span className="font-bold text-foreground">{formatTime(secondsRemaining)}</span>
            </div>
          </div>
        </ModalShell>
        {/* Quit Exam Confirmation Modal */}
        <ModalShell
          isOpen={showQuitConfirm}
          onClose={() => setShowQuitConfirm(false)}
          size="sm"
          icon={<LogOut className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
          title="စာမေးပွဲမှ ထွက်မည်လား။"
          subtitle="အဖြေလွှာကို အမှတ်မတွက်ဘဲ ထွက်နိုင်ပါသည်။ အချိန်ရပ်နားပြီး နောက်မှ ပြန်ဆက်ဖြေမလား သို့မဟုတ် စာမေးပွဲကို ဖျက်သိမ်းမလား ရွေးချယ်ပါ။"
          footer={
            <div className="flex flex-col gap-2 w-full">
              <Button
                data-testid="mock-exam-quit-save-btn"
                type="button"
                variant="primary"
                size="sm"
                fullWidth
                onClick={handleLeaveAndResumeLater}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">နောက်မှ ဆက်ဖြေရန် ထွက်မည်</span>
              </Button>
              <Button
                data-testid="mock-exam-quit-discard-btn"
                type="button"
                variant="tint-rose"
                size="sm"
                fullWidth
                onClick={handleDiscardAndQuit}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">စာမေးပွဲ ဖျက်သိမ်းပြီး ထွက်မည်</span>
              </Button>
              <Button
                data-testid="mock-exam-quit-cancel-btn"
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => setShowQuitConfirm(false)}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">ဆက်လက်ဖြေဆိုမည်</span>
              </Button>
            </div>
          }
        >
          <div
            data-testid="mock-exam-quit-modal"
            className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 space-y-1.5 text-xs font-myanmar leading-[1.68]"
          >
            <div className="flex justify-between text-muted-foreground">
              <span>ဖြေဆိုပြီး မေးခွန်း:</span>
              <span className="font-bold font-mono text-foreground">
                {answeredCount} / {questions.length}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>ကျန်ရှိချိန်:</span>
              <span className="font-bold font-mono text-foreground">{formatTime(secondsRemaining)}</span>
            </div>
            <p className="text-[11px] text-muted-foreground pt-1 border-t border-border py-0.5">
              နောက်မှ ဆက်ဖြေရန် ထွက်ပါက အချိန်ကို ရပ်နားသိမ်းဆည်းထားပြီး Lobby တွင် Resume / Discard ပြန်ပေါ်ပါမည်။
            </p>
          </div>
        </ModalShell>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 3. RESULT VIEW
  // --------------------------------------------------------------------------
  if (examState === 'result' && scoreReport) {
    return (
      <ExamResultModal
        report={scoreReport}
        quarantinedCount={quarantinedCount}
        onRetake={() => {
          setExamState('lobby');
          setScoreReport(null);
        }}
        onRetryMissed={scoreReport.missedQuestions.length > 0 ? handleRetryMissedExam : undefined}
        onSendMissedToSrs={
          scoreReport.missedQuestions.length > 0
            ? async () => {
                const existing = await db.srs_cards.toArray();
                const existingIds = new Set(existing.map((c) => c.id));
                const cardsToAdd: SRSCard[] = [];
                for (const q of scoreReport.missedQuestions) {
                  const id = `mock_${q.id}:meaning`;
                  if (existingIds.has(id)) continue;
                  cardsToAdd.push({
                    id,
                    itemId: q.id,
                    lessonId: selectedLevel.toLowerCase(),
                    itemType: q.section === 'grammar' ? 'grammar' : 'vocab',
                    facet: 'meaning',
                    prompt: q.prompt,
                    meaning: q.correctAnswer,
                    meaningMy: q.explanation || q.correctAnswer,
                    meaningMyanmar: q.explanation || q.correctAnswer,
                    state: 'new',
                    intervalDays: 0,
                    repetition: 0,
                    stability: 0.4,
                    difficulty: 5,
                    lapses: 0,
                    isLeech: false,
                    easeFactor: 2.5,
                    due: new Date().toISOString(),
                  });
                  existingIds.add(id);
                }
                if (cardsToAdd.length > 0) {
                  await db.srs_cards.bulkPut(cardsToAdd);
                  feedback?.showToast(`Added ${cardsToAdd.length} missed question(s) to SRS deck.`, 'success');
                }
                return cardsToAdd.length;
              }
            : undefined
        }
        onExit={onExit}
      />
    );
  }

  return null;
};
