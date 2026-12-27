import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Award,
  Clock,
  ArrowLeft,
  Check,
  X,
  AlertCircle,
  Flag,
  BookOpen,
  Headphones,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  FileText,
  Zap,
} from 'lucide-react';
import {
  buildOfficialN2MockExam,
  MockExamEngine,
  MockExamQuestionMeta,
  MockExamScoreReport,
  OFFICIAL_N2_SECTIONS,
  MockExamSection,
} from '../../domain/assessment/mock-exam-engine';
import { DokkaiPassageModel } from '../../domain/assessment/dokkai-catalog';
import { ChoukaiScenario } from '../../domain/assessment/choukai-catalog';
import { ChoukaiAudioEngine, ChoukaiSpeed } from '../../domain/audio/choukai-audio-engine';
import { db } from '../../data/db/dexie-db';
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { Button } from '../components/ui/Button';
import { ModalShell } from '../components/ui/ModalShell';
import { PaperCard } from '../components/ui/PaperCard';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { StatusBadge } from '../components/ui/StatusBadge';

// Safe rendering helper for question prompts that might contain <u> or newlines
function renderFormattedPrompt(prompt: string): React.ReactNode {
  const lines = prompt.split('\n');
  return lines.map((line, lineIdx) => {
    // Parse <u>...</u> tags safely without dangerouslySetInnerHTML
    const parts = line.split(/(<u>.*?<\/u>)/g);
    const lineElements = parts.map((part, partIdx) => {
      if (part.startsWith('<u>') && part.endsWith('</u>')) {
        const text = part.slice(3, -4);
        return (
          <u key={partIdx} className="underline decoration-2 underline-offset-4">
            {text}
          </u>
        );
      }
      return <React.Fragment key={partIdx}>{part}</React.Fragment>;
    });

    return (
      <React.Fragment key={lineIdx}>
        {lineIdx > 0 && <br />}
        {lineElements}
      </React.Fragment>
    );
  });
}

interface OfficialMockExamScreenProps {
  onExit: () => void;
  onLaunchRemediationDrill?: (missedQuestionIds: string[]) => void;
  onExamCompleted?: (report: MockExamScoreReport) => void;
  isViewActive?: boolean;
}

export const OfficialMockExamScreen: React.FC<OfficialMockExamScreenProps> = ({
  onExit,
  onLaunchRemediationDrill,
  onExamCompleted,
  isViewActive = true,
}) => {
  // 1. Build canonical exam structure
  const examData = useMemo(() => buildOfficialN2MockExam(), []);

  // Exam state
  const [activeSection, setActiveSection] = useState<MockExamSection>(() => {
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      try {
        const raw = sessionStorage.getItem('nihongo_official_mock_checkpoint_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.activeSection === 'section_2') return 'section_2';
        }
      } catch {
        // Ignore checkpoint parse failure
      }
    }
    return 'section_1';
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<
    Record<string, { choice: string | null; timeSpent: number; isFlagged: boolean }>
  >(() => {
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      try {
        const raw = sessionStorage.getItem('nihongo_official_mock_checkpoint_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.answers && typeof parsed.answers === 'object') {
            return parsed.answers;
          }
        }
      } catch {
        // Ignore checkpoint parse failure
      }
    }
    return {};
  });
  const [strictOnePlayAudio, setStrictOnePlayAudio] = useState<boolean>(false);
  const [playedScenarioIds, setPlayedScenarioIds] = useState<Record<string, number>>({});
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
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
  const passageTextClass =
    examFontSize === 'sm'
      ? 'text-xs sm:text-sm'
      : examFontSize === 'lg'
      ? 'text-base sm:text-lg'
      : 'text-sm sm:text-base';
  const promptTextClass =
    examFontSize === 'sm'
      ? 'text-sm sm:text-base'
      : examFontSize === 'lg'
      ? 'text-lg sm:text-xl'
      : 'text-base sm:text-lg';
  const choiceTextClass =
    examFontSize === 'sm' ? 'text-xs' : examFontSize === 'lg' ? 'text-base' : 'text-sm';

  // Timers: Wall-clock section countdown & total elapsed (never pauses when inactive)
  const [sectionTimeRemaining, setSectionTimeRemaining] = useState<number>(
    OFFICIAL_N2_SECTIONS.section_1.allocatedSeconds
  );
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState<number>(0);
  const [section1TimeSpent, setSection1TimeSpent] = useState<number>(0);
  const [section2TimeSpent, setSection2TimeSpent] = useState<number>(0);
  const [isTimerPaused] = useState<boolean>(false);
  const examStartTimeMsRef = useRef<number>(Date.now());
  const sectionStartTimeMsRef = useRef<number>(Date.now());
  const sectionTargetEndTimeMsRef = useRef<number>(
    Date.now() + OFFICIAL_N2_SECTIONS.section_1.allocatedSeconds * 1000
  );
  const handleSectionTransitionRef = useRef<() => void>(() => {});
  const handleFinalSubmitRef = useRef<() => Promise<void>>(async () => {});

  // Modals & Drawers
  const [isNavigatorOpen, setIsNavigatorOpen] = useState<boolean>(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState<boolean>(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState<boolean>(false);
  const [scoreReport, setScoreReport] = useState<MockExamScoreReport | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed' | 'flagged'>('all');

  useEffect(() => {
    if (scoreReport) return;
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem(
          'nihongo_official_mock_checkpoint_v1',
          JSON.stringify({ activeSection, answers, updatedAt: Date.now() })
        );
      } catch {
        // Ignore storage errors
      }
    }
  }, [activeSection, answers, scoreReport]);

  // Dokkai Reading Pane preferences
  const [dokkaiFuriganaMode, setDokkaiFuriganaMode] = useState<'off' | 'adaptive' | 'full'>('adaptive');
  const [dokkaiHighlightClaims, setDokkaiHighlightClaims] = useState<boolean>(true);

  // Choukai Audio Engine for Section 2
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioSpeed, setAudioSpeed] = useState<ChoukaiSpeed>(1.0);
  const [audioWaveform, setAudioWaveform] = useState<number>(0);
  const audioEngineRef = useRef<ChoukaiAudioEngine | null>(null);

  // Initialize and clean up Audio Engine
  useEffect(() => {
    const engine = new ChoukaiAudioEngine({
      onStateChange: (playing) => setIsAudioPlaying(playing),
      onWaveformTick: (amp) => setAudioWaveform(amp),
      onComplete: () => setIsAudioPlaying(false),
    });
    audioEngineRef.current = engine;

    return () => {
      engine.stop();
    };
  }, []);

  // Questions for active section
  const currentSectionQuestions = useMemo(() => {
    return activeSection === 'section_1'
      ? examData.section1Questions
      : examData.section2Questions;
  }, [activeSection, examData]);

  const activeQuestionMeta: MockExamQuestionMeta | undefined =
    currentSectionQuestions[currentQuestionIndex];

  // Map passages and scenarios for quick lookup
  const passageMap = useMemo(() => {
    const map = new Map<string, DokkaiPassageModel>();
    examData.dokkaiPassages.forEach((p) => map.set(p.id, p));
    return map;
  }, [examData.dokkaiPassages]);

  const scenarioMap = useMemo(() => {
    const map = new Map<string, ChoukaiScenario>();
    examData.choukaiScenarios.forEach((s) => map.set(s.id, s));
    return map;
  }, [examData.choukaiScenarios]);

  // Wall-clock dual timer engine (continues accurately via targetEndTimeMs even when view is backgrounded)
  useEffect(() => {
    if (scoreReport || isTimerPaused) return;

    const checkTimer = () => {
      const now = Date.now();
      const remaining = Math.max(
        0,
        Math.ceil((sectionTargetEndTimeMsRef.current - now) / 1000)
      );
      const totalElapsed = Math.max(0, Math.floor((now - examStartTimeMsRef.current) / 1000));
      const secElapsed = Math.max(0, Math.floor((now - sectionStartTimeMsRef.current) / 1000));

      setTotalElapsedSeconds(totalElapsed);
      if (activeSection === 'section_1') {
        setSection1TimeSpent(secElapsed);
      } else {
        setSection2TimeSpent(secElapsed);
      }
      setSectionTimeRemaining(remaining);

      if (remaining <= 0) {
        if (activeSection === 'section_1') {
          handleSectionTransitionRef.current();
        } else {
          handleFinalSubmitRef.current();
        }
      }
    };

    checkTimer();
    const interval = setInterval(checkTimer, 500);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkTimer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [scoreReport, isTimerPaused, activeSection]);

  // Pause Choukai audio & TTS when hidden in keep-alive, resync wall-clock timer on return
  useEffect(() => {
    if (!isViewActive) {
      if (audioEngineRef.current) {
        audioEngineRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else if (!scoreReport) {
      const now = Date.now();
      setSectionTimeRemaining(
        Math.max(0, Math.ceil((sectionTargetEndTimeMsRef.current - now) / 1000))
      );
      setTotalElapsedSeconds(Math.max(0, Math.floor((now - examStartTimeMsRef.current) / 1000)));
    }
  }, [isViewActive, scoreReport]);

  // Audio scenario sync for Choukai question changes
  useEffect(() => {
    if (activeSection === 'section_2' && activeQuestionMeta?.choukaiScenarioId) {
      const sc = scenarioMap.get(activeQuestionMeta.choukaiScenarioId);
      if (sc && audioEngineRef.current) {
        audioEngineRef.current.loadScenario(sc);
      }
    } else {
      if (audioEngineRef.current) {
        audioEngineRef.current.stop();
      }
    }
  }, [activeSection, activeQuestionMeta?.choukaiScenarioId, scenarioMap]);

  // Play audio toggle
  const handleToggleAudio = () => {
    if (!audioEngineRef.current) return;
    const scenarioId = activeQuestionMeta?.choukaiScenarioId || 'default';
    if (!isAudioPlaying && strictOnePlayAudio && (playedScenarioIds[scenarioId] || 0) >= 1) {
      return;
    }
    if (isAudioPlaying) {
      audioEngineRef.current.pause();
    } else {
      setPlayedScenarioIds((prev) => ({
        ...prev,
        [scenarioId]: (prev[scenarioId] || 0) + 1,
      }));
      audioEngineRef.current.play();
    }
  };

  const handleChangeAudioSpeed = (speed: ChoukaiSpeed) => {
    setAudioSpeed(speed);
    if (audioEngineRef.current) {
      audioEngineRef.current.setSpeed(speed);
    }
  };

  // Record Answer & update question start time
  const handleSelectChoice = (choice: string) => {
    if (!activeQuestionMeta) return;
    const qId = activeQuestionMeta.question.id;
    const now = Date.now();
    const timeSpent = Math.max(1, Math.round((now - questionStartTime) / 1000));

    setAnswers((prev) => {
      const existing = prev[qId];
      return {
        ...prev,
        [qId]: {
          choice,
          timeSpent: (existing?.timeSpent || 0) + timeSpent,
          isFlagged: existing?.isFlagged || false,
        },
      };
    });
    setQuestionStartTime(now);
  };

  // Toggle Flag for Review (後で見直す)
  const handleToggleFlag = () => {
    if (!activeQuestionMeta) return;
    const qId = activeQuestionMeta.question.id;
    setAnswers((prev) => {
      const existing = prev[qId];
      return {
        ...prev,
        [qId]: {
          choice: existing?.choice || null,
          timeSpent: existing?.timeSpent || 0,
          isFlagged: !existing?.isFlagged,
        },
      };
    });
  };

  // Centralized scoped keyboard navigation (1-4 to answer, arrow keys to navigate)
  useScopedShortcuts({
    scopeId: 'official_mock_exam',
    enabled:
      isViewActive &&
      !scoreReport &&
      !showSubmitConfirmModal &&
      !showExitConfirmModal &&
      Boolean(activeQuestionMeta),
    priority: 15,
    handlers: {
      SELECT_CHOICE_1: () => {
        const choices = activeQuestionMeta?.question.choices || [];
        if (choices[0]) handleSelectChoice(choices[0]);
      },
      SELECT_CHOICE_2: () => {
        const choices = activeQuestionMeta?.question.choices || [];
        if (choices[1]) handleSelectChoice(choices[1]);
      },
      SELECT_CHOICE_3: () => {
        const choices = activeQuestionMeta?.question.choices || [];
        if (choices[2]) handleSelectChoice(choices[2]);
      },
      SELECT_CHOICE_4: () => {
        const choices = activeQuestionMeta?.question.choices || [];
        if (choices[3]) handleSelectChoice(choices[3]);
      },
      NEXT_ITEM: () => {
        if (currentQuestionIndex < currentSectionQuestions.length - 1) {
          goToQuestion(currentQuestionIndex + 1);
        }
      },
      PREV_ITEM: () => {
        if (currentQuestionIndex > 0) {
          goToQuestion(currentQuestionIndex - 1);
        }
      },
    },
  });

  const goToQuestion = (index: number) => {
    setQuestionStartTime(Date.now());
    setCurrentQuestionIndex(index);
  };

  // Section 1 -> Section 2 transition (reset section wall-clock targetEndTimeMs)
  const handleSectionTransition = () => {
    if (audioEngineRef.current) {
      audioEngineRef.current.stop();
    }
    const now = Date.now();
    setSection1TimeSpent(Math.max(0, Math.floor((now - sectionStartTimeMsRef.current) / 1000)));
    sectionStartTimeMsRef.current = now;
    sectionTargetEndTimeMsRef.current = now + OFFICIAL_N2_SECTIONS.section_2.allocatedSeconds * 1000;
    setActiveSection('section_2');
    setCurrentQuestionIndex(0);
    setSectionTimeRemaining(OFFICIAL_N2_SECTIONS.section_2.allocatedSeconds);
    setQuestionStartTime(now);
  };

  // Final Exam Submission & Scoring
  const handleFinalSubmit = async () => {
    if (audioEngineRef.current) {
      audioEngineRef.current.stop();
    }
    setShowSubmitConfirmModal(false);

    const now = Date.now();
    const totalElapsedWallClock = Math.max(
      totalElapsedSeconds,
      Math.floor((now - examStartTimeMsRef.current) / 1000)
    );
    const s2Elapsed =
      activeSection === 'section_2'
        ? Math.max(section2TimeSpent, Math.floor((now - sectionStartTimeMsRef.current) / 1000))
        : section2TimeSpent;

    const report = MockExamEngine.evaluateMockExam({
      section1Questions: examData.section1Questions,
      section2Questions: examData.section2Questions,
      answers,
      durationSeconds: totalElapsedWallClock,
      section1DurationSeconds: section1TimeSpent,
      section2DurationSeconds: s2Elapsed,
    });

    setScoreReport(report);

    // Persist to DB (Exam history + Skill Radar assessment analytics) and clear checkpoint
    await MockExamEngine.persistMockExamResult(report);
    try {
      await db.assessments.put({
        id: report.id,
        type: 'level',
        level: 'N2',
        takenAt: report.completedAt || new Date().toISOString(),
        score: report.overallRawScore.pct,
        accuracy: report.overallRawScore.pct / 100,
        totalQuestions: report.overallRawScore.total,
        correctQuestions: report.overallRawScore.correct,
        durationSeconds: report.durationSeconds,
        bySkill: {
          vocab: {
            correct: report.languageRawScore.correct,
            total: report.languageRawScore.total,
            accuracy: report.languageRawScore.pct / 100,
          },
          kanji: { correct: 0, total: 0, accuracy: 1 },
          grammar: {
            correct: report.languageRawScore.correct,
            total: report.languageRawScore.total,
            accuracy: report.languageRawScore.pct / 100,
          },
          reading: {
            correct: report.readingRawScore.correct,
            total: report.readingRawScore.total,
            accuracy: report.readingRawScore.pct / 100,
          },
          listening: {
            correct: report.listeningRawScore.correct,
            total: report.listeningRawScore.total,
            accuracy: report.listeningRawScore.pct / 100,
          },
        },
        passed: report.passed,
        weakSkills: ([
          report.languageRawScore.pct < 70 ? 'grammar' : null,
          report.readingRawScore.pct < 70 ? 'reading' : null,
          report.listeningRawScore.pct < 70 ? 'listening' : null,
        ].filter(Boolean)) as Array<'grammar' | 'reading' | 'listening'>,
        failedItemIds: report.missedQuestionIds,
      });
    } catch {
      // Non-fatal if IndexedDB assessments table is unavailable
    }
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('nihongo_official_mock_checkpoint_v1');
    }

    if (onExamCompleted) {
      onExamCompleted(report);
    }
  };

  handleSectionTransitionRef.current = handleSectionTransition;
  handleFinalSubmitRef.current = handleFinalSubmit;

  // Helper formats
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Unanswered count for current section
  const sectionAnsweredCount = useMemo(() => {
    return currentSectionQuestions.filter((q) => Boolean(answers[q.question.id]?.choice)).length;
  }, [currentSectionQuestions, answers]);

  const sectionFlaggedCount = useMemo(() => {
    return currentSectionQuestions.filter((q) => Boolean(answers[q.question.id]?.isFlagged)).length;
  }, [currentSectionQuestions, answers]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans select-none">
      {/* =========================================================================
          TOP FORMAL EXAM HEADER
         ========================================================================= */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 sm:px-4 py-2.5 shadow-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
        {/* Left: Exam branding & Active Section Badge */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setShowExitConfirmModal(true)}
            title="Quit Mock Exam"
            aria-label="Quit Mock Exam"
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-[11px] sm:text-xs font-bold text-[var(--tone-indigo-fg)] uppercase tracking-wider font-mono whitespace-nowrap">
                JLPT N2 HONBAN MOCK
              </span>
              <StatusBadge tone="neutral" size="xs" className="font-japanese font-semibold">
                {OFFICIAL_N2_SECTIONS[activeSection].titleJa}
              </StatusBadge>
            </div>
            <p className="text-[11px] text-muted-foreground hidden sm:block">
              {activeSection === 'section_1'
                ? 'Section 1: Language Knowledge & Reading (105 min)'
                : 'Section 2: Listening Comprehension (50 min)'}
            </p>
          </div>
        </div>

        {/* Center: Live Timers */}
        <div className="flex items-center gap-2 sm:gap-6 shrink-0">
          {/* Section Countdown */}
          <div
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border font-mono ${
              sectionTimeRemaining <= 300
                ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] animate-pulse'
                : sectionTimeRemaining <= 900
                ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                : 'bg-[var(--surface-subtle)] border-border text-foreground'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground leading-tight">
                Section Left
              </div>
              <div className="text-xs sm:text-sm font-bold leading-none">
                {formatTime(sectionTimeRemaining)}
              </div>
            </div>
          </div>

          {/* Total Elapsed Timer */}
          <div className="hidden md:flex items-center space-x-1.5 text-xs text-muted-foreground font-mono">
            <span>Total Elapsed:</span>
            <span className="text-foreground font-semibold">{formatTime(totalElapsedSeconds)}</span>
          </div>
        </div>

        {/* Right: Actions (Font Size, Navigator Drawer, Submit) */}
        <div className="flex items-center justify-end gap-2 w-full sm:w-auto pt-1 sm:pt-0 border-t border-border/60 sm:border-t-0">
          {/* Shared Japanese Font-Size Switcher (A- / A / A+) */}
          <div
            data-testid="official-mock-font-size"
            role="group"
            aria-label="Japanese text size"
            className="inline-flex items-center rounded-xl border border-border bg-[var(--surface-subtle)] overflow-hidden text-[11px] font-mono shrink-0"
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

          {/* Question Navigator Drawer Button */}
          <Button
            variant={isNavigatorOpen ? 'tint-indigo' : 'secondary'}
            size="xs"
            onClick={() => setIsNavigatorOpen(!isNavigatorOpen)}
            leftIcon={<FileText className="w-3.5 h-3.5" />}
          >
            <span className="hidden sm:inline">Nav Grid</span>
            <span className="px-1.5 py-0.2 rounded bg-[var(--surface-subtle)] text-[10px] font-mono text-muted-foreground">
              {currentQuestionIndex + 1}/{currentSectionQuestions.length}
            </span>
          </Button>

          {/* Section 1 -> Section 2 or Finish Button */}
          {activeSection === 'section_1' ? (
            <Button
              variant="primary"
              size="xs"
              onClick={() => {
                if (sectionAnsweredCount < currentSectionQuestions.length) {
                  setShowSubmitConfirmModal(true);
                } else {
                  handleSectionTransition();
                }
              }}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Next: 聴解
            </Button>
          ) : (
            <Button
              variant="primary"
              size="xs"
              onClick={() => setShowSubmitConfirmModal(true)}
              leftIcon={<Check className="w-3.5 h-3.5" />}
            >
              Submit Exam
            </Button>
          )}
        </div>
      </header>

      {/* =========================================================================
          QUESTION NAVIGATOR DRAWER (Collapsible top / side)
         ========================================================================= */}
      {isNavigatorOpen && (
        <div className="bg-card border-b border-border p-4 shadow-md animate-in slide-in-from-top-2 duration-150">
          <div className="max-w-7xl mx-auto space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground flex-wrap gap-2">
              <div className="flex items-center space-x-4 flex-wrap">
                <span className="font-semibold text-foreground">
                  {OFFICIAL_N2_SECTIONS[activeSection].titleJa} • Questions
                </span>
                <span className="flex items-center space-x-1.5 text-[var(--tone-emerald-fg)]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Answered: {sectionAnsweredCount}</span>
                </span>
                <span className="flex items-center space-x-1.5 text-[var(--tone-amber-fg)]">
                  <Flag className="w-3 h-3" />
                  <span>Flagged: {sectionFlaggedCount}</span>
                </span>
                <span className="flex items-center space-x-1.5 text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                  <span>Remaining: {currentSectionQuestions.length - sectionAnsweredCount}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsNavigatorOpen(false)}
                className="text-muted-foreground hover:text-foreground text-xs cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {/* Grid of Question Badges */}
            <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-20 gap-1.5 pt-1">
              {currentSectionQuestions.map((qMeta, idx) => {
                const ans = answers[qMeta.question.id];
                const isAnswered = Boolean(ans?.choice);
                const isFlagged = Boolean(ans?.isFlagged);
                const isCurrent = idx === currentQuestionIndex;

                return (
                  <button
                    key={qMeta.question.id}
                    type="button"
                    onClick={() => {
                      goToQuestion(idx);
                      setIsNavigatorOpen(false);
                    }}
                    className={`relative h-8 rounded-lg text-xs font-mono font-medium flex items-center justify-center transition cursor-pointer ${
                      isCurrent
                        ? 'ring-2 ring-indigo-500 bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold shadow-xs'
                        : isAnswered
                        ? 'bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] hover:opacity-90'
                        : 'bg-[var(--surface-subtle)] border border-border text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border border-card" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MAIN TEST CONTENT AREA
         ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
        {activeQuestionMeta ? (
          <div className="space-y-4">
            {/* Mondai Instruction Banner */}
            <PaperCard variant="default" padding="sm" radius="xl" className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2 flex-wrap">
                  <StatusBadge tone="indigo" size="xs" className="font-japanese font-bold">
                    {activeQuestionMeta.mondaiTitleJa}
                  </StatusBadge>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    Question {currentQuestionIndex + 1} of {currentSectionQuestions.length} (Overall #
                    {activeQuestionMeta.index})
                  </span>
                </div>
                <p className="text-xs text-foreground font-japanese pt-0.5">
                  {activeQuestionMeta.mondaiInstructionJa}
                </p>
              </div>

              {/* Flag for Review toggle */}
              <Button
                variant={answers[activeQuestionMeta.question.id]?.isFlagged ? 'tint-amber' : 'secondary'}
                size="xs"
                onClick={handleToggleFlag}
                leftIcon={<Flag className="w-3.5 h-3.5" />}
                title="Flag question for review later (Hotkey: F)"
                className="shrink-0"
              >
                <span className="hidden sm:inline">
                  {answers[activeQuestionMeta.question.id]?.isFlagged ? 'Flagged (見直す)' : 'Flag (後で見直す)'}
                </span>
              </Button>
            </PaperCard>

            {/* -------------------------------------------------------------------
                BRANCH 1: DOKKAI READING SPLIT-PANE (When question has dokkaiPassageId)
               ------------------------------------------------------------------- */}
            {activeQuestionMeta.dokkaiPassageId && passageMap.get(activeQuestionMeta.dokkaiPassageId) ? (
              (() => {
                const passage = passageMap.get(activeQuestionMeta.dokkaiPassageId)!;
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Pane: Authentic Reading Editorial Passage */}
                    <PaperCard variant="default" padding="md" radius="2xl" className="lg:col-span-7 space-y-4">
                      {/* Passage Controls Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-border">
                        <div className="flex items-center space-x-2">
                          <BookOpen className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                          <h3 className="text-sm font-bold text-foreground font-japanese">
                            {passage.titleJa || passage.title}
                          </h3>
                        </div>

                        {/* Furigana & Claims highlighter toggles */}
                        <div className="flex items-center space-x-2 text-[11px]">
                          <button
                            type="button"
                            onClick={() =>
                              setDokkaiFuriganaMode((m) =>
                                m === 'off' ? 'adaptive' : m === 'adaptive' ? 'full' : 'off'
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-[var(--surface-subtle)] text-foreground border border-border font-mono transition cursor-pointer"
                          >
                            Furigana: {dokkaiFuriganaMode.toUpperCase()}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDokkaiHighlightClaims((h) => !h)}
                            className={`px-2 py-1 rounded-lg border font-mono transition cursor-pointer ${
                              dokkaiHighlightClaims
                                ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                                : 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                            }`}
                          >
                            筆者の主張
                          </button>
                        </div>
                      </div>

                      {/* Passage Text Body */}
                      <div className={`space-y-4 max-h-[500px] overflow-y-auto pr-2 text-foreground leading-relaxed font-japanese ${passageTextClass}`}>
                        {passage.paragraphs.map((p, pIdx) => {
                          const hasClaim = dokkaiHighlightClaims && p.sentences.some((s) => s.isAuthorClaim);
                          return (
                            <p
                              key={pIdx}
                              className={`p-2.5 rounded-lg transition ${
                                hasClaim
                                  ? 'bg-[var(--tone-amber-bg)] border-l-2 border-amber-500 pl-3 text-foreground font-medium'
                                  : 'bg-transparent'
                              }`}
                            >
                              <span className="text-muted-foreground font-mono text-xs mr-2 select-none">
                                ¶{pIdx + 1}
                              </span>
                              <span>{p.rawText}</span>
                            </p>
                          );
                        })}
                      </div>

                      <div className="text-[11px] text-muted-foreground pt-2 border-t border-border flex items-center justify-between">
                        <span>Characters: ~{passage.fullText.length} chars</span>
                        <span>Format: {passage.formatLabel}</span>
                      </div>
                    </PaperCard>

                    {/* Right Pane: Question & Choices */}
                    <div className="lg:col-span-5 space-y-4">
                      <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
                        <div className={`${passageTextClass} font-bold text-foreground font-japanese leading-relaxed whitespace-pre-wrap`}>
                          {activeQuestionMeta.question.prompt}
                        </div>

                        {/* Choices List (1-4) */}
                        <div className="space-y-2.5 pt-2">
                          {activeQuestionMeta.question.choices?.map((choice, cIdx) => {
                            const isSelected =
                              answers[activeQuestionMeta.question.id]?.choice === choice;
                            return (
                              <button
                                key={cIdx}
                                type="button"
                                onClick={() => handleSelectChoice(choice)}
                                className={`w-full text-left p-3.5 rounded-xl border border-b-[3px] transition-all flex items-start space-x-3 cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                  isSelected
                                    ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-indigo-600 text-[var(--tone-indigo-fg)] ring-1 ring-indigo-500'
                                    : 'bg-card border-border border-b-[var(--border-strong)] hover:bg-[var(--surface-subtle)] text-foreground'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                    isSelected
                                      ? 'bg-primary text-primary-foreground'
                                      : 'bg-[var(--surface-subtle)] text-muted-foreground border border-border'
                                  }`}
                                >
                                  {cIdx + 1}
                                </span>
                                <span className={`${choiceTextClass} font-japanese leading-relaxed`}>
                                  {choice}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </PaperCard>
                    </div>
                  </div>
                );
              })()
            ) : activeQuestionMeta.choukaiScenarioId && scenarioMap.get(activeQuestionMeta.choukaiScenarioId) ? (
              /* -------------------------------------------------------------------
                  BRANCH 2: CHOUKAI LISTENING SCENARIO (Section 2)
                 ------------------------------------------------------------------- */
              (() => {
                const scenario = scenarioMap.get(activeQuestionMeta.choukaiScenarioId)!;
                return (
                  <div className="max-w-3xl mx-auto space-y-5">
                    {/* Audio Player Studio Bar */}
                    <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-center text-[var(--tone-indigo-fg)]">
                            <Headphones className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-[var(--tone-indigo-fg)] font-mono uppercase">
                              Official Choukai Track • {scenario.typeLabel}
                            </span>
                            <h4 className="text-sm font-semibold text-foreground font-japanese">
                              場面: {scenario.situation}
                            </h4>
                          </div>
                        </div>

                        {/* Speed Pills & Strict 1x Toggle */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            data-testid="official-mock-strict-audio-toggle"
                            onClick={() => setStrictOnePlayAudio((prev) => !prev)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer transition ${
                              strictOnePlayAudio
                                ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-bold'
                                : 'bg-card border-border text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            {strictOnePlayAudio ? 'Exam 1x Limit: ON' : 'Unlimited Replay'}
                          </button>
                          <SegmentedControl
                            variant="primary"
                            size="sm"
                            ariaLabel="Choukai playback speed"
                            value={String(audioSpeed)}
                            onChange={(val) => handleChangeAudioSpeed(Number(val) as ChoukaiSpeed)}
                            className="font-mono"
                            options={([0.75, 1.0, 1.25, 1.5] as ChoukaiSpeed[]).map((spd) => ({
                              value: String(spd),
                              label: `${spd}x`,
                            }))}
                          />
                        </div>
                      </div>

                      {/* Waveform & Play Controller */}
                      <div className="flex items-center space-x-4 bg-[var(--surface-subtle)] p-3.5 rounded-xl border border-border">
                        <Button
                          variant="primary"
                          size="md"
                          onClick={handleToggleAudio}
                          disabled={
                            !isAudioPlaying &&
                            strictOnePlayAudio &&
                            (playedScenarioIds[scenario.id] || 0) >= 1
                          }
                          title={isAudioPlaying ? 'Pause Audio' : 'Play Scenario Dialogue'}
                          aria-label={isAudioPlaying ? 'Pause Audio' : 'Play Scenario Dialogue'}
                          className="w-11 h-11 px-0 shrink-0"
                        >
                          {isAudioPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                        </Button>

                        {/* Animated Waveform Bars */}
                        <div className="flex-1 flex items-center justify-center space-x-1 h-8">
                          {Array.from({ length: 32 }).map((_, wIdx) => {
                            const barHeight = isAudioPlaying
                              ? Math.max(15, Math.min(100, Math.sin(wIdx + audioWaveform * 10) * 80 + 30))
                              : 20;
                            return (
                              <div
                                key={wIdx}
                                className={`w-1 rounded-full transition-all duration-75 ${
                                  isAudioPlaying ? 'bg-primary' : 'bg-border'
                                }`}
                                style={{ height: `${barHeight}%` }}
                              />
                            );
                          })}
                        </div>

                        <span className="text-[11px] font-mono text-muted-foreground shrink-0">
                          {isAudioPlaying ? 'Playing ja-JP...' : 'Tape Ready'}
                        </span>
                      </div>
                    </PaperCard>

                    {/* Question Prompt and Choices */}
                    <PaperCard variant="default" padding="lg" radius="2xl" className="space-y-4">
                      <div className={`${passageTextClass} font-bold text-foreground font-japanese leading-relaxed`}>
                        {activeQuestionMeta.question.prompt}
                      </div>

                      {/* 4 Choices */}
                      <div className="space-y-3 pt-2">
                        {activeQuestionMeta.question.choices?.map((choice, cIdx) => {
                          const isSelected =
                            answers[activeQuestionMeta.question.id]?.choice === choice;
                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => handleSelectChoice(choice)}
                              className={`w-full text-left p-4 rounded-xl border border-b-[3px] transition-all flex items-start space-x-3 cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                isSelected
                                  ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-primary text-[var(--tone-indigo-fg)] ring-1 ring-ring'
                                  : 'bg-card border-border border-b-[var(--border-strong)] hover:bg-[var(--surface-subtle)] text-foreground'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                  isSelected
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-[var(--surface-subtle)] text-muted-foreground border border-border'
                                }`}
                              >
                                {cIdx + 1}
                              </span>
                              <span className={`${choiceTextClass} font-japanese leading-relaxed`}>{choice}</span>
                            </button>
                          );
                        })}
                      </div>
                    </PaperCard>
                  </div>
                );
              })()
            ) : (
              /* -------------------------------------------------------------------
                  BRANCH 3: STANDARD LANGUAGE KNOWLEDGE (Kanji, Vocab, Grammar, Star)
                 ------------------------------------------------------------------- */
              <div className="max-w-3xl mx-auto space-y-5">
                <PaperCard variant="default" padding="lg" radius="2xl" className="space-y-5">
                  {/* Prompt Text with HTML <u> formatting */}
                  <div className={`${promptTextClass} font-bold text-foreground font-japanese leading-relaxed`}>
                    {renderFormattedPrompt(activeQuestionMeta.question.prompt)}
                  </div>

                  {/* Scrambled parts for Mondai 8 (文の組み立て) */}
                  {activeQuestionMeta.starParts && (
                    <div className="bg-[var(--surface-subtle)] p-4 rounded-xl border border-border space-y-2">
                      <span className="text-[11px] text-muted-foreground font-mono">
                        選択肢の部分（1〜4）を並べ替えて、★に入るものを選びなさい：
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {activeQuestionMeta.starParts.map((part, pIdx) => (
                          <div
                            key={pIdx}
                            className="bg-card border border-border p-2.5 rounded-lg text-xs font-japanese text-foreground flex items-center space-x-2 shadow-xs"
                          >
                            <span className="w-5 h-5 rounded bg-[var(--surface-subtle)] text-muted-foreground font-mono font-bold flex items-center justify-center text-[10px]">
                              {pIdx + 1}
                            </span>
                            <span>{part}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4 Choices */}
                  <div className="space-y-3 pt-2">
                    {activeQuestionMeta.question.choices?.map((choice, cIdx) => {
                      const isSelected =
                        answers[activeQuestionMeta.question.id]?.choice === choice;
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => handleSelectChoice(choice)}
                          className={`w-full text-left p-4 rounded-xl border border-b-[3px] transition-all flex items-start space-x-3 cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-primary text-[var(--tone-indigo-fg)] ring-1 ring-ring'
                              : 'bg-card border-border border-b-[var(--border-strong)] hover:bg-[var(--surface-subtle)] text-foreground'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                              isSelected
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-[var(--surface-subtle)] text-muted-foreground border border-border'
                            }`}
                          >
                            {cIdx + 1}
                          </span>
                          <span className={`${choiceTextClass} font-japanese leading-relaxed`}>{choice}</span>
                        </button>
                      );
                    })}
                  </div>
                </PaperCard>
              </div>
            )}
          </div>
        ) : null}

        {/* Bottom Pagination Bar */}
        <div className="pt-6 pb-2 flex items-center justify-between max-w-3xl mx-auto w-full gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => currentQuestionIndex > 0 && goToQuestion(currentQuestionIndex - 1)}
            disabled={currentQuestionIndex === 0}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            前の問題 (Prev)
          </Button>

          <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
            Keys 1-4 to select • F to flag • Arrows to navigate
          </span>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              currentQuestionIndex < currentSectionQuestions.length - 1 &&
              goToQuestion(currentQuestionIndex + 1)
            }
            disabled={currentQuestionIndex === currentSectionQuestions.length - 1}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            次の問題 (Next)
          </Button>
        </div>
      </main>

      {/* =========================================================================
          SUBMIT CONFIRMATION MODAL
         ========================================================================= */}
      <ModalShell
        isOpen={showSubmitConfirmModal}
        onClose={() => setShowSubmitConfirmModal(false)}
        size="sm"
        icon={<AlertCircle className="w-5 h-5" />}
        title={activeSection === 'section_1' ? 'Proceed to Section 2 (聴解)?' : 'Submit Mock Exam?'}
        subtitle={
          activeSection === 'section_1'
            ? 'You will not be able to return to Section 1 once Listening starts.'
            : 'Your final score will be calculated and persisted.'
        }
        footer={
          <div className="flex items-center justify-end space-x-2">
            <Button variant="secondary" size="sm" onClick={() => setShowSubmitConfirmModal(false)}>
              Review Answers
            </Button>
            {activeSection === 'section_1' ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setShowSubmitConfirmModal(false);
                  handleSectionTransition();
                }}
              >
                Confirm &amp; Start Listening
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={handleFinalSubmit}>
                Confirm Final Submission
              </Button>
            )}
          </div>
        }
      >
        <div className="bg-[var(--surface-subtle)] p-3.5 rounded-xl border border-border space-y-2 text-xs">
          <div className="flex justify-between text-foreground">
            <span>Section Answered:</span>
            <span className="font-mono font-bold text-[var(--tone-emerald-fg)]">
              {sectionAnsweredCount} / {currentSectionQuestions.length}
            </span>
          </div>
          <div className="flex justify-between text-foreground">
            <span>Unanswered in this section:</span>
            <span className="font-mono font-bold text-[var(--tone-rose-fg)]">
              {currentSectionQuestions.length - sectionAnsweredCount}
            </span>
          </div>
          <div className="flex justify-between text-foreground">
            <span>Flagged for Review:</span>
            <span className="font-mono font-bold text-[var(--tone-amber-fg)]">{sectionFlaggedCount}</span>
          </div>
        </div>
      </ModalShell>

      {/* =========================================================================
          EXIT CONFIRMATION MODAL
         ========================================================================= */}
      <ModalShell
        isOpen={showExitConfirmModal}
        onClose={() => setShowExitConfirmModal(false)}
        size="sm"
        icon={<AlertTriangle className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
        title="Quit Honban Simulation?"
        footer={
          <div className="flex items-center justify-end space-x-2">
            <Button variant="secondary" size="sm" onClick={() => setShowExitConfirmModal(false)}>
              Continue Exam
            </Button>
            <Button variant="danger" size="sm" onClick={onExit}>
              Abandon Exam
            </Button>
          </div>
        }
      >
        <p className="text-xs text-muted-foreground leading-relaxed">
          Exiting now will abandon the current official mock exam session. Your progress will not be logged.
        </p>
      </ModalShell>

      {/* =========================================================================
          COMPREHENSIVE SCORECARD & PASS CERTIFICATE MODAL
         ========================================================================= */}
      {scoreReport && (
        <ModalShell
          isOpen={true}
          onClose={onExit}
          closeOnBackdropClick={false}
          size="xl"
          icon={<Award className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
          title="OFFICIAL JLPT N2 EXAMINATION SCORECARD"
          footer={
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {scoreReport.missedQuestionIds.length > 0 && onLaunchRemediationDrill ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onLaunchRemediationDrill(scoreReport.missedQuestionIds)}
                  leftIcon={<Zap className="w-4 h-4" />}
                  className="w-full sm:w-auto"
                >
                  Generate Remediation Drill ({scoreReport.missedQuestionIds.length} Missed Items)
                </Button>
              ) : (
                <div />
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={onExit}
                className="w-full sm:w-auto"
              >
                Return to Assessment Battery
              </Button>
            </div>
          }
        >
          <div className="space-y-6">
            {/* Certificate Header Outcome */}
            <div className="text-center space-y-2 pb-4 border-b border-border">
              {scoreReport.passed ? (
                <div className="space-y-1">
                  <h2 className="text-3xl font-extrabold text-[var(--tone-emerald-fg)] tracking-tight font-japanese">
                    合 格 (PASS)
                  </h2>
                  <p className="text-xs text-[var(--tone-emerald-fg)]">
                    Congratulations! You have satisfied both the aggregate score and all sectional minimum benchmarks.
                  </p>
                </div>
              ) : scoreReport.isSectionalDisqualified ? (
                <div className="space-y-1 bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] p-3 rounded-2xl">
                  <h2 className="text-2xl font-extrabold text-[var(--tone-amber-fg)] tracking-tight font-japanese">
                    不合格（基準点割れ・足切り）
                  </h2>
                  <p className="text-xs text-[var(--tone-amber-fg)] leading-relaxed">
                    {scoreReport.disqualificationReason}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <h2 className="text-3xl font-extrabold text-[var(--tone-rose-fg)] tracking-tight font-japanese">
                    不 合 格 (FAIL)
                  </h2>
                  <p className="text-xs text-[var(--tone-rose-fg)]">
                    Total score did not reach the 90/180 benchmark. Focus on remediation drills to bridge the deficit.
                  </p>
                </div>
              )}
            </div>

            {/* Official 180-Point Scaled Score Overview */}
            <PaperCard variant="subtle" padding="md" radius="2xl" className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">
                  Total Scaled Score
                </span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-4xl font-extrabold text-foreground font-mono">
                    {scoreReport.totalScaledScore}
                  </span>
                  <span className="text-sm text-muted-foreground font-mono">/ 180 点</span>
                </div>
                <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                  Passing Threshold: 90点 • Grade: {scoreReport.grade}
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-[10px] text-muted-foreground uppercase font-mono">Raw Accuracy</div>
                  <div className="text-lg font-bold text-foreground font-mono">
                    {scoreReport.overallRawScore.pct}%
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {scoreReport.overallRawScore.correct} of {scoreReport.overallRawScore.total}
                  </div>
                </div>

                <div className="text-right border-l border-border pl-4">
                  <div className="text-[10px] text-muted-foreground uppercase font-mono">Duration</div>
                  <div className="text-lg font-bold text-foreground font-mono">
                    {formatTime(scoreReport.durationSeconds)}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    Sec 1: {formatTime(scoreReport.section1DurationSeconds)} • Sec 2: {formatTime(scoreReport.section2DurationSeconds)}
                  </div>
                </div>
              </div>
            </PaperCard>

            {/* Sectional Breakdown Gauges (3 sections, 60 pts each, threshold 19 pts) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">
                Official Sectional Breakdown (Benchmark: ≥ 19 / 60 点)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    label: '言語知識 (語彙・文法)',
                    scaled: scoreReport.languageScaledScore,
                    raw: scoreReport.languageRawScore,
                  },
                  {
                    label: '読解 (Reading)',
                    scaled: scoreReport.readingScaledScore,
                    raw: scoreReport.readingRawScore,
                  },
                  {
                    label: '聴解 (Listening)',
                    scaled: scoreReport.listeningScaledScore,
                    raw: scoreReport.listeningRawScore,
                  },
                ].map((sec) => {
                  const passedSec = sec.scaled >= 19;
                  return (
                    <PaperCard key={sec.label} variant="subtle" padding="sm" radius="xl" className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-foreground font-japanese">{sec.label}</span>
                        <span
                          className={`font-mono font-bold ${
                            passedSec ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-rose-fg)]'
                          }`}
                        >
                          {sec.scaled} / 60 点
                        </span>
                      </div>

                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden relative">
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
                          style={{ left: `${(19 / 60) * 100}%` }}
                          title="19-point minimum benchmark"
                        />
                        <div
                          className={`h-full rounded-full ${
                            passedSec ? 'bg-success' : 'bg-destructive'
                          }`}
                          style={{ width: `${(sec.scaled / 60) * 100}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                        <span>Benchmark: 19点</span>
                        <span>Raw: {sec.raw.correct}/{sec.raw.total}</span>
                      </div>
                    </PaperCard>
                  );
                })}
              </div>
            </div>

            {/* Question Review Section */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">
                  Detailed Answer Review ({scoreReport.missedQuestionIds.length} missed)
                </h4>

                {/* Filter chips */}
                <div className="flex items-center space-x-1.5 text-xs">
                  <Button
                    variant={reviewFilter === 'all' ? 'tint-indigo' : 'ghost'}
                    size="xs"
                    onClick={() => setReviewFilter('all')}
                    className="font-mono"
                  >
                    All ({scoreReport.answers.length})
                  </Button>
                  <Button
                    variant={reviewFilter === 'missed' ? 'tint-rose' : 'ghost'}
                    size="xs"
                    onClick={() => setReviewFilter('missed')}
                    className="font-mono"
                  >
                    Missed Only ({scoreReport.missedQuestionIds.length})
                  </Button>
                </div>
              </div>

              {/* Scrollable list of questions */}
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {scoreReport.answers
                  .filter((a) => {
                    if (reviewFilter === 'missed') return !a.isCorrect;
                    if (reviewFilter === 'flagged') return a.isFlaggedForReview;
                    return true;
                  })
                  .map((ans) => {
                    const allQ = [...examData.section1Questions, ...examData.section2Questions];
                    const qMeta = allQ.find((q) => q.question.id === ans.questionId);
                    if (!qMeta) return null;

                    return (
                      <div
                        key={ans.questionId}
                        className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                          ans.isCorrect
                            ? 'bg-[var(--surface-subtle)] border-border'
                            : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-japanese font-semibold text-foreground">
                            #{qMeta.index} · {qMeta.mondaiTitleJa}
                          </span>
                          <span
                            className={`font-mono font-bold flex items-center space-x-1 ${
                              ans.isCorrect ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-rose-fg)]'
                            }`}
                          >
                            {ans.isCorrect ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>အဖြေမှန် (Correct)</span>
                              </>
                            ) : (
                              <>
                                <X className="w-3.5 h-3.5" />
                                <span>အဖြေမှား (Incorrect)</span>
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-foreground font-japanese line-clamp-2">
                          {qMeta.question.prompt.replace(/<[^>]+>/g, '')}
                        </p>

                        <div className="text-[11px] flex items-center space-x-3 text-muted-foreground pt-1 border-t border-border">
                          <span>
                            Your choice: <strong>{ans.selectedChoice || '(Unanswered)'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            အဖြေမှန် (Correct): <strong>{qMeta.question.answer}</strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
};
