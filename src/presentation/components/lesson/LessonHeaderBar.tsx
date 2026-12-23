import React from 'react';
import {
  ArrowLeft,
  Star,
  FileText,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { LessonPack } from '../../../domain/models/types';
import { StatusBadge } from '../ui/StatusBadge';
import { STAGE_NAMES } from './lesson-stage-helpers';

interface LessonHeaderBarProps {
  pack: LessonPack;
  currentStage: number;
  isBookmarked: boolean;
  onExit: () => void;
  onToggleBookmark: () => void;
  onOpenNotes: () => void;
  onOpenN5Ref: () => void;
  onPrevStage: () => void;
  onNextStage: () => void;
}

export const LessonHeaderBar: React.FC<LessonHeaderBarProps> = React.memo(
  ({
    pack,
    currentStage,
    isBookmarked,
    onExit,
    onToggleBookmark,
    onOpenNotes,
    onOpenN5Ref,
    onPrevStage,
    onNextStage,
  }) => {
    return (
      <div className="flex flex-col gap-2.5 text-xs text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="lesson-player-exit-btn"
            onClick={onExit}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition py-1.5 px-2.5 -ml-1 rounded-xl hover:bg-muted cursor-pointer pointer-events-auto relative z-20 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="font-medium font-myanmar leading-[1.68] py-0.5">ထွက်မည် (Exit)</span>
          </button>

          {/* Desktop Inline Lesson Identity & Active Stage Summary */}
          <div className="hidden md:flex items-center gap-2.5 min-w-0 flex-1 justify-center">
            <StatusBadge tone="indigo" size="xs" className="font-mono font-bold uppercase shrink-0">
              {pack.level} • {pack.id}
            </StatusBadge>
            <span className="font-semibold text-[var(--tone-indigo-fg)] font-myanmar leading-[1.68] py-0.5 text-xs whitespace-nowrap shrink-0">
              အဆင့် {currentStage}/၁၅
            </span>
            <span className="text-foreground font-semibold text-sm font-myanmar leading-[1.68] py-0.5 line-clamp-1">{pack.title}</span>
            <span className="hidden lg:inline text-muted-foreground">•</span>
            <span className="hidden lg:inline text-muted-foreground text-xs font-myanmar leading-[1.68] py-0.5 line-clamp-1">
              {STAGE_NAMES[currentStage - 1]}
            </span>
          </div>

          {/* Right Toolbar: Bookmark, Notes, N5 Ref, Prev/Next Stage */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleBookmark}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isBookmarked
                  ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-semibold'
                  : 'bg-card hover:bg-muted border-border text-muted-foreground hover:text-foreground'
              }`}
              title={isBookmarked ? 'Bookmarked lesson (★)' : 'Bookmark lesson (☆)'}
            >
              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline font-mono">
                {isBookmarked ? '★ Saved' : '☆ Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenNotes}
              className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-xs font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="📝 ကိုယ်ပိုင်မှတ်စု (Personal Grammar & Vocab Notes)"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline leading-[1.68] py-0.5">📝 မှတ်စု</span>
            </button>

            <button
              type="button"
              onClick={onOpenN5Ref}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-xs font-medium transition cursor-pointer flex items-center gap-1.5 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Open N5 Reference Workbench (Counters, Expressions & Common Traps)"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">N5 Ref</span>
            </button>

            <button
              type="button"
              onClick={onPrevStage}
              disabled={currentStage === 1}
              className="p-1.5 rounded-lg bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Previous stage"
              aria-label="Previous stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextStage}
              disabled={currentStage === 15}
              className="p-1.5 rounded-lg bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Next stage"
              aria-label="Next stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile/Compact Lesson Identity Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:hidden pt-1 border-t border-border/60">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <StatusBadge tone="indigo" size="xs" className="font-mono font-bold uppercase shrink-0">
              {pack.level} • {pack.id}
            </StatusBadge>
            <span className="text-foreground font-semibold text-xs font-myanmar leading-[1.68] py-0.5 line-clamp-1">{pack.title}</span>
          </div>
          <span className="font-semibold text-[var(--tone-indigo-fg)] font-myanmar leading-[1.68] py-0.5 text-xs whitespace-nowrap shrink-0">
            အဆင့် {currentStage}/၁၅
          </span>
        </div>
      </div>
    );
  }
);
