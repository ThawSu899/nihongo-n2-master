import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Plus,
  BookmarkCheck,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { StatusBadge, StatusTone } from './ui/StatusBadge';
import {
  QuickSearchEngine,
  QuickSearchResult,
} from '../../domain/search/quick-search-engine';
import { KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { db } from '../../data/db/dexie-db';
import { SRSCard } from '../../domain/models/types';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInspectKanji?: (kanji: KanjiDetail) => void;
  onOpenReference?: (tab: 'counters' | 'expressions' | 'mistakes') => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onInspectKanji,
  onOpenReference,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<QuickSearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [minedSet, setMinedSet] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Focus input upon open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global keydown listener for palette shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelectResult(results[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  // Debounced search querying
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await QuickSearchEngine.search(query);
      setResults(res);
      setSelectedIndex(0);
      setLoading(false);
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  // Handle action on result item
  const handleSelectResult = (item: QuickSearchResult) => {
    if (item.category === 'kanji' && item.kanjiData && onInspectKanji) {
      onInspectKanji(item.kanjiData);
      onClose();
    } else if (item.referenceTab && onOpenReference) {
      onOpenReference(item.referenceTab);
      onClose();
    } else {
      // 1-Click mine to SRS
      handleAddResultToSRS(item);
    }
  };

  // 1-Click Add item to SRS
  const handleAddResultToSRS = async (item: QuickSearchResult) => {
    try {
      const profile = await db.profile.get('current_user');
      const activeDeckId = profile?.currentLessonId || 'n2.quick_search';

      const cardId = `quick_${item.category}_${item.title}_${Date.now()}`;
      const newCard: SRSCard = {
        id: cardId,
        itemId: `item_${item.title}`,
        lessonId: activeDeckId,
        itemType: item.category === 'kanji' ? 'kanji' : item.category === 'grammar' ? 'grammar' : 'vocab',
        facet: 'meaning',
        prompt: item.title,
        reading: item.reading || item.title,
        meaning: item.meaningEn,
        state: 'new',
        intervalDays: 1,
        repetition: 0,
        stability: 1.0,
        difficulty: 3,
        lapses: 0,
        isLeech: false,
        due: new Date().toISOString(),
      };

      const existing = await db.srs_cards.where('itemId').equals(`item_${item.title}`).first();
      if (!existing) {
        await db.srs_cards.add(newCard);
      }

      setMinedSet((prev) => new Set([...prev, item.id]));
      setToastMessage(`「${item.title}」をSRSキューに追加しました`);
      setTimeout(() => setToastMessage(null), 2500);
    } catch (err) {
      console.error('Failed to add card from search:', err);
    }
  };

  // Native Speech
  const handleSpeak = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      closeOnEscape={false}
      ariaLabel="JLPT N2 Command Palette"
      containerClassName="items-start pt-16 sm:pt-24 select-none"
      panelClassName="max-h-[80vh]"
      bodyClassName="p-0 flex flex-col overflow-hidden"
      footer={
        <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono w-full">
          <div className="flex items-center gap-3">
            <span>Navigate: <kbd className="text-foreground font-semibold">↑</kbd> <kbd className="text-foreground font-semibold">↓</kbd></span>
            <span>Select: <kbd className="text-foreground font-semibold">↵</kbd></span>
            <span>Close: <kbd className="text-foreground font-semibold">ESC</kbd></span>
          </div>
          <div>
            <span>JLPT N2 Command Palette</span>
          </div>
        </div>
      }
    >
      {/* Search Header */}
      <div className="p-4 border-b border-border flex items-center gap-3 bg-[var(--surface-subtle)] shrink-0">
        <Search className="w-5 h-5 text-muted-foreground shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Kanji, Vocabulary, N2 Grammar, or Leeches (e.g. 契, 把握, 契機, わけには)..."
          className="flex-1 bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none font-japanese"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="px-1.5"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
        <kbd className="hidden sm:inline-block px-2 py-0.5 rounded bg-muted border border-border text-[10px] text-muted-foreground font-mono">
          ESC
        </kbd>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-[var(--tone-emerald-bg)] border-b border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] px-4 py-2 text-xs flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Results List */}
      <div ref={resultsContainerRef} className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1">
        {loading && (
          <div className="py-8 text-center text-xs text-muted-foreground font-mono">
            Searching curriculum database...
          </div>
        )}

        {!loading && query.trim() && results.length === 0 && (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm text-foreground">No results found for &ldquo;{query}&rdquo;</p>
            <p className="text-xs text-muted-foreground">
              Try searching by Kanji character, English meaning, or Japanese reading.
            </p>
          </div>
        )}

        {!query.trim() && (
          <div className="py-10 px-6 text-center space-y-3">
            <div className="flex justify-center gap-2 flex-wrap">
              <StatusBadge tone="neutral" size="sm" className="font-mono">漢字 · Kanji</StatusBadge>
              <StatusBadge tone="neutral" size="sm" className="font-mono">語彙 · Vocabulary</StatusBadge>
              <StatusBadge tone="neutral" size="sm" className="font-mono">文法 · N2 Grammar</StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              Type any keyword to query all JLPT N2 curriculum items, official dokkai glossary terms, and your active SRS flashcard deck instantly.
            </p>
          </div>
        )}

        {results.map((item, index) => {
          const isSelected = selectedIndex === index;
          const isMined = minedSet.has(item.id);

          let badgeTone: StatusTone = 'sky';
          if (item.category === 'kanji' || item.category === 'counter') {
            badgeTone = 'rose';
          } else if (item.category === 'grammar' || item.category === 'expression') {
            badgeTone = 'indigo';
          } else if (item.category === 'srs_card' || item.category === 'trap') {
            badgeTone = 'amber';
          }

          return (
            <div
              key={item.id}
              onClick={() => handleSelectResult(item)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] shadow-2xs'
                  : 'bg-card border-border hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Leading Badge / Char */}
                <div className="w-10 h-10 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-center shrink-0 shadow-2xs">
                  <span className="text-lg font-bold font-japanese text-foreground">
                    {item.title.slice(0, 2)}
                  </span>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground font-japanese truncate">
                      {item.title}
                    </span>
                    {item.reading && (
                      <span className="text-xs text-[var(--tone-indigo-fg)] font-japanese truncate">
                        【{item.reading}】
                      </span>
                    )}
                    <StatusBadge tone={badgeTone} size="xs" className="font-mono">
                      {item.badge}
                    </StatusBadge>
                  </div>

                  <p className="text-xs text-muted-foreground truncate">{item.meaningEn}</p>
                  {item.meaningMy && (
                    <p className="text-[11px] text-[var(--tone-amber-fg)] font-myanmar py-0.5 truncate">
                      {item.meaningMy}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={(e) => handleSpeak(item.title, e)}
                  title="Pronounce"
                  aria-label="Pronounce"
                  className="px-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </Button>

                {item.category === 'kanji' && (
                  <Button
                    type="button"
                    variant="tint-indigo"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.kanjiData && onInspectKanji) {
                        onInspectKanji(item.kanjiData);
                        onClose();
                      }
                    }}
                    rightIcon={<ArrowRight className="w-3 h-3" />}
                    title="Open in Kanji Drawer"
                  >
                    Inspect
                  </Button>
                )}

                {item.referenceTab && (
                  <Button
                    type="button"
                    variant="tint-amber"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onOpenReference && item.referenceTab) {
                        onOpenReference(item.referenceTab);
                        onClose();
                      }
                    }}
                    rightIcon={<ArrowRight className="w-3 h-3" />}
                    title="Open in N5 Reference Workbench"
                  >
                    Open Ref
                  </Button>
                )}

                <Button
                  type="button"
                  variant={isMined ? 'tint-emerald' : 'secondary'}
                  size="xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddResultToSRS(item);
                  }}
                  leftIcon={
                    isMined ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />
                  }
                  title="Add to active SRS queue"
                >
                  {isMined ? 'Added' : 'Add SRS'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
