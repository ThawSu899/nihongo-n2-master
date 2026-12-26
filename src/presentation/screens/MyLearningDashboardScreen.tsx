import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Calendar,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  ShieldOff,
  FileText,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { UserProfile, LessonPack } from '../../domain/models/types';
import { LoadingState } from '../components/ui/LoadingState';
import {
  diagnoseLearnerFromDB,
  LearnerDiagnosticProfile,
} from '../../domain/ai-learning/weakness-diagnosis';
import {
  getPersonalizationConsent,
  setPersonalizationConsent,
} from '../../domain/ai-learning/learner-context';
import {
  recommendSmartLessons,
  SmartLessonRecommendation,
} from '../../domain/ai-learning/lesson-recommender';
import {
  buildPersonalizedStudyPlan,
  loadPersistedDailyPlan,
  savePersistedDailyPlan,
  toggleActivityCompletion,
  toggleActivitySkipped,
  PersonalizedDailyStudyPlan,
} from '../../domain/ai-learning/study-planner';
import {
  generatePersonalizedExercises,
  PersonalizedExercise,
} from '../../domain/ai-learning/exercise-generator';
import {
  saveLearningReportToNotes,
  loadSavedLearningReports,
  deleteLearningReport,
  AIReportData,
} from '../../domain/ai-learning/learning-reports';
import { ContentLoader } from '../../data/content/content-loader';
import { Button } from '../components/ui/Button';
import { EmptyStateCard } from '../components/ui/EmptyStateCard';
import { MetricCard } from '../components/ui/MetricCard';
import { ModalShell } from '../components/ui/ModalShell';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';

interface MyLearningDashboardProps {
  profile?: UserProfile | null;
  dueSrsCount?: number;
  onNavigate?: (view: string) => void;
  onOpenLesson?: (lessonId: string) => void;
}

export const MyLearningDashboardScreen: React.FC<MyLearningDashboardProps> = ({
  profile,
  dueSrsCount = 0,
  onNavigate: _onNavigate,
  onOpenLesson,
}) => {
  const feedback = useUIFeedbackOptional();
  const [level, setLevel] = useState<'N5' | 'N4' | 'N3' | 'N2'>(
    () => (profile?.level as any) || 'N5'
  );
  const [diagnostic, setDiagnostic] = useState<LearnerDiagnosticProfile | null>(null);
  const [studyPlan, setStudyPlan] = useState<PersonalizedDailyStudyPlan | null>(null);
  const [reports, setReports] = useState<AIReportData[]>([]);
  const [hasConsent, setHasConsent] = useState<boolean>(() => getPersonalizationConsent());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Targeted exercise interactive state
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState<boolean>(false);
  const [exercises, setExercises] = useState<PersonalizedExercise[]>([]);
  const [currentExIdx, setCurrentExIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Active lesson packs for context
  const [lessonPacks, setLessonPacks] = useState<LessonPack[]>([]);

  // Load diagnostics and study plan
  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const diag = await diagnoseLearnerFromDB(level);
        if (isCancelled) return;
        setDiagnostic(diag);

        // Load or build study plan
        const plan = loadPersistedDailyPlan({
          targetMinutes: profile?.dailyTargetMinutes || 30,
          dueSrsCount,
          weaknesses: diag.confirmedWeaknesses,
          currentLessonId: profile?.currentLessonId,
          targetLevel: level,
        });
        setStudyPlan(plan);

        // Load saved reports
        const saved = await loadSavedLearningReports();
        if (isCancelled) return;
        setReports(saved);

        // Preload sample lesson pack for exercise generator
        const samplePack = await ContentLoader.getLessonPack(profile?.currentLessonId || `${level.toLowerCase()}.l01`);
        if (samplePack && !isCancelled) {
          setLessonPacks([samplePack]);
        }
      } catch (err) {
        console.error('[MyLearningDashboard] Error loading data:', err);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isCancelled = true;
    };
  }, [level, profile, dueSrsCount]);

  // Derived smart recommendations
  const recommendations: SmartLessonRecommendation[] = useMemo(() => {
    if (!diagnostic) return [];
    return recommendSmartLessons(
      diagnostic.confirmedWeaknesses,
      [],
      profile?.currentLessonId,
      level,
      4
    );
  }, [diagnostic, profile, level]);

  // Toggle personalization consent
  const handleToggleConsent = () => {
    const next = !hasConsent;
    setHasConsent(next);
    setPersonalizationConsent(next);
  };

  // Toggle activity completion
  const handleToggleActivity = (actId: string) => {
    if (!studyPlan) return;
    const updatedPlan = toggleActivityCompletion(studyPlan, actId);
    setStudyPlan(updatedPlan);
    savePersistedDailyPlan(updatedPlan);
  };

  // Skip activity
  const handleSkipActivity = (actId: string) => {
    if (!studyPlan) return;
    const updatedPlan = toggleActivitySkipped(studyPlan, actId);
    setStudyPlan(updatedPlan);
    savePersistedDailyPlan(updatedPlan);
  };

  // Refresh study plan
  const handleRegeneratePlan = () => {
    if (!diagnostic) return;
    const fresh = buildPersonalizedStudyPlan({
      targetMinutes: profile?.dailyTargetMinutes || 30,
      dueSrsCount,
      weaknesses: diagnostic.confirmedWeaknesses,
      currentLessonId: profile?.currentLessonId,
      targetLevel: level,
    });
    setStudyPlan(fresh);
    savePersistedDailyPlan(fresh);
  };

  // Launch targeted exercises
  const handleLaunchExercises = () => {
    if (!diagnostic) return;
    const drills = generatePersonalizedExercises(
      diagnostic.confirmedWeaknesses,
      lessonPacks,
      5
    );
    setExercises(drills);
    setCurrentExIdx(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setShowHint(false);
    setIsExerciseModalOpen(true);
  };

  // Save diagnostic report
  const handleSaveReport = async () => {
    if (!diagnostic) return;
    try {
      await saveLearningReportToNotes('weakness_diagnosis', level, diagnostic, studyPlan || undefined);
      const updated = await loadSavedLearningReports();
      setReports(updated);
      const msg = 'သင်ယူမှုအစီရင်ခံစာကို AI Notes ထဲတွင် သိမ်းဆည်းပြီးပါပြီ။ (Report saved!)';
      feedback?.showToast(msg, 'success');
    } catch (err: any) {
      const errMsg = `Report save failed: ${err.message}`;
      feedback?.showToast(errMsg, 'error');
    }
  };

  // Delete saved report
  const handleDeleteReport = async (reportId: string) => {
    const confirmed = feedback
      ? await feedback.confirmAction({
          title: 'Delete Saved Report',
          message: 'Delete this saved learning report?',
          confirmLabel: 'Delete',
          destructive: true,
        })
      : true;
    if (!confirmed) return;
    await deleteLearningReport(reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const currentExercise = exercises[currentExIdx];

  const planPercent = studyPlan
    ? Math.min(100, Math.round((studyPlan.completedMinutes / Math.max(1, studyPlan.totalPlannedMinutes)) * 100))
    : 0;

  return (
    <PageContainer size="wide" spacing="compact" className="space-y-6 pb-28 text-foreground">
      {/* 1. Header Toolbar */}
      <PaperCard
        variant="default"
        padding="md"
        radius="2xl"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold flex items-center flex-wrap gap-2">
              <span>My Learning Dashboard</span>
              <span className="text-xs font-normal text-muted-foreground font-myanmar">
                (AI ကိုယ်ပိုင် လေ့လာမှု ဆန်းစစ်ချက်)
              </span>
            </h1>
            <p className="text-xs text-muted-foreground font-myanmar leading-relaxed py-0.5">
              လက်ရှိ လေ့လာမှုမှတ်တမ်းများနှင့် အားနည်းချက်များကို အခြေခံ၍ သီးသန့် အကြံပြုချက်များ
            </p>
          </div>
        </div>

        {/* Level Switcher & Consent */}
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge tone="indigo" size="xs" className="font-mono">
            Goal: {profile?.dailyTargetMinutes || 90}m · 🔥 {profile?.studyStreakDays ?? 0}d
          </StatusBadge>
          <div className="flex items-center rounded-xl bg-[var(--surface-subtle)] border border-border p-0.5">
            {(['N5', 'N4', 'N3', 'N2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                  level === lvl
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant={hasConsent ? 'tint-emerald' : 'secondary'}
            size="xs"
            onClick={handleToggleConsent}
            leftIcon={
              hasConsent ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <ShieldOff className="w-3.5 h-3.5 text-muted-foreground" />
              )
            }
            title="Toggle sending compact learning context to AI"
          >
            {hasConsent ? 'AI Personalization: ON' : 'AI Personalization: OFF'}
          </Button>
        </div>
      </PaperCard>

      {isLoading ? (
        <LoadingState
          size="sm"
          layout="inline"
          className="p-12"
          label="ဆန်းစစ်ချက်များကို တွက်ချက်နေပါသည်..."
          labelClassName="font-myanmar text-sm text-muted-foreground leading-[1.68] py-0.5"
        />
      ) : diagnostic ? (
        <>
          {/* 2. Overview Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <MetricCard
              label="Total Items Analyzed"
              value={diagnostic.totalItemsTracked}
              hint="ကတ်များနှင့် စစ်ဆေးချက်များ"
              tone="indigo"
              accentTop
            />
            <MetricCard
              label="Confirmed Weaknesses"
              value={diagnostic.confirmedWeaknesses.length}
              hint="အမှန်တကယ် အားနည်းချက်"
              tone="rose"
              accentTop
            />
            <MetricCard
              label="Strong Skills"
              value={diagnostic.strongSkills.length}
              hint="ကျွမ်းကျင်သော ကဏ္ဍများ"
              tone="emerald"
              accentTop
            />
            <MetricCard
              label="Needs More Practice"
              value={diagnostic.insufficientDataSkills.length}
              hint="အချက်အလက် မလုံလောက်သေး"
              tone="amber"
              accentTop
            />
          </div>

          {/* 3. Skill Diagnosis Details */}
          <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
            <SectionHeader
              title="Skill-by-Skill Weakness Diagnosis"
              subtitle="ကဏ္ဍတစ်ခုချင်းစီ၏ တိကျသော စစ်ဆေးတွေ့ရှိချက်များ"
              icon={<AlertTriangle className="w-4 h-4 text-[var(--tone-amber-fg)]" />}
              actions={
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleLaunchExercises}
                  leftIcon={<Play className="w-3.5 h-3.5" />}
                >
                  Start Targeted Practice
                </Button>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {[
                ...diagnostic.confirmedWeaknesses,
                ...diagnostic.possibleWeaknesses,
                ...diagnostic.insufficientDataSkills,
              ].map((finding, idx) => {
                const isConfirmed = finding.classification === 'Confirmed Weakness';
                const isPossible = finding.classification === 'Possible Weakness';

                return (
                  <PaperCard
                    key={idx}
                    variant="subtle"
                    padding="sm"
                    radius="xl"
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                          {finding.skill}
                        </span>
                        {finding.accuracy !== null && (
                          <span className="text-xs font-mono font-semibold text-muted-foreground">
                            ({Math.round(finding.accuracy * 100)}%)
                          </span>
                        )}
                      </div>

                      <StatusBadge
                        tone={isConfirmed ? 'rose' : isPossible ? 'amber' : 'neutral'}
                        size="xs"
                        className="font-semibold"
                      >
                        {finding.classification}
                      </StatusBadge>
                    </div>

                    <p className="text-xs text-muted-foreground leading-snug">
                      {finding.evidence}
                    </p>

                    <div className="text-[11px] text-[var(--tone-indigo-fg)] font-medium">
                      Action: {finding.recommendedAction}
                    </div>
                  </PaperCard>
                );
              })}
            </div>
          </PaperCard>

          {/* 4. Personalized Daily Study Plan */}
          {studyPlan && (
            <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
              <SectionHeader
                title="Personal Daily Study Plan"
                subtitle="ယနေ့အတွက် အချိန်နှင့် အားနည်းချက်ကို ညှိနှိုင်းထားသော လေ့လာမှု အစီအစဉ်"
                icon={<Calendar className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
                actions={
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={handleRegeneratePlan}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    title="Recalculate plan"
                  >
                    Refresh Plan
                  </Button>
                }
              />

              {/* Progress Bar */}
              <ProgressBar
                value={planPercent}
                max={100}
                tone="indigo"
                size="sm"
                label={`Completed: ${studyPlan.completedMinutes} / ${studyPlan.totalPlannedMinutes} mins`}
                showValue
              />

              {/* Activities List */}
              <div className="space-y-2 pt-1">
                {studyPlan.activities.map((act) => (
                  <div
                    key={act.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition ${
                      act.completed
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] opacity-85'
                        : act.skipped
                        ? 'bg-[var(--surface-subtle)] border-border opacity-50 line-through'
                        : 'bg-[var(--surface-subtle)] border-border'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        aria-label={`Mark "${act.title}" as completed`}
                        checked={act.completed}
                        onChange={() => handleToggleActivity(act.id)}
                        className="rounded text-indigo-600 w-4 h-4 cursor-pointer"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2">
                          <p className="text-xs font-semibold truncate">{act.title}</p>
                          <StatusBadge tone="neutral" size="xs" className="font-mono">
                            {act.estimatedMinutes}m
                          </StatusBadge>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                          {act.titleMy}
                        </p>
                      </div>
                    </div>

                    {!act.completed && !act.skipped && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => handleSkipActivity(act.id)}
                      >
                        Skip
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </PaperCard>
          )}

          {/* 5. Smart Lesson Recommendations */}
          <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
            <SectionHeader
              title="Smart Lesson Recommendations"
              subtitle="သင်၏ အားနည်းချက်များကို ဦးတည်၍ ဆက်လက်လေ့လာသင့်သော သင်ခန်းစာများ"
              icon={<BookOpen className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendations.map((rec) => (
                <PaperCard
                  key={rec.lessonId}
                  variant="subtle"
                  padding="sm"
                  radius="xl"
                  className="flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--tone-indigo-fg)]">
                        {rec.level} {rec.lessonId.toUpperCase()}
                      </span>
                      <StatusBadge
                        tone={rec.priority === 'high' ? 'rose' : 'indigo'}
                        size="xs"
                        className="font-semibold"
                      >
                        {rec.priority.toUpperCase()} PRIORITY
                      </StatusBadge>
                    </div>
                    <p className="text-xs font-semibold mt-1 text-foreground">{rec.title}</p>
                    <p className="text-[11px] text-muted-foreground font-myanmar mt-0.5 leading-relaxed py-0.5">
                      {rec.reason.my}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenLesson && onOpenLesson(rec.lessonId)}
                    className="flex items-center justify-between w-full pt-2 text-xs text-[var(--tone-indigo-fg)] hover:underline font-semibold cursor-pointer"
                  >
                    <span>Start Lesson</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </PaperCard>
              ))}
            </div>
          </PaperCard>

          {/* 6. AI Reports & Diagnosis Persistence */}
          <PaperCard variant="default" padding="md" radius="2xl" className="space-y-4">
            <SectionHeader
              title="Saved AI Learning Reports"
              subtitle="မှတ်တမ်းတင်ထားသော ဆန်းစစ်ချက် အစီရင်ခံစာများ"
              icon={<FileText className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={handleSaveReport}
                >
                  + Save Current Diagnosis
                </Button>
              }
            />

            {reports.length === 0 ? (
              <EmptyStateCard
                icon={<FileText className="w-5 h-5" />}
                title="သိမ်းဆည်းထားသော အစီရင်ခံစာ မရှိသေးပါ"
                description="Save your current diagnostic snapshot to track progress across N5–N2 reviews."
              />
            ) : (
              <div className="space-y-2">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-3 rounded-xl border border-border bg-[var(--surface-subtle)] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{rep.title}</p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {new Date(rep.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDeleteReport(rep.id)}
                      className="hover:text-[var(--tone-rose-fg)]"
                      title="Delete Report"
                      aria-label="Delete Report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </PaperCard>
        </>
      ) : null}

      {/* Targeted Exercise Modal */}
      <ModalShell
        isOpen={Boolean(isExerciseModalOpen && currentExercise)}
        onClose={() => setIsExerciseModalOpen(false)}
        size="md"
        title={currentExercise?.prompt}
        subtitle={
          exercises.length > 0 ? `Question ${currentExIdx + 1} of ${exercises.length}` : undefined
        }
        footer={
          <div className="flex items-center justify-between">
            {!showExplanation ? (
              <Button
                type="button"
                variant="tint-amber"
                size="xs"
                onClick={() => setShowHint(true)}
              >
                Show Hint
              </Button>
            ) : (
              <div />
            )}

            {showExplanation && currentExIdx < exercises.length - 1 && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setCurrentExIdx((prev) => prev + 1);
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                  setShowHint(false);
                }}
              >
                Next Question →
              </Button>
            )}

            {showExplanation && currentExIdx >= exercises.length - 1 && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsExerciseModalOpen(false)}
              >
                Finish Practice ✓
              </Button>
            )}
          </div>
        }
      >
        {currentExercise && (
          <div className="space-y-4">
            <div className="p-3 bg-[var(--surface-subtle)] border border-border rounded-xl text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans text-foreground">
              {currentExercise.question}
            </div>

            {/* Choices */}
            <div className="space-y-2">
              {currentExercise.choices?.map((choice, cIdx) => (
                <button
                  key={cIdx}
                  type="button"
                  onClick={() => {
                    setSelectedAnswer(choice);
                    setShowExplanation(true);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl text-xs border transition cursor-pointer ${
                    showExplanation
                      ? choice === currentExercise.answer
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-bold'
                        : selectedAnswer === choice
                        ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                        : 'border-border opacity-60'
                      : 'border-border bg-card hover:bg-[var(--tone-indigo-bg)]'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>

            {/* Hint & Explanation */}
            {showHint && !showExplanation && (
              <div className="p-2.5 bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl text-xs text-[var(--tone-amber-fg)]">
                Hint: {currentExercise.hintMy || currentExercise.hint}
              </div>
            )}

            {showExplanation && (
              <div className="p-3 bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] rounded-xl text-xs space-y-1">
                <span className="font-bold text-[var(--tone-indigo-fg)] block">
                  {selectedAnswer === currentExercise.answer ? '✓ Correct!' : '✗ Incorrect'}
                </span>
                <p className="text-foreground">
                  {currentExercise.explanationMy || currentExercise.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </ModalShell>
    </PageContainer>
  );
};
