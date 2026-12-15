import fs from 'node:fs';
import path from 'node:path';

const MAX_CHUNK_BYTES = 500 * 1024; // 500 KiB limit per JS asset chunk
const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');

if (!fs.existsSync(assetsDir)) {
  console.error(`BUNDLE_BUDGET_FAIL: dist/assets directory not found (${assetsDir}). Run npm run build first.`);
  process.exit(1);
}

const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
const oversized = [];

for (const file of jsFiles) {
  const fullPath = path.join(assetsDir, file);
  const sizeBytes = fs.statSync(fullPath).size;
  if (sizeBytes > MAX_CHUNK_BYTES) {
    oversized.push({ file, sizeKb: (sizeBytes / 1024).toFixed(2) });
  }
}

if (oversized.length > 0) {
  console.error(
    `BUNDLE_BUDGET_FAIL: ${oversized.length} JS chunk(s) exceed 500 kB:`,
    oversized.map((o) => `${o.file} (${o.sizeKb} kB)`).join(', ')
  );
  process.exit(1);
}

console.log(`BUNDLE_BUDGET_PASS: All ${jsFiles.length} built JS chunks are <= 500 KiB.`);
