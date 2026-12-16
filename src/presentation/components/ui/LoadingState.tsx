import React from 'react';

export type LoadingStateSize = 'xs' | 'sm' | 'md' | 'lg';
export type LoadingStateLayout = 'centered' | 'inline';
export type LoadingStateTone = 'primary' | 'rose';

export interface LoadingStateProps {
  label?: React.ReactNode;
  labelClassName?: string;
  size?: LoadingStateSize;
  layout?: LoadingStateLayout;
  tone?: LoadingStateTone;
  className?: string;
  testId?: string;
}

const SPINNER_SIZE_CLASSES: Record<LoadingStateSize, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
};

const TONE_CLASSES: Record<LoadingStateTone, string> = {
  primary: 'border-primary border-t-transparent',
  rose: 'border-destructive/30 border-t-destructive',
};

/**
 * Shared accessible loading indicator aligned with active palette tokens.
 * Respects prefers-reduced-motion / html.reduce-motion via `.animate-spin` overrides.
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  label,
  labelClassName = '',
  size = 'md',
  layout = 'centered',
  tone = 'primary',
  className = '',
  testId,
}) => {
  const layoutClasses =
    layout === 'inline'
      ? 'flex items-center justify-center gap-2 text-muted-foreground'
      : 'w-full flex flex-col items-center justify-center gap-2.5 text-center text-muted-foreground';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid={testId}
      className={`${layoutClasses} ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className={`${SPINNER_SIZE_CLASSES[size]} border-2 ${TONE_CLASSES[tone]} rounded-full animate-spin shrink-0`}
      />
      {label ? (
        <span className={labelClassName || 'text-xs font-mono text-muted-foreground leading-[1.68] py-0.5'}>
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );
};
