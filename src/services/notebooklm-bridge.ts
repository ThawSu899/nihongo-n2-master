import { LessonPack } from '../domain/models/types';

export type NotebookLmAudioMode =
  | 'deep'
  | 'shadow'
  | 'exam'
  | 'walk'
  | 'vocab'
  | 'kanji';

export interface NotebookLmModeMeta {
  id: NotebookLmAudioMode;
  label: string;
  labelMy: string;
  duration: string;
}

export interface NotebookLmMissedItem {
  prompt: string;
  promptMy?: string;
  answer: string;
  explanation?: string;
  explanationMy?: string;
}

export const DEFAULT_NOTEBOOKLM_URL = '';
export const DEFAULT_NOTEBOOKLM_LABEL = 'NotebookLM (Not Configured)';
export const NOTEBOOKLM_URL_STORAGE_KEY = 'nihongo_notebooklm_url_v1';
export const NOTEBOOKLM_SLOTS_STORAGE_KEY = 'nihongo_notebooklm_slots_v1';
export const NOTEBOOKLM_SYNC_STORAGE_KEY = 'nihongo_notebooklm_sync_v1';
export const MAX_ROLLING_HISTORY = 5;
export const DEFAULT_NOTEBOOKLM_MODE: NotebookLmAudioMode = 'deep';

export interface NotebookLmSlot {
  id: string;
  label: string;
  url: string;
}

export interface NotebookLmCustomSource {
  title: string;
  level: string;
  filename: string;
  markdown: string;
  defaultMode?: NotebookLmAudioMode;
  defaultFocusNote?: string;
}

export interface NotebookLmWeakItemLike {
  label: string;
  section?: string;
  wrongCount?: number;
}

export interface NotebookLmRollingEntry {
  lessonKey: string;
  level: string;
  number: number;
  title: string;
  markdown: string;
  updatedAt: string;
}

export interface NotebookLmSyncPayload {
  secretToken?: string;
  title: string;
  notebookMode: NotebookLmAudioMode;
  lessonMarkdown: string;
  audioPrompt: string;
  updatedAt: string;
}

export interface NotebookLmSyncConfig {
  enabled: boolean;
  autoDriveSyncOnComplete?: boolean;
  syncWebhookUrl: string;
  syncToken?: string;
  defaultMode: NotebookLmAudioMode;
  rollingHistory: NotebookLmRollingEntry[];
  pendingSnapshot?: NotebookLmSyncPayload | null;
  lastSyncedAt?: string | null;
  lastDocUrl?: string | null;
}

export interface NotebookLmSyncResult {
  ok: boolean;
  docUrl?: string;
  updatedAt?: string;
  queued?: boolean;
  skipped?: boolean;
  reason?: string;
}

export const NOTEBOOKLM_MODES: readonly NotebookLmModeMeta[] = [
  { id: 'deep', label: 'Deep', labelMy: 'အသေးစိတ် နားလည်ရန်', duration: '15-20 min' },
  { id: 'shadow', label: 'Shadow', labelMy: 'လိုက်ဆို လေ့ကျင့်ရန်', duration: '10-15 min' },
  { id: 'exam', label: 'Exam', labelMy: 'စာမေးပွဲ ထောင်ချောက်များ', duration: '15-20 min' },
  { id: 'walk', label: 'Walk', labelMy: 'လမ်းလျှောက်ရင်း နားထောင်', duration: '30-40 min' },
  { id: 'vocab', label: 'Vocab', labelMy: 'ဝေါဟာရ ပုံပြင်', duration: '15-20 min' },
  { id: 'kanji', label: 'Kanji', labelMy: 'ခန်းဂျီး ပုံပြင်', duration: '15-20 min' },
] as const;

export const NOTEBOOKLM_OCR_GUARDRAIL_MY =
  'သတိပြုရန်: TAK PDF OCR ဖတ်ရှုမှုတွင် Kanji စာလုံး သို့မဟုတ် အသံထွက် အနည်းငယ် လွဲနိုင်သဖြင့် အရေးကြီးသော Kanji နှင့် Reading များကို ရုပ်ပိုင်းဆိုင်ရာ JLPT N3 စာအုပ်နှင့် ပြန်လည်တိုက်ဆိုင်စစ်ဆေးပါ။';

/**
 * Checks whether a raw string is a safe HTTPS Google NotebookLM or Gemini Notebook URL.
 */
export function isValidNotebookLmUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'notebooklm.google.com') {
      return true;
    }
    if (
      host === 'gemini.google.com' &&
      (parsed.pathname === '/notebook' || parsed.pathname.startsWith('/notebook/'))
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Sanitizes a user-provided NotebookLM URL.
 * Allows only https://notebooklm.google.com/... or https://gemini.google.com/notebook/...
 * Falls back safely to DEFAULT_NOTEBOOKLM_URL on invalid/empty/non-HTTPS/arbitrary inputs.
 */
export function sanitizeNotebookLmUrl(rawUrl: string): string {
  if (!isValidNotebookLmUrl(rawUrl)) return DEFAULT_NOTEBOOKLM_URL;
  return new URL(rawUrl.trim()).toString();
}

export function getNotebookLmUrl(): string {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return DEFAULT_NOTEBOOKLM_URL;
  }
  try {
    const saved = localStorage.getItem(NOTEBOOKLM_URL_STORAGE_KEY) || '';
    return sanitizeNotebookLmUrl(saved);
  } catch {
    return DEFAULT_NOTEBOOKLM_URL;
  }
}

export function saveNotebookLmUrl(rawUrl: string): string {
  const safe = sanitizeNotebookLmUrl(rawUrl);
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(NOTEBOOKLM_URL_STORAGE_KEY, safe);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  return safe;
}

export function resetNotebookLmUrl(): string {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(NOTEBOOKLM_URL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return DEFAULT_NOTEBOOKLM_URL;
}

export function getNotebookLmDisplayLabel(url: string): string {
  const safe = sanitizeNotebookLmUrl(url);
  if (safe === DEFAULT_NOTEBOOKLM_URL) {
    return DEFAULT_NOTEBOOKLM_LABEL;
  }
  const slots = loadNotebookLmSlots();
  const matched = slots.find((s) => s.url === safe);
  if (matched) return matched.label;
  try {
    const parsed = new URL(safe);
    return `Custom (${parsed.hostname})`;
  } catch {
    return DEFAULT_NOTEBOOKLM_LABEL;
  }
}

export function getDefaultNotebookLmSlot(): NotebookLmSlot | null {
  if (!DEFAULT_NOTEBOOKLM_URL) return null;
  return {
    id: 'default-notebook',
    label: DEFAULT_NOTEBOOKLM_LABEL,
    url: DEFAULT_NOTEBOOKLM_URL,
  };
}

export function loadNotebookLmSlots(): NotebookLmSlot[] {
  const defaultSlot = getDefaultNotebookLmSlot();
  const baseList: NotebookLmSlot[] = defaultSlot ? [defaultSlot] : [];
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return baseList;
  }
  try {
    const raw = localStorage.getItem(NOTEBOOKLM_SLOTS_STORAGE_KEY);
    if (!raw) return baseList;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return baseList;
    const seen = new Set<string>(baseList.map((s) => s.url));
    const list: NotebookLmSlot[] = [...baseList];
    for (const item of parsed) {
      if (!item || typeof item.label !== 'string' || typeof item.url !== 'string') continue;
      if (!isValidNotebookLmUrl(item.url)) continue;
      const safeUrl = sanitizeNotebookLmUrl(item.url);
      if (seen.has(safeUrl)) continue;
      seen.add(safeUrl);
      const label = cleanText(item.label).slice(0, 40) || 'Custom Notebook';
      list.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `slot_${list.length}`,
        label,
        url: safeUrl,
      });
    }
    return list;
  } catch {
    return baseList;
  }
}

export function saveNotebookLmSlots(slots: NotebookLmSlot[]): NotebookLmSlot[] {
  const defaultSlot = getDefaultNotebookLmSlot();
  const seen = new Set<string>(defaultSlot ? [defaultSlot.url] : []);
  const clean: NotebookLmSlot[] = defaultSlot ? [defaultSlot] : [];
  for (const s of slots) {
    if (!s || !isValidNotebookLmUrl(s.url)) continue;
    const safeUrl = sanitizeNotebookLmUrl(s.url);
    if (seen.has(safeUrl)) continue;
    seen.add(safeUrl);
    clean.push({
      id: s.id?.trim() || `slot_${clean.length}`,
      label: cleanText(s.label).slice(0, 40) || 'Custom Notebook',
      url: safeUrl,
    });
  }
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(NOTEBOOKLM_SLOTS_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage errors
    }
  }
  return clean;
}

export function addNotebookLmSlot(label: string, rawUrl: string): NotebookLmSlot[] | null {
  if (!isValidNotebookLmUrl(rawUrl)) return null;
  const safeUrl = sanitizeNotebookLmUrl(rawUrl);
  const existing = loadNotebookLmSlots();
  const trimmedLabel = cleanText(label).slice(0, 40) || 'Custom Notebook';
  const next = saveNotebookLmSlots([
    ...existing,
    {
      id: `slot_${Date.now().toString(36)}`,
      label: trimmedLabel,
      url: safeUrl,
    },
  ]);
  return next;
}

export function removeNotebookLmSlot(slotId: string): NotebookLmSlot[] {
  const remaining = loadNotebookLmSlots().filter((s) => s.id !== slotId);
  const saved = saveNotebookLmSlots(remaining);
  const activeUrl = getNotebookLmUrl();
  if (activeUrl && !saved.some((s) => s.url === activeUrl)) {
    resetNotebookLmUrl();
  }
  return saved;
}

export function buildAutoFocusNote(
  weakItems: NotebookLmWeakItemLike[] = [],
  fallbackLabel?: string
): string {
  const top = weakItems
    .filter((w) => w && cleanText(w.label))
    .slice(0, 4)
    .map((w) => {
      const label = cleanText(w.label).slice(0, 32);
      return w.wrongCount && w.wrongCount > 0 ? `${label} (${w.wrongCount}x)` : label;
    });
  if (top.length > 0) {
    return `အားနည်းနေသော အချက်များ (${top.join('၊ ')}) ကို အဓိကထား၍ လွယ်ကူစွာ ခွဲခြားရှင်းပြပေးပါ။`;
  }
  if (fallbackLabel) {
    return `${cleanText(fallbackLabel)} မှ အရေးကြီးသော ထောင်ချောက်များနှင့် အသုံးများသော ဥပမာများကို ဦးစားပေးပါ။`;
  }
  return '';
}

export function buildExamMistakesMarkdown(
  level: string,
  missedQuestions: Array<{
    sectionTitleJa?: string;
    prompt: string;
    promptMy?: string;
    correctAnswer: string;
    explanation?: string;
    explanationMy?: string;
  }>
): string {
  const lines: string[] = [
    `# JLPT ${cleanText(level) || 'N2'} Mock Exam — Missed Questions Clinic`,
    `- **Total Missed Items:** ${missedQuestions.length}`,
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
  ];
  const seen = new Set<string>();
  let idx = 0;
  for (const q of missedQuestions) {
    const key = normalizeDedupKey(q.prompt, q.correctAnswer);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    idx += 1;
    lines.push(`### ${idx}. ${q.sectionTitleJa ? `[${cleanText(q.sectionTitleJa)}] ` : ''}${cleanText(q.prompt)}`);
    if (cleanText(q.promptMy)) lines.push(`- **Prompt (MY):** ${cleanText(q.promptMy)}`);
    if (cleanText(q.correctAnswer)) lines.push(`- **Correct Answer:** ${cleanText(q.correctAnswer)}`);
    const en = cleanText(q.explanation);
    const my = pickDistinctBurmese(en, q.explanationMy);
    if (en) lines.push(`- **Explanation (EN):** ${en}`);
    if (my) lines.push(`- **Explanation (MY):** ${my}`);
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

export function buildGhostClinicMarkdown(
  ghosts: Array<{
    clozeSentence: string;
    clozeTarget: string;
    nuanceExplanationEn: string;
    nuanceExplanationMy?: string;
    stage: number;
  }>
): string {
  const lines: string[] = [
    '# Ghost Quarantine — Leech Rescue Clinic',
    `- **Active Leech Cards:** ${ghosts.length}`,
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
  ];
  const seen = new Set<string>();
  let idx = 0;
  for (const g of ghosts) {
    const key = normalizeDedupKey(g.clozeSentence, g.clozeTarget);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    idx += 1;
    lines.push(`### ${idx}. ${cleanText(g.clozeTarget)} (Stage ${g.stage}/4)`);
    if (cleanText(g.clozeSentence)) lines.push(`- **Context (JP):** ${cleanText(g.clozeSentence)}`);
    const en = cleanText(g.nuanceExplanationEn);
    const my = pickDistinctBurmese(en, g.nuanceExplanationMy);
    if (en) lines.push(`- **Nuance (EN):** ${en}`);
    if (my) lines.push(`- **Nuance (MY):** ${my}`);
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

export function buildNotesHubSourceMarkdown(notesMarkdown: string): string {
  return [
    '# Nihongo-N2-Master — Personal Notes & Bookmarks Hub',
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
    cleanText(notesMarkdown) ? notesMarkdown.trim() : '_No saved notes yet._',
    '',
  ].join('\n');
}

export function getNotebookLmFilename(pack: Pick<LessonPack, 'id'>): string {
  const slug = String(pack.id || 'lesson')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'lesson'}-notebooklm.md`;
}

function cleanText(value?: string): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripBurmesePlaceholder(value?: string): string {
  return cleanText(value)
    .replace(/\s*\(\s*မြန်မာဘာသာပြန်\s*\)\s*$/g, '')
    .trim();
}

function stripRepeatedLessonPrefix(level: string, number: number, rawTitle?: string): string {
  let out = cleanText(rawTitle);
  const re = new RegExp(`^${escapeRegExp(String(level))}\\s+Lesson\\s+${number}\\s*:\\s*`, 'i');
  while (re.test(out)) {
    out = out.replace(re, '').trim();
  }
  return out;
}

function pickDistinctBurmese(englishValue: string, ...candidates: Array<string | undefined>): string {
  const enNorm = cleanText(englishValue).toLowerCase();
  const cleaned = candidates.map((c) => stripBurmesePlaceholder(c)).filter(Boolean);
  for (const c of cleaned) {
    if (/[\u1000-\u104F]/.test(c) && c.toLowerCase() !== enNorm) return c;
  }
  for (const c of cleaned) {
    if (c.toLowerCase() !== enNorm) return c;
  }
  return '';
}

function normalizeDedupKey(...parts: Array<string | undefined>): string {
  return parts.map((p) => cleanText(p).toLowerCase()).join('|');
}

/**
 * Validates an auto-sync webhook URL (HTTPS only; script.google.com or *.n8n.cloud).
 */
export function isValidWebhookUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'script.google.com') return true;
    if (host.endsWith('.n8n.cloud') && host.length > '.n8n.cloud'.length) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Sanitizes a webhook URL; returns normalized HTTPS URL for script.google.com or *.n8n.cloud,
 * or empty string for invalid/non-HTTPS/credentials/untrusted origins.
 */
export function sanitizeWebhookUrl(rawUrl: string): string {
  if (!isValidWebhookUrl(rawUrl)) return '';
  return new URL(rawUrl.trim()).toString();
}

export function getDefaultSyncConfig(): NotebookLmSyncConfig {
  return {
    enabled: false,
    autoDriveSyncOnComplete: false,
    syncWebhookUrl: '',
    syncToken: '',
    defaultMode: DEFAULT_NOTEBOOKLM_MODE,
    rollingHistory: [],
    pendingSnapshot: null,
    lastSyncedAt: null,
    lastDocUrl: null,
  };
}

function isValidMode(mode: unknown): mode is NotebookLmAudioMode {
  return typeof mode === 'string' && mode in MODE_PROFILES;
}

export function loadNotebookLmSyncConfig(): NotebookLmSyncConfig {
  const defaults = getDefaultSyncConfig();
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return defaults;
  }
  try {
    const raw = localStorage.getItem(NOTEBOOKLM_SYNC_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<NotebookLmSyncConfig>;
    return {
      enabled: Boolean(parsed.enabled),
      autoDriveSyncOnComplete: Boolean(parsed.autoDriveSyncOnComplete),
      syncWebhookUrl: sanitizeWebhookUrl(parsed.syncWebhookUrl || ''),
      syncToken: typeof parsed.syncToken === 'string' ? parsed.syncToken : '',
      defaultMode: isValidMode(parsed.defaultMode) ? parsed.defaultMode : DEFAULT_NOTEBOOKLM_MODE,
      rollingHistory: Array.isArray(parsed.rollingHistory)
        ? parsed.rollingHistory
            .filter(
              (e): e is NotebookLmRollingEntry =>
                Boolean(e && typeof e.lessonKey === 'string' && typeof e.markdown === 'string')
            )
            .slice(0, MAX_ROLLING_HISTORY)
        : [],
      pendingSnapshot: parsed.pendingSnapshot || null,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      lastDocUrl: typeof parsed.lastDocUrl === 'string' ? parsed.lastDocUrl : null,
    };
  } catch {
    return defaults;
  }
}

export function saveNotebookLmSyncConfig(
  patch: Partial<NotebookLmSyncConfig>
): NotebookLmSyncConfig {
  const current = loadNotebookLmSyncConfig();
  const next: NotebookLmSyncConfig = {
    ...current,
    ...patch,
    syncWebhookUrl:
      patch.syncWebhookUrl !== undefined
        ? sanitizeWebhookUrl(patch.syncWebhookUrl)
        : current.syncWebhookUrl,
    defaultMode:
      patch.defaultMode !== undefined && isValidMode(patch.defaultMode)
        ? patch.defaultMode
        : current.defaultMode,
    rollingHistory: (patch.rollingHistory ?? current.rollingHistory).slice(0, MAX_ROLLING_HISTORY),
  };
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(NOTEBOOKLM_SYNC_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function upsertRollingHistory(
  existing: NotebookLmRollingEntry[],
  entry: NotebookLmRollingEntry,
  maxItems = MAX_ROLLING_HISTORY
): NotebookLmRollingEntry[] {
  const filtered = existing.filter((item) => item.lessonKey !== entry.lessonKey);
  return [entry, ...filtered].slice(0, Math.max(1, maxItems));
}

/**
 * Builds clean, deduplicated Markdown suitable for pasting or uploading (.md) to NotebookLM.
 * Preserves Japanese (ja), reading (kana), English (en), and Burmese (meaningMy) separately.
 * Never includes raw JSON dumps, internal database IDs, or tokens.
 */
export function buildNotebookLmSourceMarkdown(
  pack: LessonPack,
  missedItems: NotebookLmMissedItem[] = []
): string {
  const lines: string[] = [];
  const coreTitle = stripRepeatedLessonPrefix(pack.level, pack.number, pack.title);
  const lessonHeading = coreTitle
    ? `${pack.level} Lesson ${pack.number}: ${coreTitle}`
    : `${pack.level} Lesson ${pack.number}`;
  const rawTitleMy = stripBurmesePlaceholder(pack.titleMyanmar || pack.titleMy);
  const cleanedTitleMy = stripRepeatedLessonPrefix(pack.level, pack.number, rawTitleMy);
  const showTitleMy =
    cleanedTitleMy &&
    cleanedTitleMy.toLowerCase() !== coreTitle.toLowerCase() &&
    cleanedTitleMy.toLowerCase() !== lessonHeading.toLowerCase();

  lines.push(`# ${lessonHeading}`);
  if (showTitleMy) {
    lines.push(`- **Burmese Title:** ${cleanedTitleMy}`);
  }
  lines.push(`- **Level:** ${pack.level}`);
  lines.push('');
  lines.push(`> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`);
  lines.push('');

  // Grammar section
  const seenGrammar = new Set<string>();
  const grammarRows: string[] = [];
  for (const g of pack.grammars || []) {
    const key = normalizeDedupKey(g.pattern);
    if (!key || seenGrammar.has(key)) continue;
    seenGrammar.add(key);

    const meaningEn = cleanText(g.meaning);
    const meaningMy = pickDistinctBurmese(meaningEn, g.meaningMyanmar, g.meaningMy);
    const formation = cleanText(g.formation);
    const expEn = cleanText(g.explanation?.en);
    const expMy = pickDistinctBurmese(expEn, g.explanationMy, g.explanation?.my);

    grammarRows.push(`### ${cleanText(g.pattern)}`);
    if (formation) grammarRows.push(`- **Formation:** ${formation}`);
    if (meaningEn) grammarRows.push(`- **English:** ${meaningEn}`);
    if (meaningMy) grammarRows.push(`- **Burmese:** ${meaningMy}`);
    if (expEn && expEn.toLowerCase() !== meaningEn.toLowerCase()) {
      grammarRows.push(`- **Explanation (EN):** ${expEn}`);
    }
    if (expMy && expMy.toLowerCase() !== meaningMy.toLowerCase()) {
      grammarRows.push(`- **Explanation (MY):** ${expMy}`);
    }
    grammarRows.push('');
  }
  if (grammarRows.length > 0) {
    lines.push('## Grammar Patterns');
    lines.push('');
    lines.push(...grammarRows);
  }

  // Vocabulary section
  const seenVocab = new Set<string>();
  const vocabRows: string[] = [];
  for (const v of pack.vocabularies || []) {
    const key = normalizeDedupKey(v.ja, v.kana);
    if (!key || seenVocab.has(key)) continue;
    seenVocab.add(key);

    const en = cleanText(v.en);
    const meaningMy = pickDistinctBurmese(en, v.meaningMyanmar, v.myanmar, v.meaningMy, v.my);
    vocabRows.push(`- **Japanese:** ${cleanText(v.ja)}`);
    if (cleanText(v.kana)) vocabRows.push(`  - **Reading:** ${cleanText(v.kana)}`);
    if (en) vocabRows.push(`  - **English:** ${en}`);
    if (meaningMy) vocabRows.push(`  - **Burmese:** ${meaningMy}`);
  }
  if (vocabRows.length > 0) {
    lines.push('## Vocabulary');
    lines.push('');
    lines.push(...vocabRows);
    lines.push('');
  }

  // Kanji section
  const seenKanji = new Set<string>();
  const kanjiRows: string[] = [];
  for (const k of pack.kanjis || []) {
    const key = normalizeDedupKey(k.char);
    if (!key || seenKanji.has(key)) continue;
    seenKanji.add(key);

    const en = cleanText(k.meaning);
    const meaningMy = pickDistinctBurmese(en, k.meaningMyanmar, k.myanmar, k.meaningMy);
    const onyomi = (k.onyomi || []).map(cleanText).filter(Boolean).join('、');
    const kunyomi = (k.kunyomi || []).map(cleanText).filter(Boolean).join('、');

    kanjiRows.push(`### ${cleanText(k.char)}`);
    if (onyomi) kanjiRows.push(`- **Onyomi:** ${onyomi}`);
    if (kunyomi) kanjiRows.push(`- **Kunyomi:** ${kunyomi}`);
    if (en) kanjiRows.push(`- **English:** ${en}`);
    if (meaningMy) kanjiRows.push(`- **Burmese:** ${meaningMy}`);

    const seenEx = new Set<string>();
    const exLines: string[] = [];
    for (const ex of k.exampleVocab || []) {
      const exKey = normalizeDedupKey(ex.word, ex.reading);
      if (!exKey || seenEx.has(exKey)) continue;
      seenEx.add(exKey);
      const exEn = cleanText(ex.meaning);
      const exMy = pickDistinctBurmese(exEn, ex.meaningMy, ex.meaningMyanmar);
      const parts = [cleanText(ex.word)];
      if (cleanText(ex.reading)) parts.push(`(${cleanText(ex.reading)})`);
      if (exEn) parts.push(`— EN: ${exEn}`);
      if (exMy) parts.push(`| MY: ${exMy}`);
      exLines.push(`  - ${parts.join(' ')}`);
    }
    if (exLines.length > 0) {
      kanjiRows.push('- **Examples:**');
      kanjiRows.push(...exLines);
    }
    kanjiRows.push('');
  }
  if (kanjiRows.length > 0) {
    lines.push('## Kanji');
    lines.push('');
    lines.push(...kanjiRows);
  }

  // Example Sentences section
  const seenSent = new Set<string>();
  const sentRows: string[] = [];
  for (const s of pack.sentences || []) {
    const key = normalizeDedupKey(s.ja);
    if (!key || seenSent.has(key)) continue;
    seenSent.add(key);

    const en = cleanText(s.translation?.en);
    const my = pickDistinctBurmese(en, s.translationMy, s.meaningMy, s.translation?.my);
    sentRows.push(`- **Japanese:** ${cleanText(s.ja)}`);
    if (cleanText(s.kana)) sentRows.push(`  - **Reading:** ${cleanText(s.kana)}`);
    if (en) sentRows.push(`  - **English:** ${en}`);
    if (my) sentRows.push(`  - **Burmese:** ${my}`);
  }
  if (sentRows.length > 0) {
    lines.push('## Example Sentences');
    lines.push('');
    lines.push(...sentRows);
    lines.push('');
  }

  // Reading section
  if (pack.reading && cleanText(pack.reading.text)) {
    lines.push(`## Reading: ${cleanText(pack.reading.title)}`);
    lines.push('');
    lines.push(`- **Japanese:** ${cleanText(pack.reading.text)}`);
    if (cleanText(pack.reading.kanaText)) {
      lines.push(`- **Reading:** ${cleanText(pack.reading.kanaText)}`);
    }
    const rEn = cleanText(pack.reading.translation);
    const rMy = pickDistinctBurmese(rEn, pack.reading.translationMy);
    if (rEn) lines.push(`- **English:** ${rEn}`);
    if (rMy) lines.push(`- **Burmese:** ${rMy}`);
    const seenGloss = new Set<string>();
    const glossRows: string[] = [];
    for (const item of pack.reading.glossary || []) {
      const gKey = normalizeDedupKey(item.term, item.reading);
      if (!gKey || seenGloss.has(gKey)) continue;
      seenGloss.add(gKey);
      const gEn = cleanText(item.meaning);
      const gMy = pickDistinctBurmese(gEn, item.meaningMy, item.meaningMyanmar);
      glossRows.push(
        `  - **${cleanText(item.term)}** (${cleanText(item.reading)}) — EN: ${gEn}${gMy ? ` | MY: ${gMy}` : ''}`
      );
    }
    if (glossRows.length > 0) {
      lines.push('- **Glossary:**');
      lines.push(...glossRows);
    }
    lines.push('');
  }

  // Listening Dialogue section
  const turns = pack.listening?.turns || [];
  if (turns.length > 0) {
    lines.push(`## Listening Dialogue: ${cleanText(pack.listening.title)}`);
    lines.push('');
    const seenTurn = new Set<string>();
    for (const t of turns) {
      const tKey = normalizeDedupKey(t.speaker, t.ja);
      if (!tKey || seenTurn.has(tKey)) continue;
      seenTurn.add(tKey);
      const tMy = cleanText(t.myanmar || t.translationMy || t.my);
      lines.push(`- **${cleanText(t.speaker)} — Japanese:** ${cleanText(t.ja)}`);
      if (cleanText(t.kana)) lines.push(`  - **Reading:** ${cleanText(t.kana)}`);
      if (cleanText(t.en)) lines.push(`  - **English:** ${cleanText(t.en)}`);
      if (tMy) lines.push(`  - **Burmese:** ${tMy}`);
    }
    lines.push('');
  } else if (pack.listening && cleanText(pack.listening.transcript)) {
    lines.push(`## Listening Dialogue: ${cleanText(pack.listening.title)}`);
    lines.push('');
    lines.push(`- **Japanese:** ${cleanText(pack.listening.transcript)}`);
    if (cleanText(pack.listening.translation)) {
      lines.push(`- **English:** ${cleanText(pack.listening.translation)}`);
    }
    if (cleanText(pack.listening.translationMy)) {
      lines.push(`- **Burmese:** ${cleanText(pack.listening.translationMy)}`);
    }
    lines.push('');
  }

  // Missed items section (optional)
  const seenMissed = new Set<string>();
  const missedRows: string[] = [];
  for (const m of missedItems) {
    const key = normalizeDedupKey(m.prompt, m.answer);
    if (!key || seenMissed.has(key)) continue;
    seenMissed.add(key);
    missedRows.push(`- **Question (JP):** ${cleanText(m.prompt)}`);
    if (cleanText(m.promptMy)) missedRows.push(`  - **Question (MY):** ${cleanText(m.promptMy)}`);
    if (cleanText(m.answer)) missedRows.push(`  - **Correct Answer:** ${cleanText(m.answer)}`);
    if (cleanText(m.explanation)) missedRows.push(`  - **Explanation (EN):** ${cleanText(m.explanation)}`);
    if (cleanText(m.explanationMy)) missedRows.push(`  - **Explanation (MY):** ${cleanText(m.explanationMy)}`);
  }
  if (missedRows.length > 0) {
    lines.push('## Missed Items to Review');
    lines.push('');
    lines.push(...missedRows);
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

interface AudioControlProfile {
  music: string;
  speed: string;
  voice: string;
  format: string;
  hosts: string;
  tone: string;
}

const MODE_PROFILES: Record<NotebookLmAudioMode, AudioControlProfile> = {
  deep: {
    music: 'Very subtle warm lo-fi background only during intro/outro; fade out completely during Japanese examples and quizzes.',
    speed: '0.85x JP / 1.0x MM (Japanese example sentences spoken slowly and clearly at 0.85x; Burmese explanations at natural 1.0x).',
    voice: 'Warm, articulate, patient Japanese/Burmese pronunciation with crisp pauses between kana/kanji contrasts.',
    format: '15-20 min Deep Dive lesson flow: Mental Image -> Rules -> 3 Examples -> Common JLPT Trap -> 3-second-pause Mini Quiz.',
    hosts: '2 Hosts (Mentor + Curious Learner) asking realistic Burmese learner follow-up questions.',
    tone: 'Encouraging, structured, crystal-clear tutoring tone (no filler hype).',
  },
  shadow: {
    music: 'Strictly None (zero background music or sound effects so mora timing and pitch remain 100% audible).',
    speed: '0.8x (1st pass) -> 1.0x (2nd pass) + 3-second silent pause after every Japanese sentence for learner repetition.',
    voice: 'Single clear, steady Japanese/Burmese shadowing coach with crisp intonation and natural phrasing.',
    format: '10-15 min Guided Shadowing Drill: brief Burmese meaning cue -> 0.8x JP -> 3s pause -> 1.0x JP -> 3s pause.',
    hosts: '1 Solo Clear Coach (no banter, no interruptions).',
    tone: 'Calm, focused, disciplined pronunciation-coach tone.',
  },
  exam: {
    music: 'None (zero background music for sharp exam concentration).',
    speed: '0.95x JP / 1.0x MM (near real JLPT listening/reading pace for Japanese prompts; brisk 1.0x Burmese analysis).',
    voice: 'Sharp, confident examiner cadence contrasting correct options against distractor traps.',
    format: '15-20 min Exam Clinic: Key JLPT Traps -> Signal Words -> Multiple-choice Elimination Drills -> Quick Answer Review with short pauses.',
    hosts: '2 Hosts (Examiner + Strategist) breaking down why distractors fail.',
    tone: 'Focused, tactical, exam-ready coaching tone.',
  },
  walk: {
    music: 'Subtle calm lo-fi ambience kept very low so Japanese words always stay clear.',
    speed: '1.0x JP / 1.0x MM (comfortable conversational pace for effortless hands-free listening).',
    voice: 'Friendly, relaxed conversational voices with natural cadence and gentle repetition of key words.',
    format: '30-40 min Relaxed Podcast Recap: story-driven walkthrough, everyday situational dialogues, gentle spaced recaps.',
    hosts: '2 Hosts (Relaxed podcast banter) chatting naturally while reinforcing lesson points.',
    tone: 'Warm, light, companionable walking-podcast tone.',
  },
  vocab: {
    music: 'Ultra-subtle lo-fi kept barely audible underneath speech.',
    speed: '0.85x JP / 1.0x MM (slow, memorable articulation of each Japanese word and example phrase).',
    voice: 'Expressive storyteller voice paired with a curious learner repeating nuances and usage.',
    format: '15-20 min Vocabulary Story Session: word clusters -> mental image -> nuance contrast -> short dialogue sentences -> quick recall.',
    hosts: '2 Hosts (Storyteller + Learner) connecting words into vivid everyday scenes.',
    tone: 'Vivid, curious, memorable storytelling tone.',
  },
  kanji: {
    music: 'Ultra-subtle lo-fi kept barely audible underneath speech.',
    speed: '0.85x JP / 1.0x MM (careful separation of Onyomi vs Kunyomi readings and compound examples).',
    voice: 'Expressive storyteller voice clearly distinguishing sound vs meaning readings.',
    format: '15-20 min Kanji Story Session: radical/component visual hook -> Onyomi vs Kunyomi -> common compounds -> confusion pairs.',
    hosts: '2 Hosts (Storyteller + Learner) building memorable visual mnemonics together.',
    tone: 'Creative, patient, visual-mnemonic storytelling tone.',
  },
};

/**
 * Generates a ready-to-paste NotebookLM Audio Overview Custom Prompt in natural Burmese
 * containing all 6 mandatory English Audio Control labels:
 * Music, Speed, Voice, Format, Hosts, Tone.
 */
export function buildNotebookLmAudioPrompt(
  packTitle: string,
  level: string,
  mode: NotebookLmAudioMode = 'deep',
  focusNote?: string
): string {
  const safeMode: NotebookLmAudioMode = mode in MODE_PROFILES ? mode : 'deep';
  const profile = MODE_PROFILES[safeMode];
  const cleanTitle = cleanText(packTitle) || 'Current Lesson';
  const cleanLevel = cleanText(level) || 'N3';
  const cleanFocus = cleanText(focusNote);

  const lines: string[] = [
    `ဤ Audio Overview ကို ${cleanLevel} သင်ခန်းစာ "${cleanTitle}" အတွက် မြန်မာဘာသာဖြင့် ရှင်းပြပြီး ဂျပန်စာလုံးနှင့် ဥပမာဝါကျများကို မူရင်း ဂျပန်အသံထွက်ဖြင့် တိကျစွာ ဖတ်ပြပေးပါ။`,
    '',
    'Audio Controls:',
    `- Music: ${profile.music}`,
    `- Speed: ${profile.speed}`,
    `- Voice: ${profile.voice}`,
    `- Format: ${profile.format}`,
    `- Hosts: ${profile.hosts}`,
    `- Tone: ${profile.tone}`,
    '',
    'သင်ကြားရေး လမ်းညွှန်ချက်များ:',
    '- ဆက်သွယ်ရှင်းပြမှု အဓိကဘာသာကို သဘာဝကျပြီး ရှင်းလင်းသော မြန်မာဘာသာ (Unicode) ဖြင့်သာ ပြောပေးပါ။',
    '- Kanji နှင့် အသံထွက်များကို source ထဲကအတိုင်းသာ တိကျစွာ ဖတ်ပြပြီး အသစ်ထွင်ထည့်ခြင်း မပြုပါနှင့်။',
    `- ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
  ];

  if (cleanFocus) {
    lines.push(`- ဦးစားပေး လေ့လာလိုသည့် အချက်: ${cleanFocus}`);
  }

  return lines.join('\n');
}

/**
 * Formats up to the latest 5 deduplicated lessons into one rolling hub Markdown document.
 * Reuses buildNotebookLmSourceMarkdown when latestPack is provided (no duplicate formatter logic).
 */
export function formatRollingHubMarkdown(
  entries: NotebookLmRollingEntry[],
  latestPack?: LessonPack
): string {
  let merged = [...entries];
  if (latestPack) {
    const coreTitle = stripRepeatedLessonPrefix(
      latestPack.level,
      latestPack.number,
      latestPack.title
    );
    const key = `${latestPack.level}-L${latestPack.number}`;
    merged = upsertRollingHistory(merged, {
      lessonKey: key,
      level: latestPack.level,
      number: latestPack.number,
      title: coreTitle ? `${latestPack.level} Lesson ${latestPack.number}: ${coreTitle}` : `${latestPack.level} Lesson ${latestPack.number}`,
      markdown: buildNotebookLmSourceMarkdown(latestPack),
      updatedAt: new Date().toISOString(),
    });
  } else {
    // Deduplicate existing list & cap to 5
    const seen = new Set<string>();
    const deduped: NotebookLmRollingEntry[] = [];
    for (const e of merged) {
      if (!e.lessonKey || seen.has(e.lessonKey)) continue;
      seen.add(e.lessonKey);
      deduped.push(e);
      if (deduped.length >= MAX_ROLLING_HISTORY) break;
    }
    merged = deduped;
  }

  const lines: string[] = [
    '# Nihongo-N2-Master Active Lesson Hub',
    `- **Rolling Lessons Included:** ${merged.length} / ${MAX_ROLLING_HISTORY}`,
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
    '---',
    '',
  ];

  for (const entry of merged) {
    lines.push(entry.markdown.trim());
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function buildLessonSyncPayload(
  pack: LessonPack,
  config: NotebookLmSyncConfig,
  options?: {
    mode?: NotebookLmAudioMode;
    focusNote?: string;
    missedItems?: NotebookLmMissedItem[];
  }
): { payload: NotebookLmSyncPayload; updatedHistory: NotebookLmRollingEntry[] } {
  const mode = options?.mode ?? config.defaultMode ?? DEFAULT_NOTEBOOKLM_MODE;
  const nowIso = new Date().toISOString();
  const coreTitle = stripRepeatedLessonPrefix(pack.level, pack.number, pack.title);
  const displayTitle = coreTitle
    ? `${pack.level} Lesson ${pack.number}: ${coreTitle}`
    : `${pack.level} Lesson ${pack.number}`;
  const lessonKey = `${pack.level}-L${pack.number}`;

  const entry: NotebookLmRollingEntry = {
    lessonKey,
    level: pack.level,
    number: pack.number,
    title: displayTitle,
    markdown: buildNotebookLmSourceMarkdown(pack, options?.missedItems || []),
    updatedAt: nowIso,
  };

  const updatedHistory = upsertRollingHistory(config.rollingHistory, entry, MAX_ROLLING_HISTORY);
  const payload: NotebookLmSyncPayload = {
    ...(config.syncToken ? { secretToken: config.syncToken } : {}),
    title: displayTitle,
    notebookMode: mode,
    lessonMarkdown: formatRollingHubMarkdown(updatedHistory),
    audioPrompt: buildNotebookLmAudioPrompt(displayTitle, pack.level, mode, options?.focusNote),
    updatedAt: nowIso,
  };

  return { payload, updatedHistory };
}

/**
 * Sends a rolling hub payload to the configured Apps Script / n8n HTTPS webhook using
 * Content-Type: text/plain;charset=utf-8 to avoid Apps Script CORS preflight.
 * Never throws or blocks lesson completion; queues pendingSnapshot on failure/offline.
 */
export async function syncLessonToOneNotebookHub(
  payload: NotebookLmSyncPayload,
  config: NotebookLmSyncConfig,
  options?: {
    fetchImpl?: typeof fetch;
    onNotify?: (message: string, tone: 'success' | 'warning' | 'info') => void;
    updatedHistory?: NotebookLmRollingEntry[];
  }
): Promise<NotebookLmSyncResult> {
  const safeUrl = sanitizeWebhookUrl(config.syncWebhookUrl);
  if (!safeUrl) {
    return {
      ok: false,
      skipped: true,
      reason: 'Webhook URL မသတ်မှတ်ရသေးပါ (သို့မဟုတ် HTTPS URL မမှန်ကန်ပါ)။',
    };
  }

  const nextHistory = options?.updatedHistory ?? config.rollingHistory;

  // Offline handling: queue pending snapshot silently
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    saveNotebookLmSyncConfig({
      rollingHistory: nextHistory,
      pendingSnapshot: payload,
    });
    const reason = 'Offline ဖြစ်နေသဖြင့် NotebookLM Hub sync ကို စောင့်ဆိုင်းစာရင်းတွင် သိမ်းဆည်းထားပါသည်။';
    options?.onNotify?.(reason, 'info');
    return { ok: false, queued: true, reason };
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchFn) {
    saveNotebookLmSyncConfig({
      rollingHistory: nextHistory,
      pendingSnapshot: payload,
    });
    return { ok: false, queued: true, reason: 'Fetch API unavailable' };
  }

  try {
    const res = await fetchFn(safeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    let data: { ok?: boolean; docUrl?: string; updatedAt?: string; error?: string } = {};
    try {
      data = (await res.json()) as typeof data;
    } catch {
      // Allow plain 200 OK responses without JSON body
      data = { ok: true, updatedAt: payload.updatedAt };
    }

    if (data.ok === false) {
      throw new Error(data.error || 'Webhook returned ok=false');
    }

    const syncedAt = data.updatedAt || payload.updatedAt;
    saveNotebookLmSyncConfig({
      rollingHistory: nextHistory,
      pendingSnapshot: null,
      lastSyncedAt: syncedAt,
      lastDocUrl: data.docUrl || config.lastDocUrl || null,
    });
    options?.onNotify?.('NotebookLM Hub Google Doc သို့ Sync ပြီးပါပြီ။', 'success');
    return {
      ok: true,
      docUrl: data.docUrl,
      updatedAt: syncedAt,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    saveNotebookLmSyncConfig({
      rollingHistory: nextHistory,
      pendingSnapshot: payload,
    });
    const reason = `NotebookLM Sync မအောင်မြင်ပါ (${msg}) — နောက်တစ်ကြိမ်အတွက် သိမ်းထားပါသည်။`;
    options?.onNotify?.(reason, 'warning');
    return { ok: false, queued: true, reason };
  }
}
