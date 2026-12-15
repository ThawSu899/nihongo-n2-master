import React from 'react';

export type ButtonVariant =
  | 'primary'
  | 'urgent'
  | 'danger'
  | 'secondary'
  | 'subtle'
  | 'ghost'
  | 'tint-indigo'
  | 'tint-emerald'
  | 'tint-amber'
  | 'tint-rose';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // White text ONLY on solid Primary / Pink / Rose CTAs with tactile bottom edge
  primary:
    'bg-primary hover:brightness-95 text-primary-foreground border border-b-2 border-black/20 active:border-b shadow-xs',
  urgent:
    'bg-pink-600 hover:bg-pink-700 text-white border border-b-2 border-pink-800 active:border-b shadow-xs',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white border border-b-2 border-rose-800 active:border-b shadow-xs',
  // Light surfaces strictly use dark ink tokens (stone-900 / stone-600)
  secondary:
    'bg-card hover:bg-[var(--surface-subtle)] text-foreground border border-border border-b-2 hover:border-[var(--border-strong)] active:border-b shadow-2xs',
  subtle:
    'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border border-border hover:border-[var(--border-strong)]',
  ghost:
    'bg-transparent hover:bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground border border-transparent',
  // Semantic paired tint buttons
  'tint-indigo':
    'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] hover:brightness-95',
  'tint-emerald':
    'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border border-[var(--tone-emerald-border)] hover:brightness-95',
  'tint-amber':
    'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] hover:brightness-95',
  'tint-rose':
    'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border border-[var(--tone-rose-border)] hover:brightness-95',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded-lg gap-1.5 min-h-[30px]',
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5 min-h-[34px]',
  md: 'px-4 py-2 text-sm rounded-xl gap-2 min-h-[40px]',
  lg: 'px-5 py-2.5 text-sm sm:text-base rounded-xl gap-2 min-h-[44px]',
};

/**
 * Shared Stone & Paper action button enforcing strict MASTER.md ink contrast rules.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  type = 'button',
  className = '',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-[transform,colors] duration-150 cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
      {...rest}
    >
      {leftIcon && (
        <span className="shrink-0 inline-flex items-center" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      {children}
      {rightIcon && (
        <span className="shrink-0 inline-flex items-center" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
};
