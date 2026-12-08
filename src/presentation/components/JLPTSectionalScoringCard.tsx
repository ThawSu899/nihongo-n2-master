import React, { useState, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Zap,
  Target,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import {
  JLPTLevel,
  JLPTScoringEngine,
  JLPTExamSimulationReport,
} from '../../domain/assessment/jlpt-scoring-engine';
import { QuestionSkill } from '../../domain/models/types';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';

interface JLPTSectionalScoringCardProps {
  currentLevel: JLPTLevel;
  skillAccuracies: Partial<Record<QuestionSkill, number>>;
  onLaunchDrill?: (skill?: QuestionSkill | 'mixed_leeches') => void;
}

export const JLPTSectionalScoringCard: React.FC<JLPTSectionalScoringCardProps> = ({
  currentLevel,
  skillAccuracies,
  onLaunchDrill,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>(currentLevel || 'N2');

  const report: JLPTExamSimulationReport = useMemo(() => {
    return JLPTScoringEngine.simulateOfficialReport(selectedLevel, skillAccuracies);
  }, [selectedLevel, skillAccuracies]);

  const levelOptions: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];

  return (
    <PaperCard variant="default" padding="md" radius="2xl" className="space-y-6">
      {/* Header and Level Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center flex-wrap gap-2">
            <StatusBadge tone="indigo" size="xs" icon={<Award className="w-3.5 h-3.5" />} className="font-mono font-bold" uppercase>
              Official JLPT Scaled Scoring Engine
            </StatusBadge>
            <span className="text-xs text-muted-foreground font-medium">180-Point Scaled Simulation</span>
          </div>
          <h2 className="text-xl font-bold text-foreground tracking-tight mt-1 font-myanmar py-0.5">
            JLPT အမှတ်ပေးစနစ်နှင့် ကဏ္ဍအလိုက် အနိမ့်ဆုံးသတ်မှတ်ချက် (基準点)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5 font-myanmar py-0.5">
            တရားဝင် JLPT စာမေးပွဲ အောင်မြင်ရန် စုစုပေါင်းရမှတ် ပြည့်မီရုံသာမက ကဏ္ဍတိုင်းတွင် အနိမ့်ဆုံးသတ်မှတ်ချက် (基準点) ကျော်လွန်ရပါမည်။
          </p>
        </div>

        {/* Level Switcher */}
        <SegmentedControl
          ariaLabel="Select JLPT level for scoring simulation"
          variant="surface"
          size="sm"
          value={selectedLevel}
          onChange={setSelectedLevel}
          className="self-start sm:self-auto font-mono"
          options={levelOptions.map((lvl) => ({ value: lvl, label: lvl }))}
        />
      </div>

      {/* Main Score & Status Hero Banner */}
      <div
        className={`rounded-2xl p-5 border transition-all ${
          report.status === 'passed'
            ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
            : report.status === 'sectional_disqualified'
            ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)]'
            : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Left: Score readout */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <StatusBadge
                tone={
                  report.status === 'passed'
                    ? 'emerald'
                    : report.status === 'sectional_disqualified'
                    ? 'amber'
                    : 'rose'
                }
                size="xs"
                className="font-mono font-bold"
              >
                {report.statusLabelJa}
              </StatusBadge>
              <span className="text-xs font-bold text-foreground font-myanmar py-0.5">
                {report.statusLabelMm}
              </span>
            </div>

            <div className="flex items-baseline space-x-3 flex-wrap gap-y-1">
              <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-foreground">
                {report.totalScaledScore}
              </span>
              <span className="text-sm font-mono text-muted-foreground">/ {report.totalMaxScore} 点</span>
              <span className="text-xs font-mono font-medium text-muted-foreground bg-card px-2.5 py-1 rounded-lg border border-border">
                Pass Mark (合格点): ≥ {report.totalPassScore} 点
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed max-w-xl font-myanmar py-0.5">
              {report.status === 'passed' && (
                <span>
                  ဂုဏ်ယူပါသည်။ စုစုပေါင်းရမှတ် ({report.totalScaledScore}/{report.totalMaxScore}) ပြည့်မီသည့်အပြင် ကဏ္ဍအားလုံး၏ အနိမ့်ဆုံးသတ်မှတ်ချက် (基準点) ကို ကျော်လွန်အောင်မြင်ထားပါသည်။
                </span>
              )}
              {report.status === 'sectional_disqualified' && (
                <span className="text-[var(--tone-amber-fg)] font-medium">
                  <strong>သတိပြုရန် (足切り):</strong> စုစုပေါင်းရမှတ် ({report.totalScaledScore}/{report.totalMaxScore}) သည် သတ်မှတ်အောင်မှတ်ထက် ကျော်လွန်သော်လည်း အချို့ကဏ္ဍများတွင် အနိမ့်ဆုံးသတ်မှတ်ချက် (基準点) မပြည့်မီသဖြင့် တရားဝင် စာမေးပွဲတွင် ကျရှုံးမည်ဖြစ်ပါသည်။ အားနည်းသော ကဏ္ဍကို အထူးပြန်လည်လေ့ကျင့်ပါ။
                </span>
              )}
              {report.status === 'failed' && (
                <span>
                  စုစုပေါင်းရမှတ်သည် သတ်မှတ်အောင်မှတ် ({report.totalPassScore} 点) သို့ မရောက်ရှိသေးပါ။ နေ့စဉ်လေ့လာမှုဖြင့် အားနည်းချက်များကို ဖြည့်ဆည်းပါ။
                </span>
              )}
            </p>
          </div>

          {/* Right: Dual condition checklists */}
          <PaperCard variant="default" padding="sm" radius="xl" className="space-y-2.5 shrink-0 min-w-[240px]">
            <div className="text-[11px] font-mono uppercase font-bold text-muted-foreground">
              Pass Criteria Verification (စစ်ဆေးချက်)
            </div>

            {/* Condition 1: Overall Score */}
            <div className="flex items-center justify-between text-xs font-myanmar py-0.5">
              <span className="text-foreground">1. စုစုပေါင်းရမှတ် (≥ {report.totalPassScore} 点):</span>
              <span className="flex items-center space-x-1 font-bold">
                {report.passedOverall ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                    <span className="text-[var(--tone-emerald-fg)]">ပြည့်မီ</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--tone-rose-fg)]" />
                    <span className="text-[var(--tone-rose-fg)]">မပြည့်မီ</span>
                  </>
                )}
              </span>
            </div>

            {/* Condition 2: Sectional Minimum (基準点) */}
            <div className="flex items-center justify-between text-xs font-myanmar py-0.5">
              <span className="text-foreground">2. ကဏ္ဍစုံ 基準点 ပြည့်မီမှု:</span>
              <span className="flex items-center space-x-1 font-bold">
                {report.passedSectional ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                    <span className="text-[var(--tone-emerald-fg)]">ပြည့်မီ</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--tone-rose-fg)]" />
                    <span className="text-[var(--tone-rose-fg)]">မပြည့်မီ (足切り)</span>
                  </>
                )}
              </span>
            </div>
          </PaperCard>
        </div>
      </div>

      {/* Sectional Cutoffs Breakdown Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-mono font-bold uppercase text-foreground tracking-wider flex items-center space-x-1.5">
            <Target className="w-3.5 h-3.5 text-primary" />
            <span>Official Sectional Minimum Cutoffs Breakdown (ကဏ္ဍအလိုက် 基準点)</span>
          </h3>
          <span className="text-[11px] font-mono text-muted-foreground">
            {selectedLevel} Exam Structure
          </span>
        </div>

        <div
          className={`grid gap-3.5 ${
            report.sections.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          {report.sections.map((sec) => (
            <PaperCard
              key={sec.id}
              variant={sec.passed ? 'subtle' : 'danger'}
              padding="sm"
              radius="xl"
              className="space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-foreground leading-snug font-japanese">
                    {sec.nameJa}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5 font-myanmar py-0.5">
                    {sec.nameMm}
                  </div>
                </div>
                <StatusBadge
                  tone={sec.passed ? 'emerald' : 'rose'}
                  size="xs"
                  className="font-mono font-bold shrink-0"
                >
                  {sec.passed ? '合格' : `基準点未達 (-${sec.deficit})`}
                </StatusBadge>
              </div>

              {/* Score Display */}
              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <span className="text-2xl font-black font-mono text-foreground">
                    {sec.scaledScore}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground"> / {sec.maxScore} 点</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-muted-foreground block">基準点 Cutoff</span>
                  <span className="text-xs font-mono font-bold text-foreground">
                    ≥ {sec.cutoffScore} 点
                  </span>
                </div>
              </div>

              {/* Progress bar with cutoff notch indicator */}
              <div className="space-y-1">
                <div className="relative w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      sec.passed ? 'bg-primary' : 'bg-destructive'
                    }`}
                    style={{ width: `${Math.min(100, (sec.scaledScore / sec.maxScore) * 100)}%` }}
                  />
                  {/* Cutoff Marker notch */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-warning"
                    title={`Cutoff: ${sec.cutoffScore} points`}
                    style={{ left: `${(sec.cutoffScore / sec.maxScore) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                  <span>0</span>
                  <span className="text-[var(--tone-amber-fg)] font-bold">Cutoff {sec.cutoffScore}</span>
                  <span>{sec.maxScore}</span>
                </div>
              </div>
            </PaperCard>
          ))}
        </div>
      </div>

      {/* WEAKEST DOMAIN DIAGNOSTICS & BURMESE ACTIONABLE STUDY ADVICE */}
      <PaperCard variant="subtle" padding="md" radius="2xl" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <StatusBadge tone="rose" size="sm" dot pulse className="font-mono font-bold">
              အားနည်းချက် သုံးသပ်ချက် (Domain Diagnostics)
            </StatusBadge>
            <span className="text-xs text-muted-foreground font-medium font-myanmar py-0.5">
              အနိမ့်ဆုံး စွမ်းဆောင်ရည်: <strong>{report.weakestDomain.titleJa}</strong> ({report.weakestDomain.titleMm})
            </span>
          </div>

          <span className="text-xs font-mono font-bold text-[var(--tone-rose-fg)] self-start sm:self-auto">
            စွမ်းဆောင်ရည်: {report.weakestDomain.accuracyPct}% (လိုငွေ: -{report.weakestDomain.deficitPct}%)
          </span>
        </div>

        {/* 3 Domains Comparison Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {report.allDomains.map((dom) => {
            const isWeakest = dom.domain === report.weakestDomain.domain;
            return (
              <PaperCard
                key={dom.domain}
                variant={isWeakest ? 'danger' : 'default'}
                padding="sm"
                radius="xl"
                className={isWeakest ? 'bg-[var(--tone-rose-bg)]' : ''}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground font-japanese">{dom.titleJa}</span>
                  <span
                    className={`text-xs font-mono font-bold ${
                      dom.accuracyPct >= 60 ? 'text-[var(--tone-emerald-fg)]' : 'text-[var(--tone-rose-fg)]'
                    }`}
                  >
                    {dom.accuracyPct}%
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5 font-myanmar py-0.5">{dom.titleMm}</div>
              </PaperCard>
            );
          })}
        </div>

        {/* Burmese Actionable Study Advice */}
        <PaperCard variant="default" padding="sm" radius="xl" className="space-y-3">
          <div className="flex items-start space-x-2.5">
            <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 font-myanmar py-0.5">
              <h4 className="text-xs font-bold text-foreground">
                တိုက်ရိုက်လေ့လာရန် လမ်းညွှန်ချက် (Study Action Plan):
              </h4>
              <p className="text-xs text-foreground leading-relaxed">
                {report.weakestDomain.burmeseAdvice}
              </p>
            </div>
          </div>

          {/* Drill shortcut button */}
          {onLaunchDrill && (
            <div className="pt-1 flex justify-end">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => onLaunchDrill(report.weakestDomain.drillSkill)}
                leftIcon={<Zap className="w-4 h-4" />}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                {report.weakestDomain.actionTitle}
              </Button>
            </div>
          )}
        </PaperCard>
      </PaperCard>
    </PaperCard>
  );
};
