import React, { useId } from 'react';
import { m } from 'framer-motion';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  variant?: 'surface' | 'primary';
  size?: 'sm' | 'md';
  layout?: 'wrap' | 'scroll';
  fullWidth?: boolean;
  className?: string;
}

/**
 * Accessible Stone & Paper segmented tablist with GPU sliding pill indicator.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'surface',
  size = 'md',
  layout = 'wrap',
  fullWidth = false,
  className = '',
}: SegmentedControlProps<T>) {
  const pillId = useId();
  const hasDomEvents =
    typeof window !== 'undefined' && typeof window.addEventListener === 'function';
  const layoutClasses =
    layout === 'scroll'
      ? 'flex-nowrap overflow-x-auto no-scrollbar max-w-full'
      : 'flex-wrap';

  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-1.5 text-[11px] gap-1.5' : 'px-3 py-1.5 text-xs gap-1.5';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-1 rounded-xl bg-muted border border-border gap-1 ${layoutClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`.trim()}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const activeTextClass =
          variant === 'primary'
            ? 'text-primary-foreground font-semibold'
            : 'text-foreground font-semibold';
        const inactiveTextClass =
          'text-muted-foreground hover:text-foreground font-medium';

        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={opt.disabled}
            title={opt.title}
            onClick={() => onChange(opt.value)}
            className={`relative inline-flex items-center justify-center rounded-lg transition-colors duration-150 shrink-0 leading-[1.68] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sizeClasses} ${
              fullWidth ? 'flex-1' : ''
            } ${isActive ? activeTextClass : inactiveTextClass}`.trim()}
          >
            {isActive &&
              (hasDomEvents ? (
                <m.span
                  layoutId={`seg-pill-${pillId}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-lg ${
                    variant === 'primary'
                      ? 'bg-primary shadow-xs'
                      : 'bg-card border border-border shadow-2xs'
                  }`}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-lg ${
                    variant === 'primary'
                      ? 'bg-primary shadow-xs'
                      : 'bg-card border border-border shadow-2xs'
                  }`}
                />
              ))}
            <span className="relative z-10 inline-flex items-center gap-1.5 py-0.5">
              {opt.icon && <span className="shrink-0 inline-flex items-center">{opt.icon}</span>}
              <span>{opt.label}</span>
              {opt.badge !== undefined && <span className="shrink-0">{opt.badge}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
