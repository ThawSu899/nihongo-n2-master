import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { X, Star, Save, Trash2, Check, FileText } from 'lucide-react';
import { Button } from './ui/Button';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import {
  getLessonNote,
  setLessonNoteText,
  toggleLessonBookmark,
} from '../../domain/notes/lesson-notes';
import { NOTE_QUICK_TAGS, appendNoteTag } from '../../services/note-tags';

export interface LessonNotesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId: string;
  lessonTitle: string;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onNotesUpdated?: (notes: string) => void;
}

export const LessonNotesDrawer: React.FC<LessonNotesDrawerProps> = ({
  isOpen,
  onClose,
  lessonId,
  lessonTitle,
  isBookmarked: externalIsBookmarked,
  onToggleBookmark: externalOnToggleBookmark,
  onNotesUpdated,
}) => {
  const feedback = useUIFeedbackOptional();
  const [notes, setNotes] = useState<string>('');
  const [saved, setSaved] = useState<boolean>(false);
  const [internalBookmarked, setInternalBookmarked] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, []);

  // Sync state when drawer opens or lesson changes
  useEffect(() => {
    if (isOpen && lessonId) {
      const data = getLessonNote(lessonId);
      setNotes(data.notes || '');
      setInternalBookmarked(Boolean(data.bookmarked));
      setSaved(false);
    }
  }, [isOpen, lessonId]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const bookmarked =
    externalIsBookmarked !== undefined ? externalIsBookmarked : internalBookmarked;

  const handleToggleStar = () => {
    if (externalOnToggleBookmark) {
      externalOnToggleBookmark();
    } else {
      const updated = toggleLessonBookmark(lessonId);
      setInternalBookmarked(Boolean(updated.bookmarked));
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNotes(val);
    setSaved(false);
    // Auto-save on edit
    setLessonNoteText(lessonId, val);
    onNotesUpdated?.(val);
  };

  const handleSaveExplicit = () => {
    setLessonNoteText(lessonId, notes);
    onNotesUpdated?.(notes);
    setSaved(true);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      setSaved(false);
      saveTimerRef.current = null;
    }, 2000);
  };

  const handleClear = async () => {
    const promptText = 'မှတ်စုအားလုံးကို ဖျက်မည်မှာ သေချာပါသလား? (Clear all notes?)';
    const confirmed = feedback
      ? await feedback.confirmAction({
          title: 'မှတ်စုအားလုံး ဖျက်မည်',
          message: promptText,
          confirmLabel: 'ဖျက်မည် (Clear)',
          destructive: true,
        })
      : true;
    if (confirmed) {
      setNotes('');
      setLessonNoteText(lessonId, '');
      onNotesUpdated?.('');
      feedback?.showToast('မှတ်စုများကို ရှင်းလင်းပြီးပါပြီ။', 'info');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
          />

          {/* Slide-over Drawer */}
          <m.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[460px] bg-card border-l border-border shadow-2xl flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Personal Lesson Notes"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between gap-3 bg-[var(--surface-subtle)]">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-[var(--tone-indigo-fg)] shrink-0" />
                  <h3 className="text-sm font-bold text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                    📝 ကိုယ်ပိုင်မှတ်စု (Personal Notes)
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground font-mono truncate">
                  {lessonTitle || lessonId}
                </p>
              </div>

              <div className="flex items-center space-x-1.5 shrink-0">
                {/* Bookmark Toggle */}
                <Button
                  type="button"
                  variant={bookmarked ? 'tint-amber' : 'secondary'}
                  size="xs"
                  onClick={handleToggleStar}
                  title={bookmarked ? 'Remove Bookmark (★)' : 'Add Bookmark (★)'}
                  aria-label={bookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
                  className="px-2"
                >
                  <Star
                    className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`}
                  />
                </Button>

                {/* Close Button */}
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={onClose}
                  title="Close notes drawer"
                  aria-label="Close notes drawer"
                  className="px-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Note Editor Body */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col space-y-3 overflow-y-auto">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-myanmar py-0.5">
                <span>သဒ္ဒါစည်းမျဉ်းများနှင့် ဝေါဟာရ မှတ်စုများ ရေးရန်:</span>
                <span className="font-mono text-[11px]">{notes.length} စာလုံး</span>
              </div>

              {/* Quick Tags Strip */}
              <div data-testid="lesson-notes-quick-tags" className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Tags:</span>
                {NOTE_QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const next = appendNoteTag(notes, tag);
                      setNotes(next);
                      setLessonNoteText(lessonId, next);
                      onNotesUpdated?.(next);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--tone-indigo-bg)] hover:text-[var(--tone-indigo-fg)] border border-border text-[11px] font-mono cursor-pointer transition"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <textarea
                ref={textareaRef}
                aria-label="Personal lesson notes"
                value={notes}
                onChange={handleNotesChange}
                onKeyDown={(e) => {
                  // Stop all keyboard events from leaking to global quiz listeners
                  e.stopPropagation();
                }}
                placeholder="ဤသင်ခန်းစာအတွက် ကိုယ်ပိုင်မှတ်စု၊ သဒ္ဒါအသုံးအနှုန်းများနှင့် အလွတ်ကျက် အကူအညီများကို စိတ်ကြိုက်ရေးသားပါ...&#10;&#10;ဥပမာ -&#10;• 〜てから နှင့် 〜たあとで ကွာခြားချက်&#10;• ခက်ခဲသော စာလုံး: 準備 (じゅんび)&#10;• ဆရာ့ရှင်းပြချက် မှတ်စု"
                className="flex-1 w-full p-4 rounded-2xl bg-[var(--surface-subtle)] border border-border focus:border-primary focus:bg-card text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition resize-none font-myanmar leading-relaxed"
              />
            </div>

            {/* Footer Toolbar */}
            <div className="p-3.5 sm:p-4 border-t border-border bg-[var(--surface-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center space-x-1.5 text-xs text-muted-foreground font-myanmar py-0.5">
                {saved ? (
                  <span className="text-[var(--tone-emerald-fg)] flex items-center gap-1 font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    သိမ်းဆည်းပြီးပါပြီ
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Auto-saved to cloud sync
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {notes && (
                  <Button
                    type="button"
                    variant="tint-rose"
                    size="sm"
                    onClick={handleClear}
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    title="Clear note text"
                  >
                    <span className="font-myanmar py-0.5">ဖျက်မည်</span>
                  </Button>
                )}

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveExplicit}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  <span className="font-myanmar py-0.5">သိမ်းမည်</span>
                </Button>
              </div>
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
};
