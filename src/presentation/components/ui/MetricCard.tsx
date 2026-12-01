import React from 'react';
import { PaperCard } from './PaperCard';
import { StatusTone } from './StatusBadge';

export interface MetricCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: StatusTone;
  accentTop?: boolean;
  /** Optional normalized 0-100 progress indicator below the value. */
  progress?: number;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

const VALUE_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'text-foreground',
  indigo: 'text-[var(--tone-indigo-fg)]',
  emerald: 'text-[var(--tone-emerald-fg)]',
  amber: 'text-[var(--tone-amber-fg)]',
  rose: 'text-[var(--tone-rose-fg)]',
  sky: 'text-[var(--tone-sky-fg)]',
};

const BAR_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-foreground',
  indigo: 'bg-primary',
  emerald: 'bg-success',
  amber: 'bg-warning',
  rose: 'bg-destructive',
  sky: 'bg-info',
};

/**
 * Uniform KPI metric card supporting numeric tabular alignment and accessible Light/Dark tones.
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
  accentTop = false,
  progress,
  onClick,
  ariaLabel,
  className = '',
}) => {
  const accent = accentTop && tone !== 'neutral' ? tone : 'none';
  const clampedProgress =
    typeof progress === 'number' ? Math.min(100, Math.max(0, progress)) : undefined;

  const content = (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          {label}
        </span>
        {icon && <span className={`shrink-0 ${VALUE_TONE_CLASSES[tone]}`}>{icon}</span>}
      </div>

      <div className={`text-2xl font-bold font-mono tabular-nums tracking-tight ${VALUE_TONE_CLASSES[tone]}`}>
        {value}
      </div>

      {clampedProgress !== undefined && (
        <div
          role="progressbar"
          aria-valuenow={Math.round(clampedProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-1.5 rounded-full bg-muted overflow-hidden"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${BAR_TONE_CLASSES[tone]}`}
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}

      {hint && <p className="text-[11px] text-muted-foreground leading-relaxed">{hint}</p>}
    </div>
  );

  if (onClick) {
    return (
      <PaperCard padding="none" accent={accent} interactive className={className}>
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          className="w-full p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {content}
        </button>
      </PaperCard>
    );
  }

  return (
    <PaperCard padding="sm" accent={accent} aria-label={ariaLabel} className={`sm:p-5 ${className}`.trim()}>
      {content}
    </PaperCard>
  );
};
