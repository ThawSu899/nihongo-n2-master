import React, { useMemo } from 'react';
import { Calendar, Layers, BookOpen, Target, Zap } from 'lucide-react';
import { MasteryRecord } from '../../domain/models/types';
import { getNextJLPTExamDate } from './JLPTMissionControl';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';

export type JlptCoreSkill = 'vocab' | 'kanji' | 'grammar' | 'reading' | 'listening';

const SKILL_LABELS: Record<JlptCoreSkill, { en: string; my: string }> = {
  vocab: { en: 'Vocab', my: 'ဝေါဟာရ' },
  kanji: { en: 'Kanji', my: 'ကန်ဂျီ' },
  grammar: { en: 'Grammar', my: 'သဒ္ဒါ' },
  reading: { en: 'Reading', my: 'စာဖတ် (読解)' },
  listening: { en: 'Listening', my: 'နားထောင် (聴解)' },
};

export function computeWeakestJlptSkill(
  masteryRecords?: Record<string, MasteryRecord>
): { skill: JlptCoreSkill; avgPct: number } | null {
  if (!masteryRecords) return null;
  const sums: Record<JlptCoreSkill, { total: number; count: number }> = {
    vocab: { total: 0, count: 0 },
    kanji: { total: 0, count: 0 },
    grammar: { total: 0, count: 0 },
    reading: { total: 0, count: 0 },
    listening: { total: 0, count: 0 },
  };
  const skills: JlptCoreSkill[] = ['vocab', 'kanji', 'grammar', 'reading', 'listening'];

  for (const rec of Object.values(masteryRecords)) {
    if (!rec?.scores) continue;
    for (const s of skills) {
      const val = rec.scores[s];
      if (typeof val === 'number' && Number.isFinite(val)) {
        sums[s].total += val <= 1 ? val * 100 : val;
        sums[s].count += 1;
      }
    }
  }

  let weakest: { skill: JlptCoreSkill; avgPct: number } | null = null;
  for (const s of skills) {
    if (sums[s].count === 0) continue;
    const avgPct = Math.round(sums[s].total / sums[s].count);
    if (!weakest || avgPct < weakest.avgPct) {
      weakest = { skill: s, avgPct };
    }
  }
  return weakest;
}

export function computeDaysUntilIso(targetIso: string, referenceDate: Date = new Date()): number {
  const parts = targetIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 0;
  const [y, m, d] = parts;
  const targetMs = new Date(y, (m || 1) - 1, d || 1).getTime();
  const todayMs = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  ).getTime();
  return Math.max(0, Math.round((targetMs - todayMs) / 86_400_000));
}

export interface TodayJlptPlanCardProps {
  masteryRecords?: Record<string, MasteryRecord>;
  dueSrsCount: number;
  activeLevel: string;
  dailyTargetMinutes?: number;
  onStartStudy: () => void;
  onOpenSrs: () => void;
  onOpenTests: () => void;
  onOpenTestsTab?: (tab: 'dictation' | 'compare' | 'recall' | 'quarantine') => void;
  referenceDate?: Date;
}

/**
 * Compact Daily JLPT Plan card combining the official July/December
 * JLPT exam countdown, due SRS count, and weakest-skill one-tap drill launcher.
 */
export const TodayJlptPlanCard: React.FC<TodayJlptPlanCardProps> = ({
  masteryRecords,
  dueSrsCount,
  activeLevel,
  dailyTargetMinutes = 90,
  onStartStudy,
  onOpenSrs,
  onOpenTests,
  onOpenTestsTab,
  referenceDate,
}) => {
  const safeTotalMins = Math.max(30, Math.round(dailyTargetMinutes || 90));
  const blockMins = Math.max(10, Math.round(safeTotalMins / 3));
  const examDateIso = useMemo(() => getNextJLPTExamDate(referenceDate), [referenceDate]);
  const daysLeft = useMemo(
    () => computeDaysUntilIso(examDateIso, referenceDate),
    [examDateIso, referenceDate]
  );
  const weakest = useMemo(() => computeWeakestJlptSkill(masteryRecords), [masteryRecords]);

  const handleLaunchWeakSkill = () => {
    if (!weakest || !onOpenTestsTab) {
      onOpenTests();
      return;
    }
    if (weakest.skill === 'grammar') {
      onOpenTestsTab('compare');
    } else if (weakest.skill === 'listening') {
      onOpenTestsTab('dictation');
    } else if (weakest.skill === 'vocab' || weakest.skill === 'kanji') {
      onOpenTestsTab('recall');
    } else {
      onOpenTests();
    }
  };

  return (
    <PaperCard
      data-testid="today-plan-card"
      variant="default"
      radius="2xl"
      padding="md"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Target className="w-4 h-4 text-primary shrink-0" />
          <h2 className="text-sm sm:text-base font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
            ဒီနေ့ {safeTotalMins} မိနစ် အစီအစဉ် ({activeLevel})
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge
            tone="indigo"
            size="xs"
            icon={<Calendar className="w-3 h-3" />}
            className="font-mono font-semibold tabular-nums"
          >
            {`JLPT ${examDateIso} · ${daysLeft}d`}
          </StatusBadge>
          {weakest && (
            <StatusBadge tone="amber" size="xs" className="font-mono">
              {`Focus: ${SKILL_LABELS[weakest.skill].en} (${weakest.avgPct}%)`}
            </StatusBadge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Button
          type="button"
          data-testid="today-plan-srs-btn"
          variant="secondary"
          size="sm"
          onClick={onOpenSrs}
          leftIcon={<Layers className="w-4 h-4 text-primary" />}
          className="justify-between"
        >
          <span className="font-myanmar py-0.5">{blockMins}m SRS ပြန်လည်လေ့ကျင့်</span>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {dueSrsCount > 0 ? `${dueSrsCount} due` : 'Review'}
          </span>
        </Button>

        <Button
          type="button"
          data-testid="today-plan-lesson-btn"
          variant="secondary"
          size="sm"
          onClick={onStartStudy}
          leftIcon={<BookOpen className="w-4 h-4 text-[var(--tone-emerald-fg)]" />}
          className="justify-between"
        >
          <span className="font-myanmar py-0.5">{blockMins}m လက်ရှိ သင်ခန်းစာ</span>
          <span className="font-mono text-[11px] text-muted-foreground">Study</span>
        </Button>

        <Button
          type="button"
          data-testid="today-plan-weak-btn"
          variant="tint-indigo"
          size="sm"
          onClick={handleLaunchWeakSkill}
          leftIcon={<Zap className="w-4 h-4" />}
          className="justify-between"
        >
          <span className="font-myanmar py-0.5">
            {weakest ? `${blockMins}m ${SKILL_LABELS[weakest.skill].my}` : `${blockMins}m Mock / Lab Practice`}
          </span>
          <span className="font-mono text-[11px]">Boost</span>
        </Button>
      </div>
    </PaperCard>
  );
};
