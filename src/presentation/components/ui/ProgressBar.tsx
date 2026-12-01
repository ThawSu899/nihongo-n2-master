import React from 'react';

export type ProgressTone = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
export type ProgressSize = 'xs' | 'sm' | 'md';

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: ProgressTone;
  size?: ProgressSize;
  label?: string;
  showValue?: boolean;
  className?: string;
}

const FILL_CLASSES: Record<ProgressTone, string> = {
  indigo: 'bg-indigo-600 dark:bg-indigo-500',
  emerald: 'bg-success',
  amber: 'bg-warning',
  rose: 'bg-pink-600 dark:bg-rose-500',
  sky: 'bg-info',
};

const HEIGHT_CLASSES: Record<ProgressSize, string> = {
  xs: 'h-1.5',
  sm: 'h-2',
  md: 'h-2.5',
};

/**
 * Accessible horizontal progress indicator aligned with Stone & Paper surfaces.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  tone = 'indigo',
  size = 'sm',
  label,
  showValue = false,
  className = '',
}) => {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div className={`w-full space-y-1.5 ${className}`.trim()}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-muted-foreground">{label}</span>}
          {showValue && (
            <span className="font-mono font-semibold text-foreground tabular-nums">{percent}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={`w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] border border-border ${HEIGHT_CLASSES[size]}`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${FILL_CLASSES[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  tone?: ProgressTone;
  children?: React.ReactNode;
  className?: string;
}

const STROKE_COLORS: Record<ProgressTone, string> = {
  indigo: 'stroke-indigo-600 dark:stroke-indigo-400',
  emerald: 'stroke-success',
  amber: 'stroke-warning',
  rose: 'stroke-pink-600 dark:stroke-rose-400',
  sky: 'stroke-info',
};

/**
 * Circular ring progress wrapper inspired by compact category/module tiles.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 64,
  strokeWidth = 5,
  tone = 'indigo',
  children,
  className = '',
}) => {
  const safePercent = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-[stroke-dashoffset] duration-300 ease-out ${STROKE_COLORS[tone]}`}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">{children}</div>
      )}
    </div>
  );
};
