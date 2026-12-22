import React from 'react';

export type StatusTone = 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
export type StatusBadgeSize = 'xs' | 'sm' | 'md';

export interface StatusBadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'title'> {
  tone?: StatusTone;
  size?: StatusBadgeSize;
  icon?: React.ReactNode;
  dot?: boolean;
  pulse?: boolean;
  uppercase?: boolean;
  title?: string;
  className?: string;
  children: React.ReactNode;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral:
    'bg-[var(--tone-neutral-bg)] text-[var(--tone-neutral-fg)] border-[var(--tone-neutral-border)]',
  indigo:
    'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)]',
  emerald:
    'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]',
  amber:
    'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]',
  rose:
    'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]',
  sky:
    'bg-[var(--tone-sky-bg)] text-[var(--tone-sky-fg)] border-[var(--tone-sky-border)]',
};

const DOT_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-muted-foreground',
  indigo: 'bg-primary',
  emerald: 'bg-success',
  amber: 'bg-warning',
  rose: 'bg-destructive',
  sky: 'bg-info',
};

const SIZE_CLASSES: Record<StatusBadgeSize, string> = {
  xs: 'px-2 py-0.5 text-[10px] gap-1',
  sm: 'px-2.5 py-0.5 text-[11px] gap-1.5',
  md: 'px-3 py-1 text-xs gap-1.5',
};

/**
 * Light/Dark contrast-verified pill badge using paired Stone & Paper CSS tone tokens.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'neutral',
  size = 'sm',
  icon,
  dot = false,
  pulse = false,
  uppercase = false,
  title,
  className = '',
  children,
  ...rest
}) => {
  return (
    <span
      {...rest}
      title={title}
      className={`inline-flex items-center rounded-full border font-medium leading-[1.68] whitespace-nowrap ${
        TONE_CLASSES[tone]
      } ${SIZE_CLASSES[size]} ${uppercase ? 'uppercase tracking-wider' : ''} ${className}`.trim()}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${DOT_CLASSES[tone]}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${DOT_CLASSES[tone]}`} />
        </span>
      )}
      {icon && <span className="shrink-0 inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
