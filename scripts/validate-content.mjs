import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KANJI_RE = /[\u4E00-\u9FAF\u3400-\u4DBF]/;
const MYANMAR_RE = /[\u1000-\u109F]/;
const ASCII_LETTERS_RE = /[A-Za-z]{3,}/;
// High-confidence Simplified-Chinese-only characters (excludes shared Japanese Shinjitai like 学/写)
const SIMPLIFIED_LEAK_RE = /[资认联构识听语说车门开关东书见长电风飞]/;
const KUNYOMI_DOT_RE = /\./;

/**
 * @typedef {Object} ContentValidationIssue
 * @property {string} lessonId
 * @property {'error'|'warning'} severity
 * @property {string} code
 * @property {string} field
 * @property {string} message
 */

/**
 * Validates a single lesson pack JSON structure without modifying any file on disk.
 */
export function validateLessonPack(pack) {
  const issues = [];
  const lessonId = String(pack?.id || 'unknown');
  const level = String(pack?.level || '');

  // 1. Burmese title parity (N5-N2 should expose localized Burmese title)
  if ((level === 'N3' || level === 'N2') && !pack?.titleMy && !pack?.titleMyanmar) {
    issues.push({
      lessonId,
      severity: 'error',
      code: 'MISSING_TITLE_MY',
      field: 'titleMy',
      message: `${lessonId} is missing Burmese lesson title (titleMy).`,
    });
  }

  // 2. Sentences checks: kana should not contain Kanji; EN translation should not contain Myanmar
  if (Array.isArray(pack?.sentences)) {
    for (const s of pack.sentences) {
      const sid = s?.id || '?';
      if (typeof s?.kana === 'string' && KANJI_RE.test(s.kana)) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'KANJI_IN_KANA',
          field: `sentences.${sid}.kana`,
          message: `Sentence ${sid} kana field still contains Kanji characters.`,
        });
      }
      const enText = typeof s?.translation === 'object' ? s?.translation?.en : '';
      if (typeof enText === 'string' && MYANMAR_RE.test(enText)) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'MYANMAR_IN_EN',
          field: `sentences.${sid}.translation.en`,
          message: `Sentence ${sid} English field contains Myanmar script.`,
        });
      }
    }
  }

  // 3. Reading / Listening Burmese translations check
  for (const sectionName of ['reading', 'listening']) {
    const sec = pack?.[sectionName];
    if (!sec || typeof sec !== 'object') continue;
    if (sectionName === 'reading' && typeof sec.kanaText === 'string' && KANJI_RE.test(sec.kanaText)) {
      issues.push({
        lessonId,
        severity: 'error',
        code: 'KANJI_IN_READING_KANA',
        field: 'reading.kanaText',
        message: 'reading.kanaText still contains Kanji characters.',
      });
    }
    if (typeof sec.translation === 'string' && MYANMAR_RE.test(sec.translation)) {
      issues.push({
        lessonId,
        severity: 'error',
        code: 'MYANMAR_IN_EN_TRANSLATION',
        field: `${sectionName}.translation`,
        message: `${sectionName}.translation contains Burmese text inside the English field.`,
      });
    }
    if (typeof sec.translationMy === 'string') {
      const trimmedMy = sec.translationMy.trim();
      if (!trimmedMy) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'EMPTY_TRANSLATION_MY',
          field: `${sectionName}.translationMy`,
          message: `${sectionName}.translationMy is empty.`,
        });
      } else if (!MYANMAR_RE.test(trimmedMy) && ASCII_LETTERS_RE.test(trimmedMy)) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'ENGLISH_IN_TRANSLATION_MY',
          field: `${sectionName}.translationMy`,
          message: `${sectionName}.translationMy contains English instead of Burmese.`,
        });
      }
    } else if (sectionName === 'listening') {
      issues.push({
        lessonId,
        severity: 'error',
        code: 'MISSING_LISTENING_TRANSLATION_MY',
        field: 'listening.translationMy',
        message: 'listening.translationMy is missing.',
      });
    }

    if (sectionName === 'listening') {
      if (!Array.isArray(sec.turns) || sec.turns.length === 0) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'MISSING_LISTENING_TURNS',
          field: 'listening.turns',
          message: 'listening.turns is missing or empty.',
        });
      } else {
        for (let tIdx = 0; tIdx < sec.turns.length; tIdx++) {
          const turn = sec.turns[tIdx];
          if (typeof turn?.kana === 'string' && KANJI_RE.test(turn.kana)) {
            issues.push({
              lessonId,
              severity: 'error',
              code: 'KANJI_IN_TURN_KANA',
              field: `listening.turns[${tIdx}].kana`,
              message: `Listening turn #${tIdx + 1} kana field still contains Kanji characters.`,
            });
          }
          const turnMy = turn?.my || turn?.translationMy || turn?.myanmar || '';
          if (typeof turnMy !== 'string' || !MYANMAR_RE.test(turnMy)) {
            issues.push({
              lessonId,
              severity: 'error',
              code: 'TURNS_MY_NO_MYANMAR',
              field: `listening.turns[${tIdx}].my`,
              message: `Listening turn #${tIdx + 1} is missing Burmese translation.`,
            });
          } else {
            for (const [k, v] of [
              ['my', turn?.my],
              ['translationMy', turn?.translationMy],
              ['myanmar', turn?.myanmar],
            ]) {
              if (typeof v === 'string' && v.trim() !== '') {
                if (v.includes('အခြေခံစကားပြော လေ့ကျင့်ခန်း')) {
                  issues.push({
                    lessonId,
                    severity: 'error',
                    code: 'TURNS_MY_PLACEHOLDER',
                    field: `listening.turns[${tIdx}].${k}`,
                    message: `Listening turn #${tIdx + 1} ${k} still contains placeholder text.`,
                  });
                } else if (!MYANMAR_RE.test(v)) {
                  issues.push({
                    lessonId,
                    severity: 'error',
                    code: 'TURNS_MY_NON_MYANMAR',
                    field: `listening.turns[${tIdx}].${k}`,
                    message: `Listening turn #${tIdx + 1} ${k} does not contain Myanmar script.`,
                  });
                }
              }
            }
          }
        }
      }
    }
  }

  // 4. Kanji kunyomi separator consistency & exampleVocab meaningMy
  if (Array.isArray(pack?.kanjis)) {
    for (const k of pack.kanjis) {
      const char = k?.char || '?';
      if (Array.isArray(k?.kunyomi)) {
        for (const r of k.kunyomi) {
          if (typeof r === 'string' && KUNYOMI_DOT_RE.test(r)) {
            issues.push({
              lessonId,
              severity: 'warning',
              code: 'KUNYOMI_ASCII_DOT',
              field: `kanjis.${char}.kunyomi`,
              message: `Kunyomi reading "${r}" uses ASCII '.' instead of Japanese middot '・'.`,
            });
          }
        }
      }
      const exList = Array.isArray(k?.exampleVocab) ? k.exampleVocab : [];
      for (const ex of exList) {
        if (
          typeof ex?.meaningMy === 'string' &&
          ex.meaningMy.trim() &&
          !MYANMAR_RE.test(ex.meaningMy) &&
          ASCII_LETTERS_RE.test(ex.meaningMy)
        ) {
          issues.push({
            lessonId,
            severity: 'warning',
            code: 'ENGLISH_IN_EXAMPLE_MY',
            field: `kanjis.${char}.exampleVocab`,
            message: `Example vocab "${ex.word || '?'}" has English-only meaningMy.`,
          });
        }
      }
    }
  }

  // 5. Simplified Chinese leak scan & Burmese prompt parity on questions
  if (Array.isArray(pack?.questions)) {
    for (const q of pack.questions) {
      const qid = q?.id || '?';
      const promptMy = q?.promptMy || q?.questionMy || '';
      if (typeof promptMy !== 'string' || !MYANMAR_RE.test(promptMy)) {
        issues.push({
          lessonId,
          severity: 'error',
          code: 'MISSING_QUESTION_PROMPT_MY',
          field: `questions.${qid}.promptMy`,
          message: `Question ${qid} is missing Burmese promptMy.`,
        });
      }
      if (typeof q?.explanation === 'string' && SIMPLIFIED_LEAK_RE.test(q.explanation)) {
        // Ignore legitimate decomposition parentheses such as 关（6画）
        if (!/[（(]\d+画[）)]/.test(q.explanation)) {
          issues.push({
            lessonId,
            severity: 'warning',
            code: 'SIMPLIFIED_CHINESE_HINT',
            field: `questions.${qid}.explanation`,
            message: `Question ${qid} explanation may contain a Simplified Chinese glyph.`,
          });
        }
      }
    }
  }

  return issues;
}

export function scanAllCurriculumPacks(rootDir = process.cwd()) {
  const packsDir = path.join(rootDir, 'content', 'packs');
  const allIssues = [];
  let scannedFiles = 0;

  if (!fs.existsSync(packsDir)) {
    return { scannedFiles, issues: allIssues };
  }

  for (const levelDir of fs.readdirSync(packsDir)) {
    const levelPath = path.join(packsDir, levelDir);
    if (!fs.statSync(levelPath).isDirectory()) continue;
    for (const fileName of fs.readdirSync(levelPath)) {
      if (!fileName.endsWith('.json')) continue;
      scannedFiles += 1;
      const raw = fs.readFileSync(path.join(levelPath, fileName), 'utf8');
      const parsed = JSON.parse(raw);
      allIssues.push(...validateLessonPack(parsed));
    }
  }

  return { scannedFiles, issues: allIssues };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const strict = process.argv.includes('--strict');
  const jsonFlag = process.argv.includes('--json');
  const result = scanAllCurriculumPacks(process.cwd());
  const byCode = {};
  const errorsByCode = {};
  const warningsByCode = {};
  let errorCount = 0;
  let warningCount = 0;

  for (const issue of result.issues) {
    byCode[issue.code] = (byCode[issue.code] || 0) + 1;
    if (issue.severity === 'error') {
      errorCount += 1;
      errorsByCode[issue.code] = (errorsByCode[issue.code] || 0) + 1;
    } else {
      warningCount += 1;
      warningsByCode[issue.code] = (warningsByCode[issue.code] || 0) + 1;
    }
  }

  const output = jsonFlag
    ? {
        scannedFiles: result.scannedFiles,
        totalIssues: result.issues.length,
        errors: errorCount,
        warnings: warningCount,
        errorsByCode,
        warningsByCode,
      }
    : {
        scannedFiles: result.scannedFiles,
        totalIssues: result.issues.length,
        errors: errorCount,
        warnings: warningCount,
        byCode,
      };

  console.log(JSON.stringify(output, null, 2));

  if (strict && errorCount > 0) {
    process.exit(1);
  }
}
