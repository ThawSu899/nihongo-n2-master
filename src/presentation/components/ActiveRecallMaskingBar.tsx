import React from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

export interface ActiveRecallMaskState {
  hideFurigana: boolean;
  hideBurmese: boolean;
  hideKanji: boolean;
}

export const ACTIVE_RECALL_MASK_STORAGE_KEY = 'nihongo_active_recall_mask';

export function loadSavedMaskState(): ActiveRecallMaskState {
  if (typeof globalThis.localStorage === 'undefined') {
    return { hideFurigana: false, hideBurmese: false, hideKanji: false };
  }
  try {
    const raw = globalThis.localStorage.getItem(ACTIVE_RECALL_MASK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        hideFurigana: Boolean(parsed.hideFurigana),
        hideBurmese: Boolean(parsed.hideBurmese),
        hideKanji: Boolean(parsed.hideKanji),
      };
    }
  } catch {
    // fallback
  }
  return { hideFurigana: false, hideBurmese: false, hideKanji: false };
}

export function saveMaskState(state: ActiveRecallMaskState): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(ACTIVE_RECALL_MASK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function cycleActiveRecallMask(current: ActiveRecallMaskState): ActiveRecallMaskState {
  // 1. None active -> Hide Furigana (forces Kanji reading recall)
  if (!current.hideFurigana && !current.hideBurmese && !current.hideKanji) {
    return { hideFurigana: true, hideBurmese: false, hideKanji: false };
  }
  // 2. Hide Furigana -> Hide Burmese (forces meaning recall)
  if (current.hideFurigana && !current.hideBurmese && !current.hideKanji) {
    return { hideFurigana: false, hideBurmese: true, hideKanji: false };
  }
  // 3. Hide Burmese -> Hide Kanji/Vocab (reverse recall)
  if (!current.hideFurigana && current.hideBurmese && !current.hideKanji) {
    return { hideFurigana: false, hideBurmese: false, hideKanji: true };
  }
  // 4. Hide Kanji -> Hide Furigana + Burmese
  if (!current.hideFurigana && !current.hideBurmese && current.hideKanji) {
    return { hideFurigana: true, hideBurmese: true, hideKanji: false };
  }
  // 5. Reset to all off
  return { hideFurigana: false, hideBurmese: false, hideKanji: false };
}

export interface ActiveRecallMaskingBarProps {
  maskState: ActiveRecallMaskState;
  onToggleFurigana: () => void;
  onToggleBurmese: () => void;
  onToggleKanji: () => void;
  onResetAll?: () => void;
  className?: string;
  sticky?: boolean;
}

export const ActiveRecallMaskingBar: React.FC<ActiveRecallMaskingBarProps> = ({
  maskState,
  onToggleFurigana,
  onToggleBurmese,
  onToggleKanji,
  onResetAll,
  className = '',
  sticky = true,
}) => {
  const isAnyMaskActive =
    maskState.hideFurigana || maskState.hideBurmese || maskState.hideKanji;

  return (
    <div
      className={`${
        sticky
          ? 'sticky top-[53px] z-10 bg-card md:bg-card/95 md:backdrop-blur-md'
          : 'bg-card'
      } border border-border rounded-2xl p-2.5 sm:p-3 shadow-2xs transition-colors ${className}`}
      role="region"
      aria-label="Active Recall Masking Bar"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Title & Status */}
        <div className="flex items-center gap-2">
          <span className="text-base select-none" aria-hidden="true">🧠</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-foreground font-myanmar leading-relaxed">
              Active Recall Masking
            </span>
            <span className="text-[11px] text-muted-foreground font-myanmar hidden md:inline leading-relaxed">
              (အလွတ်ပြန်လည်မှတ်မိခြင်း အကူ)
            </span>
          </div>

          {isAnyMaskActive && (
            <StatusBadge tone="amber" size="xs" className="font-mono font-semibold">
              Active
            </StatusBadge>
          )}
        </div>

        {/* Toggle Chips */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Chip (a): Hide Furigana */}
          <button
            type="button"
            onClick={onToggleFurigana}
            aria-pressed={maskState.hideFurigana}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              maskState.hideFurigana
                ? 'bg-destructive text-destructive-foreground border-destructive shadow-2xs font-semibold'
                : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
            }`}
            title="Hide Furigana (ဖူရီဂါနာ ဖျောက်) — Forces Kanji reading recall"
          >
            {maskState.hideFurigana ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            )}
            <span>Hide Furigana (ဖူရီဂါနာ ဖျောက်)</span>
          </button>

          {/* Chip (b): Hide Burmese */}
          <button
            type="button"
            onClick={onToggleBurmese}
            aria-pressed={maskState.hideBurmese}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              maskState.hideBurmese
                ? 'bg-success text-success-foreground border-success shadow-2xs font-semibold'
                : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
            }`}
            title="Hide Burmese (မြန်မာအဓိပ္ပာယ် ဖျောက်) — Forces meaning recall; tap blurred text to reveal"
          >
            {maskState.hideBurmese ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            )}
            <span>Hide Burmese (မြန်မာအဓိပ္ပာယ် ဖျောက်)</span>
          </button>

          {/* Chip (c): Hide Kanji/Vocab */}
          <button
            type="button"
            onClick={onToggleKanji}
            aria-pressed={maskState.hideKanji}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              maskState.hideKanji
                ? 'bg-primary text-primary-foreground border-primary shadow-2xs font-semibold'
                : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
            }`}
            title="Hide Kanji/Vocab (ဂျပန်စာလုံး ဖျောက်) — Reverse recall from Burmese to Japanese production"
          >
            {maskState.hideKanji ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            )}
            <span>Hide Kanji/Vocab (ဂျပန်စာလုံး ဖျောက်)</span>
          </button>

          {/* Reset button when any active */}
          {isAnyMaskActive && onResetAll && (
            <button
              type="button"
              onClick={onResetAll}
              className="p-1.5 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="အကုန်ပြန်ဖွင့်မည် (Reset all masks)"
              aria-label="Reset all masks"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Shortcut Legend */}
          <div className="hidden lg:flex items-center gap-1 pl-1 text-[11px] font-mono text-muted-foreground">
            <span>Cycle:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-bold text-foreground">
              M
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );
};
