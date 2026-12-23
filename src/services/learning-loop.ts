/**
 * Local client-side learning loop utilities (no account, no server, no FSRS edits):
 *  1. Daily Loop (5 checkable tasks persisted per calendar day, resets next day)
 *  2. Weakness Tracker (per-item and per-section accuracy/error counters)
 *  3. Interleaving helper (mixes old/review items with new items)
 *  4. Active Recall & Words-in-Context exercise builder from existing lesson packs
 */
import type { LessonPack } from '../domain/models/types';

export type DailyTaskId =
  | 'srs_due'
  | 'new_lesson'
  | 'listening'
  | 'dictation_compare'
  | 'mistake_review';

export interface DailyLoopState {
  dateKey: string; // Local 'YYYY-MM-DD'
  completed: Record<DailyTaskId, boolean>;
}

export const DAILY_LOOP_STORAGE_KEY = 'nihongo_daily_loop_v1';
export const WEAKNESS_TRACKER_STORAGE_KEY = 'nihongo_weakness_tracker_v1';

export const DAILY_TASK_ORDER: DailyTaskId[] = [
  'srs_due',
  'new_lesson',
  'listening',
  'dictation_compare',
  'mistake_review',
];

export const DAILY_TASK_META: Record<
  DailyTaskId,
  { titleMy: string; titleEn: string; ctaMy: string }
> = {
  srs_due: {
    titleMy: 'SRS ကတ်များ ပြန်လေ့ကျင့်ရန်',
    titleEn: 'SRS Due Review',
    ctaMy: 'SRS ဖွင့်မည်',
  },
  new_lesson: {
    titleMy: 'သင်ခန်းစာအသစ် ဆက်လေ့လာရန်',
    titleEn: 'New Lesson',
    ctaMy: 'သင်ခန်းစာ စမည်',
  },
  listening: {
    titleMy: 'နားထောင် လေ့ကျင့်ခန်း (Listening)',
    titleEn: 'Listening Practice',
    ctaMy: 'နားထောင်မည်',
  },
  dictation_compare: {
    titleMy: 'Dictation / သဒ္ဒါနှိုင်းယှဉ်',
    titleEn: 'Dictation / Grammar Compare',
    ctaMy: 'လေ့ကျင့်မည်',
  },
  mistake_review: {
    titleMy: 'အမှားနှင့် အားနည်းချက် ပြန်လေ့ကျင့်ရန်',
    titleEn: 'Mistake & Weakness Review',
    ctaMy: 'အမှားစစ်မည်',
  },
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyDailyLoopState(date: Date = new Date()): DailyLoopState {
  return {
    dateKey: getLocalDateKey(date),
    completed: {
      srs_due: false,
      new_lesson: false,
      listening: false,
      dictation_compare: false,
      mistake_review: false,
    },
  };
}

export function loadDailyLoopState(now: Date = new Date()): DailyLoopState {
  const todayKey = getLocalDateKey(now);
  if (typeof globalThis.localStorage === 'undefined') {
    return createEmptyDailyLoopState(now);
  }
  try {
    const raw = globalThis.localStorage.getItem(DAILY_LOOP_STORAGE_KEY);
    if (!raw) return createEmptyDailyLoopState(now);
    const parsed = JSON.parse(raw) as Partial<DailyLoopState>;
    // Automatically reset all 5 tasks on a new calendar day
    if (!parsed || parsed.dateKey !== todayKey || !parsed.completed) {
      const fresh = createEmptyDailyLoopState(now);
      globalThis.localStorage.setItem(DAILY_LOOP_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return {
      dateKey: todayKey,
      completed: {
        srs_due: Boolean(parsed.completed.srs_due),
        new_lesson: Boolean(parsed.completed.new_lesson),
        listening: Boolean(parsed.completed.listening),
        dictation_compare: Boolean(parsed.completed.dictation_compare),
        mistake_review: Boolean(parsed.completed.mistake_review),
      },
    };
  } catch {
    return createEmptyDailyLoopState(now);
  }
}

export function saveDailyLoopState(state: DailyLoopState): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(DAILY_LOOP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleDailyTask(taskId: DailyTaskId, now: Date = new Date()): DailyLoopState {
  const current = loadDailyLoopState(now);
  const next: DailyLoopState = {
    dateKey: current.dateKey,
    completed: {
      ...current.completed,
      [taskId]: !current.completed[taskId],
    },
  };
  saveDailyLoopState(next);
  return next;
}

export function markDailyTaskDone(taskId: DailyTaskId, now: Date = new Date()): DailyLoopState {
  const current = loadDailyLoopState(now);
  if (current.completed[taskId]) return current;
  const next: DailyLoopState = {
    dateKey: current.dateKey,
    completed: {
      ...current.completed,
      [taskId]: true,
    },
  };
  saveDailyLoopState(next);
  return next;
}

export function pickRecommendedNextTask(
  state: DailyLoopState,
  context: { dueSrsCount: number; weakItemCount: number }
): DailyTaskId | null {
  if (context.dueSrsCount > 0 && !state.completed.srs_due) {
    return 'srs_due';
  }
  if (!state.completed.new_lesson) {
    return 'new_lesson';
  }
  if (context.weakItemCount > 0 && !state.completed.mistake_review) {
    return 'mistake_review';
  }
  for (const id of DAILY_TASK_ORDER) {
    if (!state.completed[id]) return id;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 5. Local Weakness Tracker (separate from FSRS)
// ---------------------------------------------------------------------------

export type PracticeSection = 'context' | 'vocab' | 'dialogue' | 'grammar' | 'listening';

export interface WeaknessRecord {
  itemId: string;
  label: string;
  reading?: string;
  section: PracticeSection;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  lessonId: string;
  wrongCount: number;
  rightCount: number;
  lastAttemptAt: string;
}

export type WeaknessStore = Record<string, WeaknessRecord>;

export function loadWeaknessStore(): WeaknessStore {
  if (typeof globalThis.localStorage === 'undefined') return {};
  try {
    const raw = globalThis.localStorage.getItem(WEAKNESS_TRACKER_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as WeaknessStore) : {};
  } catch {
    return {};
  }
}

export function saveWeaknessStore(store: WeaknessStore): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(WEAKNESS_TRACKER_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function recordPracticeAttempt(params: {
  itemId: string;
  label: string;
  reading?: string;
  section: PracticeSection;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  lessonId: string;
  isCorrect: boolean;
  now?: Date;
}): WeaknessStore {
  const store = loadWeaknessStore();
  const prev = store[params.itemId];
  store[params.itemId] = {
    itemId: params.itemId,
    label: params.label,
    reading: params.reading ?? prev?.reading,
    section: params.section,
    level: params.level,
    lessonId: params.lessonId,
    wrongCount: (prev?.wrongCount ?? 0) + (params.isCorrect ? 0 : 1),
    rightCount: (prev?.rightCount ?? 0) + (params.isCorrect ? 1 : 0),
    lastAttemptAt: (params.now ?? new Date()).toISOString(),
  };
  saveWeaknessStore(store);
  return store;
}

export function getWeakestItems(store: WeaknessStore, limit = 15): WeaknessRecord[] {
  return Object.values(store)
    .filter((r) => r.wrongCount > 0)
    .sort((a, b) => {
      const scoreA = a.wrongCount - a.rightCount * 0.5;
      const scoreB = b.wrongCount - b.rightCount * 0.5;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.wrongCount - a.wrongCount;
    })
    .slice(0, limit);
}

export interface SectionWeaknessStat {
  section: PracticeSection;
  labelMy: string;
  wrong: number;
  total: number;
  accuracyPct: number;
}

export const SECTION_LABELS_MY: Record<PracticeSection, string> = {
  context: 'စာကြောင်းထဲက ဝေါဟာရ',
  vocab: 'ဝေါဟာရ ပြန်ဖော်ထုတ်မှု',
  dialogue: 'စကားပြော ပြောဆို/ရိုက်',
  grammar: 'သဒ္ဒါ',
  listening: 'နားထောင်မှု',
};

export function getSectionWeaknessStats(store: WeaknessStore): SectionWeaknessStat[] {
  const agg = new Map<PracticeSection, { wrong: number; right: number }>();
  for (const rec of Object.values(store)) {
    const entry = agg.get(rec.section) || { wrong: 0, right: 0 };
    entry.wrong += rec.wrongCount;
    entry.right += rec.rightCount;
    agg.set(rec.section, entry);
  }
  const stats: SectionWeaknessStat[] = [];
  for (const [section, counts] of agg.entries()) {
    const total = counts.wrong + counts.right;
    if (total === 0) continue;
    stats.push({
      section,
      labelMy: SECTION_LABELS_MY[section],
      wrong: counts.wrong,
      total,
      accuracyPct: Math.round((counts.right / total) * 100),
    });
  }
  return stats.sort((a, b) => a.accuracyPct - b.accuracyPct || b.wrong - a.wrong);
}

export function clearWeaknessStore(): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.removeItem(WEAKNESS_TRACKER_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

// ---------------------------------------------------------------------------
// 4. Interleaving helper (mix old/review and new items cleanly)
// ---------------------------------------------------------------------------

export function interleaveOldAndNew<T>(
  oldItems: T[],
  newItems: T[],
  maxTotal = 12
): T[] {
  const mixed: T[] = [];
  let oi = 0;
  let ni = 0;
  // Pattern: old, new, new, old, new, new ... (falls back gracefully when one side exhausts)
  let step = 0;
  while (mixed.length < maxTotal && (oi < oldItems.length || ni < newItems.length)) {
    const preferOld = step % 2 === 0;
    if (preferOld && oi < oldItems.length) {
      mixed.push(oldItems[oi++]);
    } else if (!preferOld && ni < newItems.length) {
      mixed.push(newItems[ni++]);
    } else if (oi < oldItems.length) {
      mixed.push(oldItems[oi++]);
    } else if (ni < newItems.length) {
      mixed.push(newItems[ni++]);
    }
    step++;
  }
  return mixed;
}

// ---------------------------------------------------------------------------
// 2 & 3. Active Recall Production + Words-in-Context Exercise Generator
// ---------------------------------------------------------------------------

export type RecallExerciseKind = 'context_cloze' | 'dialogue_speak' | 'meaning_recall';

export interface RecallExercise {
  id: string;
  itemId: string;
  lessonId: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  kind: RecallExerciseKind;
  section: PracticeSection;
  isOld: boolean;
  promptMy: string;
  contextSentence?: string; // Sentence/dialogue with blank or full prompt
  fullSentence: string; // Full correct Japanese sentence or dialogue turn
  targetAnswerJa: string;
  targetAnswerKana?: string;
  acceptedAnswers: string[];
  meaningMy: string;
  meaningEn: string;
  speaker?: string;
  audioUrl?: string;
}

function buildExercisesFromPack(
  pack: LessonPack,
  isOld: boolean,
  maxPerPack: number
): RecallExercise[] {
  const out: RecallExercise[] = [];
  const sentences = pack.sentences || [];
  const vocabs = pack.vocabularies || [];
  const audioUrl =
    pack.listening?.audio?.kind === 'file' ? pack.listening.audio.fileId : undefined;

  // 1) Words-in-Context cloze typing exercises using real sentences containing vocab.ja
  for (const v of vocabs) {
    if (out.length >= maxPerPack) break;
    if (!v.ja || v.ja.length < 1) continue;
    const matchSentence = sentences.find((s) => s.ja && s.ja.includes(v.ja));
    if (!matchSentence) continue;

    const blanked = matchSentence.ja.replace(v.ja, '（　　　）');
    const meaningMy = v.meaningMy || v.meaningMyanmar || v.my || '';
    const meaningEn = v.en || '';
    const sentenceMy =
      matchSentence.translation?.my || (matchSentence as any).translationMy || matchSentence.meaningMy || '';
    const sentenceEn = matchSentence.translation?.en || '';

    out.push({
      id: `ctx:${v.id}`,
      itemId: v.id,
      lessonId: pack.id,
      level: pack.level,
      kind: 'context_cloze',
      section: 'context',
      isOld,
      promptMy: `စာကြောင်းအတွင်းရှိ ကွက်လပ် (${meaningMy || meaningEn}) တွင် ထည့်ရမည့် ဂျပန်စကားလုံးကို ရိုက်ထည့်ပါ (သို့) ပြောပါ။`,
      contextSentence: blanked,
      fullSentence: matchSentence.ja,
      targetAnswerJa: v.ja,
      targetAnswerKana: v.kana,
      acceptedAnswers: Array.from(new Set([v.ja, v.kana].filter((x): x is string => Boolean(x)))),
      meaningMy: sentenceMy || meaningMy,
      meaningEn: sentenceEn || meaningEn,
      audioUrl,
    });
  }

  // 2) Dialogue speaking / typing production exercise from listening turns
  const turns = pack.listening?.turns || [];
  if (turns.length > 0 && out.length < maxPerPack + 1) {
    const t = turns[0];
    if (t?.ja && t.ja.trim()) {
      out.push({
        id: `dlg:${pack.id}:0`,
        itemId: `${pack.id}:turn0`,
        lessonId: pack.id,
        level: pack.level,
        kind: 'dialogue_speak',
        section: 'dialogue',
        isOld,
        promptMy: 'စကားပြောဝါကျကို နားထောင်ပြီး အသံထွက် ပြန်ပြောပါ (သို့) ရိုက်ထည့်ပါ။',
        contextSentence: t.speaker ? `${t.speaker}: （…）` : undefined,
        fullSentence: t.ja,
        targetAnswerJa: t.ja,
        targetAnswerKana: t.kana,
        acceptedAnswers: Array.from(new Set([t.ja, t.kana].filter((x): x is string => Boolean(x)))),
        meaningMy: t.my || t.translationMy || t.myanmar || '',
        meaningEn: t.en || '',
        speaker: t.speaker,
        audioUrl,
      });
    }
  }

  // 3) Fallback active-recall typing (no blank match available)
  if (out.length === 0 && vocabs.length > 0) {
    const v = vocabs[0];
    const meaningMy = v.meaningMy || v.meaningMyanmar || v.my || '';
    const meaningEn = v.en || '';
    out.push({
      id: `voc:${v.id}`,
      itemId: v.id,
      lessonId: pack.id,
      level: pack.level,
      kind: 'meaning_recall',
      section: 'vocab',
      isOld,
      promptMy: 'အောက်ပါ အဓိပ္ပာယ်နှင့် ကိုက်ညီသော ဂျပန်စကားလုံးကို ရိုက်ထည့်ပါ (သို့) ပြောပါ။',
      fullSentence: v.ja,
      targetAnswerJa: v.ja,
      targetAnswerKana: v.kana,
      acceptedAnswers: Array.from(new Set([v.ja, v.kana].filter((x): x is string => Boolean(x)))),
      meaningMy,
      meaningEn,
      audioUrl,
    });
  }

  return out;
}

export function buildRecallPracticeSession(params: {
  currentPacks: LessonPack[];
  oldPacks: LessonPack[];
  weaknessStore: WeaknessStore;
  mode: 'interleaved' | 'context' | 'weakness';
  maxItems?: number;
}): RecallExercise[] {
  const maxItems = params.maxItems ?? 10;

  const newExercises = params.currentPacks.flatMap((p) => buildExercisesFromPack(p, false, 3));
  const oldExercises = params.oldPacks.flatMap((p) => buildExercisesFromPack(p, true, 3));

  if (params.mode === 'context') {
    const oldCtx = oldExercises.filter((e) => e.kind === 'context_cloze');
    const newCtx = newExercises.filter((e) => e.kind === 'context_cloze');
    return interleaveOldAndNew(oldCtx, newCtx, maxItems);
  }

  if (params.mode === 'weakness') {
    const allById = new Map<string, RecallExercise>();
    for (const ex of [...oldExercises, ...newExercises]) {
      allById.set(ex.itemId, ex);
    }
    const weakest = getWeakestItems(params.weaknessStore, maxItems * 2);
    const targeted: RecallExercise[] = [];
    for (const w of weakest) {
      const match = allById.get(w.itemId);
      if (match) targeted.push({ ...match, isOld: true });
      if (targeted.length >= maxItems) break;
    }
    if (targeted.length > 0) {
      // Top up slightly with interleaved items only if fewer than maxItems
      if (targeted.length < Math.min(4, maxItems)) {
        const seen = new Set(targeted.map((t) => t.itemId));
        const fill = interleaveOldAndNew(oldExercises, newExercises, maxItems).filter(
          (e) => !seen.has(e.itemId)
        );
        return [...targeted, ...fill].slice(0, maxItems);
      }
      return targeted;
    }
    return interleaveOldAndNew(oldExercises, newExercises, maxItems);
  }

  return interleaveOldAndNew(oldExercises, newExercises, maxItems);
}
