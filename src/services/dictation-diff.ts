/**
 * Pure Japanese dictation normalization, LCS diffing, and Burmese feedback helper.
 * Kept strictly under src/services/ (does not modify src/domain/ or content packs).
 */

export interface DictationDiffSegment {
  type: 'same' | 'missing' | 'extra';
  text: string;
}

export interface DictationCheckResult {
  score: number; // 0 - 100
  isExact: boolean;
  normalizedTarget: string;
  normalizedInput: string;
  segments: DictationDiffSegment[];
  missingParts: string[];
  extraParts: string[];
  feedbackMy: string;
}

const IGNORED_PUNCTUATION = /[\s\u3000。、，．.,!?！？「」『』（）()・…〜～ー\-―—:：;；"'"“”’‘]/g;

export function normalizeDictationText(input: string): string {
  return (input || '')
    .normalize('NFKC')
    .replace(IGNORED_PUNCTUATION, '')
    .trim();
}

function mergeSegments(raw: DictationDiffSegment[]): DictationDiffSegment[] {
  const merged: DictationDiffSegment[] = [];
  for (const seg of raw) {
    if (!seg.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.type === seg.type) {
      prev.text += seg.text;
    } else {
      merged.push({ type: seg.type, text: seg.text });
    }
  }
  return merged;
}

/**
 * Character-level LCS diff suited for Japanese (no word spaces).
 * Guards against extreme input sizes by falling back to prefix/suffix diff above 400 chars.
 */
export function buildDictationDiff(
  normalizedUser: string,
  normalizedTarget: string
): { segments: DictationDiffSegment[]; matchedLength: number } {
  const a = Array.from(normalizedUser);
  const b = Array.from(normalizedTarget);

  if (a.length === 0 && b.length === 0) {
    return { segments: [], matchedLength: 0 };
  }
  if (a.length === 0) {
    return { segments: [{ type: 'missing', text: normalizedTarget }], matchedLength: 0 };
  }
  if (b.length === 0) {
    return { segments: [{ type: 'extra', text: normalizedUser }], matchedLength: 0 };
  }

  // Avoid O(n*m) memory blow-up on very long full-transcript inputs
  const MAX_LCS_CELLS = 160_000;
  if (a.length * b.length > MAX_LCS_CELLS) {
    let prefix = 0;
    const minLen = Math.min(a.length, b.length);
    while (prefix < minLen && a[prefix] === b[prefix]) prefix++;
    let suffix = 0;
    while (
      suffix < minLen - prefix &&
      a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
    ) {
      suffix++;
    }
    const raw: DictationDiffSegment[] = [];
    if (prefix > 0) raw.push({ type: 'same', text: a.slice(0, prefix).join('') });
    const midUser = a.slice(prefix, a.length - suffix).join('');
    const midTarget = b.slice(prefix, b.length - suffix).join('');
    if (midTarget) raw.push({ type: 'missing', text: midTarget });
    if (midUser) raw.push({ type: 'extra', text: midUser });
    if (suffix > 0) raw.push({ type: 'same', text: a.slice(a.length - suffix).join('') });
    return { segments: mergeSegments(raw), matchedLength: prefix + suffix };
  }

  const m = a.length;
  const n = b.length;
  const cols = n + 1;
  const dp = new Uint16Array((m + 1) * cols);

  for (let i = m - 1; i >= 0; i--) {
    const rowOff = i * cols;
    const nextRowOff = (i + 1) * cols;
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[rowOff + j] = dp[nextRowOff + j + 1] + 1;
      } else {
        const down = dp[nextRowOff + j];
        const right = dp[rowOff + j + 1];
        dp[rowOff + j] = down >= right ? down : right;
      }
    }
  }

  const raw: DictationDiffSegment[] = [];
  let i = 0;
  let j = 0;
  let matchedLength = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      raw.push({ type: 'same', text: a[i] });
      matchedLength++;
      i++;
      j++;
    } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
      raw.push({ type: 'extra', text: a[i] });
      i++;
    } else {
      raw.push({ type: 'missing', text: b[j] });
      j++;
    }
  }
  while (i < m) {
    raw.push({ type: 'extra', text: a[i++] });
  }
  while (j < n) {
    raw.push({ type: 'missing', text: b[j++] });
  }

  return { segments: mergeSegments(raw), matchedLength };
}

export function getDictationFeedbackMy(score: number, isEmpty: boolean): string {
  if (isEmpty) {
    return 'ကြားရသည့် ဂျပန်စာသားကို အရင်ရိုက်ထည့်ပြီးမှ စစ်ဆေးပါ။';
  }
  if (score === 100) {
    return 'အလွန်ကောင်းပါသည်။ စာသားအားလုံး တိကျမှန်ကန်ပါသည်။';
  }
  if (score >= 85) {
    return 'နီးစပ်ပြီး အလွန်ကောင်းပါသည်။ မတူညီသော စာလုံးအနည်းငယ်ကို ပြန်စစ်ကြည့်ပါ။';
  }
  if (score >= 60) {
    return 'ကောင်းမွန်စွာ နားလည်ထားပါသည်။ လွတ်ကျန်/မှားရိုက်ထားသော အပိုင်းများကို ပြန်နားထောင်ပြီး စစ်ဆေးပါ။';
  }
  return 'အနှေးနှုန်း (0.75x) ဖြင့် ပြန်နားထောင်ပြီး ထပ်မံရိုက်ကြည့်ပါ။';
}

export function compareDictation(userInput: string, targetText: string): DictationCheckResult {
  const normalizedInput = normalizeDictationText(userInput);
  const normalizedTarget = normalizeDictationText(targetText);
  const isEmpty = normalizedInput.length === 0;

  const { segments, matchedLength } = buildDictationDiff(normalizedInput, normalizedTarget);
  const denom = Math.max(normalizedTarget.length, normalizedInput.length, 1);
  const score = isEmpty ? 0 : Math.min(100, Math.round((matchedLength / denom) * 100));
  const isExact = !isEmpty && normalizedInput === normalizedTarget;

  const missingParts = segments.filter((s) => s.type === 'missing').map((s) => s.text);
  const extraParts = segments.filter((s) => s.type === 'extra').map((s) => s.text);

  return {
    score,
    isExact,
    normalizedTarget,
    normalizedInput,
    segments,
    missingParts,
    extraParts,
    feedbackMy: getDictationFeedbackMy(score, isEmpty),
  };
}

/**
 * Strips leading "Speaker: " / "課長：" labels from transcript lines so learners
 * type only the spoken Japanese text.
 */
export function stripSpeakerPrefix(line: string): string {
  const trimmed = (line || '').trim();
  const sepIdx = trimmed.indexOf('：') !== -1 ? trimmed.indexOf('：') : trimmed.indexOf(':');
  if (sepIdx !== -1 && sepIdx <= 20) {
    return trimmed.slice(sepIdx + 1).trim();
  }
  return trimmed;
}
