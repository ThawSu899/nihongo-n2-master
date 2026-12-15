import React, { useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';

export interface ActivityDayCell {
  isoDate: string;
  score: number;
  minutes: number;
  reviews: number;
}

export interface StudyActivityHeatmapProps {
  sessions: Array<{ startedAt?: string; durationSeconds?: number }>;
  reviewLogs: Array<{ reviewedAt?: string }>;
  weeks?: number;
  now?: Date;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Pure aggregation builder for an N-week daily activity matrix (7 rows x N weeks).
 */
export function buildActivityHeatmapMatrix(
  sessions: Array<{ startedAt?: string; durationSeconds?: number }>,
  reviewLogs: Array<{ reviewedAt?: string }>,
  weeks = 12,
  now: Date = new Date()
): {
  columns: ActivityDayCell[][];
  activeDaysCount: number;
  totalReviewsInWindow: number;
  totalMinutesInWindow: number;
} {
  const minutesByDate: Record<string, number> = {};
  const reviewsByDate: Record<string, number> = {};

  for (const s of sessions) {
    const day = s.startedAt?.slice(0, 10);
    if (!day) continue;
    minutesByDate[day] = (minutesByDate[day] || 0) + Math.round((s.durationSeconds || 0) / 60);
  }

  for (const log of reviewLogs) {
    const day = log.reviewedAt?.slice(0, 10);
    if (!day) continue;
    reviewsByDate[day] = (reviewsByDate[day] || 0) + 1;
  }

  const totalDays = weeks * 7;
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (totalDays - 1));

  const columns: ActivityDayCell[][] = [];
  let activeDaysCount = 0;
  let totalReviewsInWindow = 0;
  let totalMinutesInWindow = 0;

  let cursor = new Date(startDate);
  for (let w = 0; w < weeks; w++) {
    const col: ActivityDayCell[] = [];
    for (let d = 0; d < 7; d++) {
      const isoDate = toIsoDate(cursor);
      const minutes = minutesByDate[isoDate] || 0;
      const reviews = reviewsByDate[isoDate] || 0;
      const score = minutes + Math.ceil(reviews / 2);

      if (score > 0) activeDaysCount += 1;
      totalMinutesInWindow += minutes;
      totalReviewsInWindow += reviews;

      col.push({ isoDate, score, minutes, reviews });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(col);
  }

  return {
    columns,
    activeDaysCount,
    totalReviewsInWindow,
    totalMinutesInWindow,
  };
}

function getIntensityClass(score: number): string {
  if (score <= 0) return 'bg-muted border-border/70';
  if (score < 15) return 'bg-indigo-200 dark:bg-indigo-900/60 border-indigo-300/60 dark:border-indigo-700/50';
  if (score < 45) return 'bg-indigo-400 dark:bg-indigo-700/80 border-indigo-500/60';
  if (score < 90) return 'bg-indigo-500 dark:bg-indigo-500 border-indigo-600/70';
  return 'bg-indigo-600 dark:bg-indigo-400 border-indigo-700 dark:border-indigo-300';
}

export const StudyActivityHeatmap: React.FC<StudyActivityHeatmapProps> = ({
  sessions,
  reviewLogs,
  weeks = 12,
  now,
}) => {
  const { columns, activeDaysCount, totalReviewsInWindow, totalMinutesInWindow } = useMemo(
    () => buildActivityHeatmapMatrix(sessions, reviewLogs, weeks, now),
    [sessions, reviewLogs, weeks, now]
  );

  const [selectedCell, setSelectedCell] = useState<ActivityDayCell | null>(null);

  return (
    <PaperCard
      radius="3xl"
      padding="lg"
      className="space-y-4"
      data-testid="progress-activity-heatmap"
    >
      <SectionHeader
        title={`Study Activity Heatmap (Last ${weeks} Weeks)`}
        titleAs="h2"
        subtitle="Daily combined focus time and SRS flashcard reviews recorded locally on your device."
        icon={<Flame className="w-5 h-5 text-[var(--tone-amber-fg)]" />}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="indigo" size="xs" className="font-mono tabular-nums">
              {`${activeDaysCount} active days`}
            </StatusBadge>
            <StatusBadge tone="emerald" size="xs" className="font-mono tabular-nums">
              {`${totalReviewsInWindow} reviews · ${totalMinutesInWindow}m`}
            </StatusBadge>
          </div>
        }
      />

      <div className="overflow-x-auto pb-1">
        <div
          className="inline-flex gap-1.5 p-3 rounded-2xl bg-[var(--surface-subtle)] border border-border min-w-max"
          role="grid"
          aria-label={`Study consistency heatmap over the past ${weeks * 7} days`}
        >
          {columns.map((weekCol, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {weekCol.map((cell) => {
                const isSelected = selectedCell?.isoDate === cell.isoDate;
                return (
                  <button
                    key={cell.isoDate}
                    type="button"
                    data-testid="heatmap-day-cell"
                    data-date={cell.isoDate}
                    data-active={cell.score > 0 ? 'true' : 'false'}
                    onClick={() => setSelectedCell(cell)}
                    aria-label={`${cell.isoDate}: ${cell.minutes}m studied, ${cell.reviews} SRS reviews`}
                    title={`${cell.isoDate}: ${cell.minutes}m studied · ${cell.reviews} SRS reviews`}
                    className={`w-4 h-4 rounded-sm border transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary ${getIntensityClass(
                      cell.score
                    )} ${isSelected ? 'ring-2 ring-primary ring-offset-1 ring-offset-card' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {selectedCell && (
        <div
          data-testid="heatmap-selected-day-card"
          className="px-3.5 py-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between gap-2 flex-wrap text-xs"
        >
          <span className="font-mono font-bold text-foreground">{selectedCell.isoDate}</span>
          <span className="font-mono text-muted-foreground">
            {selectedCell.minutes}m studied · {selectedCell.reviews} SRS reviews
          </span>
          <StatusBadge tone={selectedCell.score > 0 ? 'emerald' : 'neutral'} size="xs" className="font-mono">
            {selectedCell.score > 0 ? 'Active Day' : 'Rest Day'}
          </StatusBadge>
        </div>
      )}

      <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono flex-wrap gap-2">
        <span>Past {weeks * 7} days consistency log</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-xs bg-muted border border-border/70 inline-block" />
          <span className="w-3 h-3 rounded-xs bg-indigo-200 dark:bg-indigo-900/60 inline-block" />
          <span className="w-3 h-3 rounded-xs bg-indigo-400 dark:bg-indigo-700/80 inline-block" />
          <span className="w-3 h-3 rounded-xs bg-indigo-500 inline-block" />
          <span className="w-3 h-3 rounded-xs bg-indigo-600 dark:bg-indigo-400 inline-block" />
          <span>More</span>
        </div>
      </div>
    </PaperCard>
  );
};
