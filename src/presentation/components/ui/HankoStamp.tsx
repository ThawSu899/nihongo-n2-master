import React from 'react';
import { motion } from 'framer-motion';

export interface HankoStampProps {
  label: string;
  subLabel?: string;
  className?: string;
}

/**
 * Animated Japanese vermilion seal stamp using GPU-only scale/opacity/rotate transforms.
 */
export const HankoStamp: React.FC<HankoStampProps> = ({
  label,
  subLabel,
  className = '',
}) => {
  const hasDomEvents =
    typeof window !== 'undefined' && typeof window.addEventListener === 'function';

  const sealContent = (
    <>
      <span className="font-japanese-serif font-bold text-xl leading-none tracking-tight">
        {label}
      </span>
      {subLabel && (
        <span className="font-japanese-serif text-[10px] font-bold leading-tight mt-0.5">
          {subLabel}
        </span>
      )}
    </>
  );

  const classes =
    `hanko-stamp inline-flex flex-col items-center justify-center w-16 h-16 rounded-full border-2 border-rose-600 text-rose-600 dark:border-rose-400 dark:text-rose-400 bg-rose-50/75 dark:bg-rose-950/40 select-none shadow-xs ${className}`.trim();

  if (!hasDomEvents) {
    return (
      <div data-testid="hanko-stamp-badge" className={classes}>
        {sealContent}
      </div>
    );
  }

  return (
    <motion.div
      data-testid="hanko-stamp-badge"
      initial={{ opacity: 0, scale: 1.45, rotate: -14 }}
      animate={{ opacity: 1, scale: 1, rotate: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className={classes}
    >
      {sealContent}
    </motion.div>
  );
};
