import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  GitCompare,
  Headphones,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ContentLoader } from '../../data/content/content-loader';
import { Grammar, Sentence } from '../../domain/models/types';
import { NotebookLmBridgeModal } from './NotebookLmBridgeModal';
import { NOTEBOOKLM_OCR_GUARDRAIL_MY } from '../../services/notebooklm-bridge';
import { Button } from './ui/Button';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';

type LevelFilter = 'ALL' | 'N5' | 'N4' | 'N3' | 'N2';

interface GrammarCatalogItem {
  grammar: Grammar;
  lessonId: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  examples: Array<{
    id: string;
    ja: string;
    kana?: string;
    en?: string;
    my?: string;
    note?: string;
  }>;
}

interface GrammarCompareLabProps {
  initialLevel?: 'N5' | 'N4' | 'N3' | 'N2';
  onExit?: () => void;
}

const LEVELS: Array<'N5' | 'N4' | 'N3' | 'N2'> = ['N5', 'N4', 'N3', 'N2'];

export interface GrammarCompareQuizItem {
  id: string;
  answerSide: 'A' | 'B';
  pattern: string;
  promptMy?: string;
  promptEn?: string;
  sentenceJa: string;
  sentenceKana?: string;
}

export function buildGrammarCompareQuizItems(
  itemA: GrammarCatalogItem | null,
  itemB: GrammarCatalogItem | null
): GrammarCompareQuizItem[] {
  if (!itemA || !itemB || itemA.grammar.id === itemB.grammar.id) return [];
  const list: GrammarCompareQuizItem[] = [];
  const maxPerSide = 2;
  const exA = itemA.examples.slice(0, maxPerSide);
  const exB = itemB.examples.slice(0, maxPerSide);
  const len = Math.max(exA.length, exB.length);
  for (let i = 0; i < len; i += 1) {
    if (exA[i] && (exA[i].my || exA[i].en)) {
      list.push({
        id: `A-${exA[i].id}`,
        answerSide: 'A',
        pattern: itemA.grammar.pattern,
        promptMy: exA[i].my,
        promptEn: exA[i].en,
        sentenceJa: exA[i].ja,
        sentenceKana: exA[i].kana,
      });
    }
    if (exB[i] && (exB[i].my || exB[i].en)) {
      list.push({
        id: `B-${exB[i].id}`,
        answerSide: 'B',
        pattern: itemB.grammar.pattern,
        promptMy: exB[i].my,
        promptEn: exB[i].en,
        sentenceJa: exB[i].ja,
        sentenceKana: exB[i].kana,
      });
    }
  }
  return list;
}

export function buildGrammarCompareMarkdown(
  itemA: GrammarCatalogItem | null,
  itemB: GrammarCatalogItem | null
): string {
  const lines: string[] = [
    `# Grammar Comparison: ${itemA?.grammar.pattern || 'A'} vs ${itemB?.grammar.pattern || 'B'}`,
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
  ];
  for (const [label, item] of [
    ['Pattern A', itemA],
    ['Pattern B', itemB],
  ] as const) {
    if (!item) continue;
    const meaningMy = item.grammar.meaningMy || item.grammar.meaningMyanmar || '';
    lines.push(`## ${label}: [${item.level} · ${item.lessonId}] ${item.grammar.pattern}`);
    if (meaningMy) lines.push(`- **Burmese:** ${meaningMy}`);
    if (item.grammar.meaning) lines.push(`- **English:** ${item.grammar.meaning}`);
    if (item.grammar.formation) lines.push(`- **Formation:** ${item.grammar.formation}`);
    for (const ex of item.examples) {
      lines.push(`  - **JP:** ${ex.ja}`);
      if (ex.my) lines.push(`    - MY: ${ex.my}`);
      if (ex.en) lines.push(`    - EN: ${ex.en}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

export const GrammarCompareLab: React.FC<GrammarCompareLabProps> = ({
  initialLevel = 'N3',
  onExit,
}) => {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>(initialLevel);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [items, setItems] = useState<GrammarCatalogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedAId, setSelectedAId] = useState<string>('');
  const [selectedBId, setSelectedBId] = useState<string>('');
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [pickedSide, setPickedSide] = useState<'A' | 'B' | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizAnswered, setQuizAnswered] = useState<number>(0);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setLoadError(null);

    Promise.all(LEVELS.map((lvl) => ContentLoader.getPacksForLevel(lvl)))
      .then((levelPacks) => {
        if (isCancelled) return;
        const collected: GrammarCatalogItem[] = [];
        for (const packs of levelPacks) {
          for (const pack of packs) {
            const sentenceMap = new Map<string, Sentence>();
            for (const s of pack.sentences || []) {
              sentenceMap.set(s.id, s);
            }
            for (const g of pack.grammars || []) {
              const resolvedExamples: GrammarCatalogItem['examples'] = [];
              const seenIds = new Set<string>();
              for (const ex of g.examples || []) {
                const s = sentenceMap.get(ex.sentenceId);
                if (s && !seenIds.has(s.id)) {
                  seenIds.add(s.id);
                  resolvedExamples.push({
                    id: s.id,
                    ja: s.ja,
                    kana: s.kana,
                    en: s.translation?.en,
                    my: s.translation?.my || (s as any).translationMy || s.meaningMy,
                    note: ex.note,
                  });
                }
              }
              if (resolvedExamples.length === 0) {
                for (const s of pack.sentences || []) {
                  if (s.grammarIds?.includes(g.id) && !seenIds.has(s.id)) {
                    seenIds.add(s.id);
                    resolvedExamples.push({
                      id: s.id,
                      ja: s.ja,
                      kana: s.kana,
                      en: s.translation?.en,
                      my: s.translation?.my || (s as any).translationMy || s.meaningMy,
                    });
                  }
                  if (resolvedExamples.length >= 3) break;
                }
              }
              collected.push({
                grammar: g,
                lessonId: pack.id,
                level: pack.level,
                examples: resolvedExamples.slice(0, 3),
              });
            }
          }
        }
        setItems(collected);
        const preferred = collected.filter((c) => c.level === initialLevel);
        const firstTwo = preferred.length >= 2 ? preferred : collected;
        if (firstTwo[0]) setSelectedAId(firstTwo[0].grammar.id);
        if (firstTwo[1]) setSelectedBId(firstTwo[1].grammar.id);
      })
      .catch(() => {
        if (!isCancelled) {
          setLoadError('သဒ္ဒါပုံစံများ ဖတ်ယူရာတွင် အမှားဖြစ်ပေါ်ခဲ့ပါသည်။');
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [initialLevel]);

  const itemById = useMemo(() => {
    const map = new Map<string, GrammarCatalogItem>();
    for (const item of items) map.set(item.grammar.id, item);
    return map;
  }, [items]);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.grammar.pattern.toLowerCase().includes(q) ||
        (item.grammar.meaning || '').toLowerCase().includes(q) ||
        (item.grammar.meaningMy || item.grammar.meaningMyanmar || '').toLowerCase().includes(q) ||
        item.lessonId.toLowerCase().includes(q)
      );
    });
  }, [items, levelFilter, searchQuery]);

  const itemA = itemById.get(selectedAId) || null;
  const itemB = itemById.get(selectedBId) || null;

  const quizItems = useMemo(() => buildGrammarCompareQuizItems(itemA, itemB), [itemA, itemB]);
  const activeQuizItem = quizItems.length > 0 ? quizItems[quizIdx % quizItems.length] : null;

  useEffect(() => {
    setQuizIdx(0);
    setPickedSide(null);
    setQuizCorrect(0);
    setQuizAnswered(0);
  }, [selectedAId, selectedBId]);

  const relatedForA = useMemo(() => {
    if (!itemA?.grammar.similarGrammarIds?.length) return [];
    return itemA.grammar.similarGrammarIds
      .map((id) => itemById.get(id))
      .filter((x): x is GrammarCatalogItem => Boolean(x && x.grammar.id !== itemA.grammar.id));
  }, [itemA, itemById]);

  const handleSwap = () => {
    setSelectedAId(selectedBId);
    setSelectedBId(selectedAId);
  };

  const renderColumn = (item: GrammarCatalogItem | null, sideLabel: string) => {
    if (!item) {
      return (
        <EmptyStateCard
          icon={<BookOpen className="w-5 h-5" />}
          title={`${sideLabel} ကို ရွေးချယ်ပါ`}
          description="အထက်ရှိ စာရင်းမှ သဒ္ဒါပုံစံတစ်ခု ရွေးချယ်၍ နှိုင်းယှဉ်ကြည့်နိုင်ပါသည်။"
        />
      );
    }
    const { grammar } = item;
    const meaningMy = grammar.meaningMy || grammar.meaningMyanmar || '';
    const explanationObj =
      grammar.explanation && typeof grammar.explanation === 'object'
        ? grammar.explanation
        : undefined;
    const explanationEn =
      typeof grammar.explanation === 'string'
        ? grammar.explanation
        : explanationObj?.en || '';
    const explanationMy =
      grammar.explanationMy || explanationObj?.my || grammar.nuanceExplanationMy || '';

    return (
      <PaperCard
        data-testid={`grammar-compare-card-${sideLabel}`}
        variant="default"
        padding="md"
        radius="2xl"
        className="space-y-4 h-full flex flex-col"
      >
        <div className="space-y-2 border-b border-border pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                {sideLabel}
              </StatusBadge>
              <StatusBadge tone="neutral" size="xs" className="font-mono">
                {item.level} · {item.lessonId}
              </StatusBadge>
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-japanese text-foreground leading-snug">
            {grammar.pattern}
          </h3>
        </div>

        {/* Meaning (MY / EN) */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            အဓိပ္ပာယ် (Meaning)
          </div>
          {meaningMy && (
            <p className="text-sm text-foreground font-myanmar leading-[1.68] py-0.5 whitespace-pre-line">
              {meaningMy}
            </p>
          )}
          <p className="text-xs text-muted-foreground leading-relaxed">{grammar.meaning}</p>
        </div>

        {/* Formation */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            ဖွဲ့စည်းပုံ (Formation)
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-border text-xs font-japanese text-foreground whitespace-pre-line leading-relaxed">
            {grammar.formation || '—'}
          </div>
        </div>

        {/* Explanation (MY / EN) */}
        {(explanationMy || explanationEn) && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              ရှင်းလင်းချက် (Usage Note)
            </div>
            {explanationMy && (
              <p className="text-xs text-foreground font-myanmar leading-[1.68] py-0.5 whitespace-pre-line">
                {explanationMy}
              </p>
            )}
            {explanationEn && (
              <p className="text-[11px] text-muted-foreground leading-relaxed whitespace-pre-line">
                {explanationEn}
              </p>
            )}
          </div>
        )}

        {/* Example Sentences (MY / EN) */}
        <div className="space-y-2 pt-1 mt-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            ဥပမာဝါကျများ (Examples · {item.examples.length})
          </div>
          {item.examples.length === 0 ? (
            <div className="text-xs text-muted-foreground font-myanmar py-0.5">
              ဤသဒ္ဒါပုံစံအတွက် ချိတ်ဆက်ထားသော ဥပမာဝါကျ မရှိပါ။
            </div>
          ) : (
            <div className="space-y-2.5">
              {item.examples.map((ex) => (
                <div
                  key={ex.id}
                  className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-1"
                >
                  <div className="text-sm font-japanese font-medium text-foreground leading-relaxed">
                    {ex.ja}
                  </div>
                  {ex.kana && (
                    <div className="text-[11px] font-japanese text-muted-foreground leading-relaxed">
                      {ex.kana}
                    </div>
                  )}
                  {ex.my && (
                    <div className="text-xs text-foreground font-myanmar leading-[1.68] py-0.5">
                      {ex.my}
                    </div>
                  )}
                  {ex.en && (
                    <div className="text-[11px] text-muted-foreground leading-relaxed">
                      {ex.en}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Common mistakes if available */}
        {Array.isArray(grammar.commonMistakes) && grammar.commonMistakes.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">
              သတိပြုရန် အမှားများ (Common Mistakes)
            </div>
            <ul className="space-y-1 text-[11px] text-foreground list-disc list-inside leading-relaxed">
              {grammar.commonMistakes.slice(0, 3).map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </PaperCard>
    );
  };

  return (
    <div data-testid="grammar-compare-lab" className="space-y-5">
      <PaperCard padding="md" radius="2xl" className="space-y-4">
        <SectionHeader
          title="သဒ္ဒါပုံစံ နှိုင်းယှဉ်ချက် (Grammar Compare)"
          titleAs="h2"
          subtitle="ရှိပြီးသား သင်ခန်းစာ ၁၇၄ ခုမှ သဒ္ဒါပုံစံ ၂ ခုကို ရွေးချယ်ပြီး အဓိပ္ပာယ်၊ ဖွဲ့စည်းပုံနှင့် ဥပမာဝါကျများကို ဘေးချင်းယှဉ် နှိုင်းယှဉ်ပါ။"
          icon={<GitCompare className="w-4 h-4 text-primary" />}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {itemA && itemB && (
                <Button
                  type="button"
                  variant="tint-indigo"
                  size="xs"
                  data-testid="grammar-compare-notebooklm-btn"
                  onClick={() => setIsNotebookLmOpen(true)}
                  leftIcon={<Headphones className="w-3.5 h-3.5" />}
                >
                  NotebookLM
                </Button>
              )}
              {onExit && (
                <Button variant="secondary" size="xs" onClick={onExit}>
                  <span className="font-myanmar leading-[1.68] py-0.5">နောက်သို့</span>
                </Button>
              )}
            </div>
          }
        />

        {/* Level Filter + Search */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['ALL', 'N5', 'N4', 'N3', 'N2'] as LevelFilter[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-testid={`grammar-compare-level-${lvl}`}
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border cursor-pointer transition ${
                  levelFilter === lvl
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-[var(--surface-subtle)] text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {lvl === 'ALL' ? 'ALL' : lvl}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-testid="grammar-compare-search"
              aria-label="Search grammar pattern, meaning, or lesson ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="သဒ္ဒါပုံစံ၊ အဓိပ္ပာယ် သို့မဟုတ် lesson id ရှာဖွေပါ..."
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl pl-8 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 font-myanmar leading-[1.68]"
            />
          </div>
        </div>

        {/* Two Pickers + Swap */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div className="space-y-1 min-w-0">
            <label
              htmlFor="grammar-compare-select-a"
              className="text-[11px] font-bold text-foreground font-myanmar leading-[1.68] py-0.5 block"
            >
              ပုံစံ A (Pattern A)
            </label>
            <select
              id="grammar-compare-select-a"
              data-testid="grammar-compare-select-a"
              value={selectedAId}
              onChange={(e) => setSelectedAId(e.target.value)}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground font-japanese focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            >
              {itemA && !filteredOptions.some((o) => o.grammar.id === itemA.grammar.id) && (
                <option value={itemA.grammar.id}>
                  [{itemA.level}] {itemA.grammar.pattern} — {itemA.grammar.meaning.slice(0, 45)}
                </option>
              )}
              {filteredOptions.map((item) => (
                <option key={item.grammar.id} value={item.grammar.id}>
                  [{item.level} · {item.lessonId}] {item.grammar.pattern} — {item.grammar.meaning.slice(0, 40)}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSwap}
            title="A နှင့် B နေရာလဲမည်"
            aria-label="Swap Pattern A and B"
            className="self-center md:self-end"
            leftIcon={<ArrowLeftRight className="w-3.5 h-3.5" />}
          >
            <span className="font-myanmar leading-[1.68] py-0.5">လဲမည်</span>
          </Button>

          <div className="space-y-1 min-w-0">
            <label
              htmlFor="grammar-compare-select-b"
              className="text-[11px] font-bold text-foreground font-myanmar leading-[1.68] py-0.5 block"
            >
              ပုံစံ B (Pattern B)
            </label>
            <select
              id="grammar-compare-select-b"
              data-testid="grammar-compare-select-b"
              value={selectedBId}
              onChange={(e) => setSelectedBId(e.target.value)}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground font-japanese focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            >
              {itemB && !filteredOptions.some((o) => o.grammar.id === itemB.grammar.id) && (
                <option value={itemB.grammar.id}>
                  [{itemB.level}] {itemB.grammar.pattern} — {itemB.grammar.meaning.slice(0, 45)}
                </option>
              )}
              {filteredOptions.map((item) => (
                <option key={item.grammar.id} value={item.grammar.id}>
                  [{item.level} · {item.lessonId}] {item.grammar.pattern} — {item.grammar.meaning.slice(0, 40)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Related / similarGrammarIds shortcuts */}
        {relatedForA.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              ဆက်စပ်သဒ္ဒါ (B တွင် ဖွင့်ရန်):
            </span>
            {relatedForA.slice(0, 5).map((rel) => (
              <button
                key={rel.grammar.id}
                type="button"
                onClick={() => setSelectedBId(rel.grammar.id)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-japanese bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] hover:brightness-95 cursor-pointer"
              >
                {rel.grammar.pattern} ({rel.level})
              </button>
            ))}
          </div>
        )}
      </PaperCard>

      {isLoading ? (
        <LoadingState label="သဒ္ဒါပုံစံများ ဖတ်ယူနေပါသည်..." className="min-h-[24vh]" />
      ) : loadError ? (
        <EmptyStateCard
          icon={<GitCompare className="w-5 h-5" />}
          title={loadError}
          description="ကျေးဇူးပြု၍ Page ပြန်လည်ဖွင့်ပြီး ထပ်မံကြိုးစားပါ။"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {renderColumn(itemA, 'A')}
          {renderColumn(itemB, 'B')}
        </div>
      )}

      {/* 3B: Side-by-Side Comparison Mini-Quiz */}
      {!isLoading && !loadError && itemA && itemB && activeQuizItem && (
        <PaperCard
          data-testid="grammar-compare-mini-quiz"
          variant="default"
          padding="md"
          radius="2xl"
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
              <h3 className="text-sm font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                ဘယ်သဒ္ဒါပုံစံ မှန်သလဲ (Mini-Quiz)
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <StatusBadge tone="indigo" size="xs">
                {(quizIdx % quizItems.length) + 1} / {quizItems.length}
              </StatusBadge>
              <span className="text-muted-foreground">
                Score: <strong className="text-foreground">{quizCorrect}/{quizAnswered}</strong>
              </span>
              <button
                type="button"
                aria-label="Reset grammar compare quiz"
                onClick={() => {
                  setQuizIdx(0);
                  setPickedSide(null);
                  setQuizCorrect(0);
                  setQuizAnswered(0);
                }}
                className="p-1 rounded-lg border border-border bg-[var(--surface-subtle)] hover:bg-muted cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              အောက်ပါ အဓိပ္ပာယ်နှင့် ကိုက်ညီသော သဒ္ဒါပုံစံ (A သို့မဟုတ် B) ကို ရွေးပါ။
            </p>
            {activeQuizItem.promptMy && (
              <p className="text-sm font-semibold text-foreground font-myanmar leading-[1.68] py-0.5">
                {activeQuizItem.promptMy}
              </p>
            )}
            {activeQuizItem.promptEn && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {activeQuizItem.promptEn}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {([
              { side: 'A' as const, item: itemA },
              { side: 'B' as const, item: itemB },
            ]).map(({ side, item }) => {
              const isPicked = pickedSide === side;
              const isCorrect = activeQuizItem.answerSide === side;
              let cls = 'bg-card border-border text-foreground hover:bg-[var(--surface-subtle)]';
              if (pickedSide !== null && isCorrect) {
                cls = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]';
              } else if (isPicked && !isCorrect) {
                cls = 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
              }
              return (
                <button
                  key={side}
                  type="button"
                  data-testid={`grammar-compare-quiz-choice-${side}`}
                  disabled={pickedSide !== null}
                  onClick={() => {
                    if (pickedSide !== null) return;
                    setPickedSide(side);
                    setQuizAnswered((c) => c + 1);
                    if (side === activeQuizItem.answerSide) {
                      setQuizCorrect((c) => c + 1);
                    }
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="text-[10px] font-mono opacity-75 mb-0.5">Option {side}</div>
                  <div className="text-sm font-bold font-japanese break-words">
                    {item.grammar.pattern}
                  </div>
                </button>
              );
            })}
          </div>

          {pickedSide !== null && (
            <div className="rounded-xl border border-border bg-[var(--surface-subtle)] p-3 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold font-myanmar leading-[1.68] py-0.5">
                {pickedSide === activeQuizItem.answerSide ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0" />
                    <span className="text-[var(--tone-emerald-fg)]">မှန်ကန်ပါသည်!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0" />
                    <span className="text-[var(--tone-rose-fg)]">
                      အဖြေမှန်: {activeQuizItem.answerSide} ({activeQuizItem.pattern})
                    </span>
                  </>
                )}
              </div>
              <div className="text-sm font-japanese text-foreground leading-relaxed">
                {activeQuizItem.sentenceJa}
              </div>
              {activeQuizItem.sentenceKana && (
                <div className="text-[11px] font-japanese text-muted-foreground">
                  {activeQuizItem.sentenceKana}
                </div>
              )}
              <Button
                type="button"
                variant="primary"
                size="xs"
                onClick={() => {
                  setPickedSide(null);
                  setQuizIdx((i) => (i + 1) % quizItems.length);
                }}
              >
                Next Question →
              </Button>
            </div>
          )}
        </PaperCard>
      )}

      <NotebookLmBridgeModal
        isOpen={isNotebookLmOpen}
        onClose={() => setIsNotebookLmOpen(false)}
        customSource={{
          title: `Grammar Compare: ${itemA?.grammar.pattern || 'A'} vs ${itemB?.grammar.pattern || 'B'}`,
          level: itemA?.level || 'N3',
          filename: 'grammar-compare-recap.md',
          markdown: buildGrammarCompareMarkdown(itemA, itemB),
          defaultMode: 'deep',
          defaultFocusNote:
            itemA && itemB
              ? `${itemA.grammar.pattern} နဲ့ ${itemB.grammar.pattern} ကွာခြားချက်ကို အဓိကထားရှင်းပြပေးပါ`
              : undefined,
        }}
      />
    </div>
  );
};
