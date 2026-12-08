import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

export interface NuanceWarningBannerProps {
  enteredSynonym: string;
  expectedTarget?: string;
  nuanceMessage?: string;
  nuanceMessageMy?: string;
  warningMessageEn?: string;
  warningMessageMy?: string;
  conjugationNote?: string;
  onRetry: () => void;
}

export const NuanceWarningBanner: React.FC<NuanceWarningBannerProps> = ({
  enteredSynonym,
  expectedTarget: _expectedTarget,
  nuanceMessage,
  nuanceMessageMy,
  warningMessageEn,
  warningMessageMy,
  conjugationNote,
  onRetry,
}) => {
  nuanceMessage = nuanceMessage || warningMessageEn || '';
  nuanceMessageMy = nuanceMessageMy || warningMessageMy;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: -6 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        x: [-5, 5, -4, 4, -2, 2, 0],
      }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-4 text-[var(--tone-amber-fg)] shadow-2xs flex flex-col sm:flex-row items-start gap-3 max-w-lg mx-auto select-none"
    >
      {/* Amber Warning Icon */}
      <div className="w-8 h-8 rounded-xl bg-card border border-[var(--tone-amber-border)] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
        <AlertTriangle className="w-4 h-4 text-[var(--tone-amber-fg)]" />
      </div>

      <div className="space-y-1.5 min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-xs text-[var(--tone-amber-fg)] font-myanmar tracking-wider leading-relaxed">
            သဒ္ဒါအသုံးအနှုန်း ခွဲခြားခြင်း
          </span>
          <StatusBadge tone="amber" size="xs" className="font-myanmar font-semibold">
            အမှတ်မလျှော့ပါ
          </StatusBadge>
        </div>

        <p className="text-xs text-foreground font-japanese leading-relaxed break-words">
          <span className="line-through text-muted-foreground mr-1.5 font-mono">{enteredSynonym}</span>
          <span className="text-[var(--tone-amber-fg)] font-bold font-myanmar leading-relaxed py-0.5">
            {nuanceMessageMy || nuanceMessage}
          </span>
        </p>

        {nuanceMessageMy && nuanceMessage && (
          <p className="text-[11px] text-muted-foreground leading-relaxed font-sans">
            {nuanceMessage}
          </p>
        )}

        {conjugationNote && (
          <div className="pt-0.5 text-[10px] text-muted-foreground font-mono">
            <span>接続: {conjugationNote}</span>
          </div>
        )}
      </div>

      {/* Try Again CTA */}
      <button
        type="button"
        onClick={onRetry}
        className="px-3 py-1.5 rounded-xl bg-card hover:bg-muted text-[var(--tone-amber-fg)] border border-[var(--tone-amber-border)] text-xs font-myanmar font-semibold transition active:scale-95 shrink-0 flex items-center gap-1.5 cursor-pointer self-end sm:self-center shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RefreshCw className="w-3 h-3" />
        <span>ပြန်လည်ကြိုးစားရန်</span>
      </button>
    </motion.div>
  );
};
