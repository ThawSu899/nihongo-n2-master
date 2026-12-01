import React from 'react';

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
 * Accessible Stone & Paper segmented tablist preserving text legibility across scripts.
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
  const layoutClasses =
    layout === 'scroll'
      ? 'flex-nowrap overflow-x-auto max-w-full'
      : 'flex-wrap';

  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-1 text-[11px] gap-1.5' : 'px-3 py-1.5 text-xs gap-1.5';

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
        const activeClasses =
          variant === 'primary'
            ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
            : 'bg-card text-foreground border border-border shadow-2xs font-semibold';
        const inactiveClasses =
          'border border-transparent text-muted-foreground hover:text-foreground hover:bg-card/50 font-medium';

        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={opt.disabled}
            title={opt.title}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center rounded-lg transition-colors duration-150 shrink-0 leading-normal cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sizeClasses} ${
              fullWidth ? 'flex-1' : ''
            } ${isActive ? activeClasses : inactiveClasses}`.trim()}
          >
            {opt.icon && <span className="shrink-0 inline-flex items-center">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.badge !== undefined && <span className="shrink-0">{opt.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
