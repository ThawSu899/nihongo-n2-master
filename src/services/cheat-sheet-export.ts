import { LessonPack } from '../domain/models/types';
import { KanjiCardItem } from '../domain/curriculum/kanji-extractor';

/** Builds a printable Markdown study cheat sheet for a JLPT level combining Grammar patterns & Kanji. */
export function buildLevelCheatSheetMarkdown(
  level: 'N5' | 'N4' | 'N3' | 'N2',
  packs: LessonPack[],
  kanjiList: KanjiCardItem[]
): string {
  const lines: string[] = [
    `# JLPT ${level} Master Reference Cheat Sheet`,
    '',
    `Generated: ${new Date().toISOString().slice(0, 10)} · Lessons: ${packs.length} · Kanji: ${kanjiList.length}`,
    '',
    '## 1. Core Grammar Patterns (文型)',
    '',
    '| Lesson | Pattern | Formation | Meaning |',
    '| :--- | :--- | :--- | :--- |',
  ];

  for (const pack of packs) {
    for (const g of pack.grammars || []) {
      const meaning = (g.meaningMyanmar || g.meaningMy || g.meaning || '').replace(/\|/g, '/');
      const formation = (g.formation || '—').replace(/\|/g, '/');
      const pattern = (g.pattern || '').replace(/\|/g, '/');
      lines.push(`| ${pack.id.toUpperCase()} | ${pattern} | ${formation} | ${meaning} |`);
    }
  }

  lines.push('');
  lines.push('## 2. Level Kanji Reference (漢字)');
  lines.push('');
  lines.push('| Kanji | On / Kun | Meaning (MY / EN) |');
  lines.push('| :--- | :--- | :--- |');

  for (const k of kanjiList) {
    const readings = [...(k.onyomi || []), ...(k.kunyomi || [])].filter(Boolean).join('・') || '—';
    const meaning = `${k.meaningBurmese || ''} (${k.meaningEn || ''})`.replace(/\|/g, '/');
    lines.push(`| ${k.literal} | ${readings} | ${meaning} |`);
  }

  lines.push('');
  return lines.join('\n');
}
