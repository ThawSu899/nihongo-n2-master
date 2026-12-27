import React, { useEffect, useMemo, useState } from 'react';
import { EyeOff, RotateCcw, Search } from 'lucide-react';
import type { SRSCard } from '../../domain/models/types';
import { db } from '../../data/db/dexie-db';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';
import { EmptyStateCard } from './ui/EmptyStateCard';

interface SuspendedCardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  suspendedIds: Set<string>;
  onUnsuspendCard: (cardId: string) => void;
  onRestoreAll: () => void;
}

interface SuspendedRow {
  id: string;
  card?: SRSCard;
}

export const SuspendedCardsModal: React.FC<SuspendedCardsModalProps> = ({
  isOpen,
  onClose,
  suspendedIds,
  onUnsuspendCard,
  onRestoreAll,
}) => {
  const [rows, setRows] = useState<SuspendedRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const idsList = useMemo(() => Array.from(suspendedIds), [suspendedIds]);

  useEffect(() => {
    if (!isOpen) return;
    setSearchQuery('');
    if (idsList.length === 0) {
      setRows([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    db.srs_cards
      .bulkGet(idsList)
      .then((found) => {
        if (cancelled) return;
        setRows(
          idsList.map((id, idx) => ({
            id,
            card: found[idx] ?? undefined,
          }))
        );
      })
      .catch(() => {
        if (cancelled) return;
        setRows(idsList.map((id) => ({ id })));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, idsList]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(({ id, card }) => {
      if (id.toLowerCase().includes(q)) return true;
      if (!card) return false;
      return (
        card.prompt.toLowerCase().includes(q) ||
        (card.reading || '').toLowerCase().includes(q) ||
        (card.meaningMyanmar || card.meaningMy || card.meaning || '').toLowerCase().includes(q) ||
        (card.lessonId || '').toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery]);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<EyeOff className="w-4 h-4 text-[var(--tone-amber-fg)]" />}
      title="ရပ်ဆိုင်းထားသော SRS ကတ်များ (Suspended Cards)"
      subtitle={`${idsList.length} suspended card${idsList.length === 1 ? '' : 's'} — unsuspend individually or restore all`}
      footer={
        <div className="flex items-center justify-between gap-2 w-full flex-wrap">
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={onClose}
          >
            Close
          </Button>
          {idsList.length > 0 && (
            <Button
              type="button"
              data-testid="srs-modal-restore-all-btn"
              variant="primary"
              size="xs"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => {
                onRestoreAll();
                onClose();
              }}
            >
              Restore All ({idsList.length})
            </Button>
          )}
        </div>
      }
    >
      <div data-testid="srs-suspended-modal" className="space-y-3">
        {idsList.length > 3 && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search suspended cards"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by prompt, reading, meaning, or lesson ID..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-border bg-[var(--surface-subtle)] text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-xs font-mono text-muted-foreground">
            Loading suspended cards...
          </div>
        ) : filteredRows.length === 0 ? (
          <EmptyStateCard
            icon={<EyeOff className="w-5 h-5" />}
            title={idsList.length === 0 ? 'No suspended cards' : 'No matching suspended cards'}
            description={
              idsList.length === 0
                ? 'ရပ်ဆိုင်းထားသော ကတ် မရှိပါ။'
                : 'Try clearing the search filter.'
            }
          />
        ) : (
          <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
            {filteredRows.map(({ id, card }) => {
              const meaning = card?.meaningMyanmar || card?.meaningMy || card?.meaning;
              return (
                <div
                  key={id}
                  data-testid="srs-suspended-row"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-[var(--surface-subtle)]"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-japanese font-semibold text-foreground truncate max-w-full">
                        {card?.prompt || id}
                      </span>
                      {card?.lessonId && (
                        <StatusBadge tone="indigo" size="xs" className="font-mono uppercase">
                          {card.lessonId}
                        </StatusBadge>
                      )}
                      {card?.itemType && (
                        <StatusBadge tone="neutral" size="xs" className="font-mono uppercase">
                          {card.itemType}
                        </StatusBadge>
                      )}
                    </div>
                    {card?.reading && (
                      <div className="text-[11px] font-japanese text-muted-foreground truncate">
                        {card.reading}
                      </div>
                    )}
                    {meaning && (
                      <div className="text-xs font-myanmar leading-[1.68] py-0.5 text-muted-foreground break-words">
                        {meaning}
                      </div>
                    )}
                    {!card && (
                      <div className="text-[11px] font-mono text-muted-foreground">
                        Card ID not found in local deck (safe to unsuspend)
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    data-testid="srs-unsuspend-card-btn"
                    variant="secondary"
                    size="xs"
                    aria-label={`Unsuspend ${card?.prompt || id}`}
                    leftIcon={<RotateCcw className="w-3 h-3" />}
                    onClick={() => onUnsuspendCard(id)}
                    className="shrink-0"
                  >
                    Unsuspend
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
