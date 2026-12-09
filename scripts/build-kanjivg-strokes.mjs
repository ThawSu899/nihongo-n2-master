/**
 * Build script to extract ONLY the SVG stroke paths (`<path d="...">`)
 * from KanjiVG (CC BY-SA 3.0, Ulrich Apel — https://kanjivg.tagaini.net)
 * for the Kanji present in Nihongo N2 Master's decks (`content/packs` + `CURATED_KANJI_CATALOG`).
 *
 * Usage:
 *   node scripts/build-kanjivg-strokes.mjs --input <path/to/kanjivg.xml.gz>
 *   node scripts/build-kanjivg-strokes.mjs --download
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PACKS_DIR = path.join(ROOT_DIR, 'content', 'packs');
const CATALOG_PATH = path.join(ROOT_DIR, 'src', 'domain', 'dictionary', 'kanji-catalog.ts');
const GAP_CATALOG_PATH = path.join(ROOT_DIR, 'src', 'domain', 'dictionary', 'kanji-gap-catalog.ts');
const OUT_PATH = path.join(ROOT_DIR, 'src', 'presentation', 'data', 'kanjivg-strokes.json');
const DEFAULT_KANJIVG_URL =
  'https://github.com/KanjiVG/kanjivg/releases/download/r20260714/kanjivg-20260714.xml.gz';

function collectCatalogKeys(filePath, exportMarker, deckKanji) {
  if (!fs.existsSync(filePath)) return;
  const src = fs.readFileSync(filePath, 'utf8');
  const start = src.indexOf(exportMarker);
  const slice = start !== -1 ? src.slice(start) : src;
  for (const match of slice.matchAll(/^\s{2}(?:['"]?([^\s'":{}])['"]?):\s*\{/gm)) {
    deckKanji.add(match[1]);
  }
}

function collectDeckKanji() {
  const deckKanji = new Set();
  for (const level of ['n5', 'n4', 'n3', 'n2']) {
    const levelDir = path.join(PACKS_DIR, level);
    if (!fs.existsSync(levelDir)) continue;
    for (const file of fs.readdirSync(levelDir).filter((f) => f.endsWith('.json')).sort()) {
      const pack = JSON.parse(fs.readFileSync(path.join(levelDir, file), 'utf8'));
      for (const item of pack.kanjis || []) {
        if (item.char && typeof item.char === 'string') {
          deckKanji.add(item.char);
        }
      }
    }
  }

  collectCatalogKeys(CATALOG_PATH, 'export const CURATED_KANJI_CATALOG', deckKanji);
  collectCatalogKeys(GAP_CATALOG_PATH, 'export const KANJI_GAP_CATALOG', deckKanji);

  return deckKanji;
}

function parseKanjiVGXml(xmlText) {
  const svgMap = new Map();
  const kanjiBlockRegex = /<kanji id="kvg:kanji_([0-9a-fA-F]+)">([\s\S]*?)<\/kanji>/g;
  const pathRegex = /<path[^>]*\sd="([^"]+)"/g;

  for (const block of xmlText.matchAll(kanjiBlockRegex)) {
    const codePoint = Number.parseInt(block[1], 16);
    if (!Number.isFinite(codePoint)) continue;
    const ch = String.fromCodePoint(codePoint);
    const paths = [];
    for (const pathMatch of block[2].matchAll(pathRegex)) {
      paths.push(pathMatch[1]);
    }
    if (paths.length > 0 && !svgMap.has(ch)) {
      svgMap.set(ch, paths);
    }
  }

  return svgMap;
}

async function loadXmlText(args) {
  const inputIdx = args.indexOf('--input');
  if (inputIdx !== -1 && args[inputIdx + 1]) {
    const inputPath = path.resolve(args[inputIdx + 1]);
    const buf = fs.readFileSync(inputPath);
    return inputPath.endsWith('.gz') ? zlib.gunzipSync(buf).toString('utf8') : buf.toString('utf8');
  }

  if (args.includes('--download')) {
    const res = await fetch(DEFAULT_KANJIVG_URL);
    if (!res.ok) {
      throw new Error(`Failed to download KanjiVG archive: HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    return zlib.gunzipSync(buf).toString('utf8');
  }

  throw new Error('Provide either --input <kanjivg.xml(.gz)> or --download');
}

async function main() {
  const args = process.argv.slice(2);
  const deckKanji = collectDeckKanji();
  const xmlText = await loadXmlText(args);
  const svgMap = parseKanjiVGXml(xmlText);

  const output = {};
  const missing = [];
  for (const ch of [...deckKanji].sort()) {
    const strokes = svgMap.get(ch);
    if (strokes && strokes.length > 0) {
      output[ch] = strokes;
    } else {
      missing.push(ch);
    }
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const jsonString = JSON.stringify(output);
  fs.writeFileSync(OUT_PATH, jsonString, 'utf8');

  const gzipBytes = zlib.gzipSync(jsonString).length;
  console.log(
    JSON.stringify(
      {
        deckKanjiCount: deckKanji.size,
        extractedCount: Object.keys(output).length,
        missingFromKanjiVG: missing,
        rawBytes: Buffer.byteLength(jsonString, 'utf8'),
        gzipBytes,
        outPath: path.relative(ROOT_DIR, OUT_PATH).replace(/\\/g, '/'),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
