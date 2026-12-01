import React from 'react';

export interface SectionHeaderProps {
  title: React.ReactNode;
  titleAs?: 'h1' | 'h2' | 'h3' | 'h4';
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  divider?: boolean;
  className?: string;
}

const HEADING_SIZE_CLASSES: Record<'h1' | 'h2' | 'h3' | 'h4', string> = {
  h1: 'text-xl sm:text-2xl font-bold tracking-tight leading-snug text-foreground',
  h2: 'text-base sm:text-lg font-bold tracking-tight leading-snug text-foreground',
  h3: 'text-sm sm:text-base font-bold tracking-tight leading-snug text-foreground',
  h4: 'text-sm font-semibold leading-snug text-foreground',
};

/**
 * Editorial section header preserving multiline clearance for Japanese and Burmese scripts.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  titleAs = 'h2',
  subtitle,
  eyebrow,
  icon,
  actions,
  divider = false,
  className = '',
}) => {
  const Heading = titleAs;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        divider ? 'border-b border-border pb-4' : ''
      } ${className}`.trim()}
    >
      <div className="min-w-0 space-y-1">
        {eyebrow && <div className="flex flex-wrap items-center gap-2">{eyebrow}</div>}
        <Heading className={`flex items-center gap-2.5 ${HEADING_SIZE_CLASSES[titleAs]}`}>
          {icon && <span className="shrink-0">{icon}</span>}
          <span className="min-w-0">{title}</span>
        </Heading>
        {subtitle && (
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{subtitle}</p>
        )}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
};
