export const SRS_SUSPENDED_STORAGE_KEY = 'nihongo_srs_suspended_ids_v1';
export const SRS_BURIED_STORAGE_KEY = 'nihongo_srs_buried_today_v1';

/** Reads persisted suspended SRS card IDs safely. */
export function getSuspendedSrsCardIds(): Set<string> {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return new Set();
  }
  try {
    const raw = window.localStorage.getItem(SRS_SUSPENDED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === 'string' && x.length > 0));
  } catch {
    return new Set();
  }
}

function getTodayDateStamp(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Reads SRS card IDs buried only for today (automatically expires on a new calendar date). */
export function getBuriedTodayCardIds(now = new Date()): Set<string> {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return new Set();
  }
  try {
    const raw = window.localStorage.getItem(SRS_BURIED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return new Set();
    if (parsed.date !== getTodayDateStamp(now) || !Array.isArray(parsed.ids)) {
      return new Set();
    }
    return new Set(parsed.ids.filter((x: unknown): x is string => typeof x === 'string' && x.length > 0));
  } catch {
    return new Set();
  }
}

export function burySrsCardForToday(cardId: string, now = new Date()): Set<string> {
  const next = getBuriedTodayCardIds(now);
  next.add(cardId);
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem(
        SRS_BURIED_STORAGE_KEY,
        JSON.stringify({ date: getTodayDateStamp(now), ids: Array.from(next) })
      );
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function clearBuriedTodayCardIds(): Set<string> {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.removeItem(SRS_BURIED_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return new Set();
}

/** Combines permanently suspended cards and today's buried cards for queue/badge parity. */
export function getHiddenSrsCardIds(now = new Date()): Set<string> {
  const combined = new Set<string>(getSuspendedSrsCardIds());
  for (const id of getBuriedTodayCardIds(now)) {
    combined.add(id);
  }
  return combined;
}

function writeSuspendedIds(ids: Set<string>): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
  try {
    window.localStorage.setItem(SRS_SUSPENDED_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage errors
  }
}

export function suspendSrsCardId(cardId: string): Set<string> {
  const next = getSuspendedSrsCardIds();
  next.add(cardId);
  writeSuspendedIds(next);
  return next;
}

export function unsuspendSrsCardId(cardId: string): Set<string> {
  const next = getSuspendedSrsCardIds();
  next.delete(cardId);
  writeSuspendedIds(next);
  return next;
}

export function unsuspendSrsCardIds(cardIds: string[]): Set<string> {
  const next = getSuspendedSrsCardIds();
  for (const id of cardIds) {
    next.delete(id);
  }
  writeSuspendedIds(next);
  return next;
}

export function clearSuspendedSrsCardIds(): Set<string> {
  const empty = new Set<string>();
  writeSuspendedIds(empty);
  return empty;
}

const KANA_DIGRAPHS: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
};

const KANA_BASIC: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
};

function katakanaToHiragana(input: string): string {
  return Array.from(input)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 0x30a1 && code <= 0x30f6) {
        return String.fromCharCode(code - 0x60);
      }
      return ch;
    })
    .join('');
}

/** Lightweight offline Kana -> Hepburn Romaji helper for profile.showRomaji hints. */
export function toBasicRomaji(kanaInput: string): string {
  const hira = katakanaToHiragana(kanaInput.trim());
  let out = '';
  for (let i = 0; i < hira.length; i++) {
    const ch = hira[i];
    if (ch === 'っ' && i + 1 < hira.length) {
      const next = KANA_DIGRAPHS[hira.slice(i + 1, i + 3)] || KANA_BASIC[hira[i + 1]] || '';
      if (next) out += next[0];
      continue;
    }
    if (ch === 'ー') {
      if (out.length > 0) out += out[out.length - 1];
      continue;
    }
    const pair = hira.slice(i, i + 2);
    if (KANA_DIGRAPHS[pair]) {
      out += KANA_DIGRAPHS[pair];
      i++;
      continue;
    }
    if (KANA_BASIC[ch]) {
      out += KANA_BASIC[ch];
      continue;
    }
    out += ch;
  }
  return out;
}
