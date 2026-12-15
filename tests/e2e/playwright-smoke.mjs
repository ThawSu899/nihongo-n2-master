import { chromium } from 'playwright-core';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PREVIEW_PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

function findLocalBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function runSmoke() {
  const executablePath = findLocalBrowserExecutable();
  if (!executablePath) {
    throw new Error('No local Chrome/Edge executable found for Playwright smoke test.');
  }

  const viteBin = path.resolve(process.cwd(), 'node_modules/vite/bin/vite.js');
  const serverProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
    {
      stdio: 'ignore',
    }
  );

  let browser;
  const pageErrors = [];

  try {
    await waitForServer(BASE_URL);

    browser = await chromium.launch({
      executablePath,
      headless: true,
    });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });

    // 1. Initial Boot & Home Dashboard
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=START STUDY', { timeout: 15000 });
    await page.waitForSelector('[data-testid="home-weakspot-quickfix-btn"]', { timeout: 10000 });

    // 2. Navigate to Settings -> switch to Cloud & Sync tab -> reload -> stays on Settings & Cloud & Sync
    await page.click('button:has-text("Settings")');
    await page.waitForSelector('[data-testid="settings-tabs"]', { timeout: 10000 });
    await page.click('[data-testid="settings-tabs"] button:has-text("Cloud & Sync")');
    await page.waitForSelector('[data-testid="settings-panel-sync"][aria-hidden="false"]');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="settings-panel-sync"][aria-hidden="false"]', {
      timeout: 15000,
    });
    if (!page.url().includes('#/settings')) {
      throw new Error(`Expected URL hash #/settings after reload, got: ${page.url()}`);
    }

    // 3. Navigate to AI Tutor -> reload -> stays on AI Tutor
    await page.goto(`${BASE_URL}/#/ai-tutor`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=AI Japanese Tutor', { timeout: 15000 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('text=AI Japanese Tutor', { timeout: 15000 });

    // 4. Navigate to Mock Exam -> check Listening toggle -> reload -> stays on Mock Exam
    await page.goto(`${BASE_URL}/#/mock-exam`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="mock-exam-listening-toggle"]', { timeout: 15000 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="mock-exam-listening-toggle"]', { timeout: 15000 });

    // 5. Ctrl+K Command Palette -> Quick Actions & Notes Hub Export/Print
    await page.keyboard.press('Control+k');
    await page.waitForSelector('[data-testid="cmd-palette-actions"]', { timeout: 10000 });
    await page.click('[data-testid="action-notes-hub"]');
    await page.waitForSelector('[data-testid="notes-hub-export-md-btn"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="notes-hub-print-btn"]', { timeout: 5000 });

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught browser pageerror(s): ${pageErrors.join(' | ')}`);
    }

    console.log('PLAYWRIGHT_SMOKE_PASS: All 5 browser E2E checks passed cleanly with 0 page errors.');
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (serverProc.pid) {
      if (process.platform === 'win32') {
        try {
          execSync(`taskkill /PID ${serverProc.pid} /T /F`, { stdio: 'ignore' });
        } catch {
          serverProc.kill();
        }
      } else {
        serverProc.kill('SIGTERM');
      }
    }
  }
}

runSmoke()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('PLAYWRIGHT_SMOKE_FAIL:', err);
    process.exit(1);
  });
