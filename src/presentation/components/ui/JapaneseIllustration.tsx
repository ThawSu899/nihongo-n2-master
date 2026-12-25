import React from 'react';

export type JapaneseIllustrationKind = 'daruma' | 'fuji' | 'scroll';

export interface JapaneseIllustrationProps {
  kind: JapaneseIllustrationKind;
  className?: string;
}

/**
 * Lightweight duotone Japanese vector illustrations for empty and completion states.
 */
export const JapaneseIllustration: React.FC<JapaneseIllustrationProps> = ({
  kind,
  className = '',
}) => {
  if (kind === 'daruma') {
    return (
      <svg
        data-testid="japanese-illustration-daruma"
        viewBox="0 0 96 96"
        className={`w-20 h-20 mx-auto ${className}`.trim()}
        aria-hidden="true"
      >
        <circle cx="48" cy="50" r="36" fill="var(--tone-rose-bg)" stroke="var(--tone-rose-fg)" strokeWidth="2.5" />
        <ellipse cx="48" cy="40" rx="22" ry="15" fill="var(--card)" stroke="var(--tone-rose-fg)" strokeWidth="2" />
        <circle cx="39" cy="39" r="3.5" fill="var(--foreground)" />
        <circle cx="57" cy="39" r="3.5" fill="var(--foreground)" />
        <path d="M36 31 Q40 28 43 31" fill="none" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" />
        <path d="M53 31 Q56 28 60 31" fill="none" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 47 Q48 53 56 47" fill="none" stroke="var(--tone-rose-fg)" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M41 67 L55 67" stroke="var(--tone-amber-fg)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'fuji') {
    return (
      <svg
        data-testid="japanese-illustration-fuji"
        viewBox="0 0 96 96"
        className={`w-20 h-20 mx-auto ${className}`.trim()}
        aria-hidden="true"
      >
        <circle cx="68" cy="28" r="10" fill="var(--tone-rose-bg)" stroke="var(--tone-rose-fg)" strokeWidth="2" />
        <path
          d="M12 74 L38 30 L58 30 L84 74 Z"
          fill="var(--tone-sky-bg)"
          stroke="var(--tone-sky-fg)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M38 30 L58 30 L64 42 L55 38 L48 44 L41 38 L32 42 Z"
          fill="var(--card)"
          stroke="var(--tone-sky-fg)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      data-testid="japanese-illustration-scroll"
      viewBox="0 0 96 96"
      className={`w-20 h-20 mx-auto ${className}`.trim()}
      aria-hidden="true"
    >
      <rect
        x="24"
        y="20"
        width="48"
        height="56"
        rx="6"
        fill="var(--tone-indigo-bg)"
        stroke="var(--tone-indigo-fg)"
        strokeWidth="2.5"
      />
      <rect x="18" y="16" width="60" height="8" rx="4" fill="var(--tone-amber-bg)" stroke="var(--tone-amber-fg)" strokeWidth="2" />
      <rect x="18" y="72" width="60" height="8" rx="4" fill="var(--tone-amber-bg)" stroke="var(--tone-amber-fg)" strokeWidth="2" />
      <line x1="34" y1="36" x2="62" y2="36" stroke="var(--tone-indigo-fg)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="34" y1="48" x2="62" y2="48" stroke="var(--tone-indigo-fg)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="34" y1="60" x2="52" y2="60" stroke="var(--tone-indigo-fg)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};
