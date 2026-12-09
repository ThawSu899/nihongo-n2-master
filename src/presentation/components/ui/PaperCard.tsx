import React from 'react';

export type PaperCardVariant = 'default' | 'subtle' | 'elevated' | 'outline' | 'danger';
export type PaperCardPadding = 'none' | 'sm' | 'md' | 'lg';
export type PaperCardRadius = 'lg' | 'xl' | '2xl' | '3xl';
export type PaperCardAccent = 'none' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';

export interface PaperCardProps extends React.HTMLAttributes<HTMLElement> {
  variant?: PaperCardVariant;
  padding?: PaperCardPadding;
  radius?: PaperCardRadius;
  accent?: PaperCardAccent;
  interactive?: boolean;
  as?: 'div' | 'section' | 'article' | 'aside';
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<PaperCardVariant, string> = {
  default:
    'bg-card text-card-foreground border border-border shadow-xs dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
  subtle: 'bg-[var(--surface-subtle)] text-card-foreground border border-border',
  elevated:
    'bg-card text-card-foreground border border-border shadow-md dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_-6px_rgba(0,0,0,0.45)]',
  outline: 'bg-transparent text-foreground border border-dashed border-[var(--border-strong)]',
  danger: 'bg-card text-card-foreground border border-[var(--tone-rose-border)] shadow-xs',
};

const PADDING_CLASSES: Record<PaperCardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const RADIUS_CLASSES: Record<PaperCardRadius, string> = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
};

const ACCENT_CLASSES: Record<PaperCardAccent, string> = {
  none: '',
  indigo: 'bg-primary',
  emerald: 'bg-success',
  amber: 'bg-warning',
  rose: 'bg-destructive',
  sky: 'bg-info',
};

/**
 * Stone & Paper card surface with unified hairline borders and dark-mode parity.
 */
export const PaperCard: React.FC<PaperCardProps> = ({
  variant = 'default',
  padding = 'md',
  radius = '2xl',
  accent = 'none',
  interactive = false,
  as: Component = 'div',
  className = '',
  children,
  ...rest
}) => {
  const interactiveClasses = interactive
    ? 'transition-colors duration-150 hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer'
    : '';

  return (
    <Component
      className={`relative overflow-hidden ${RADIUS_CLASSES[radius]} ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${interactiveClasses} ${className}`.trim()}
      {...rest}
    >
      {accent !== 'none' && (
        <div
          aria-hidden="true"
          className={`absolute top-0 left-0 right-0 h-0.5 ${ACCENT_CLASSES[accent]}`}
        />
      )}
      {children}
    </Component>
  );
};
