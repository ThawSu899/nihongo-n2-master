import React, { useState, useEffect, useRef } from 'react';
import { logger } from '../../utils/logger';
import {
  Award,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  BookOpen,
  Headphones,
  FileText,
  Target,
  Shield,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Flame,
  Bug,
  ShieldCheck,
  Play,
  Check,
  ChevronRight,
  History,
} from 'lucide-react';
import { db } from '../../data/db/dexie-db';
import { LoadingState } from '../components/ui/LoadingState';
import {
  TestAnalyticsAggregator,
  TestAnalyticsSummary,
} from '../../domain/assessment/test-analytics-aggregator';
import {
  WeaknessRemediator,
  WeaknessReport,
} from '../../domain/assessment/weakness-remediator';
import { SkillRadarChart, SkillScoreData } from '../components/SkillRadarChart';
import { JLPTSectionalScoringCard } from '../components/JLPTSectionalScoringCard';
import { JLPTLevel } from '../../domain/assessment/jlpt-scoring-engine';
import { UserProfile, QuestionSkill, RemediationPlan, CramDrillRecord } from '../../domain/models/types';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';

export interface TestAnalyticsScreenProps {
  profile: UserProfile;
  onNavigateToTests?: () => void;
  onLaunchDrill?: (skill?: QuestionSkill | 'mixed_leeches') => void;
  initialData?: TestAnalyticsSummary;
  initialWeaknessReport?: WeaknessReport;
  initialRemediations?: RemediationPlan[];
  initialCramDrills?: CramDrillRecord[];
}

export const createDefaultTestAnalyticsSummary = (): TestAnalyticsSummary => {
  const defaultSkills: QuestionSkill[] = ['vocab', 'kanji', 'grammar', 'reading', 'listening'];
  const labels: Record<QuestionSkill, string> = {
    vocab: 'Vocabulary',
    kanji: 'Kanji',
    grammar: 'Grammar',
    reading: 'Reading',
    listening: 'Listening',
  };

  const skills = defaultSkills.map((skill) => ({
    skill,
    label: labels[skill],
    scorePct: 85,
    testedCount: 10,
    correctCount: 8,
    thresholdPct: 80,
    status: 'mastered' as const,
    radarData: {
      skill,
      label: labels[skill],
      scorePct: 85,
      thresholdPct: 80,
      testedCount: 10,
      correctCount: 8,
    },
  }));

  return {
    totalTests: 0,
    averageScorePct: 0,
    passCount: 0,
    failCount: 0,
    passRatePct: 0,
    totalTimeMinutes: 0,
    averageTimeMinutes: 0,
    skills,
    strongestSkill: { skill: 'vocab', label: 'Vocabulary', scorePct: 85 },
    weakestSkill: { skill: 'grammar', label: 'Grammar', scorePct: 85 },
    recentTrends: [],
    recentAssessmentList: [],
  };
};

export const createDefaultWeaknessReport = (): WeaknessReport => ({
  hasPerformanceData: false,
  weakestSkill: 'grammar',
  weakestSkillLabel: 'Grammar',
  weakestSkillScore: 0,
  targetThresholdPct: 80,
  deficitPct: 80,
  allSkills: [
    { skill: 'vocab', label: 'Vocabulary', scorePct: 0, thresholdPct: 80, isWeak: false, testedCount: 0 },
    { skill: 'kanji', label: 'Kanji', scorePct: 0, thresholdPct: 80, isWeak: false, testedCount: 0 },
    { skill: 'grammar', label: 'Grammar', scorePct: 0, thresholdPct: 80, isWeak: false, testedCount: 0 },
    { skill: 'reading', label: 'Reading', scorePct: 0, thresholdPct: 80, isWeak: false, testedCount: 0 },
    { skill: 'listening', label: 'Listening', scorePct: 0, thresholdPct: 80, isWeak: false, testedCount: 0 },
  ],
  leeches: [],
  totalLeechCount: 0,
  totalCardsCount: 0,
  recommendedAction: 'Focus on core grammar and vocabulary consolidation.',
});

const SKILL_ICONS: Record<QuestionSkill, React.FC<{ className?: string }>> = {
  vocab: BookOpen,
  kanji: Target,
  grammar: Layers,
  reading: FileText,
  listening: Headphones,
};

const formatBurmeseDate = (isoString?: string): string => {
  if (!isoString) return 'ရက်စွဲ မရှိပါ';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const burmeseDigits: Record<string, string> = {
      '0': '၀', '1': '၁', '2': '၂', '3': '၃', '4': '၄',
      '5': '၅', '6': '၆', '7': '၇', '8': '၈', '9': '၉',
    };
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const raw = `${y}-${m}-${day} ${hours}:${mins}`;
    return raw.replace(/[0-9]/g, (c) => burmeseDigits[c] || c);
  } catch {
    return isoString;
  }
};

const mapCategoryToSkill = (cat?: string): QuestionSkill | 'mixed_leeches' => {
  if (!cat) return 'grammar';
  const lower = cat.toLowerCase();
  if (lower.includes('vocab')) return 'vocab';
  if (lower.includes('kanji')) return 'kanji';
  if (lower.includes('gram')) return 'grammar';
  if (lower.includes('read') || lower.includes('dokkai')) return 'reading';
  if (lower.includes('listen') || lower.includes('choukai')) return 'listening';
  if (lower.includes('leech')) return 'mixed_leeches';
  return 'grammar';
};

const getCategoryDisplay = (cat?: string): { name: string; burmese: string } => {
  const lower = (cat || 'grammar').toLowerCase();
  if (lower.includes('vocab')) return { name: 'Vocabulary', burmese: 'ဝေါဟာရ' };
  if (lower.includes('kanji')) return { name: 'Kanji', burmese: 'ခန်ဂျီ' };
  if (lower.includes('gram')) return { name: 'Grammar', burmese: 'သဒ္ဒါ' };
  if (lower.includes('read') || lower.includes('dokkai')) return { name: 'Reading', burmese: 'စာဖတ်' };
  if (lower.includes('listen') || lower.includes('choukai')) return { name: 'Listening', burmese: 'နားထောင်' };
  return { name: cat || 'Targeted Practice', burmese: 'အထူးလေ့ကျင့်' };
};

export const TestAnalyticsScreen: React.FC<TestAnalyticsScreenProps> = ({
  profile,
  onNavigateToTests,
  onLaunchDrill,
  initialData,
  initialWeaknessReport,
  initialRemediations,
  initialCramDrills,
}) => {
  const [loading, setLoading] = useState(!initialData || !initialWeaknessReport);
  const [data, setData] = useState<TestAnalyticsSummary | null>(initialData || null);
  const [weaknessReport, setWeaknessReport] = useState<WeaknessReport | null>(initialWeaknessReport || null);
  const [selectedViewTab, setSelectedViewTab] = useState<'radar' | 'bars'>('radar');
  const [quarantineFilter, setQuarantineFilter] = useState<'all' | 'vocab' | 'kanji' | 'grammar'>('all');
  const [drillHistoryFilter, setDrillHistoryFilter] = useState<'all' | 'cram' | 'remediation'>('all');
  const [remediations, setRemediations] = useState<RemediationPlan[]>(initialRemediations || []);
  const [cramDrills, setCramDrills] = useState<CramDrillRecord[]>(initialCramDrills || []);
  const [rehabilitatingId, setRehabilitatingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleClearActionMessage = (ms: number) => {
    if (actionTimerRef.current) {
      clearTimeout(actionTimerRef.current);
    }
    actionTimerRef.current = setTimeout(() => {
      setActionMessage(null);
      actionTimerRef.current = null;
    }, ms);
  };

  useEffect(() => {
    return () => {
      if (actionTimerRef.current) {
        clearTimeout(actionTimerRef.current);
        actionTimerRef.current = null;
      }
    };
  }, []);

  const loadAnalytics = async () => {
    if (!initialData || !initialWeaknessReport) {
      setLoading(true);
    }
    const summary = await TestAnalyticsAggregator.getAnalyticsSummary();
    const report = await WeaknessRemediator.analyzeWeaknesses();
    setData(summary);
    setWeaknessReport(report);

    try {
      const remList = await db.remediations.toArray();
      remList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setRemediations(remList);

      const cramList = await db.cram_drills.toArray();
      cramList.sort(
        (a, b) =>
          new Date(b.completedAt || b.startedAt || 0).getTime() -
          new Date(a.completedAt || a.startedAt || 0).getTime()
      );
      setCramDrills(cramList);
    } catch (e) {
      logger.warn('TestAnalyticsScreen', 'Error reading remediations or cram drills from Dexie:', e);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleSeedDemoSample = async () => {
    await TestAnalyticsAggregator.seedSampleDiagnosticTestIfEmpty();
    await WeaknessRemediator.seedSampleLeechesIfEmpty();
    await loadAnalytics();
    setActionMessage('Diagnostic assessment baseline and sample quarantine cards loaded.');
    scheduleClearActionMessage(4000);
  };

  const handleSeedLeeches = async () => {
    await WeaknessRemediator.seedSampleLeechesIfEmpty();
    await loadAnalytics();
    setActionMessage('Quarantine populated with high-lapse stubborn items.');
    scheduleClearActionMessage(4000);
  };

  const handleRehabilitate = async (cardId: string) => {
    setRehabilitatingId(cardId);
    await WeaknessRemediator.rehabilitateLeech(cardId);
    await loadAnalytics();
    setRehabilitatingId(null);
    setActionMessage('Card successfully rehabilitated and returned to review cycle.');
    scheduleClearActionMessage(3000);
  };

  const skillAccuracies = React.useMemo(() => {
    const acc: Partial<Record<QuestionSkill, number>> = {};
    if (data?.skills) {
      data.skills.forEach((s) => {
        acc[s.skill] = s.scorePct;
      });
    }
    return acc;
  }, [data?.skills]);

  if (loading || !data || !weaknessReport) {
    return (
      <LoadingState
        size="lg"
        tone="rose"
        className="min-h-[50vh]"
        label="Aggregating test metrics, radar scores & leech logs..."
        labelClassName="text-xs text-muted-foreground font-mono"
      />
    );
  }

  const radarSkills: SkillScoreData[] = data.skills.map(
    (s) =>
      s.radarData || {
        skill: s.skill,
        label: s.label,
        scorePct: s.scorePct,
        thresholdPct: s.thresholdPct,
        testedCount: s.testedCount,
        correctCount: s.correctCount,
      }
  );

  const filteredLeeches = (weaknessReport.leeches || []).filter((l) => {
    if (quarantineFilter === 'all') return true;
    return l.itemType === quarantineFilter;
  });

  const WeakestIcon = SKILL_ICONS[weaknessReport.weakestSkill] || AlertTriangle;
  const showWeakPointAnalysis = Boolean(weaknessReport.hasPerformanceData);

  return (
    <PageContainer size="standard" className="pb-28">
      {/* Toast Alert Message */}
      {actionMessage && (
        <div
          role="status"
          className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] px-4 py-2.5 rounded-xl text-xs flex items-center justify-between shadow-2xs animate-in fade-in duration-200"
        >
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            aria-label="Dismiss notification"
            className="text-[var(--tone-emerald-fg)] hover:opacity-75 text-xs ml-3 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <SectionHeader
        eyebrow={
          <div className="flex items-center space-x-2">
            <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
              {profile.level} Assessment OS
            </StatusBadge>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground font-medium">JLPT Skill Competency</span>
          </div>
        }
        title="Test Analytics & Skill Radar"
        titleAs="h1"
        subtitle="Holistic aggregation across Vocab, Kanji, Grammar, Reading, and Listening connected directly to targeted drills."
        actions={
          <div className="flex items-center flex-wrap gap-2">
            {onLaunchDrill && showWeakPointAnalysis && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onLaunchDrill(weaknessReport.weakestSkill)}
                leftIcon={<Zap className="w-3.5 h-3.5" />}
              >
                Launch Weak-Point Drill
              </Button>
            )}
            {onNavigateToTests && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onNavigateToTests}
                leftIcon={<Award className="w-3.5 h-3.5 text-muted-foreground" />}
              >
                Tests &amp; Blueprints
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={loadAnalytics}
              title="Refresh analytics data"
              aria-label="Refresh analytics data"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
          </div>
        }
        divider
      />

      {/* Top 4 KPI Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <MetricCard
          label="Average Score"
          value={`${data.averageScorePct}%`}
          hint={data.totalTests > 0 ? `Across ${data.totalTests} tests taken` : 'No formal tests logged yet'}
          icon={<TrendingUp className="w-3.5 h-3.5 text-[var(--tone-rose-fg)]" />}
          tone="rose"
          accentTop
        />
        <MetricCard
          label="Pass / Fail Rate"
          value={`${data.passRatePct}%`}
          hint={`${data.passCount} passed • ${data.failCount} failed`}
          icon={<CheckCircle className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" />}
          tone="emerald"
          accentTop
        />
        <MetricCard
          label="Total Tests"
          value={data.totalTests}
          hint="Weekly & Level simulations"
          icon={<Award className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
          tone="indigo"
          accentTop
        />
        <MetricCard
          label="Leech Quarantine"
          value={weaknessReport.totalLeechCount}
          hint="High-lapse stubborn items"
          icon={<Bug className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" />}
          tone="amber"
          accentTop
        />
      </div>

      {/* Official JLPT 180-Point Scaled Scoring & Sectional Cutoffs */}
      <JLPTSectionalScoringCard
        currentLevel={(profile.level as JLPTLevel) || 'N2'}
        skillAccuracies={skillAccuracies}
        onLaunchDrill={onLaunchDrill}
      />

      {/* HIGHLIGHTED HERO CARD: Launch Weak-Point Drill Engine (only shown when real test/mastery data exists) */}
      {showWeakPointAnalysis ? (
        <PaperCard accent="rose" padding="lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <StatusBadge
                  tone="rose"
                  size="sm"
                  icon={<Flame className="w-3.5 h-3.5" />}
                  uppercase
                  className="font-mono font-semibold"
                >
                  Weak-Point Drill &amp; Remediation Engine
                </StatusBadge>
                <span className="text-xs text-[var(--tone-amber-fg)] font-mono font-medium">
                  Lowest Radar Axis: {weaknessReport.weakestSkillLabel}
                </span>
              </div>

              <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
                  <WeakestIcon className="w-6 h-6 text-[var(--tone-rose-fg)]" />
                  <span>Bridge Your {weaknessReport.weakestSkillLabel} Gap</span>
                </h2>
                <span className="text-sm font-mono font-bold text-[var(--tone-rose-fg)] tabular-nums">
                  {weaknessReport.weakestSkillScore}% / Req {weaknessReport.targetThresholdPct}%
                </span>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Your radar analysis identifies <strong>{weaknessReport.weakestSkillLabel}</strong> as the primary bottleneck holding back your conjunctive scoring score. Launch an immediate, targeted 12-question custom practice session with 1 click.
              </p>

              {/* Gap indicator gauge */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] text-muted-foreground font-mono flex-wrap gap-2">
                  <span>Current Mastery: {weaknessReport.weakestSkillScore}%</span>
                  <span className="text-[var(--tone-amber-fg)] font-semibold">
                    Deficit: -{weaknessReport.deficitPct}% below threshold
                  </span>
                  <span>Target: {weaknessReport.targetThresholdPct}%</span>
                </div>
                <div className="relative w-full bg-[var(--surface-subtle)] rounded-full h-2.5 overflow-hidden border border-border">
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-warning z-10"
                    style={{ left: `${weaknessReport.targetThresholdPct}%` }}
                  />
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700"
                    style={{ width: `${Math.max(0, Math.min(100, weaknessReport.weakestSkillScore))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onLaunchDrill && onLaunchDrill(weaknessReport.weakestSkill)}
                leftIcon={<Zap className="w-4 h-4" />}
              >
                Launch Weak-Point Drill (1-Click)
              </Button>

              {weaknessReport.totalLeechCount > 0 ? (
                <Button
                  variant="tint-amber"
                  size="sm"
                  onClick={() => onLaunchDrill && onLaunchDrill('mixed_leeches')}
                  leftIcon={<Bug className="w-4 h-4" />}
                >
                  Drill Stubborn Leeches ({weaknessReport.totalLeechCount})
                </Button>
              ) : (
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={handleSeedLeeches}
                  leftIcon={<ShieldCheck className="w-3.5 h-3.5 text-muted-foreground" />}
                >
                  Simulate Quarantine Items
                </Button>
              )}
            </div>
          </div>
        </PaperCard>
      ) : (
        <PaperCard variant="subtle" padding="lg" className="text-center space-y-2">
          <h2 className="text-base font-bold text-foreground">No Assessment Data Recorded Yet</h2>
          <p className="text-xs text-muted-foreground max-w-lg mx-auto">
            Complete a Lesson Test, Weekly Review, or Dokkai passage to unlock real weak-point radar analytics.
          </p>
        </PaperCard>
      )}

      {/* Main Analysis Section: Radar Chart & Skill Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Visual Radar Chart Card */}
        <PaperCard radius="3xl" padding="lg" className="lg:col-span-7 space-y-5">
          <SectionHeader
            title="JLPT Skill Competency Radar"
            titleAs="h2"
            subtitle="Multi-axis visualization showing strengths and gaps across all 5 JLPT core areas."
            icon={<Sparkles className="w-4 h-4 text-primary" />}
            actions={
              <SegmentedControl
                ariaLabel="Toggle radar vs progress bars"
                size="sm"
                options={[
                  { value: 'radar' as const, label: 'Radar Pentagram' },
                  { value: 'bars' as const, label: 'Progress Bars' },
                ]}
                value={selectedViewTab}
                onChange={setSelectedViewTab}
              />
            }
            divider
          />

          {selectedViewTab === 'radar' ? (
            <div className="py-2 flex justify-center">
              <SkillRadarChart skills={radarSkills} size={310} showComparisonTarget={true} />
            </div>
          ) : (
            /* Progress Comparison Bars View */
            <div className="space-y-3.5 py-2">
              {data.skills.map((item) => {
                const Icon = SKILL_ICONS[item.skill];
                const isPassing = item.scorePct >= item.thresholdPct;
                return (
                  <PaperCard key={item.skill} variant="subtle" padding="sm" className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold text-foreground">{item.label}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          ({item.correctCount}/{item.testedCount} items)
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`font-mono font-bold tabular-nums ${isPassing ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-rose-fg)]'}`}>
                          {item.scorePct}%
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">/ Req {item.thresholdPct}%</span>
                        <StatusBadge tone={isPassing ? 'emerald' : 'rose'} size="xs">
                          {isPassing ? 'Cleared' : 'Below Target'}
                        </StatusBadge>
                      </div>
                    </div>

                    <div className="relative w-full bg-card border border-border rounded-full h-3 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-primary z-10"
                        style={{ left: `${item.thresholdPct}%` }}
                        title={`Target threshold: ${item.thresholdPct}%`}
                      />
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isPassing ? 'bg-success' : 'bg-destructive'
                        }`}
                        style={{ width: `${item.scorePct}%` }}
                      />
                    </div>
                  </PaperCard>
                );
              })}
            </div>
          )}

          {/* Quick Strength & Weakness Callouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-[var(--surface-subtle)] p-3 rounded-xl border border-border flex items-start space-x-3">
              <div className="w-7 h-7 rounded-lg bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] flex items-center justify-center shrink-0 mt-0.5 text-[var(--tone-emerald-fg)]">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Strongest Skill Area</span>
                <span className="text-xs font-bold text-foreground">
                  {data.strongestSkill ? `${data.strongestSkill.label} (${data.strongestSkill.scorePct}%)` : 'Not determined yet'}
                </span>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Your primary anchor area for scoring efficiency.
                </p>
              </div>
            </div>

            <div className="bg-[var(--surface-subtle)] p-3 rounded-xl border border-border flex items-start space-x-3">
              <div className="w-7 h-7 rounded-lg bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex items-center justify-center shrink-0 mt-0.5 text-[var(--tone-rose-fg)]">
                <ArrowDownRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Key Growth Opportunity</span>
                <span className="text-xs font-bold text-[var(--tone-rose-fg)]">
                  {data.weakestSkill ? `${data.weakestSkill.label} (${data.weakestSkill.scorePct}%)` : 'Not determined yet'}
                </span>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Conjunctive scoring requires this skill to clear the threshold.
                </p>
              </div>
            </div>
          </div>
        </PaperCard>

        {/* Right Column: Historical Test Trends & Summary List */}
        <div className="lg:col-span-5 space-y-4">
          {/* Trend Bar Chart */}
          <PaperCard className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground">Score Improvement Trends</h3>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">Latest 10 Attempts</span>
            </div>

            {data.recentTrends.length > 0 ? (
              <div className="space-y-3">
                <div className="h-36 flex items-end justify-between space-x-1.5 pt-4 pb-2 px-1 bg-[var(--surface-subtle)] rounded-xl border border-border">
                  {data.recentTrends.map((attempt, idx) => (
                    <div key={attempt.id || idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 bg-popover text-popover-foreground border border-border px-2 py-0.5 rounded text-[10px] font-mono pointer-events-none whitespace-nowrap z-20 shadow-md">
                        {attempt.type.toUpperCase()}: {attempt.score}% ({attempt.passed ? 'Pass' : 'Fail'})
                      </div>

                      <div
                        className={`w-full max-w-[20px] rounded-t-sm transition-all duration-300 ${
                          attempt.passed ? 'bg-success' : 'bg-destructive'
                        }`}
                        style={{ height: `${Math.max(8, attempt.score)}%` }}
                      />
                      <span className="text-[9px] font-mono text-muted-foreground mt-1 truncate max-w-[28px]">
                        {attempt.formattedDate}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1 font-mono">
                  <span>Earliest</span>
                  <span>Target: ≥80% Overall</span>
                  <span>Most Recent</span>
                </div>
              </div>
            ) : (
              <PaperCard variant="outline" className="text-center py-8 space-y-3">
                <Award className="w-8 h-8 text-muted-foreground mx-auto" />
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  No assessment tests recorded yet. Complete your first weekly or level test to populate trend metrics.
                </p>
                <Button variant="secondary" size="xs" onClick={handleSeedDemoSample}>
                  Generate Initial Baseline Sample
                </Button>
              </PaperCard>
            )}
          </PaperCard>

          {/* Recent Assessment Log List */}
          <PaperCard className="space-y-3">
            <h3 className="text-sm font-bold text-foreground flex items-center justify-between">
              <span>Assessment History</span>
              <span className="text-[10px] text-muted-foreground font-normal font-mono">
                {data.recentAssessmentList.length} recorded
              </span>
            </h3>

            {data.recentAssessmentList.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {data.recentAssessmentList.map((test) => (
                  <div
                    key={test.id}
                    className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-semibold text-foreground capitalize">
                          {test.type} Test
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {new Date(test.takenAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {test.correctQuestions}/{test.totalQuestions} items • {Math.round(test.durationSeconds / 60)} min
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-mono font-bold text-foreground tabular-nums">
                        {test.score}%
                      </span>
                      <span
                        className={`p-1 rounded-md border ${
                          test.passed
                            ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
                            : 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]'
                        }`}
                      >
                        {test.passed ? (
                          <CheckCircle className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic py-2">
                Assessments taken from the Tests screen will automatically register in this log.
              </p>
            )}
          </PaperCard>
        </div>
      </div>

      {/* REMEDIATION HISTORY & WEAKNESS DRILLS HUB */}
      <PaperCard padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <StatusBadge tone="rose" size="xs" icon={<History className="w-3 h-3" />} uppercase className="font-mono font-bold">
                Targeted Recovery Log
              </StatusBadge>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground font-mono">
                {cramDrills.length + remediations.length} total sessions
              </span>
            </div>
            <h3 className="text-lg font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
              Remediation History &amp; Weakness Drills (အားနည်းချက် ပြန်လည်လေ့ကျင့်မှု မှတ်တမ်းများ)
            </h3>
            <p className="text-xs text-muted-foreground">
              Audit past targeted drills and automated remediation plans to monitor retention recovery. Retake past drills anytime to solidify mastery.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <SegmentedControl
              ariaLabel="Filter drill history"
              size="sm"
              options={[
                { value: 'all' as const, label: `အားလုံး (${cramDrills.length + remediations.length})` },
                { value: 'cram' as const, label: `Cram Drills (${cramDrills.length})` },
                { value: 'remediation' as const, label: `Remediations (${remediations.length})` },
              ]}
              value={drillHistoryFilter}
              onChange={setDrillHistoryFilter}
            />

            {onLaunchDrill && (
              <Button
                variant="primary"
                size="xs"
                onClick={() => onLaunchDrill('mixed_leeches')}
                leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">Launch New Drill (အသစ် လေ့ကျင့်မည်)</span>
              </Button>
            )}
          </div>
        </div>

        {/* Drill & Remediation Records List */}
        {(() => {
          const showCram = drillHistoryFilter === 'all' || drillHistoryFilter === 'cram';
          const showRem = drillHistoryFilter === 'all' || drillHistoryFilter === 'remediation';

          const hasRecords = (showCram && cramDrills.length > 0) || (showRem && remediations.length > 0);

          if (!hasRecords) {
            return (
              <PaperCard variant="outline" className="text-center py-8 space-y-3">
                <RotateCcw className="w-8 h-8 text-muted-foreground mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs text-foreground font-medium">
                    No past remediation or cram drill records found yet.
                  </p>
                  <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                    ယခင် ပြန်လည်လေ့ကျင့်ထားသော မှတ်တမ်း မရှိသေးပါ။ အထူးလေ့ကျင့်ခန်း ပြီးမြောက်ပါက ဤနေရာတွင် မှတ်တမ်းတင်ပါမည်။
                  </p>
                </div>
                {onLaunchDrill && (
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => onLaunchDrill('mixed_leeches')}
                  >
                    <span className="font-myanmar leading-[1.68] py-0.5">Launch Weakness Drill (အားနည်းချက် စတင်လေ့ကျင့်မည်)</span>
                  </Button>
                )}
              </PaperCard>
            );
          }

          return (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {/* Render Cram Drills */}
              {showCram &&
                cramDrills.map((drill, idx) => {
                  const catInfo = getCategoryDisplay(drill.category);
                  const isSuccess = (drill.accuracy ?? 0) >= 0.8;
                  const dateStr = drill.completedAt || drill.startedAt;
                  return (
                    <div
                      key={drill.id || `cram_${idx}`}
                      className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                            Cram Drill
                          </StatusBadge>
                          <span className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                            {catInfo.name} ({catInfo.burmese})
                          </span>
                          <StatusBadge tone="neutral" size="xs" className="font-mono">
                            {drill.level || 'N2'}
                          </StatusBadge>
                        </div>
                        <div className="flex items-center space-x-2 text-[11px] text-muted-foreground">
                          <span className="font-myanmar leading-[1.68] py-0.5 text-foreground">{formatBurmeseDate(dateStr)}</span>
                          <span className="text-muted-foreground font-mono">({new Date(dateStr).toLocaleDateString()})</span>
                          {drill.durationSeconds > 0 && (
                            <>
                              <span className="text-muted-foreground/40">•</span>
                              <span className="text-muted-foreground font-mono flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-muted-foreground" />
                                <span>{Math.round(drill.durationSeconds / 60) || 1} min</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 self-end sm:self-center">
                        <div className="text-right">
                          <div className="text-xs font-mono font-bold text-foreground tabular-nums">
                            {`${drill.correctAnswers} / ${drill.totalQuestions}`}
                          </div>
                          <StatusBadge tone={isSuccess ? 'emerald' : 'rose'} size="xs" className="font-mono font-semibold">
                            {`${Math.round((drill.accuracy ?? 0) * 100)}% Clear`}
                          </StatusBadge>
                        </div>

                        {onLaunchDrill && (
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() => onLaunchDrill(mapCategoryToSkill(drill.category))}
                            leftIcon={<RotateCcw className="w-3.5 h-3.5 text-primary" />}
                          >
                            <span className="font-myanmar leading-[1.68] py-0.5">Retake Drill (ထပ်မံလေ့ကျင့်မည်)</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}

              {/* Render Remediation Plans */}
              {showRem &&
                remediations.map((rem, idx) => {
                  const targetCat = rem.weakSkills?.[0] || 'grammar';
                  const catInfo = getCategoryDisplay(targetCat);
                  const isCompleted = rem.status === 'completed';
                  const exercisesCount = rem.exercises?.length || 0;
                  const failedCount = rem.failedItemIds?.length || 0;
                  const correctCount = Math.max(0, exercisesCount - failedCount);
                  const dateStr = rem.createdAt;
                  return (
                    <div
                      key={rem.id || `rem_${idx}`}
                      className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <StatusBadge tone="amber" size="xs" uppercase className="font-mono font-semibold">
                            Remediation Plan
                          </StatusBadge>
                          <span className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                            {catInfo.name} ({catInfo.burmese})
                          </span>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {rem.lessonId}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-[11px] text-muted-foreground">
                          <span className="font-myanmar leading-[1.68] py-0.5 text-foreground">{formatBurmeseDate(dateStr)}</span>
                          <span className="text-muted-foreground font-mono">({new Date(dateStr).toLocaleDateString()})</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 self-end sm:self-center">
                        <div className="text-right">
                          <div className="text-xs font-mono font-bold text-foreground tabular-nums">
                            {`${correctCount} / ${exercisesCount || 1}`}
                          </div>
                          <StatusBadge tone={isCompleted ? 'emerald' : 'amber'} size="xs" className="font-myanmar font-semibold py-0.5">
                            {isCompleted ? 'ပြီးစီး (Completed)' : 'လုပ်ဆောင်ဆဲ (Pending)'}
                          </StatusBadge>
                        </div>

                        {onLaunchDrill && (
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() => onLaunchDrill(mapCategoryToSkill(targetCat))}
                            leftIcon={<RotateCcw className="w-3.5 h-3.5 text-primary" />}
                          >
                            <span className="font-myanmar leading-[1.68] py-0.5">Retake Drill (ထပ်မံလေ့ကျင့်မည်)</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          );
        })()}
      </PaperCard>

      {/* LEECH QUARANTINE SECTION: Stubborn Items & Error Counts */}
      <PaperCard padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <StatusBadge tone="amber" size="xs" icon={<Bug className="w-3 h-3" />} uppercase className="font-mono font-bold">
                Active Isolation Zone
              </StatusBadge>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground font-mono">
                {weaknessReport.totalLeechCount} quarantined items
              </span>
            </div>
            <h3 className="text-lg font-bold text-foreground">
              Leech Quarantine &amp; Stubborn Items
            </h3>
            <p className="text-xs text-muted-foreground">
              Items with high lapse counts or persistent retrieval friction. Practice them in isolated sessions to break interference patterns.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <SegmentedControl
              ariaLabel="Filter quarantined items by skill type"
              size="sm"
              options={[
                { value: 'all' as const, label: 'All' },
                { value: 'vocab' as const, label: 'Vocab' },
                { value: 'kanji' as const, label: 'Kanji' },
                { value: 'grammar' as const, label: 'Grammar' },
              ]}
              value={quarantineFilter}
              onChange={setQuarantineFilter}
            />

            {weaknessReport.totalLeechCount > 0 && onLaunchDrill && (
              <Button
                variant="urgent"
                size="xs"
                onClick={() => onLaunchDrill('mixed_leeches')}
                leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
              >
                Drill All ({weaknessReport.totalLeechCount})
              </Button>
            )}
          </div>
        </div>

        {/* Quarantine Items Table / Grid */}
        {filteredLeeches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {filteredLeeches.map((item) => (
              <PaperCard
                key={item.cardId}
                variant="subtle"
                padding="sm"
                className="space-y-3 hover:border-[var(--tone-amber-border)] transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                        {item.itemType}
                      </StatusBadge>
                      <span className="text-[10px] font-mono text-muted-foreground">{item.lessonId}</span>
                    </div>
                    <h4 className="text-lg font-bold font-japanese text-foreground tracking-wide mt-1">
                      {item.prompt}
                    </h4>
                    {item.reading && item.reading !== item.prompt && (
                      <p className="text-xs text-[var(--tone-rose-fg)] font-japanese font-medium">
                        「{item.reading}」
                      </p>
                    )}
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    <StatusBadge tone="rose" size="xs" icon={<AlertTriangle className="w-3 h-3" />} className="font-mono font-bold">
                      {item.lapses} Lapses
                    </StatusBadge>
                    <div className="text-[10px] font-mono text-muted-foreground">
                      {item.errorCount} fails / {item.reviewCount || item.lapses} reviews
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-card border border-border text-xs text-foreground space-y-1">
                  <div className="text-muted-foreground text-[11px]">
                    <strong className="text-foreground">Meaning:</strong> {item.meaning}
                  </div>
                  {item.exampleSentence && (
                    <div className="text-[11px] text-muted-foreground font-japanese italic truncate">
                      {item.exampleSentence}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => onLaunchDrill && onLaunchDrill('mixed_leeches')}
                    className="text-[var(--tone-amber-fg)] hover:underline font-medium flex items-center space-x-1 transition cursor-pointer"
                  >
                    <span>Practice in Isolation</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <Button
                    variant="tint-emerald"
                    size="xs"
                    onClick={() => handleRehabilitate(item.cardId)}
                    disabled={rehabilitatingId === item.cardId}
                    leftIcon={
                      rehabilitatingId === item.cardId ? (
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
          <PaperCard variant="outline" className="text-center py-10 space-y-3">
            <ShieldCheck className="w-10 h-10 text-[var(--tone-emerald-fg)] mx-auto" />
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-foreground">Quarantine Zone Clear!</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                No stubborn leech items currently detected with excessive failure lapses. As you review SRS cards, persistent errors will automatically isolate here.
              </p>
            </div>
            <Button variant="secondary" size="xs" onClick={handleSeedLeeches}>
              Populate Diagnostic Leeches for Testing
            </Button>
          </PaperCard>
        )}
      </PaperCard>

      {/* Conjunctive Scoring Explainer Banner */}
      <PaperCard variant="subtle" padding="sm" className="flex items-start space-x-3 text-xs text-foreground">
        <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block text-foreground">Conjunctive Scoring Rule:</strong>
          <span className="text-muted-foreground leading-relaxed">
            In JLPT assessments, high performance in one skill (e.g., Vocabulary at 98%) does not compensate for a failing sub-score in another (e.g., Listening below 80%). The radar polygon highlights where balance is achieved across all 5 areas.
          </span>
        </div>
      </PaperCard>
    </PageContainer>
  );
};
