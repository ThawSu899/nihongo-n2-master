import React, { useMemo } from 'react';
import { Calendar, Layers } from 'lucide-react';
import { SRSCard } from '../../domain/models/types';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';

export interface SrsForecastDay {
  offsetDays: number;
  label: string;
  count: number;
}

export interface SrsWorkloadForecastSummary {
  dueToday: number;
  next7DaysTotal: number;
  next30DaysTotal: number;
  dailyBars: SrsForecastDay[];
  maturity: {
    newCount: number;
    learningCount: number;
    matureCount: number;
    hiddenCount: number;
  };
}

/** Pure helper calculating 7–30 day upcoming review burden + maturity distribution from FSRS cards. */
export function buildSrsWorkloadForecast(
  cards: SRSCard[],
  hiddenIds: Set<string> = new Set(),
  now = new Date()
): SrsWorkloadForecastSummary {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 86400 * 1000;

  const dailyCounts = Array.from({ length: 7 }, () => 0);
  let dueToday = 0;
  let next7DaysTotal = 0;
  let next30DaysTotal = 0;
  let newCount = 0;
  let learningCount = 0;
  let matureCount = 0;
  let hiddenCount = 0;

  for (const card of cards) {
    if (hiddenIds.has(card.id)) {
      hiddenCount++;
      continue;
    }

    if (card.state === 'new') newCount++;
    else if ((card.intervalDays || 0) >= 21) matureCount++;
    else learningCount++;

    const dueMs = Date.parse(card.due);
    if (Number.isNaN(dueMs)) continue;
    const diffDays = Math.floor((dueMs - startOfToday) / dayMs);

    if (diffDays <= 0) {
      dueToday++;
      dailyCounts[0]++;
      next7DaysTotal++;
      next30DaysTotal++;
    } else {
      if (diffDays < 7) {
        dailyCounts[diffDays]++;
        next7DaysTotal++;
      }
      if (diffDays < 30) {
        next30DaysTotal++;
      }
    }
  }

  const dailyBars: SrsForecastDay[] = dailyCounts.map((count, offsetDays) => {
    if (offsetDays === 0) return { offsetDays, label: 'Today', count };
    const dt = new Date(startOfToday + offsetDays * dayMs);
    const label = dt.toLocaleDateString('en-US', { weekday: 'short' });
    return { offsetDays, label, count };
  });

  return {
    dueToday,
    next7DaysTotal,
    next30DaysTotal,
    dailyBars,
    maturity: {
      newCount,
      learningCount,
      matureCount,
      hiddenCount,
    },
  };
}

interface SrsForecastCardProps {
  cards: SRSCard[];
  hiddenIds?: Set<string>;
}

export const SrsForecastCard: React.FC<SrsForecastCardProps> = ({ cards, hiddenIds }) => {
  const forecast = useMemo(() => buildSrsWorkloadForecast(cards, hiddenIds), [cards, hiddenIds]);
  const maxDay = Math.max(1, ...forecast.dailyBars.map((d) => d.count));

  return (
    <PaperCard radius="3xl" padding="lg" className="space-y-4" data-testid="srs-forecast-card">
      <SectionHeader
        title="SRS Retention Forecast (Next 7–30 Days)"
        titleAs="h2"
        icon={<Calendar className="w-5 h-5 text-primary" />}
        subtitle="Upcoming spaced-repetition review load & maturity breakdown"
        actions={
          <div className="flex items-center gap-2 font-mono text-xs">
            <StatusBadge tone="indigo" size="xs">7d: {forecast.next7DaysTotal}</StatusBadge>
            <StatusBadge tone="neutral" size="xs">30d: {forecast.next30DaysTotal}</StatusBadge>
          </div>
        }
      />

      <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
        {forecast.dailyBars.map((day) => {
          const pct = Math.max(6, Math.round((day.count / maxDay) * 100));
          return (
            <div key={day.offsetDays} className="flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                {day.count}
              </span>
              <div className="w-full max-w-[34px] flex-1 flex items-end bg-[var(--surface-subtle)] rounded-lg overflow-hidden border border-border">
                <div
                  className={`w-full rounded-t-md transition-all ${
                    day.offsetDays === 0 ? 'bg-primary' : 'bg-primary/60'
                  }`}
                  style={{ height: `${day.count === 0 ? 4 : pct}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-foreground">{day.label}</span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-border text-xs">
        <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
          <span className="text-muted-foreground flex items-center gap-1">
            <Layers className="w-3 h-3" /> New
          </span>
          <span className="font-mono font-bold text-foreground">{forecast.maturity.newCount}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
          <span className="text-muted-foreground">Learning</span>
          <span className="font-mono font-bold text-[var(--tone-amber-fg)]">{forecast.maturity.learningCount}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
          <span className="text-muted-foreground">Mature (≥21d)</span>
          <span className="font-mono font-bold text-[var(--tone-emerald-fg)]">{forecast.maturity.matureCount}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between">
          <span className="text-muted-foreground">Hidden</span>
          <span className="font-mono font-bold text-muted-foreground">{forecast.maturity.hiddenCount}</span>
        </div>
      </div>
    </PaperCard>
  );
};
