import { DokkaiGlossaryItem } from '../domain/assessment/dokkai-catalog';
import { LessonPack, SRSCard } from '../domain/models/types';
import { db } from '../data/db/dexie-db';

const KANJI_RE = /[\u4E00-\u9FAF\u3400-\u4DBF]/;

export interface ReaderToken {
  text: string;
  item?: DokkaiGlossaryItem;
}

/**
 * Extracts glossary terms stored directly on `pack.reading.glossary`
 * (which `convertLessonReadingToDokkai` omits).
 */
export function buildGlossaryFromReadingPack(pack: LessonPack): DokkaiGlossaryItem[] {
  const raw = pack.reading?.glossary;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((g) => g && typeof g.term === 'string' && g.term.trim().length > 0)
    .map((g) => ({
      term: g.term.normalize('NFKC').trim(),
      reading: g.reading || '',
      meaningEn: g.meaning || '',
      meaningMy: g.meaningMy || g.meaningMyanmar || '',
      level: pack.level,
    }));
}

/**
 * Merges base and extra glossary entries by normalized `term`, filling missing Burmese/English fields.
 */
export function mergeGlossaryItems(
  base: DokkaiGlossaryItem[],
  extra: DokkaiGlossaryItem[]
): DokkaiGlossaryItem[] {
  const byTerm = new Map<string, DokkaiGlossaryItem>();
  for (const raw of [...base, ...extra]) {
    const term = raw?.term?.normalize('NFKC').trim();
    if (!term) continue;
    const rawMeaningEn = raw.meaningEn || (raw as unknown as { meaning?: string }).meaning || '';
    const rawMeaningMy =
      raw.meaningMy || (raw as unknown as { meaningMyanmar?: string }).meaningMyanmar || '';
    const prev = byTerm.get(term);
    if (!prev) {
      byTerm.set(term, {
        ...raw,
        term,
        meaningEn: rawMeaningEn,
        meaningMy: rawMeaningMy,
      });
    } else {
      byTerm.set(term, {
        ...prev,
        reading: prev.reading || raw.reading,
        pos: prev.pos || raw.pos,
        meaningEn: prev.meaningEn || rawMeaningEn,
        meaningMy: prev.meaningMy || rawMeaningMy,
        level: prev.level || raw.level,
      });
    }
  }
  return Array.from(byTerm.values());
}

/**
 * Deduplicates passage glossary chips so curated `reading.glossary` terms take priority
 * and overlapping cross-lesson sub-terms (e.g. `学校` inside `日本語学校`, `辞書` inside
 * `電子辞書`, or short kana-only particles like `から`/`います`) do not create duplicate chips.
 */
export function dedupePassageGlossaryChips(
  matched: DokkaiGlossaryItem[],
  priorityTerms: Set<string>
): DokkaiGlossaryItem[] {
  const seen = new Set<string>();
  const kept: DokkaiGlossaryItem[] = [];
  const priorityList: string[] = [];

  for (const item of matched) {
    const norm = item.term.normalize('NFKC').trim();
    if (!norm || seen.has(norm)) continue;
    if (priorityTerms.has(norm)) {
      seen.add(norm);
      priorityList.push(norm);
      kept.push({ ...item, term: norm });
    }
  }

  for (const item of matched) {
    const norm = item.term.normalize('NFKC').trim();
    if (!norm || seen.has(norm)) continue;
    // Skip short kana-only particles/auxiliaries from cross-lesson fallback
    if (!KANJI_RE.test(norm) && norm.length <= 3) continue;
    // Skip cross-lesson terms subsumed by a curated glossary compound (e.g. 辞書 inside 電子辞書)
    if (priorityList.some((p) => p !== norm && p.includes(norm))) continue;
    // Skip duplicate non-priority sub-term if a longer kept term already shares the same reading/meaning
    if (
      kept.some(
        (k) =>
          k.term !== norm &&
          (k.term.includes(norm) || norm.includes(k.term)) &&
          Boolean(k.meaningMy && item.meaningMy && k.meaningMy === item.meaningMy)
      )
    ) {
      continue;
    }
    seen.add(norm);
    kept.push({ ...item, term: norm });
  }

  return kept;
}

/**
 * Produces safe surface substrings to match inside Japanese reading text:
 * - Always matches the exact `term` (unless it is a single kana character)
 * - For `〜ます` verbs (e.g. `飲みます`), also matches the `>= 2`-char stem (`飲み`)
 * - For dictionary verbs ending in kana (e.g. `終わる`), also matches the `>= 2`-char stem (`終わ`)
 */
function getMatchPatterns(item: DokkaiGlossaryItem): string[] {
  const term = item.term.trim();
  if (!term) return [];
  const patterns: string[] = [];
  if (term.length >= 2 || KANJI_RE.test(term)) {
    patterns.push(term);
  }
  if (term.endsWith('ます') && term.length >= 4) {
    const stem = term.slice(0, -2);
    if (stem.length >= 2 && KANJI_RE.test(stem)) {
      patterns.push(stem);
    }
  } else if (/[うくぐすつぬぶむる]$/.test(term) && term.length >= 3 && KANJI_RE.test(term)) {
    const stem = term.slice(0, -1);
    if (stem.length >= 2 && KANJI_RE.test(stem)) {
      patterns.push(stem);
    }
  }
  return patterns;
}

/**
 * Filters a glossary down to entries that actually appear in `passageText`
 * (via exact match or safe verb stem match). Keeps regex/rendering fast on mobile.
 */
export function filterGlossaryForPassage(
  passageText: string,
  glossary: DokkaiGlossaryItem[]
): DokkaiGlossaryItem[] {
  if (!passageText || glossary.length === 0) return [];
  const matched: DokkaiGlossaryItem[] = [];
  for (const item of glossary) {
    const patterns = getMatchPatterns(item);
    if (patterns.some((p) => passageText.includes(p))) {
      matched.push(item);
    }
  }
  return matched;
}

/**
 * Tokenizes a Japanese sentence against a glossary using longest-first matching
 * (supporting exact terms and safe conjugated verb stems like `飲み` -> `飲みます`).
 */
export function tokenizeSentenceWithGlossary(
  sentenceText: string,
  glossary: DokkaiGlossaryItem[]
): ReaderToken[] {
  if (!sentenceText) return [];
  if (!glossary || glossary.length === 0) return [{ text: sentenceText }];

  const patternToItem = new Map<string, DokkaiGlossaryItem>();
  for (const item of glossary) {
    for (const pat of getMatchPatterns(item)) {
      const existing = patternToItem.get(pat);
      // Prefer exact term match over stem match if two items collide on a stem
      if (!existing || item.term === pat) {
        patternToItem.set(pat, item);
      }
    }
  }

  const patterns = Array.from(patternToItem.keys()).sort((a, b) => b.length - a.length);
  if (patterns.length === 0) return [{ text: sentenceText }];

  const escaped = patterns.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = sentenceText.split(regex);

  const tokens: ReaderToken[] = [];
  for (const part of parts) {
    if (!part) continue;
    const item = patternToItem.get(part);
    tokens.push(item ? { text: part, item } : { text: part });
  }
  return tokens;
}

/**
 * Reads vocabulary entries ONLY from already-cached IndexedDB `lesson_packs`
 * (zero network requests), so words learned in earlier lessons become tappable in Reading.
 */
export async function loadCachedCrossLessonGlossary(): Promise<DokkaiGlossaryItem[]> {
  try {
    const packs = await db.lesson_packs.toArray();
    const collected: DokkaiGlossaryItem[] = [];
    for (const pack of packs) {
      if (Array.isArray(pack.vocabularies)) {
        for (const v of pack.vocabularies) {
          if (v?.ja) {
            collected.push({
              term: v.ja,
              reading: v.kana || '',
              pos: v.pos,
              meaningEn: v.en || '',
              meaningMy: v.my || '',
              level: pack.level,
            });
          }
        }
      }
      collected.push(...buildGlossaryFromReadingPack(pack));
    }
    return mergeGlossaryItems([], collected);
  } catch {
    return [];
  }
}

/**
 * Deterministic mined-word SRS card builder (no changes to FSRS algorithm).
 */
export function buildMinedWordCard(
  item: DokkaiGlossaryItem,
  passageId: string,
  sentenceContext: string,
  nowIso: string = new Date().toISOString()
): SRSCard {
  const term = item.term.trim();
  const meaningMy = (item.meaningMy || '').trim();
  const meaningEn = (item.meaningEn || '').trim();

  return {
    id: `mine_vocab_${term}`,
    itemId: `vocab_dokkai_${term}`,
    lessonId: passageId,
    itemType: 'vocab',
    facet: 'meaning',
    prompt: term,
    reading: item.reading || undefined,
    meaning: meaningEn || meaningMy || term,
    meaningMy: meaningMy || undefined,
    meaningMyanmar: meaningMy || undefined,
    exampleSentence: sentenceContext,
    state: 'new',
    intervalDays: 1,
    repetition: 0,
    stability: 1.0,
    difficulty: 3,
    lapses: 0,
    isLeech: false,
    due: nowIso,
  };
}

/**
 * Loads which terms from `candidateTerms` already exist in the local SRS queue
 * so saved badges persist across page reloads and lesson changes.
 */
export async function loadMinedWordTerms(candidateTerms: string[]): Promise<Set<string>> {
  const saved = new Set<string>();
  if (candidateTerms.length === 0) return saved;
  const candidateSet = new Set(candidateTerms);

  try {
    const cards = await db.srs_cards.toArray();
    for (const card of cards) {
      if (card.itemId?.startsWith('vocab_dokkai_')) {
        const term = card.itemId.slice('vocab_dokkai_'.length);
        if (candidateSet.has(term)) saved.add(term);
      } else if (card.id?.startsWith('mine_vocab_')) {
        const term = card.id.slice('mine_vocab_'.length);
        if (candidateSet.has(term)) saved.add(term);
      } else if (card.itemType === 'vocab' && card.prompt && candidateSet.has(card.prompt)) {
        saved.add(card.prompt);
      }
    }
  } catch {
    // IndexedDB unavailable in restricted/SSR contexts
  }

  return saved;
}

/**
 * Saves a tapped reading word to local IndexedDB SRS review queue without duplicates.
 */
export async function saveWordToSrs(
  item: DokkaiGlossaryItem,
  passageId: string,
  sentenceContext: string
): Promise<{ card: SRSCard; alreadyExisted: boolean }> {
  const term = item.term.trim();
  const deterministicId = `mine_vocab_${term}`;
  const itemId = `vocab_dokkai_${term}`;

  const existingById = await db.srs_cards.get(deterministicId);
  if (existingById) {
    return { card: existingById, alreadyExisted: true };
  }

  const existingByItemId = await db.srs_cards.where('itemId').equals(itemId).first();
  if (existingByItemId) {
    return { card: existingByItemId, alreadyExisted: true };
  }

  const nowIso = new Date().toISOString();
  const newCard = buildMinedWordCard(item, passageId, sentenceContext, nowIso);
  await db.srs_cards.put(newCard);

  try {
    await db.study_events.add({
      id: `evt_mine_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: nowIso,
      type: 'exercise_attempted',
      lessonId: passageId,
      data: {
        term,
        source: 'dokkai_reader_miner',
        passageId,
      },
    });
  } catch {
    // Event telemetry failure must not block saving the SRS card
  }

  return { card: newCard, alreadyExisted: false };
}
