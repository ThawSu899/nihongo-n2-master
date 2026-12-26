import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Plus,
  BookmarkCheck,
  Volume2,
  CheckCircle2,
  Bot,
  FileText,
  BookOpen,
  Layers,
  Play,
  Award,
  Settings,
  Database,
  SunMoon,
  Sparkles,
  GitCompare,
} from 'lucide-react';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { StatusBadge, StatusTone } from './ui/StatusBadge';
import {
  QuickSearchEngine,
  QuickSearchResult,
} from '../../domain/search/quick-search-engine';
import { ContentLoader } from '../../data/content/content-loader';
import { KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { db } from '../../data/db/dexie-db';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { LessonPack, SRSCard } from '../../domain/models/types';

export interface DeepPaletteResult extends QuickSearchResult {
  lessonId?: string;
}

/** Searches loaded lesson packs (all 174 N5-N2 lessons) for matching vocab or grammar entries. */
export function searchLessonPacksDeep(
  packs: LessonPack[],
  rawQuery: string,
  limit = 10
): DeepPaletteResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (q.length < 2) return [];

  const matches: DeepPaletteResult[] = [];
  const seen = new Set<string>();

  for (const pack of packs) {
    for (const g of pack.grammars || []) {
      const meaning = (g.meaningMyanmar || g.meaningMy || g.meaning || '').toLowerCase();
      if (
        (g.pattern || '').toLowerCase().includes(q) ||
        meaning.includes(q) ||
        (g.meaning || '').toLowerCase().includes(q) ||
        (g.formation || '').toLowerCase().includes(q)
      ) {
        const key = `lesson_g_${pack.id}_${g.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({
            id: key,
            category: 'grammar',
            title: g.pattern,
            reading: g.formation || `${pack.level} ${pack.id.toUpperCase()}`,
            meaningEn: g.meaning || g.meaningMyanmar || '',
            meaningMy: g.meaningMyanmar || g.meaningMy,
            badge: `${pack.level} ${pack.id.toUpperCase()}`,
            lessonId: pack.id,
          });
          if (matches.length >= limit) return matches;
        }
      }
    }

    for (const v of pack.vocabularies || []) {
      const meaningMy = (v.meaningMyanmar || v.meaningMy || v.my || '').toLowerCase();
      if (
        (v.ja || '').toLowerCase().includes(q) ||
        (v.kana || '').toLowerCase().includes(q) ||
        (v.en || '').toLowerCase().includes(q) ||
        meaningMy.includes(q)
      ) {
        const key = `lesson_v_${pack.id}_${v.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({
            id: key,
            category: 'vocab',
            title: v.ja,
            reading: v.kana,
            meaningEn: v.en || '',
            meaningMy: v.meaningMyanmar || v.meaningMy || v.my,
            badge: `${pack.level} ${pack.id.toUpperCase()}`,
            lessonId: pack.id,
          });
          if (matches.length >= limit) return matches;
        }
      }
    }
  }

  return matches;
}

export interface PaletteQuickAction {
  id: string;
  label: string;
  subtitle: string;
  badge: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onExecute: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInspectKanji?: (kanji: KanjiDetail) => void;
  onOpenReference?: (tab: 'counters' | 'expressions' | 'mistakes') => void;
  onNavigate?: (view: string) => void;
  onOpenNotesHub?: () => void;
  onOpenDiagnostics?: () => void;
  onOpenGrammarContrast?: () => void;
  onToggleTheme?: () => void;
  onSelectLesson?: (lessonId: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onInspectKanji,
  onOpenReference,
  onNavigate,
  onOpenNotesHub,
  onOpenDiagnostics,
  onOpenGrammarContrast,
  onToggleTheme,
  onSelectLesson,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DeepPaletteResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deepSearchEnabled, setDeepSearchEnabled] = useState(true);
  const [minedSet, setMinedSet] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const deepPacksCacheRef = useRef<LessonPack[] | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  const quickActions = useMemo<PaletteQuickAction[]>(() => {
    const actions: PaletteQuickAction[] = [];

    if (onNavigate) {
      actions.push(
        {
          id: 'action-continue-study',
          label: "Continue Today's Study",
          subtitle: 'Jump straight into your active lesson room',
          badge: 'Action',
          keywords: 'study lesson player continue start',
          icon: Play,
          onExecute: () => onNavigate('player'),
        },
        {
          id: 'action-srs-review',
          label: 'Start SRS Flashcards Review',
          subtitle: 'Review due vocabulary, kanji, and grammar cards',
          badge: 'Action',
          keywords: 'srs review flashcards spaced repetition',
          icon: Layers,
          onExecute: () => onNavigate('srs'),
        },
        {
          id: 'action-ai-tutor',
          label: 'Open AI Japanese Tutor (AI 先生)',
          subtitle: 'Ask grammar, kanji, or Burmese explanation questions',
          badge: 'AI',
          keywords: 'ai tutor chat sensei ask',
          icon: Bot,
          onExecute: () => onNavigate('ai-tutor'),
        },
        {
          id: 'action-curriculum',
          label: 'Browse Curriculum (174 Lessons)',
          subtitle: 'N5 -> N4 -> N3 -> N2 structured tracks',
          badge: 'Navigate',
          keywords: 'curriculum n5 n4 n3 n2 lessons map',
          icon: BookOpen,
          onExecute: () => onNavigate('curriculum'),
        },
        {
          id: 'action-mock-exam',
          label: 'JLPT Mock Exam (模試)',
          subtitle: 'Timed N5-N2 section simulation',
          badge: 'Exam',
          keywords: 'mock exam test simulation jlpt',
          icon: Award,
          onExecute: () => onNavigate('mock-exam'),
        },
        {
          id: 'action-settings',
          label: 'Open System Settings',
          subtitle: 'Daily study target, shortcuts, Cloud backup & Anki',
          badge: 'System',
          keywords: 'settings preferences shortcuts backup anki goal',
          icon: Settings,
          onExecute: () => onNavigate('settings'),
        }
      );
    }

    if (onOpenNotesHub) {
      actions.push({
        id: 'action-notes-hub',
        label: 'Open Notes & Bookmarks Hub',
        subtitle: 'Search AI saved explanations & personal lesson notes',
        badge: 'Notes',
        keywords: 'notes bookmarks ai notes library saved',
        icon: FileText,
        onExecute: () => onOpenNotesHub(),
      });
    }

    if (onOpenDiagnostics) {
      actions.push({
        id: 'action-storage-diagnostics',
        label: 'Offline Storage & Anki Sync Diagnostics',
        subtitle: 'Inspect IndexedDB cache, JSON backup, and AnkiConnect',
        badge: 'Sync',
        keywords: 'storage diagnostics offline anki cache sync backup',
        icon: Database,
        onExecute: () => onOpenDiagnostics(),
      });
    }

    if (onOpenGrammarContrast) {
      actions.push({
        id: 'action-grammar-compare',
        label: 'Compare Confusing Grammar Pairs',
        subtitle: 'Side-by-side nuance lookup (〜ようにする vs 〜ようになる, 〜おかげで vs 〜せいで)',
        badge: 'Grammar',
        keywords: 'grammar contrast compare nuance pairs difference',
        icon: GitCompare,
        onExecute: () => onOpenGrammarContrast(),
      });
    }

    if (onToggleTheme) {
      actions.push({
        id: 'action-toggle-theme',
        label: 'Toggle Light / Dark Theme',
        subtitle: 'Switch between Stone & Paper and Obsidian Glass',
        badge: 'Theme',
        keywords: 'theme dark light obsidian paper mode appearance',
        icon: SunMoon,
        onExecute: () => onToggleTheme(),
      });
    }

    return actions;
  }, [onNavigate, onOpenNotesHub, onOpenDiagnostics, onOpenGrammarContrast, onToggleTheme]);

  const matchingQuickActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickActions;
    return quickActions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q) ||
        a.badge.toLowerCase().includes(q)
    );
  }, [query, quickActions]);

  const totalSelectableCount = matchingQuickActions.length + results.length;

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
        setSelectedIndex((prev) =>
          totalSelectableCount > 0 ? (prev + 1) % totalSelectableCount : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          totalSelectableCount > 0
            ? (prev - 1 + totalSelectableCount) % totalSelectableCount
            : 0
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex < matchingQuickActions.length) {
          const action = matchingQuickActions[selectedIndex];
          if (action) {
            onClose();
            action.onExecute();
          }
        } else {
          const resultIdx = selectedIndex - matchingQuickActions.length;
          if (results[resultIdx]) {
            handleSelectResult(results[resultIdx]);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, totalSelectableCount, matchingQuickActions, results, selectedIndex, onClose]);

  // Debounced search querying (QuickSearchEngine + optional 174-lesson deep search)
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await QuickSearchEngine.search(query);
        let combined: DeepPaletteResult[] = [...res];

        if (deepSearchEnabled && query.trim().length >= 2) {
          if (!deepPacksCacheRef.current) {
            const loaded = await Promise.all(
              (['N5', 'N4', 'N3', 'N2'] as const).map((lvl) =>
                ContentLoader.getPacksForLevel(lvl).catch(() => [])
              )
            );
            deepPacksCacheRef.current = loaded.flat();
          }
          const deepHits = searchLessonPacksDeep(deepPacksCacheRef.current || [], query, 10);
          const existingTitles = new Set(combined.map((r) => `${r.category}:${r.title}`));
          for (const hit of deepHits) {
            if (!existingTitles.has(`${hit.category}:${hit.title}`)) {
              combined.push(hit);
            }
          }
        }

        if (!cancelled) {
          setResults(combined);
          setSelectedIndex(0);
          setLoading(false);
        }
      } catch {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, deepSearchEnabled]);

  // Handle action on result item
  const handleSelectResult = (item: DeepPaletteResult) => {
    if (item.lessonId && onSelectLesson) {
      onSelectLesson(item.lessonId);
      onClose();
    } else if (item.category === 'kanji' && item.kanjiData && onInspectKanji) {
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
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;
    utterance.onerror = (ev) => {
      if (ev.error !== 'canceled' && ev.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(ev.error));
      }
    };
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
      containerClassName="items-start pt-10 sm:pt-14 select-none"
      panelClassName="max-h-[78vh]"
      bodyClassName="p-0 flex flex-col overflow-hidden"
      footer={
        <div className="flex items-center justify-end sm:justify-between text-[11px] text-muted-foreground font-mono w-full">
          <div className="hidden sm:flex items-center gap-3">
            <span>Navigate: <kbd className="text-foreground font-semibold">↑</kbd> <kbd className="text-foreground font-semibold">↓</kbd></span>
            <span>Select: <kbd className="text-foreground font-semibold">↵</kbd></span>
            <span>Close: <kbd className="text-foreground font-semibold">ESC</kbd></span>
          </div>
          <div>
            <button
              type="button"
              data-testid="cmd-deep-search-toggle"
              aria-pressed={deepSearchEnabled}
              onClick={() => setDeepSearchEnabled((prev) => !prev)}
              className="hover:text-foreground underline decoration-dotted cursor-pointer whitespace-nowrap"
            >
              {deepSearchEnabled ? 'All 174 Lessons: ON' : 'All 174 Lessons: OFF'}
            </button>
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
          aria-label="Search commands, lessons, and items"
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

        {!loading && query.trim() && results.length === 0 && matchingQuickActions.length === 0 && (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm text-foreground">No results found for &ldquo;{query}&rdquo;</p>
            <p className="text-xs text-muted-foreground">
              Try searching by Kanji character, English meaning, Japanese reading, or quick action.
            </p>
          </div>
        )}

        {/* Quick Command Actions (shown when idle or matching filter) */}
        {matchingQuickActions.length > 0 && (
          <div data-testid="cmd-palette-actions" className="space-y-1 pb-2">
            <div className="px-2 pt-1 pb-0.5 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[var(--tone-indigo-fg)]" />
                Quick Actions
              </span>
              {!query.trim() && (
                <span className="text-[10px] font-mono text-muted-foreground">
                  Type to search Kanji, Vocab &amp; Grammar
                </span>
              )}
            </div>

            {matchingQuickActions.map((action, actionIdx) => {
              const Icon = action.icon;
              const isSelected = selectedIndex === actionIdx;
              return (
                <button
                  key={action.id}
                  type="button"
                  data-testid={action.id}
                  onClick={() => {
                    onClose();
                    action.onExecute();
                  }}
                  onMouseEnter={() => setSelectedIndex(actionIdx)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] shadow-2xs'
                      : 'bg-card border-border hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-border flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                          {action.label}
                        </span>
                        <StatusBadge tone="indigo" size="xs" className="font-mono">
                          {action.badge}
                        </StatusBadge>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {action.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                </button>
              );
            })}
          </div>
        )}

        {results.map((item, index) => {
          const combinedIndex = matchingQuickActions.length + index;
          const isSelected = selectedIndex === combinedIndex;
          const isMined = minedSet.has(item.id);

          let badgeTone: StatusTone = 'sky';
          if (item.category === 'kanji' || item.category === 'counter') {
            badgeTone = 'rose';
          } else if (item.category === 'lesson') {
            badgeTone = 'emerald';
          } else if (item.category === 'grammar' || item.category === 'expression') {
            badgeTone = 'indigo';
          } else if (item.category === 'srs_card' || item.category === 'trap') {
            badgeTone = 'amber';
          }

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectResult(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectResult(item);
                }
              }}
              onMouseEnter={() => setSelectedIndex(combinedIndex)}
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
                    <p className="text-[11px] text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5 break-words">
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

                {item.lessonId && onSelectLesson && (
                  <Button
                    type="button"
                    data-testid={`cmd-open-lesson-${item.lessonId}`}
                    variant="tint-indigo"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.lessonId) {
                        onSelectLesson(item.lessonId);
                        onClose();
                      }
                    }}
                    rightIcon={<ArrowRight className="w-3 h-3" />}
                    title={`Open lesson ${item.lessonId.toUpperCase()}`}
                  >
                    Lesson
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
