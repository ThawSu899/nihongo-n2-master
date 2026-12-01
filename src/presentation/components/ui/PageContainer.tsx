import React from 'react';

export type PageContainerSize = 'narrow' | 'standard' | 'wide' | 'full';
export type PageContainerSpacing = 'compact' | 'normal' | 'relaxed';

export interface PageContainerProps extends React.HTMLAttributes<HTMLElement> {
  /** Horizontal max-width preset. App shell controls outer bottom dock clearance. */
  size?: PageContainerSize;
  /** Vertical rhythm between top-level page sections. */
  spacing?: PageContainerSpacing;
  as?: 'div' | 'section' | 'article';
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<PageContainerSize, string> = {
  narrow: 'max-w-3xl',
  standard: 'max-w-5xl',
  wide: 'max-w-6xl',
  full: 'max-w-7xl',
};

const SPACING_CLASSES: Record<PageContainerSpacing, string> = {
  compact: 'space-y-4',
  normal: 'space-y-6',
  relaxed: 'space-y-8',
};

/**
 * Standard centered content wrapper for screens inside App's main viewport.
 * Intentionally omits bottom dock padding so App.tsx serves as the single safe-area source.
 */
export const PageContainer: React.FC<PageContainerProps> = ({
  size = 'wide',
  spacing = 'normal',
  as: Component = 'div',
  className = '',
  children,
  ...rest
}) => {
  return (
    <Component
      className={`w-full mx-auto ${SIZE_CLASSES[size]} ${SPACING_CLASSES[spacing]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
};
