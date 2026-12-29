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

async function assertMobileViewportAndAccessibility(page, label) {
  const report = await page.evaluate(() => {
    const overflowPx = document.documentElement.scrollWidth - window.innerWidth;
    const buttons = Array.from(document.querySelectorAll('button'));
    let unlabeledButtons = 0;
    for (const btn of buttons) {
      const rect = btn.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const text = (btn.innerText || '').trim();
      const aria = (btn.getAttribute('aria-label') || '').trim();
      const title = (btn.getAttribute('title') || '').trim();
      if (!text && !aria && !title) {
        unlabeledButtons += 1;
      }
    }
    return { overflowPx, unlabeledButtons, buttonCount: buttons.length };
  });
  if (report.overflowPx > 2) {
    throw new Error(`[Mobile 375px] Horizontal overflow on ${label}: ${report.overflowPx}px`);
  }
  if (report.unlabeledButtons > 0) {
    throw new Error(
      `[A11y] Found ${report.unlabeledButtons} unlabeled visible button(s) on ${label}`
    );
  }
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

    // 1. Initial Boot & Home Dashboard + Skip Link + Network Pill + Weak-Spot Quick Fix navigation
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=START STUDY', { timeout: 15000 });
    await page.waitForSelector('[data-testid="skip-to-main-link"]', { state: 'attached', timeout: 10000 });
    await page.waitForSelector('main#main-content', { timeout: 10000 });
    await page.waitForSelector('[data-testid="header-network-status"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="home-weakspot-quickfix-btn"]', { timeout: 10000 });
    await page.click('[data-testid="home-weakspot-quickfix-btn"]');
    await page.waitForFunction(() => window.location.hash === '#/tests', { timeout: 10000 });
    await page.waitForSelector('text=Radar Analytics', { timeout: 15000 });

    // 2. Navigate to Settings -> Cloud & Sync tab -> reload -> stays on Settings & Cloud & Sync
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

    // 3. AI Tutor -> reload -> switch to FreeModel -> run Endpoint diagnostic check
    await page.goto(`${BASE_URL}/#/ai-tutor`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=AI Japanese Tutor', { timeout: 15000 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('text=AI Japanese Tutor', { timeout: 15000 });
    await page.click('button:has-text("FreeModel")');
    const isPanelVisible = await page
      .locator('[data-testid="aitutor-freemodel-panel"]')
      .isVisible()
      .catch(() => false);
    if (!isPanelVisible) {
      await page.click('button[title="Show API Key Panel"]');
    }
    await page.waitForSelector('[data-testid="ai-tutor-test-endpoint-btn"]', { timeout: 10000 });
    await page.click('[data-testid="ai-tutor-test-endpoint-btn"]');
    await page.waitForSelector('[data-testid="ai-tutor-endpoint-status"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="aitutor-prompt-presets"]', { timeout: 10000 });

    // 4. Mock Exam -> check & toggle Listening option -> reload -> stays on Mock Exam
    await page.goto(`${BASE_URL}/#/mock-exam`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="mock-exam-listening-toggle"]', { timeout: 15000 });
    await page.click('[data-testid="mock-exam-listening-toggle"]');
    await page.waitForSelector('[data-testid="mock-exam-listening-toggle"]:has-text("OFF")', {
      timeout: 5000,
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="mock-exam-listening-toggle"]', { timeout: 15000 });

    // 5. Ctrl+K Command Palette -> Quick Actions & Notes Hub Export/Print + Quick Tags
    await page.keyboard.press('Control+k');
    await page.waitForSelector('[data-testid="cmd-palette-actions"]', { timeout: 10000 });
    await page.click('[data-testid="action-notes-hub"]');
    await page.waitForSelector('[data-testid="notes-hub-export-md-btn"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="notes-hub-print-btn"]', { timeout: 5000 });
    await page.waitForSelector('[data-testid="notes-hub-tag-filters"]', { timeout: 5000 });
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-testid="notes-hub-export-md-btn"]', {
      state: 'detached',
      timeout: 5000,
    });

    // 5b. Global '?' Keyboard Shortcuts Cheatsheet Modal & Anki Dry-Run button in Settings
    await page.keyboard.press('?');
    await page.waitForSelector('[data-testid="shortcuts-help-modal"]', { timeout: 10000 });
    await page.click('[role="dialog"] button:has-text("Close (Esc)")');
    await page.waitForSelector('[data-testid="shortcuts-help-modal"]', {
      state: 'detached',
      timeout: 5000,
    });
    await page.goto(`${BASE_URL}/#/settings`, { waitUntil: 'networkidle' });
    await page.click('[data-testid="settings-tabs"] button >> nth=0');
    await page.waitForSelector('[data-testid="settings-furigana-toggle"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="settings-daily-new-cap"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="settings-daily-review-cap"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="settings-test-notification-btn"]', { timeout: 10000 });
    await page.click('[data-testid="settings-tabs"] button:has-text("Shortcuts")');
    await page.waitForSelector('[data-testid="settings-export-prefs-btn"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="settings-import-prefs-btn"]', { timeout: 10000 });
    await page.click('[data-testid="settings-tabs"] button:has-text("Cloud & Sync")');
    await page.waitForSelector('[data-testid="anki-dryrun-verify-btn"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="offline-level-cache-panel"]', { timeout: 10000 });

    // 5c. Curriculum Offline Cache button + Progress CSV Export + Interactive Heatmap Day Detail + Grammar Contrast Command Palette lookup
    await page.goto(`${BASE_URL}/#/curriculum`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="curriculum-cache-level-btn"]', { timeout: 10000 });
    await page.goto(`${BASE_URL}/#/progress`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="progress-export-csv-btn"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="heatmap-day-cell"]', { timeout: 10000 });
    await page.click('[data-testid="heatmap-day-cell"] >> nth=0');
    await page.waitForSelector('[data-testid="heatmap-selected-day-card"]', { timeout: 10000 });
    await page.keyboard.press('Control+k');
    await page.waitForSelector('[data-testid="action-grammar-compare"]', { timeout: 10000 });
    await page.click('[data-testid="action-grammar-compare"]');
    await page.waitForSelector('[data-testid="grammar-contrast-modal"]', { timeout: 10000 });
    await page.click('[role="dialog"] button:has-text("Close")');
    await page.waitForSelector('[data-testid="grammar-contrast-modal"]', {
      state: 'detached',
      timeout: 5000,
    });

    // 5d. LessonPlayer open + Stage 1 visible + clean exit via lesson-player-exit-btn + SRS screen boot
    await page.goto(`${BASE_URL}/#/home`, { waitUntil: 'networkidle' });
    const startStudyBtn = page.locator('[data-testid="home-start-today-btn"], button:has-text("START STUDY")').first();
    if (await startStudyBtn.isVisible().catch(() => false)) {
      await startStudyBtn.click();
      await page.waitForSelector('[data-testid="lesson-player-exit-btn"]', { timeout: 15000 });
      await page.click('[data-testid="lesson-player-exit-btn"]');
      await page.waitForFunction(() => window.location.hash !== '#/player', { timeout: 10000 });
    }
    await page.goto(`${BASE_URL}/#/srs`, { waitUntil: 'networkidle' });
    await page.waitForSelector('main#main-content', { timeout: 10000 });
    const addCardBtn = page.locator('[data-testid="srs-add-custom-btn"]').first();
    if (await addCardBtn.isVisible().catch(() => false)) {
      await addCardBtn.click();
      await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
      await page.keyboard.press('Escape');
      await page.waitForSelector('[role="dialog"]', { state: 'detached', timeout: 5000 });
    }

    // 5e. Tests -> Dokkai Burmese translation toggle check & OfficialMockExam A-/A/A+ font-size switcher
    await page.goto(`${BASE_URL}/#/tests`, { waitUntil: 'networkidle' });
    await page.waitForSelector('button:has-text("Dokkai Workbench")', { timeout: 10000 });
    await page.click('button:has-text("Dokkai Workbench")');
    await page.waitForSelector('button:has-text("မြန်မာဘာသာပြန် ပြရန်")', { timeout: 10000 });
    await page.click('button:has-text("မြန်မာဘာသာပြန် ပြရန်")');
    await page.waitForSelector('button:has-text("မြန်မာဘာသာပြန် ပိတ်မည်")', { timeout: 5000 });

    await page.click('button:has-text("Tests & Blueprints")');
    await page.waitForSelector('button:has-text("Start Full Simulation")', { timeout: 10000 });
    await page.click('button:has-text("Start Full Simulation")');
    await page.waitForSelector('[data-testid="official-mock-font-size"]', { timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('main main').length === 0, { timeout: 5000 });
    await page.click('[data-testid="official-mock-font-size"] button:has-text("A+")');
    await page.waitForSelector('[data-testid="official-mock-font-size"] button:has-text("A+")[aria-pressed="true"]', { timeout: 5000 });
    await page.waitForFunction(() => localStorage.getItem('nihongo_mock_jp_font_v1') === 'lg', { timeout: 5000 });
    await page.click('[data-testid="official-mock-font-size"] button:has-text("A-")');
    await page.waitForSelector('[data-testid="official-mock-font-size"] button:has-text("A-")[aria-pressed="true"]', { timeout: 5000 });
    await page.waitForFunction(() => localStorage.getItem('nihongo_mock_jp_font_v1') === 'sm', { timeout: 5000 });
    await page.click('[data-testid="official-mock-font-size"] button:text-is("A")');
    await page.waitForSelector('[data-testid="official-mock-font-size"] button:text-is("A")[aria-pressed="true"]', { timeout: 5000 });
    await page.click('button[aria-label="Quit Mock Exam"]');
    await page.waitForSelector('button:has-text("Abandon Exam")', { timeout: 5000 });
    await page.click('button:has-text("Abandon Exam")');
    await page.waitForSelector('button:has-text("Start Full Simulation")', { timeout: 10000 });

    // 5f. SuspendedCardsModal JLPT level filter + batch unsuspend + Restore All regression check
    await page.goto(`${BASE_URL}/#/srs`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      localStorage.setItem(
        'nihongo_srs_suspended_ids_v1',
        JSON.stringify(['n5.l01.v1:recog', 'n4.l02.v1:recog'])
      );
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="srs-manage-suspended-btn"]', { timeout: 10000 });
    await page.click('[data-testid="srs-manage-suspended-btn"]');
    await page.waitForSelector('[data-testid="srs-suspended-modal"]', { timeout: 5000 });
    await page.waitForFunction(
      () => document.querySelectorAll('[data-testid="srs-suspended-row"]').length === 2,
      { timeout: 5000 }
    );
    await page.locator('[data-testid="srs-suspended-modal"] [role="tab"]', { hasText: /^N5$/ }).click();
    await page.waitForFunction(
      () => document.querySelectorAll('[data-testid="srs-suspended-row"]').length === 1,
      { timeout: 5000 }
    );
    await page.click('[data-testid="srs-suspended-select-all-btn"]');
    await page.waitForSelector('[data-testid="srs-unsuspend-selected-btn"]', { timeout: 5000 });
    await page.click('[data-testid="srs-unsuspend-selected-btn"]');
    await page.locator('[data-testid="srs-suspended-modal"] [role="tab"]', { hasText: /^ALL$/ }).click();
    await page.waitForFunction(
      () => document.querySelectorAll('[data-testid="srs-suspended-row"]').length === 1,
      { timeout: 5000 }
    );
    await page.click('[data-testid="srs-modal-restore-all-btn"]');
    await page.waitForSelector('[data-testid="srs-suspended-modal"]', { state: 'detached', timeout: 5000 });
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem('nihongo_srs_suspended_ids_v1') || '[]').length === 0,
      { timeout: 5000 }
    );

    // 5g. Bulk Study non-sticky filter bar + KanjiDrawer click/Escape + MockExamScreen single <main> landmark
    await page.goto(`${BASE_URL}/#/level-bulk-study`, { waitUntil: 'networkidle' });
    await page.locator('[role="tab"]', { hasText: /Kanji Deck/ }).click();
    const firstKanjiCard = page.locator('main#main-content .grid .group', { hasText: '画数:' }).first();
    await firstKanjiCard.waitFor({ state: 'visible', timeout: 15000 });
    const hasTallStickyCard = await page.evaluate(() => {
      const main = document.querySelector('main#main-content');
      if (!main) return false;
      return Array.from(main.querySelectorAll('*')).some((el) => {
        const st = getComputedStyle(el);
        return st.position === 'sticky' && st.top === '0px' && el.getBoundingClientRect().height > 100;
      });
    });
    if (hasTallStickyCard) {
      throw new Error('Found tall sticky top-0 card occluding #/level-bulk-study content.');
    }
    await firstKanjiCard.click();
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
    await page.keyboard.press('Escape');
    await page.waitForSelector('[role="dialog"]', { state: 'detached', timeout: 5000 });

    await page.goto(`${BASE_URL}/#/mock-exam`, { waitUntil: 'networkidle' });
    await page.waitForSelector('button:has-text("Start Exam")', { timeout: 10000 });
    await page.click('button:has-text("Start Exam")');
    await page.waitForSelector('button[aria-label="ထွက်မည်"]', { timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('main main').length === 0, { timeout: 5000 });
    await page.click('button[aria-label="ထွက်မည်"]');
    await page.waitForSelector('button:has-text("စာမေးပွဲ ဖျက်သိမ်းပြီး ထွက်မည်")', { timeout: 5000 });
    await page.click('button:has-text("စာမေးပွဲ ဖျက်သိမ်းပြီး ထွက်မည်")');
    await page.waitForSelector('button:has-text("Start Exam")', { timeout: 10000 });

    // 6. Mobile 375x812 responsive overflow + interactive button accessibility checks (all 13 routes)
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileRoutes = [
      '#/home',
      '#/curriculum',
      '#/kana',
      '#/srs',
      '#/tests',
      '#/progress',
      '#/shadowing',
      '#/quarantine',
      '#/level-bulk-study',
      '#/mock-exam',
      '#/ai-tutor',
      '#/my-learning',
      '#/settings',
    ];
    for (const hash of mobileRoutes) {
      await page.goto(`${BASE_URL}/${hash}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      await assertMobileViewportAndAccessibility(page, hash);
    }

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught browser pageerror(s): ${pageErrors.join(' | ')}`);
    }

    console.log(
      'PLAYWRIGHT_SMOKE_PASS: Desktop E2E + AI diagnostic + Mock Exam + Mobile 375px a11y checks passed with 0 page errors.'
    );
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
