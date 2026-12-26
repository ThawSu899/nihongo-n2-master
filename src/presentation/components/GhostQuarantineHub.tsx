import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Clock,
  Sparkles,
  ShieldCheck,
  Play,
  CheckCircle2,
  AlertOctagon,
  Trash2,
  Headphones,
} from 'lucide-react';
import { GhostCardRecord } from '../../domain/models/types';
import { GhostScheduler, GHOST_STAGE_INTERVALS_HOURS } from '../../domain/srs/ghost-scheduler';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';
import { NotebookLmBridgeModal } from './NotebookLmBridgeModal';
import { buildAutoFocusNote, buildGhostClinicMarkdown } from '../../services/notebooklm-bridge';

export interface GhostQuarantineHubProps {
  onStartGhostReview?: (ghost: GhostCardRecord) => void;
  onRefreshParentQueue?: () => void;
}

export const GhostQuarantineHub: React.FC<GhostQuarantineHubProps> = ({
  onStartGhostReview,
  onRefreshParentQueue,
}) => {
  const [ghosts, setGhosts] = useState<GhostCardRecord[]>([]);
  const [conqueredCount, setConqueredCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current) {
        clearTimeout(actionTimerRef.current);
        actionTimerRef.current = null;
      }
    };
  }, []);

  const loadGhostData = async () => {
    setLoading(true);
    try {
      const active = await GhostScheduler.getActiveGhosts();
      const conquered = await GhostScheduler.getConqueredCount();
      // Sort: due first, then stage descending
      active.sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
      setGhosts(active);
      setConqueredCount(conquered);
    } catch (e) {
      console.error('Failed to load ghost cards', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGhostData();
  }, []);

  const handleExorcise = async (ghostId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await GhostScheduler.exorciseGhost(ghostId);
    setActionMessage('Ghost exorcised and conquered!');
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionTimerRef.current = setTimeout(() => {
      setActionMessage(null);
      actionTimerRef.current = null;
    }, 3000);
    await loadGhostData();
    if (onRefreshParentQueue) onRefreshParentQueue();
  };

  const handleDelete = async (ghostId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await GhostScheduler.deleteGhost(ghostId);
    setActionMessage('Ghost dismissed from quarantine.');
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionTimerRef.current = setTimeout(() => {
      setActionMessage(null);
      actionTimerRef.current = null;
    }, 3000);
    await loadGhostData();
    if (onRefreshParentQueue) onRefreshParentQueue();
  };

  const formatDue = (isoString: string) => {
    const dueTime = new Date(isoString).getTime();
    const now = Date.now();
    const diffMs = dueTime - now;

    if (diffMs <= 0) {
      return { text: 'Ready for Review', isReady: true };
    }
    const diffHours = Math.floor(diffMs / (3600 * 1000));
    const diffMinutes = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));

    if (diffHours === 0) {
      return { text: `Due in ${diffMinutes}m`, isReady: false };
    }
    return { text: `Due in ${diffHours}h ${diffMinutes}m`, isReady: false };
  };

  if (loading) {
    return (
      <LoadingState
        size="lg"
        tone="rose"
        className="py-12"
        label="Loading Ghost Quarantine..."
        labelClassName="text-xs text-muted-foreground font-mono"
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Quarantine Header Banner */}
      <PaperCard variant="default" radius="3xl" padding="md" accent="rose">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex items-center justify-center text-[var(--tone-rose-fg)] shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-foreground tracking-tight">Ghost Review Quarantine</h3>
                <StatusBadge tone="rose" size="xs" uppercase className="font-mono font-bold">
                  Leech Isolation
                </StatusBadge>
              </div>
              <p className="text-xs text-muted-foreground mt-1 max-w-xl leading-relaxed">
                Persistent leeches (&ge; 3 lapses) isolated into an accelerated 4-stage micro-schedule (4h &rarr; 8h &rarr; 24h &rarr; 48h) with rotated context sentences.
              </p>
            </div>
          </div>

          {/* Quick Counter Pills */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-border text-center">
              <span className="block text-xl font-bold font-mono text-[var(--tone-rose-fg)] leading-none tabular-nums">
                {ghosts.length}
              </span>
              <span className="text-[10px] uppercase font-mono text-muted-foreground tracking-wider">Active</span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-border text-center">
              <span className="block text-xl font-bold font-mono text-[var(--tone-emerald-fg)] leading-none tabular-nums">
                {conqueredCount}
              </span>
              <span className="text-[10px] uppercase font-mono text-muted-foreground tracking-wider">Conquered</span>
            </div>
            {ghosts.length > 0 && (
              <button
                type="button"
                data-testid="ghost-notebooklm-btn"
                onClick={() => setIsNotebookLmOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] hover:brightness-95 cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>NotebookLM</span>
              </button>
            )}
          </div>
        </div>

        {/* Action toast message */}
        <AnimatePresence>
          {actionMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 px-3.5 py-2 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-xs font-mono flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{actionMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </PaperCard>

      {/* Ghost List */}
      {ghosts.length === 0 ? (
        <EmptyStateCard
          dashed
          tone="emerald"
          icon={<ShieldCheck className="w-6 h-6" />}
          title="Quarantine Clean"
          description="No active ghost cards in quarantine. Difficult cards that accumulate 3 or more lapses will automatically spawn here for targeted micro-reviews."
        />
      ) : (
        <div className="space-y-3.5">
          {ghosts.map((ghost) => {
            const dueInfo = formatDue(ghost.due);
            return (
              <PaperCard
                key={ghost.id}
                variant="default"
                radius="2xl"
                padding="md"
                accent={dueInfo.isReady ? 'rose' : 'none'}
                className={`transition-colors hover:border-[var(--border-strong)] ${
                  dueInfo.isReady ? 'border-[var(--tone-rose-border)]' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left: Sentence & Pattern */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] font-japanese font-bold text-xs tracking-wide">
                        {ghost.clozeTarget}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">
                        Grammar: {ghost.grammarId}
                      </span>
                      {dueInfo.isReady ? (
                        <StatusBadge
                          tone="rose"
                          size="xs"
                          pulse
                          icon={<AlertOctagon className="w-3 h-3" />}
                          className="font-mono font-bold"
                        >
                          Ready Now
                        </StatusBadge>
                      ) : (
                        <StatusBadge
                          tone="neutral"
                          size="xs"
                          icon={<Clock className="w-3 h-3" />}
                          className="font-mono"
                        >
                          {dueInfo.text}
                        </StatusBadge>
                      )}
                    </div>

                    {/* Cloze Sentence Context */}
                    <div className="font-japanese text-base font-semibold text-foreground tracking-wide leading-relaxed break-words">
                      {ghost.clozeSentence}
                    </div>

                    {/* Nuance Explanations */}
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                      {ghost.nuanceExplanationEn}
                    </p>
                    {ghost.nuanceExplanationMy && (
                      <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">
                        {ghost.nuanceExplanationMy}
                      </p>
                    )}
                  </div>

                  {/* Right: 4-Stage Micro-Interval Timeline & Actions */}
                  <div className="flex flex-col items-start md:items-end justify-between gap-3 shrink-0">
                    {/* Stage Timeline */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {([1, 2, 3, 4] as const).map((s) => {
                        const isCurrent = ghost.stage === s;
                        const isPassed = ghost.stage > s;
                        const intervalHours = GHOST_STAGE_INTERVALS_HOURS[s];
                        return (
                          <div
                            key={s}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1 transition ${
                              isPassed
                                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                                : isCurrent
                                ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] ring-1 ring-destructive/40'
                                : 'bg-muted border-border text-muted-foreground'
                            }`}
                            title={`Stage ${s}: +${intervalHours}h`}
                          >
                            <span>S{s}</span>
                            <span className="text-[10px] font-normal opacity-80">
                              {intervalHours}h
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Interactive Action Buttons */}
                    <div className="flex items-center gap-2">
                      {onStartGhostReview && (
                        <button
                          type="button"
                          onClick={() => onStartGhostReview(ghost)}
                          className="px-3 py-1.5 rounded-xl bg-destructive hover:brightness-95 text-destructive-foreground text-xs font-semibold font-mono flex items-center gap-1.5 transition active:scale-95 shadow-2xs cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Drill Cloze</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => handleExorcise(ghost.id, e)}
                        className="px-2.5 py-1.5 rounded-xl bg-card hover:bg-[var(--tone-emerald-bg)] text-muted-foreground hover:text-[var(--tone-emerald-fg)] border border-border hover:border-[var(--tone-emerald-border)] text-xs font-mono transition cursor-pointer flex items-center gap-1 shadow-2xs"
                        title="Force Conquer Ghost"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" />
                        <span className="hidden sm:inline">Exorcise</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(ghost.id, e)}
                        className="p-1.5 rounded-xl bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border transition cursor-pointer shadow-2xs"
                        title="Dismiss Ghost"
                        aria-label="Dismiss Ghost"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </PaperCard>
            );
          })}
        </div>
      )}

      <NotebookLmBridgeModal
        isOpen={isNotebookLmOpen}
        onClose={() => setIsNotebookLmOpen(false)}
        customSource={{
          title: `Ghost Quarantine Leech Clinic (${ghosts.length})`,
          level: 'N2',
          filename: 'ghost-leech-clinic.md',
          markdown: buildGhostClinicMarkdown(ghosts),
          defaultMode: 'vocab',
          defaultFocusNote: buildAutoFocusNote(
            ghosts.slice(0, 4).map((g) => ({ label: g.clozeTarget, wrongCount: g.stage })),
            'Ghost Quarantine Leech Cards'
          ),
        }}
      />
    </div>
  );
};
