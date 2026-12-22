/**
 * Content Error Ratchet
 *
 * Usage:
 *   npm run validate:content:ratchet                      # Compare current counts against scripts/content-baseline.json
 *   npm run validate:content:ratchet -- --update-baseline # Rewrite scripts/content-baseline.json from current counts
 *   node scripts/content-ratchet.mjs --baseline <path>    # Compare against an alternate baseline JSON file
 *
 * Fails (exit 1) if any ERROR code exceeds its baseline or a new ERROR code appears.
 * WARNING deltas are printed for visibility and never fail the check.
 */
import fs from 'node:fs';
import path from 'node:path';
import { scanAllCurriculumPacks } from './validate-content.mjs';

const DEFAULT_BASELINE_PATH = path.resolve(process.cwd(), 'scripts', 'content-baseline.json');

function getBaselinePath(argv) {
  const idx = argv.indexOf('--baseline');
  if (idx !== -1 && argv[idx + 1]) {
    return path.resolve(process.cwd(), argv[idx + 1]);
  }
  return DEFAULT_BASELINE_PATH;
}

function collectCurrentCounts() {
  const result = scanAllCurriculumPacks(process.cwd());
  const errorsByCode = {};
  const warningsByCode = {};
  let errors = 0;
  let warnings = 0;

  for (const issue of result.issues) {
    if (issue.severity === 'error') {
      errors += 1;
      errorsByCode[issue.code] = (errorsByCode[issue.code] || 0) + 1;
    } else {
      warnings += 1;
      warningsByCode[issue.code] = (warningsByCode[issue.code] || 0) + 1;
    }
  }

  const sortKeys = (obj) =>
    Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));

  return {
    scannedFiles: result.scannedFiles,
    errors,
    warnings,
    errorsByCode: sortKeys(errorsByCode),
    warningsByCode: sortKeys(warningsByCode),
  };
}

function formatDelta(delta) {
  return delta > 0 ? `+${delta}` : String(delta);
}

const args = process.argv.slice(2);
const baselinePath = getBaselinePath(args);
const updateBaseline = args.includes('--update-baseline');
const current = collectCurrentCounts();

if (updateBaseline) {
  fs.writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`, 'utf8');
  console.log(
    `Updated baseline at ${path.relative(process.cwd(), baselinePath)} (${current.errors} errors, ${current.warnings} warnings across ${current.scannedFiles} packs).`
  );
  process.exit(0);
}

if (!fs.existsSync(baselinePath)) {
  console.error(
    `Content baseline not found: ${baselinePath}. Run "npm run validate:content:ratchet -- --update-baseline" to create it.`
  );
  process.exit(1);
}

const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const baselineErrors = baseline.errorsByCode || {};
const baselineWarnings = baseline.warningsByCode || {};

const allErrorCodes = Array.from(
  new Set([...Object.keys(baselineErrors), ...Object.keys(current.errorsByCode)])
).sort();
const allWarningCodes = Array.from(
  new Set([...Object.keys(baselineWarnings), ...Object.keys(current.warningsByCode)])
).sort();

let hasErrorRegression = false;
let hasErrorImprovement = false;

console.log('Content Ratchet — Error Codes:');
for (const code of allErrorCodes) {
  const baseVal = baselineErrors[code] ?? 0;
  const curVal = current.errorsByCode[code] ?? 0;
  const delta = curVal - baseVal;
  const status = delta > 0 ? (baseVal === 0 ? ' [NEW FAIL]' : ' [REGRESSION]') : delta < 0 ? ' [LOWER]' : '';
  console.log(`  ${code}: baseline=${baseVal} current=${curVal} delta=${formatDelta(delta)}${status}`);
  if (delta > 0) hasErrorRegression = true;
  if (delta < 0) hasErrorImprovement = true;
}

console.log('Content Ratchet — Warning Codes (informational, never fails):');
for (const code of allWarningCodes) {
  const baseVal = baselineWarnings[code] ?? 0;
  const curVal = current.warningsByCode[code] ?? 0;
  const delta = curVal - baseVal;
  console.log(`  ${code}: baseline=${baseVal} current=${curVal} delta=${formatDelta(delta)}`);
}

console.log(
  `Totals: errors=${current.errors} (baseline=${baseline.errors ?? 0}, delta=${formatDelta(current.errors - (baseline.errors ?? 0))}), warnings=${current.warnings} (baseline=${baseline.warnings ?? 0}, delta=${formatDelta(current.warnings - (baseline.warnings ?? 0))})`
);

if (hasErrorRegression) {
  console.error('CONTENT_RATCHET_FAIL: Error count increased above baseline or a new error code appeared.');
  process.exit(1);
}

if (hasErrorImprovement) {
  console.log('baseline can be lowered: npm run validate:content:ratchet -- --update-baseline');
}

console.log('CONTENT_RATCHET_PASS');
