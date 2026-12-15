import React from 'react';
import { PaperCard } from './PaperCard';
import { StatusTone } from './StatusBadge';
import { JapaneseIllustration, JapaneseIllustrationKind } from './JapaneseIllustration';

export interface EmptyStateCardProps {
  icon?: React.ReactNode;
  illustration?: JapaneseIllustrationKind;
  badge?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  tone?: Exclude<StatusTone, 'sky'>;
  dashed?: boolean;
  className?: string;
}

const ICON_WELL_CLASSES: Record<Exclude<StatusTone, 'sky'>, string> = {
  neutral: 'bg-muted text-muted-foreground border-border',
  indigo:
    'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)]',
  emerald:
    'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]',
  amber:
    'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]',
  rose:
    'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)]',
};

/**
 * Centered empty or completion state card with balanced Paper contrast and multilingual spacing.
 */
export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  icon,
  illustration,
  badge,
  title,
  description,
  action,
  secondaryAction,
  tone = 'neutral',
  dashed = false,
  className = '',
}) => {
  return (
    <PaperCard
      variant={dashed ? 'outline' : 'default'}
      padding="lg"
      radius="3xl"
      className={`text-center ${dashed ? 'bg-[var(--surface-subtle)]' : ''} ${className}`.trim()}
    >
      <div className="max-w-md mx-auto space-y-4">
        {illustration ? (
          <JapaneseIllustration kind={illustration} />
        ) : (
          icon && (
            <div
              className={`w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center ${ICON_WELL_CLASSES[tone]}`}
            >
              {icon}
            </div>
          )
        )}

        {badge && <div className="flex justify-center">{badge}</div>}

        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">{title}</h3>
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{description}</p>
          )}
        </div>

        {(action || secondaryAction) && (
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            {action}
            {secondaryAction}
          </div>
        )}
      </div>
    </PaperCard>
  );
};
