import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { logger } from '../../utils/logger';
import {
  FileText,
  Search,
  Star,
  Sparkles,
  BookOpen,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Volume2,
  Copy,
  Check,
  X,
  Download,
  Printer,
  Headphones,
} from 'lucide-react';
import { NotebookLmBridgeModal } from './NotebookLmBridgeModal';
import { buildNotesHubSourceMarkdown } from '../../services/notebooklm-bridge';
import { db, AINoteRecord } from '../../data/db/dexie-db';
import {
  getUserNotes,
  setLessonBookmark,
  setLessonNoteText,
  UserLessonNote,
} from '../../domain/notes/lesson-notes';
import { NOTE_QUICK_TAGS } from '../../services/note-tags';
import { ModalShell } from './ui/ModalShell';
import { SegmentedControl } from './ui/SegmentedControl';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { Button } from './ui/Button';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';

export type NotesHubFilterTab = 'all' | 'ai' | 'lessons';

export function formatNotesHubMarkdown(
  aiNotes: AINoteRecord[],
  lessonNotes: UserLessonNote[]
): string {
  const lines: string[] = [
    '# Nihongo N2 Master — Personal Study & AI Notes',
    `Exported: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];

  if (lessonNotes.length > 0) {
    lines.push(`## Lesson Notes & Bookmarks (${lessonNotes.length})`, '');
    for (const ln of lessonNotes) {
      lines.push(
        `### ${ln.lessonId.toUpperCase()}${ln.bookmarked ? ' ★ Bookmarked' : ''}`,
        ln.notes?.trim() ? ln.notes.trim() : '_Bookmarked lesson (no note text)_',
        ''
      );
    }
  }

  if (aiNotes.length > 0) {
    lines.push(`## AI Tutor Saved Notes (${aiNotes.length})`, '');
    for (const an of aiNotes) {
      lines.push(`### ${an.topic} [${an.status === 'reviewed' ? 'Reviewed' : 'AI Draft'}]`);
      if (an.prompt) lines.push(`> **Q:** ${an.prompt}`, '');
      lines.push(an.response, '');
    }
  }

  return lines.join('\n');
}

export interface NotesHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLesson?: (lessonId: string) => void;
  initialTab?: NotesHubFilterTab;
}

export const NotesHubModal: React.FC<NotesHubModalProps> = ({
  isOpen,
  onClose,
  onOpenLesson,
  initialTab = 'all',
}) => {
  const feedback = useUIFeedbackOptional();
  const [activeTab, setActiveTab] = useState<NotesHubFilterTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [aiNotes, setAiNotes] = useState<AINoteRecord[]>([]);
  const [lessonNotes, setLessonNotes] = useState<UserLessonNote[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);
  const [pendingDeleteConfirm, setPendingDeleteConfirm] = useState<{
    type: 'ai' | 'lesson';
    id: string;
    message: string;
  } | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadAllNotes = useCallback(async () => {
    setLoading(true);
    try {
      const savedAi = await db.ai_notes.toArray();
      savedAi.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      const rawUserMap = getUserNotes();
      const nonEmptyLessons = Object.values(rawUserMap)
        .filter((item) => Boolean(item.bookmarked) || Boolean(item.notes && item.notes.trim()))
        .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

      setAiNotes(savedAi);
      setLessonNotes(nonEmptyLessons);
    } catch (err) {
      logger.warn('NotesHubModal', 'Failed to load notes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;

    setLoading(true);
    (async () => {
      try {
        const savedAi = await db.ai_notes.toArray();
        savedAi.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

        const rawUserMap = getUserNotes();
        const nonEmptyLessons = Object.values(rawUserMap)
          .filter((item) => Boolean(item.bookmarked) || Boolean(item.notes && item.notes.trim()))
          .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

        if (!isCancelled) {
          setAiNotes(savedAi);
          setLessonNotes(nonEmptyLessons);
        }
      } catch (err) {
        logger.warn('NotesHubModal', 'Load failed:', err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    })();

    return () => {
      isCancelled = true;
      if (copiedTimerRef.current) {
        clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen]);

  const queryLower = searchQuery.trim().toLowerCase();
  const activeTagLower = selectedTag?.toLowerCase() ?? null;

  const filteredAiNotes = useMemo(() => {
    if (activeTab === 'lessons') return [];
    return aiNotes.filter((n) => {
      const textMatch =
        !queryLower ||
        n.topic.toLowerCase().includes(queryLower) ||
        n.prompt.toLowerCase().includes(queryLower) ||
        n.response.toLowerCase().includes(queryLower);
      const tagMatch =
        !activeTagLower ||
        `${n.topic} ${n.prompt} ${n.response}`.toLowerCase().includes(activeTagLower);
      return textMatch && tagMatch;
    });
  }, [aiNotes, activeTab, queryLower, activeTagLower]);

  const filteredLessonNotes = useMemo(() => {
    if (activeTab === 'ai') return [];
    return lessonNotes.filter((n) => {
      const textMatch =
        !queryLower ||
        n.lessonId.toLowerCase().includes(queryLower) ||
        (n.notes || '').toLowerCase().includes(queryLower);
      const tagMatch =
        !activeTagLower || (n.notes || '').toLowerCase().includes(activeTagLower);
      return textMatch && tagMatch;
    });
  }, [lessonNotes, activeTab, queryLower, activeTagLower]);

  const handleToggleAiReviewed = async (note: AINoteRecord) => {
    const nextStatus: AINoteRecord['status'] =
      note.status === 'reviewed' ? 'ai_draft' : 'reviewed';
    try {
      await db.ai_notes.update(note.id, { status: nextStatus });
      setAiNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, status: nextStatus } : n))
      );
      feedback?.showToast(
        nextStatus === 'reviewed' ? 'Marked as reviewed' : 'Moved back to draft',
        'success'
      );
    } catch (err) {
      logger.warn('NotesHubModal', 'Failed to update AI note:', err);
    }
  };

  const performDeleteAiNote = async (noteId: string) => {
    await db.ai_notes.delete(noteId);
    setAiNotes((prev) => prev.filter((n) => n.id !== noteId));
    feedback?.showToast('AI မှတ်စုကို ဖျက်ပြီးပါပြီ။', 'info');
  };

  const handleDeleteAiNote = async (noteId: string) => {
    const promptText = 'ဒီ AI မှတ်စုကို ဖျက်လိုပါသလား။ (Delete AI note?)';
    if (!feedback) {
      setPendingDeleteConfirm({ type: 'ai', id: noteId, message: promptText });
      return;
    }
    const confirmed = await feedback.confirmAction({
      title: 'Delete AI Note',
      message: promptText,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!confirmed) return;
    await performDeleteAiNote(noteId);
  };

  const performDeleteLessonNote = async (lessonId: string) => {
    setLessonNoteText(lessonId, '');
    setLessonBookmark(lessonId, false);
    await loadAllNotes();
    feedback?.showToast('သင်ခန်းစာ မှတ်စုကို ရှင်းလင်းပြီးပါပြီ။', 'info');
  };

  const handleDeleteLessonNote = async (lessonId: string) => {
    const promptText = `${lessonId.toUpperCase()} မှတ်စုနှင့် bookmark ကို ဖျက်လိုပါသလား။`;
    if (!feedback) {
      setPendingDeleteConfirm({ type: 'lesson', id: lessonId, message: promptText });
      return;
    }
    const confirmed = await feedback.confirmAction({
      title: 'Clear Lesson Note',
      message: promptText,
      confirmLabel: 'Clear',
      destructive: true,
    });
    if (!confirmed) return;
    await performDeleteLessonNote(lessonId);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        if (copiedTimerRef.current) {
          clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = setTimeout(() => {
          setCopiedKey(null);
          copiedTimerRef.current = null;
        }, 1800);
        feedback?.showToast('Copied to clipboard', 'success');
      }
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[*#`_>]/g, ' ').slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.92;
    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(e.error));
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const totalMatches = filteredAiNotes.length + filteredLessonNotes.length;

  const handleExportMarkdown = () => {
    const md = formatNotesHubMarkdown(aiNotes, lessonNotes);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-notes-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    feedback?.showToast('Notes exported as Markdown (.md)!', 'success');
  };

  const handlePrintNotes = () => {
    if (typeof window === 'undefined') return;
    const md = formatNotesHubMarkdown(aiNotes, lessonNotes);
    const printWin = window.open?.('', '_blank', 'width=800,height=700');
    if (printWin) {
      const escaped = md
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      printWin.document.write(
        `<!doctype html><html><head><title>Nihongo N2 Master Study Notes</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;line-height:1.65;color:#1c1917}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><pre>${escaped}</pre></body></html>`
      );
      printWin.document.close();
      printWin.focus();
      printWin.print();
    } else if (typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <>
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title="Notes & Bookmarks Hub · ကိုယ်ပိုင်မှတ်စု စုစည်းမှု"
      subtitle="သင်ခန်းစာ မှတ်စုများ၊ Bookmark များနှင့် AI Tutor မှ သိမ်းဆည်းထားသော ရှင်းလင်းချက်များ"
      icon={<FileText className="w-5 h-5 text-[var(--tone-indigo-fg)]" />}
      bodyClassName="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[75vh]"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              data-testid="notes-hub-export-md-btn"
              type="button"
              variant="secondary"
              size="sm"
              disabled={aiNotes.length + lessonNotes.length === 0}
              onClick={handleExportMarkdown}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export .md
            </Button>
            <Button
              data-testid="notes-hub-print-btn"
              type="button"
              variant="secondary"
              size="sm"
              disabled={aiNotes.length + lessonNotes.length === 0}
              onClick={handlePrintNotes}
              leftIcon={<Printer className="w-3.5 h-3.5" />}
            >
              Print Study Sheet
            </Button>
            <Button
              data-testid="notes-hub-notebooklm-btn"
              type="button"
              variant="tint-indigo"
              size="sm"
              disabled={aiNotes.length + lessonNotes.length === 0}
              onClick={() => setIsNotebookLmOpen(true)}
              leftIcon={<Headphones className="w-3.5 h-3.5" />}
            >
              NotebookLM
            </Button>
          </div>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {/* Controls Row */}
      {pendingDeleteConfirm && (
        <div
          data-testid="notes-hub-inline-confirm"
          role="alertdialog"
          aria-live="assertive"
          className="p-3 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
        >
          <span className="text-xs font-myanmar leading-[1.68] py-0.5 text-[var(--tone-rose-fg)] font-semibold">
            {pendingDeleteConfirm.message}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => setPendingDeleteConfirm(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="xs"
              onClick={async () => {
                const target = pendingDeleteConfirm;
                setPendingDeleteConfirm(null);
                if (target.type === 'ai') {
                  await performDeleteAiNote(target.id);
                } else {
                  await performDeleteLessonNote(target.id);
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div data-testid="notes-hub-tabs">
          <SegmentedControl<NotesHubFilterTab>
            ariaLabel="Notes filter tabs"
            variant="primary"
            size="sm"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              {
                value: 'all',
                label: `All (${aiNotes.length + lessonNotes.length})`,
              },
              {
                value: 'ai',
                label: `AI Notes (${aiNotes.length})`,
                icon: <Sparkles className="w-3 h-3" />,
              },
              {
                value: 'lessons',
                label: `Lessons (${lessonNotes.length})`,
                icon: <BookOpen className="w-3 h-3" />,
              },
            ]}
          />
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5 pointer-events-none" />
          <input
            data-testid="notes-hub-search"
            type="text"
            aria-label="Search saved lesson notes"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, topics, lesson ID..."
            className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear notes search"
              className="absolute right-2 top-2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Tag Filters */}
      <div
        data-testid="notes-hub-tag-filters"
        className="flex flex-wrap items-center gap-1.5"
      >
        <span className="text-[11px] font-mono text-muted-foreground mr-1">Tags:</span>
        {NOTE_QUICK_TAGS.map((tag) => {
          const isSelected = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(isSelected ? null : tag)}
              className={`px-2 py-0.5 rounded-full border text-[11px] font-mono transition cursor-pointer ${
                isSelected
                  ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-semibold'
                  : 'bg-[var(--surface-subtle)] border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Loading / Empty */}
      {loading && (
        <div className="py-10 text-center text-xs text-muted-foreground font-mono">
          Loading saved notes...
        </div>
      )}

      {!loading && totalMatches === 0 && (
        <EmptyStateCard
          illustration="scroll"
          icon={<FileText className="w-6 h-6" />}
          title="သိမ်းဆည်းထားသော မှတ်စု မရှိသေးပါ (No Saved Notes)"
          description="AI Tutor အဖြေများတွင် Save to Notes နှိပ်၍လည်းကောင်း၊ သင်ခန်းစာတွင်း မှတ်စုများရေး၍လည်းကောင်း ဤနေရာတွင် စုစည်းကြည့်ရှုနိုင်ပါသည်။"
        />
      )}

      {/* Lesson Notes & Bookmarks */}
      {!loading && filteredLessonNotes.length > 0 && (
        <div className="space-y-2.5" data-testid="notes-hub-lessons-section">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[var(--tone-amber-fg)]" />
            Lesson Notes &amp; Bookmarks ({filteredLessonNotes.length})
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            {filteredLessonNotes.map((item) => (
              <PaperCard key={item.lessonId} variant="subtle" padding="sm" className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                      {item.lessonId.toUpperCase()}
                    </StatusBadge>
                    {item.bookmarked && (
                      <StatusBadge tone="amber" size="xs" icon={<Star className="w-3 h-3 fill-current" />}>
                        Bookmarked
                      </StatusBadge>
                    )}
                    {item.updatedAt && (
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onOpenLesson && (
                      <Button
                        type="button"
                        variant="tint-indigo"
                        size="xs"
                        onClick={() => {
                          onClose();
                          onOpenLesson(item.lessonId);
                        }}
                        rightIcon={<ExternalLink className="w-3 h-3" />}
                      >
                        Open Lesson
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDeleteLessonNote(item.lessonId)}
                      aria-label={`Delete note for ${item.lessonId}`}
                      className="text-muted-foreground hover:text-[var(--tone-rose-fg)] px-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {item.notes && item.notes.trim() ? (
                  <p className="text-xs sm:text-sm text-foreground font-myanmar leading-[1.68] py-0.5 whitespace-pre-wrap">
                    {item.notes}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Bookmarked lesson (no note text yet)
                  </p>
                )}
              </PaperCard>
            ))}
          </div>
        </div>
      )}

      {/* AI Saved Notes */}
      {!loading && filteredAiNotes.length > 0 && (
        <div className="space-y-2.5" data-testid="notes-hub-ai-section">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />
            AI Tutor Saved Notes ({filteredAiNotes.length})
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            {filteredAiNotes.map((note) => (
              <PaperCard key={note.id} variant="subtle" padding="sm" className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <StatusBadge
                      tone={note.status === 'reviewed' ? 'emerald' : 'indigo'}
                      size="xs"
                      className="font-mono"
                    >
                      {note.status === 'reviewed' ? 'Reviewed' : 'AI Draft'}
                    </StatusBadge>
                    <span className="text-xs font-semibold text-foreground truncate">
                      {note.topic}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleSpeak(note.response)}
                      aria-label="Speak AI note"
                      className="px-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleCopyText(note.id, note.response)}
                      aria-label="Copy AI note"
                      className="px-1.5"
                    >
                      {copiedKey === note.id ? (
                        <Check className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="xs"
                      onClick={() => handleToggleAiReviewed(note)}
                      leftIcon={<CheckCircle2 className="w-3 h-3" />}
                    >
                      {note.status === 'reviewed' ? 'Reviewed' : 'Mark Reviewed'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDeleteAiNote(note.id)}
                      aria-label={`Delete AI note ${note.id}`}
                      className="text-muted-foreground hover:text-[var(--tone-rose-fg)] px-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {note.prompt && (
                  <p className="text-[11px] font-mono text-muted-foreground bg-card px-2.5 py-1.5 rounded-lg border border-border">
                    Q: {note.prompt}
                  </p>
                )}

                <p className="text-xs sm:text-sm text-foreground font-myanmar leading-[1.68] py-0.5 whitespace-pre-wrap">
                  {note.response}
                </p>
              </PaperCard>
            ))}
          </div>
        </div>
      )}
    </ModalShell>
    <NotebookLmBridgeModal
      isOpen={isNotebookLmOpen}
      onClose={() => setIsNotebookLmOpen(false)}
      customSource={{
        title: `Personal Notes & Bookmarks (${aiNotes.length + lessonNotes.length})`,
        level: 'N2',
        filename: 'nihongo-notes-notebooklm.md',
        markdown: buildNotesHubSourceMarkdown(formatNotesHubMarkdown(aiNotes, lessonNotes)),
        defaultMode: 'deep',
      }}
    />
    </>
  );
};
