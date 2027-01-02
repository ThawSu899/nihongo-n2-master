import fs from 'node:fs/promises';
import path from 'node:path';
import { CURATED_KANJI_CATALOG, isKanjiChar } from '../src/domain/dictionary/kanji-catalog';

interface RawPackKanji {
  char?: string;
  meaning?: string;
  meaningMy?: string;
  meaningMyanmar?: string;
  myanmar?: string;
  onyomi?: string[];
  kunyomi?: string[];
  strokes?: number;
  components?: string[];
  exampleVocab?: Array<{
    word?: string;
    reading?: string;
    meaning?: string;
    meaningMy?: string;
    meaningMyanmar?: string;
  }>;
  exampleSentenceIds?: string[];
}

interface RawPackVocab {
  id?: string;
  lessonId?: string;
  ja?: string;
  kana?: string;
  reading?: string;
  en?: string;
  my?: string;
  meaningMy?: string;
  meaningMyanmar?: string;
  myanmar?: string;
  exampleSentenceId?: string;
}

interface RawPackSentence {
  id?: string;
  ja?: string;
  japanese?: string;
  en?: string;
  english?: string;
}

interface RawPack {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  kanjis?: RawPackKanji[];
  vocabularies?: RawPackVocab[];
  sentences?: RawPackSentence[];
}

interface KanjidicItem {
  kanji: string;
  meanings: string[];
  on_readings: string[];
  kun_readings: string[];
  stroke_count: number;
}

const LEVELS: Array<'N5' | 'N4' | 'N3' | 'N2'> = ['N5', 'N4', 'N3', 'N2'];

const RADICAL_HINT_MAP: Array<[string, string, string, string]> = [
  ['氵', '氵', 'さんずい', 'Water'],
  ['扌', '扌', 'てへん', 'Hand'],
  ['木', '木', 'きへん', 'Tree / Wood'],
  ['言', '言', 'ごんべん', 'Speech / Word'],
  ['心', '心', 'こころ', 'Heart / Mind'],
  ['忄', '忄', 'りっしんべん', 'Heart / Emotion'],
  ['日', '日', 'ひへん', 'Sun / Day'],
  ['月', '月', 'つき', 'Moon / Body'],
  ['火', '火', 'ひ', 'Fire'],
  ['灬', '灬', 'れっか', 'Fire'],
  ['土', '土', 'つち', 'Earth'],
  ['金', '金', 'かねへん', 'Metal / Gold'],
  ['女', '女', 'おんな', 'Woman'],
  ['子', '子', 'こ', 'Child'],
  ['口', '口', 'くち', 'Mouth'],
  ['糸', '糸', 'いとへん', 'Thread'],
  ['辶', '辶', 'しんにょう', 'Road / Motion'],
  ['門', '門', 'もんがまえ', 'Gate'],
  ['疒', '疒', 'やまいだれ', 'Illness'],
  ['目', '目', 'め', 'Eye'],
  ['貝', '貝', 'かい', 'Shell / Wealth'],
  ['車', '車', 'くるま', 'Vehicle'],
  ['食', '食', 'しょくへん', 'Food / Eat'],
  ['刀', '刀', 'かたな', 'Blade'],
  ['刂', '刂', 'りっとう', 'Knife'],
  ['艹', '艹', 'くさかんむり', 'Grass / Plant'],
  ['竹', '竹', 'たけかんむり', 'Bamboo'],
  ['雨', '雨', 'あめかんむり', 'Rain'],
  ['宀', '宀', 'うかんむり', 'Roof'],
  ['广', '广', 'まだれ', 'Building'],
  ['阝', '阝', 'おおざと・こざと', 'Hill / Place'],
  ['人', '人', 'ひと', 'Person'],
  ['亻', '亻', 'にんべん', 'Person'],
  ['大', '大', 'だい', 'Big / Great'],
  ['十', '十', 'じゅう', 'Ten'],
  ['力', '力', 'ちから', 'Power'],
];

const isAsciiOnly = (text: string): boolean =>
  text.length > 0 && Array.from(text).every((c) => c.charCodeAt(0) <= 0x7f);

const isPlaceholderMy = (text?: string): boolean => {
  const t = (text ?? '').trim();
  return !t || isAsciiOnly(t) || t.startsWith('ခန်းဂျီးစာလုံး (') || t.startsWith('ဂျပန်စာလုံး (');
};

const normalizeReadingDots = (arr: string[]): string[] =>
  Array.from(new Set(arr.map((r) => r.trim().replace(/\./g, '・')).filter(Boolean)));

function detectRadical(ch: string, components?: string[]): [string, string, string] {
  for (const [needle, rad, name, en] of RADICAL_HINT_MAP) {
    if (ch === needle || ch.includes(needle)) {
      return [rad, name, en];
    }
  }
  const compStr = (components ?? []).join(' ');
  const compLower = compStr.toLowerCase();
  for (const [, rad, name, en] of RADICAL_HINT_MAP) {
    const keyword = en.split(' ')[0]!.toLowerCase();
    const wordRe = new RegExp(`\\b${keyword}\\b`);
    if (compStr.includes(rad) || wordRe.test(compLower)) {
      return [rad, name, en];
    }
  }
  return [ch, `漢字 (${ch})`, 'Kanji Component'];
}

async function fetchKanjiApi(char: string): Promise<KanjidicItem | null> {
  const url = `https://kanjiapi.dev/v1/kanji/${encodeURIComponent(char)}`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const d = (await res.json()) as Partial<KanjidicItem>;
      if (d && Array.isArray(d.meanings) && typeof d.stroke_count === 'number') {
        return {
          kanji: char,
          meanings: d.meanings ?? [],
          on_readings: d.on_readings ?? [],
          kun_readings: d.kun_readings ?? [],
          stroke_count: d.stroke_count ?? 1,
        };
      }
    } catch {
      // retry
    }
  }
  return null;
}

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function main() {
  const rootDir = process.cwd();
  const aaaaKanjiPath = path.resolve(rootDir, '..', 'aaaa', 'public', 'data', 'kanji.json');
  const jdRaw = JSON.parse(await fs.readFile(aaaaKanjiPath, 'utf8')) as { items: KanjidicItem[] };
  const jdMap = new Map<string, KanjidicItem>(jdRaw.items.map((i) => [i.kanji, i]));

  const vgRaw = JSON.parse(
    await fs.readFile(path.join(rootDir, 'src', 'presentation', 'data', 'kanjivg-strokes.json'), 'utf8'),
  ) as Record<string, { strokes?: string[] }>;

  const packFiles: Array<{ level: 'N5' | 'N4' | 'N3' | 'N2'; filePath: string }> = [];
  for (const lvl of LEVELS) {
    const dir = path.join(rootDir, 'content', 'packs', lvl.toLowerCase());
    const files = (await fs.readdir(dir))
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const f of files) {
      packFiles.push({ level: lvl, filePath: path.join(dir, f) });
    }
  }

  const packKanjiByChar = new Map<
    string,
    { level: 'N5' | 'N4' | 'N3' | 'N2'; packId: string; raw: RawPackKanji; sentences: Map<string, RawPackSentence> }
  >();
  const firstVocabLevelByChar = new Map<string, 'N5' | 'N4' | 'N3' | 'N2'>();
  const vocabByChar = new Map<
    string,
    Array<{ ja: string; kana: string; en: string; my: string; sentenceJa: string; sentenceEn: string }>
  >();

  const vocabSearchTuples: Array<[string, string, string, string, string]> = [];
  const seenVocabKeys = new Set<string>();

  for (const { level, filePath } of packFiles) {
    const pack = JSON.parse(await fs.readFile(filePath, 'utf8')) as RawPack;
    const sentenceMap = new Map<string, RawPackSentence>();
    for (const s of pack.sentences ?? []) {
      if (s.id) sentenceMap.set(s.id, s);
    }

    for (const k of pack.kanjis ?? []) {
      const ch = k.char?.trim();
      if (ch && !packKanjiByChar.has(ch)) {
        packKanjiByChar.set(ch, { level, packId: pack.id, raw: k, sentences: sentenceMap });
      }
    }

    for (const v of pack.vocabularies ?? []) {
      const ja = (v.ja ?? '').trim();
      const kana = (v.kana ?? v.reading ?? '').trim();
      const en = (v.en ?? '').trim();
      const my = (v.my ?? v.meaningMy ?? v.meaningMyanmar ?? v.myanmar ?? '').trim();
      if (!ja) continue;

      const dedupeKey = `${pack.id}::${ja}::${kana}`;
      if (!seenVocabKeys.has(dedupeKey)) {
        seenVocabKeys.add(dedupeKey);
        vocabSearchTuples.push([pack.id, ja, kana, en, my]);
      }

      const sent = v.exampleSentenceId ? sentenceMap.get(v.exampleSentenceId) : undefined;
      const sentenceJa = (sent?.ja ?? sent?.japanese ?? '').trim();
      const sentenceEn = (sent?.en ?? sent?.english ?? '').trim();

      for (const ch of Array.from(ja)) {
        if (!isKanjiChar(ch)) continue;
        if (!firstVocabLevelByChar.has(ch)) {
          firstVocabLevelByChar.set(ch, level);
        }
        const list = vocabByChar.get(ch) ?? [];
        if (list.length < 3) {
          list.push({ ja, kana, en, my, sentenceJa, sentenceEn });
          vocabByChar.set(ch, list);
        }
      }
    }
  }

  const allCorpusChars = Array.from(
    new Set([...packKanjiByChar.keys(), ...firstVocabLevelByChar.keys()]),
  ).filter((ch) => !CURATED_KANJI_CATALOG[ch]);

  const toFetch = allCorpusChars.filter((ch) => !jdMap.has(ch));
  console.log(`Missing from CURATED_KANJI_CATALOG: ${allCorpusChars.length}. Fetching ${toFetch.length} from kanjiapi.dev...`);

  const fetchedMap = new Map<string, KanjidicItem>();
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (cursor < toFetch.length) {
        const ch = toFetch[cursor++]!;
        const data = await fetchKanjiApi(ch);
        if (data) fetchedMap.set(ch, data);
      }
    }),
  );

  type PackKanjiTuple = [
    string, // 0: char
    'N5' | 'N4' | 'N3' | 'N2', // 1: level
    number, // 2: strokes
    string, // 3: radical
    string, // 4: radicalName
    string, // 5: radicalMeaning
    string, // 6: onyomi joined by |
    string, // 7: kunyomi joined by |
    string, // 8: meaningEn
    string, // 9: meaningMy
    string, // 10: exWord
    string, // 11: exReading
    string, // 12: exMeaningEn
    string, // 13: exMeaningMy
    string, // 14: sentenceJa
    string, // 15: sentenceEn
  ];

  const tuples: PackKanjiTuple[] = [];
  let unresolvedCount = 0;

  for (const ch of allCorpusChars) {
    const pk = packKanjiByChar.get(ch);
    const jd = jdMap.get(ch) ?? fetchedMap.get(ch);
    const level = pk?.level ?? firstVocabLevelByChar.get(ch) ?? 'N2';

    const vgStrokes = vgRaw[ch]?.strokes?.length ?? 0;
    const strokes = jd?.stroke_count || pk?.raw.strokes || vgStrokes || 1;

    const pkOn = normalizeReadingDots(pk?.raw.onyomi ?? []);
    const pkKun = normalizeReadingDots(pk?.raw.kunyomi ?? []);
    const jdOn = normalizeReadingDots(jd?.on_readings ?? []);
    const jdKun = normalizeReadingDots(jd?.kun_readings ?? []);

    const onyomi = pkOn.length > 0 ? pkOn : jdOn;
    const kunyomi = pkKun.length > 0 ? pkKun : jdKun;

    const pkEn = (pk?.raw.meaning ?? '').trim();
    const jdEn = (jd?.meanings ?? []).slice(0, 3).map(capitalize).join(', ');
    const meaningEn = pkEn || jdEn || '';

    const vocabs = vocabByChar.get(ch) ?? [];
    const exactSingleVocab = vocabs.find((v) => v.ja === ch);

    let meaningMy = (pk?.raw.meaningMy ?? pk?.raw.meaningMyanmar ?? pk?.raw.myanmar ?? '').trim();
    if (isPlaceholderMy(meaningMy)) {
      if (exactSingleVocab && !isPlaceholderMy(exactSingleVocab.my)) {
        meaningMy = exactSingleVocab.my;
      } else if (vocabs.length > 0) {
        meaningMy = vocabs
          .slice(0, 2)
          .map((v) => `${v.ja} (${v.my})`)
          .join(' · ');
      }
    }

    const pkEx = pk?.raw.exampleVocab?.[0];
    const pkSent = pk?.raw.exampleSentenceIds?.[0]
      ? pk.sentences.get(pk.raw.exampleSentenceIds[0])
      : undefined;
    const vEx = vocabs[0];

    const exWord = (pkEx?.word?.split(' ')[0] ?? vEx?.ja ?? ch).trim();
    const exReading = (pkEx?.reading ?? vEx?.kana ?? kunyomi[0] ?? onyomi[0] ?? '').replace(/・/g, '').trim();
    const exMeaningEn = (pkEx?.meaning ?? vEx?.en ?? meaningEn).trim();
    const exMeaningMy = (pkEx?.meaningMy ?? pkEx?.meaningMyanmar ?? vEx?.my ?? meaningMy).trim();
    const sentenceJa = (pkSent?.ja ?? pkSent?.japanese ?? vEx?.sentenceJa ?? exWord).trim();
    const sentenceEn = (pkSent?.en ?? pkSent?.english ?? vEx?.sentenceEn ?? exMeaningEn).trim();

    if ((onyomi.length === 0 && kunyomi.length === 0) || !meaningEn || !meaningMy || strokes <= 0) {
      unresolvedCount += 1;
      console.warn(`Incomplete data for ${ch}:`, { onyomi, kunyomi, meaningEn, meaningMy, strokes });
    }

    const [radical, radicalName, radicalMeaning] = detectRadical(ch, pk?.raw.components);

    tuples.push([
      ch,
      level,
      strokes,
      radical,
      radicalName,
      radicalMeaning,
      onyomi.join('|'),
      kunyomi.join('|'),
      meaningEn,
      meaningMy,
      exWord,
      exReading,
      exMeaningEn,
      exMeaningMy,
      sentenceJa,
      sentenceEn,
    ]);
  }

  const kanjiOutPath = path.join(rootDir, 'src', 'domain', 'dictionary', 'pack-kanji-index.ts');
  const kanjiContent = `/* Auto-generated by scripts/build-kanji-vocab-indexes.ts. Do not edit manually. */\nexport type PackKanjiTuple = readonly [\n  char: string,\n  level: 'N5' | 'N4' | 'N3' | 'N2',\n  strokes: number,\n  radical: string,\n  radicalName: string,\n  radicalMeaning: string,\n  onyomiJoined: string,\n  kunyomiJoined: string,\n  meaningEn: string,\n  meaningMy: string,\n  exWord: string,\n  exReading: string,\n  exMeaningEn: string,\n  exMeaningMy: string,\n  sentenceJa: string,\n  sentenceEn: string,\n];\n\nexport const PACK_KANJI_TUPLES: readonly PackKanjiTuple[] = ${JSON.stringify(tuples)};\n`;
  await fs.writeFile(kanjiOutPath, kanjiContent, 'utf8');

  const mid = Math.ceil(vocabSearchTuples.length / 2);
  const part1 = vocabSearchTuples.slice(0, mid);
  const part2 = vocabSearchTuples.slice(mid);

  const headerType = `/* Auto-generated by scripts/build-kanji-vocab-indexes.ts. Do not edit manually. */\nexport type PackVocabSearchTuple = readonly [lessonId: string, ja: string, kana: string, en: string, my: string];\n\n`;
  await fs.writeFile(
    path.join(rootDir, 'src', 'domain', 'search', 'vocab-search-index-1.ts'),
    `${headerType}export const VOCAB_SEARCH_PART1: readonly PackVocabSearchTuple[] = ${JSON.stringify(part1)};\n`,
    'utf8',
  );
  await fs.writeFile(
    path.join(rootDir, 'src', 'domain', 'search', 'vocab-search-index-2.ts'),
    `${headerType}export const VOCAB_SEARCH_PART2: readonly PackVocabSearchTuple[] = ${JSON.stringify(part2)};\n`,
    'utf8',
  );

  console.log(
    `Generated ${tuples.length} kanji tuples (unresolved=${unresolvedCount}) and ${vocabSearchTuples.length} vocab tuples (${part1.length} + ${part2.length}).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
