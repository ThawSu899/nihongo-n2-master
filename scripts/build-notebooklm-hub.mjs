/**
 * Consolidated Static Lesson Compiler for Google NotebookLM.
 * Reads all 174 packs under content/packs/{n5,n4,n3,n2}/*.json and emits:
 *   dist-notebooklm/jlpt-n3-master-lessons.md (primary)
 *   dist-notebooklm/jlpt-n5-master-lessons.md
 *   dist-notebooklm/jlpt-n4-master-lessons.md
 *   dist-notebooklm/jlpt-n2-master-lessons.md
 *
 * Uses pure Node built-ins (no extra packages, no raw JSON dumps, no internal DB IDs).
 */
import fs from 'node:fs';
import path from 'node:path';

const LEVELS = ['n3', 'n5', 'n4', 'n2'];
const OUT_DIR = path.resolve(process.cwd(), 'dist-notebooklm');
const PACKS_ROOT = path.resolve(process.cwd(), 'content', 'packs');

const OCR_GUARDRAIL_MY =
  'သတိပြုရန်: TAK PDF OCR ဖတ်ရှုမှုတွင် Kanji စာလုံး သို့မဟုတ် အသံထွက် အနည်းငယ် လွဲနိုင်သဖြင့် အရေးကြီးသော Kanji နှင့် Reading များကို ရုပ်ပိုင်းဆိုင်ရာ JLPT N3 စာအုပ်နှင့် ပြန်လည်တိုက်ဆိုင်စစ်ဆေးပါ။';

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function normKey(...parts) {
  return parts.map((p) => cleanText(p).toLowerCase()).join('|');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripBurmesePlaceholder(value) {
  return cleanText(value)
    .replace(/\s*\(\s*မြန်မာဘာသာပြန်\s*\)\s*$/g, '')
    .trim();
}

function stripRepeatedLessonPrefix(level, number, rawTitle) {
  let out = cleanText(rawTitle);
  const re = new RegExp(`^${escapeRegExp(String(level))}\\s+Lesson\\s+${number}\\s*:\\s*`, 'i');
  while (re.test(out)) {
    out = out.replace(re, '').trim();
  }
  return out;
}

function pickDistinctBurmese(englishValue, ...candidates) {
  const enNorm = cleanText(englishValue).toLowerCase();
  const cleaned = candidates.map((c) => stripBurmesePlaceholder(c)).filter(Boolean);
  // Prefer entries containing Myanmar Unicode that differ from English
  for (const c of cleaned) {
    if (/[\u1000-\u104F]/.test(c) && c.toLowerCase() !== enNorm) return c;
  }
  // Otherwise accept any candidate that differs from English
  for (const c of cleaned) {
    if (c.toLowerCase() !== enNorm) return c;
  }
  return '';
}

function formatLessonMarkdown(pack) {
  const lines = [];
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

  lines.push(`## ${lessonHeading}`);
  if (showTitleMy) {
    lines.push(`- **Burmese Title:** ${cleanedTitleMy}`);
  }
  lines.push('');

  // Grammar Patterns
  const seenGrammar = new Set();
  const grammarRows = [];
  for (const g of pack.grammars || []) {
    const key = normKey(g.pattern);
    if (!key || seenGrammar.has(key)) continue;
    seenGrammar.add(key);

    const meaningEn = cleanText(g.meaning);
    const meaningMy = pickDistinctBurmese(meaningEn, g.meaningMyanmar, g.meaningMy);
    const formation = cleanText(g.formation);
    const expEn = cleanText(g.explanation?.en);
    const expMy = pickDistinctBurmese(expEn, g.explanationMy, g.explanation?.my);

    grammarRows.push(`#### ${cleanText(g.pattern)}`);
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
    lines.push('### Grammar Patterns');
    lines.push('');
    lines.push(...grammarRows);
  }

  // Vocabulary
  const seenVocab = new Set();
  const vocabRows = [];
  for (const v of pack.vocabularies || []) {
    const key = normKey(v.ja, v.kana);
    if (!key || seenVocab.has(key)) continue;
    seenVocab.add(key);
    const en = cleanText(v.en);
    const my = pickDistinctBurmese(en, v.meaningMyanmar, v.myanmar, v.meaningMy, v.my);
    vocabRows.push(`- **Japanese:** ${cleanText(v.ja)}`);
    if (cleanText(v.kana)) vocabRows.push(`  - **Reading:** ${cleanText(v.kana)}`);
    if (en) vocabRows.push(`  - **English:** ${en}`);
    if (my) vocabRows.push(`  - **Burmese:** ${my}`);
  }
  if (vocabRows.length > 0) {
    lines.push('### Vocabulary');
    lines.push('');
    lines.push(...vocabRows);
    lines.push('');
  }

  // Kanji
  const seenKanji = new Set();
  const kanjiRows = [];
  for (const k of pack.kanjis || []) {
    const key = normKey(k.char);
    if (!key || seenKanji.has(key)) continue;
    seenKanji.add(key);

    const en = cleanText(k.meaning);
    const my = pickDistinctBurmese(en, k.meaningMyanmar, k.myanmar, k.meaningMy);
    const onyomi = (k.onyomi || []).map(cleanText).filter(Boolean).join('、');
    const kunyomi = (k.kunyomi || []).map(cleanText).filter(Boolean).join('、');

    kanjiRows.push(`#### ${cleanText(k.char)}`);
    if (onyomi) kanjiRows.push(`- **Onyomi:** ${onyomi}`);
    if (kunyomi) kanjiRows.push(`- **Kunyomi:** ${kunyomi}`);
    if (en) kanjiRows.push(`- **English:** ${en}`);
    if (my) kanjiRows.push(`- **Burmese:** ${my}`);

    const seenEx = new Set();
    const exLines = [];
    for (const ex of k.exampleVocab || []) {
      const exKey = normKey(ex.word, ex.reading);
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
    lines.push('### Kanji');
    lines.push('');
    lines.push(...kanjiRows);
  }

  // Example Sentences
  const seenSent = new Set();
  const sentRows = [];
  for (const s of pack.sentences || []) {
    const key = normKey(s.ja);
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
    lines.push('### Example Sentences');
    lines.push('');
    lines.push(...sentRows);
    lines.push('');
  }

  // Reading
  if (pack.reading && cleanText(pack.reading.text)) {
    lines.push(`### Reading: ${cleanText(pack.reading.title)}`);
    lines.push('');
    lines.push(`- **Japanese:** ${cleanText(pack.reading.text)}`);
    if (cleanText(pack.reading.kanaText)) lines.push(`- **Reading:** ${cleanText(pack.reading.kanaText)}`);
    const en = cleanText(pack.reading.translation);
    const my = pickDistinctBurmese(en, pack.reading.translationMy);
    if (en) lines.push(`- **English:** ${en}`);
    if (my) lines.push(`- **Burmese:** ${my}`);
    const seenGloss = new Set();
    const glossRows = [];
    for (const item of pack.reading.glossary || []) {
      const gKey = normKey(item.term, item.reading);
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

  // Listening Dialogue + Questions
  const turns = pack.listening?.turns || [];
  if (turns.length > 0 || (pack.listening && cleanText(pack.listening.transcript))) {
    lines.push(`### Listening Dialogue: ${cleanText(pack.listening?.title)}`);
    lines.push('');
    if (turns.length > 0) {
      const seenTurn = new Set();
      for (const t of turns) {
        const tKey = normKey(t.speaker, t.ja);
        if (!tKey || seenTurn.has(tKey)) continue;
        seenTurn.add(tKey);
        const tEn = cleanText(t.en);
        const tMy = pickDistinctBurmese(tEn, t.myanmar, t.translationMy, t.my);
        lines.push(`- **${cleanText(t.speaker)} — Japanese:** ${cleanText(t.ja)}`);
        if (cleanText(t.kana)) lines.push(`  - **Reading:** ${cleanText(t.kana)}`);
        if (tEn) lines.push(`  - **English:** ${tEn}`);
        if (tMy) lines.push(`  - **Burmese:** ${tMy}`);
      }
    } else {
      lines.push(`- **Japanese:** ${cleanText(pack.listening.transcript)}`);
      const lEn = cleanText(pack.listening.translation);
      const lMy = pickDistinctBurmese(lEn, pack.listening.translationMy);
      if (lEn) lines.push(`- **English:** ${lEn}`);
      if (lMy) lines.push(`- **Burmese:** ${lMy}`);
    }
    lines.push('');

    // Listening comprehension questions (no internal IDs)
    const qIds = pack.listening?.questionIds || [];
    const seenQ = new Set();
    const qLines = [];
    let qNum = 0;
    for (const qId of qIds) {
      const q = (pack.questions || []).find((item) => item.id === qId);
      if (!q) continue;
      const qKey = normKey(q.prompt, q.answer);
      if (!qKey || seenQ.has(qKey)) continue;
      seenQ.add(qKey);
      qNum += 1;
      const pMy = pickDistinctBurmese(q.prompt, q.promptMy, q.questionMy);
      const expEn = cleanText(q.explanation);
      const expMy = pickDistinctBurmese(expEn, q.explanationMy);
      qLines.push(`- **Q${qNum} (JP):** ${cleanText(q.prompt)}`);
      if (pMy) qLines.push(`  - **Prompt (MY):** ${pMy}`);
      if (Array.isArray(q.choices) && q.choices.length > 0) {
        qLines.push(`  - **Choices:** ${q.choices.map(cleanText).join(' / ')}`);
      }
      if (cleanText(q.answer)) qLines.push(`  - **Answer:** ${cleanText(q.answer)}`);
      if (expEn) qLines.push(`  - **Explanation (EN):** ${expEn}`);
      if (expMy && expMy.toLowerCase() !== expEn.toLowerCase()) {
        qLines.push(`  - **Explanation (MY):** ${expMy}`);
      }
    }
    if (qLines.length > 0) {
      lines.push('#### Listening Questions');
      lines.push('');
      lines.push(...qLines);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('');
  return lines.join('\n');
}

function buildLevelBundle(level) {
  const dir = path.join(PACKS_ROOT, level);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const packs = files
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => (a.number || 0) - (b.number || 0));

  const header = [
    `# JLPT ${level.toUpperCase()} Master Lessons (Nihongo-N2-Master)`,
    `- **Total Lessons:** ${packs.length}`,
    '',
    `> ⚠️ ${OCR_GUARDRAIL_MY}`,
    '',
    '---',
    '',
  ].join('\n');

  const body = packs.map((p) => formatLessonMarkdown(p)).join('\n');
  const output = `${header}${body}`.trim() + '\n';
  const outFile = path.join(OUT_DIR, `jlpt-${level}-master-lessons.md`);
  fs.writeFileSync(outFile, output, 'utf8');
  return { level: level.toUpperCase(), lessons: packs.length, bytes: Buffer.byteLength(output, 'utf8'), outFile };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const summary = LEVELS.map((lvl) => buildLevelBundle(lvl));
const totalLessons = summary.reduce((acc, s) => acc + s.lessons, 0);
console.log(`Exported ${totalLessons} lessons into dist-notebooklm/:`);
for (const s of summary) {
  console.log(`  - ${path.basename(s.outFile)}: ${s.lessons} lessons (${(s.bytes / 1024).toFixed(1)} KiB)`);
}
