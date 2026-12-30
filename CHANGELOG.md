# Changelog

All notable changes to **Nihongo N2 Master** are documented in this file.

## [1.3.18] — 2026-12-30

### Added
- **Stale Lazy-Chunk Auto-Recovery (`src/services/chunk-recovery.ts`, `src/main.tsx`, `ErrorBoundary.tsx`, `tests/chunk-recovery.test.ts`):** Added `vite:preloadError` listener and `ErrorBoundary` stale-chunk detection with a `30s` `sessionStorage`-guarded single reload / `pwaUpdateManager.applyUpdate()` fallback so returning tabs recover cleanly from deployment chunk hash changes without infinite reload loops.
- **Stage 4 & Stage 9 `KanjiDrawer` Lookup (`Stage1To4LearningSection.tsx`, `Stage9ListeningPanel.tsx`, `LessonPlayerScreen.tsx`, `tests/stage9-listening-shortcuts.test.tsx`):** Wired `InteractiveKanjiText` into Stage 4 grammar pattern headings (`g.pattern`) and Stage 9 dialogue turns / fallback transcript (`turn.ja`, `listening.transcript`) so learners can inspect stroke order across Stages 3, 4, 5, and 9.

### Fixed
- **`ErrorBoundary` Reload Icon (`ErrorBoundary.tsx`):** Replaced `<Home />` icon on the `Reload Page` button with `<RefreshCw />`.

### Docs
- **README Sync (`README.md`):** Updated automated test counts to `123` files / `1,591` tests.

## [1.3.17] — 2026-12-29

### Added
- **Stage 9 Listening Speed Shortcut (`Stage9ListeningPanel.tsx`, `LessonPlayerScreen.tsx`, `tests/stage9-listening-shortcuts.test.tsx`):** Added `getNextLessonAudioSpeed` (`0.75 → 1.0 → 1.2 → 0.75`), ref-stabilized `S` keyboard shortcut, `listening-speed-cycle-btn`, and `Space / R / S` shortcut hint bar.
- **Stage 3 Kanji Inspection (`Stage1To4LearningSection.tsx`, `LessonPlayerScreen.tsx`):** Made Stage 3 Kanji glyphs interactive buttons wired to `handleInspectKanji` / `KanjiDrawer` for instant stroke-order lookup inside lessons.
- **E2E Regression Protection (`tests/e2e/playwright-smoke.mjs`):** Verified single `<main>` landmark across `OfficialMockExamScreen` & `MockExamScreen`, non-sticky `#/level-bulk-study` filter bar, and `KanjiDrawer` card click + `Escape` close.

### Fixed & Hardened
- **CSP AnkiConnect & SW Denylist (`vercel.json`, `vite.config.ts`, `tests/notebooklm-bridge.test.ts`):** Added `http://127.0.0.1:8765` and `http://localhost:8765` to CSP `connect-src` and added `/^\/assets\//` + `/^\/sw\.js$/` to `navigateFallbackDenylist`.
- **HTTPS AnkiConnect Auto-Probe Guard (`AnkiSyncManager.tsx`, `src/services/anki-sync.ts`):** Guarded mount and interval auto-probes with `!isRemoteHttpsContext()` so production HTTPS origins avoid noisy `ERR_CONNECTION_REFUSED` probes (manual Test Connection and local dev remain unchanged).
- **Nested `<main>` Landmarks (`MockExamScreen.tsx`, `OfficialMockExamScreen.tsx`):** Replaced inner `<main>` elements with `<div>` keeping identical classes.
- **Bulk Study & Stage 2–4 Polish (`LevelBulkStudyScreen.tsx`, `SegmentedControl.tsx`, `Stage1To4LearningSection.tsx`):** Removed `sticky top-0 z-30` from the tall bulk-study filter card, raised `SegmentedControl` inactive text contrast to `text-foreground/75`, aligned Stage 2 speed presets to `TTS_SPEED_PRESETS` (`0.75/1.0/1.2x`), and suppressed duplicate Stage 4 `nuanceExplanationMy` text matching the primary explanation.

### Docs
- **README Sync (`README.md`):** Updated automated test counts to `122` files / `1,587` tests.

## [1.3.16] — 2026-12-29

### Fixed
- **Vercel SPA Rewrite Asset Poisoning (`vercel.json`):** Excluded `api/`, `assets/`, `content/`, `sw.js`, `sw-notifications.js`, `registerSW.js`, `workbox-`, `manifest.webmanifest`, `favicon.ico`, `apple-touch-icon.png`, `icon.svg`, and `pwa-` from the catch-all `/index.html` rewrite so missing hashed chunks during deployment rollouts return clean `404` responses instead of `200 text/html` cached as `immutable` for 1 year.
- **Mobile `365px` Header Overflow (`Header.tsx`):** Tightened mobile padding/gaps and removed the redundant `<Palette>` icon beside the color swatch dot on `< sm` viewports (`~48px` saved, keeping all header buttons visible and accessible without clipping the Light/Dark theme toggle when a `10px` classic scrollbar and streak pill are shown).

## [1.3.15] — 2026-12-29

### Added
- **Choukai Audio Keyboard Shortcuts (`ChoukaiWorkbench.tsx`, `tests/choukai-keyboard-shortcuts.test.tsx`):** Added `Space` (play/pause), `R` (replay line), and `S` (cycle speed via `getNextChoukaiSpeed`) shortcuts with `aria-pressed` states and `<kbd>` hints.
- **Expanded E2E Regression Coverage (`tests/e2e/playwright-smoke.mjs`):** Added automated checks for `OfficialMockExamScreen` `A+ / A- / A` font-size switcher + `localStorage` persistence and `SuspendedCardsModal` `N5` filter + `Select visible` + batch unsuspend.

### Fixed & Accessibility
- **Solid Mobile Overlays (`ChoukaiWorkbench.tsx`, `QuarantineDrillScreen.tsx`):** Replaced unconditional mobile `bg-card/95 backdrop-blur-md` with solid `bg-card md:bg-card/95 md:backdrop-blur-md` on the Blind Exam and Graduation Feedback overlays, plus wrapped scenario tabs and overlay buttons cleanly on `375px` viewports.
- **Hidden Backup File Input Labels (`StorageDiagnosticsModal.tsx`, `ProgressScreen.tsx`, `SettingsScreen.tsx`):** Added matching `aria-label` attributes to the 3 un-wrapped hidden `<input type="file">` controls (verified all 8 static `DUP_TESTID` regex hits across 6 components are mutually exclusive conditional branches).

### Performance
- **Deferred `MockExamScreen` SW Precache (`vite.config.ts`):** Added `**/assets/MockExamScreen-*.js` (`78.09 KiB`) to `globIgnores` so it caches on first visit via runtime `CacheFirst` Rule 4 (`113 → 112` entries, `2711.46 → 2633.37 KiB`, `dups=0`; `OfficialMockExamScreen` remains precached).

### Docs
- **README Sync (`README.md`):** Updated automated test counts to `121` files / `1,585` tests.

## [1.3.14] — 2026-12-27

### Fixed & Verified
- **SW Precache Deduplication (`vite.config.ts`):** Trimmed `includeAssets` to `['manifest.webmanifest']` since `globPatterns` already covers `favicon.ico`, `apple-touch-icon.png`, `icon.svg`, and `sw-notifications.js` (`116 → 113` precache entries, `dups=0`).
- **Expanded Playwright E2E Coverage (`tests/e2e/playwright-smoke.mjs`):** Expanded mobile `375x812` sweep from `8 → 13` routes and added the `Tests → Dokkai` Burmese translation toggle check.
- **13-Route Dark-Mode & `375px` Mobile Audit:** Confirmed `0px` horizontal overflow, `0` unlabeled buttons, `0` bright/white surface leaks in dark mode (`nihongo-theme = 'dark'`), and `0` runtime console/page errors across all 13 routes.

## [1.3.13] — 2026-12-27

### Added
- **Official Mock Exam `A- / A / A+` Japanese Font-Size Switcher (`OfficialMockExamScreen.tsx`):** Added persistent text-size controls sharing `nihongo_mock_jp_font_v1` with `MockExamScreen.tsx`, scaling passages, prompts, and choices across Dokkai, Choukai, and Language Knowledge sections.
- **`SuspendedCardsModal` Level Filter & Batch Unsuspend (`SuspendedCardsModal.tsx`, `SRSReviewScreen.tsx`, `srs-preferences.ts`, `tests/suspended-cards-manager.test.tsx`):** Added `ALL / N5 / N4 / N3 / N2` level filtering, per-row selection checkboxes, `Select visible` toggle, and atomic `unsuspendSrsCardIds` batch restore without touching FSRS scheduling or IndexedDB learner records.

## [1.3.12] — 2026-12-27

### Fixed & Accessibility
- **Modal/Drawer `Escape` Close Reliability (`ModalShell.tsx`, `KanjiDrawer.tsx`, `LessonNotesDrawer.tsx`, `KanjiDetailModal.tsx`, `N5ReferenceWorkbench.tsx`):** Fixed a mid-dispatch DOM event bug where inline `onClose={() => ...}` references caused `useEffect` to tear down and re-register `keydown` listeners during parent re-renders (`App.tsx` / `useTimer`), silently dropping `Escape` closes. All 5 modal/drawer components now stabilize `onClose` via `onCloseRef`.
- **Duplicate `srs-add-custom-btn` Removed (`SRSReviewScreen.tsx`):** Removed the redundant Row 1 `+ Card` button during active review while keeping the existing `Add Card` toolbar button (with TSV/CSV tooltip) and `Suspended (N)` manager pill.
- **E2E Regression Coverage (`tests/e2e/playwright-smoke.mjs`):** Added automated `CustomSrsCardModal` open → `Escape` → detached assertion.

## [1.3.11] — 2026-12-27

### Added
- **Per-Card Suspended SRS Manager (`SuspendedCardsModal.tsx`, `SRSReviewScreen.tsx`, `srs-preferences.ts`, `tests/suspended-cards-manager.test.tsx`):** Added `SuspendedCardsModal` using shared Stone & Paper primitives (`ModalShell`, `Button`, `StatusBadge`, `EmptyStateCard`) to search, inspect, and unsuspend individual cards via `unsuspendSrsCardId` (or restore all) without modifying FSRS scheduling or IndexedDB learner records.

### Fixed
- **Active SRS Review Header Layout (`SRSReviewScreen.tsx`):** Replaced misplaced `w-full` `+ Add Card` / `Restore Suspended Cards` buttons inside Row 1 of the active review bar with compact `+ Card` and `Suspended (N)` pills, and added a `Manage (N)` button on the empty-state screen.

### Refactored & Docs
- **Shared Date Helper (`src/services/date-utils.ts`):** Consolidated duplicate local `YYYY-MM-DD` formatters from `mission-control-planner.ts`, `learning-loop.ts`, and `notifications.ts` while preserving existing exported names.
- **README Sync (`README.md`):** Aligned 15-Stage progression list with `STAGE_NAMES` and updated test counts (`120` files, `1,582` tests) and verification commands.

## [1.3.10] — 2026-12-27

### Fixed
- **Mobile `SegmentedControl` Scrollbar (`src/presentation/components/ui/SegmentedControl.tsx`):** Added `no-scrollbar` to `layout === 'scroll'` so `Ask AI | Grammar Tutor` and other scrollable tab strips hide visible scrollbar chrome cleanly on Windows and mobile (verified live on Vercel `index-D-zgu48P.js` at `375x812`: tablist height `53.81px → 43.81px`, zero visible scrollbars, zero console errors).

## [1.3.9] — 2026-12-27

### Performance
- **LazyMotion Strict Migration (`src/services/motion-features.ts`, `vite.config.ts`, `src/App.tsx`, + 26 presentation files):** Replaced `motion` with `m` across all 27 files importing `framer-motion`, wrapped the app root in `<LazyMotion features={loadMotionFeatures} strict>`, and removed the forced `vendor-motion` manual chunk so `domMax` splits cleanly into an async chunk (`motion-features-*.js`, `81.11 KiB` raw / `26.31 KiB` gzip, `inHtml=false`) while preserving all `layoutId` spring pill animations. Initial HTML graph dropped from `993.43` → **`915.47 KiB` raw** (**`−77.96 KiB` / `−7.8%`**) and `271.73` → **`248.49 KiB` gzip** (**`−23.24 KiB` / `−8.6%`**; **`−20.3%` gz cumulative since `v1.3.7`**).

### Fixed
- **Missing `.no-scrollbar` Utility (`src/index.css`):** Defined `.no-scrollbar` (`scrollbar-width: none` + `::-webkit-scrollbar { display: none; }`) used across `AITutorScreen`, `JLPTMissionControl`, `Navigation`, and `MockExamScreen` so horizontal chip/tab bars scroll cleanly on Windows and mobile without visible scrollbar chrome.

### Verified
- Passed `tsc --noEmit`, `oxlint src` (`0` warnings/errors), `vitest` (`119/119` files, `1,580/1,580` tests), `vite build`, `check:bundle` (`269` JS chunks ≤ `500 KiB`), `validate:content` (`174` packs, `0` issues), `playwright-smoke.mjs` (desktop + 8 mobile `375px` routes, `0` page errors), and interactive browser QA (`0` `LazyMotion strict` errors, Dokkai Burmese toggle, Settings 4 tabs, `Ctrl+K`/`Escape`, `0` `vendor-genai` requests).

## [1.3.8] — 2026-12-27

### Performance
- **FCP Initial HTML Graph Optimization (`src/App.tsx`, `HomeScreen.tsx`, `JLPTMissionControl.tsx`, `src/presentation/utils/curriculum-map.ts`):** Replaced static `ContentLoader` and `BackupManager` imports in `App.tsx` with dynamic `import()`, added a lightweight zero-`zod` `getPublishedCurriculumMap()` helper for `HomeScreen` and `JLPTMissionControl`, and idle-deferred `ankiSyncService` and `googleDriveAutoBackup` via `requestIdleCallback` (`setTimeout` fallback) with unmount cleanup (keeping `isGoogleConnected` static to eliminate Rolldown's `[INEFFECTIVE_DYNAMIC_IMPORT]` warning). Initial HTML graph dropped from `1,141.85` → **`993.93 KiB` raw** (**`−147.92 KiB` / `−13.0%`**) and `311.59` → **`271.99 KiB` gzip** (**`−39.60 KiB` / `−12.7%`**), removing `vendor-validation`, `content-loader`, `dexie-db`, and `preload-helper` from initial `modulepreload`.

### Chore
- **Dead Exports Cleanup (`src/services/audio-resiliency.ts`, `src/services/audio-warning.ts`, `src/services/srs-preferences.ts`):** Removed 3 confirmed zero-reference exports (`getJapaneseVoiceSupportSync`, `attachTtsWarningHandler`, `unsuspendSrsCardId`; **−37 lines**).

## [1.3.7] — 2026-12-27

### Performance
- **PWA Precache Slimming (`vite.config.ts`):** Moved heavy lazy-loaded secondary screens (`TestsScreen`, `GrammarCramLab`, `LevelBulkStudyScreen`, `SettingsScreen`, `AITutorScreen`) and post-paint `lazy-fonts-*.css` out of Day-1 install precache into runtime `CacheFirst` (`nihongo-assets-cache`), reducing precache from `117` → **`111` entries** (`~−877.86 KiB` / **`−24.6%`**) while keeping `Home`, `Curriculum`, `SRS`, `LessonPlayer`, `DokkaiReaderWorkbench`, and `ShadowingPracticeScreen` 100% offline-ready.

### Refactored
- **`LessonPlayerScreen.tsx` Modularization (Batch 2):** Extracted `LessonExerciseQuestionView.tsx` (`311` lines), `LessonAudioToolbar.tsx` (`118` lines), and `lesson-speakable-text.ts` (`123` lines) under `src/presentation/components/lesson/`, bringing `LessonPlayerScreen.tsx` from `2,414` → **`1,761` lines** (**`−653` lines / `−27.1%`** total across Batches 1 & 2) with full static/dynamic `data-testid` parity.

### Fixed & Accessibility
- **Accessibility Batch 2 (17 files):** Added missing `id`/`htmlFor`/`aria-label` across **11** learning-lab files (`17` form controls, completing form-label coverage across `src/presentation/`), **3** `<svg>` semantics (`SkillRadarChart` `role="img"`, `TimerWidget` × 2 `aria-hidden="true"`), **10** icon-only button `aria-label`s (`ChoukaiWorkbench`, `GrammarCramLab` × 2, `LessonExerciseQuestionView`, `LevelBulkKanjiSection` × 4, `TimerWidget` × 2 incl. `aria-expanded`), and **2** mobile-only `< sm` labels (`TimerWidget` Complete button, `AITutorScreen` Context checkbox).

## [1.3.6] — 2026-12-27

### Refactored
- **`LessonPlayerScreen.tsx` Modularization (Batch 1):** Extracted `Stage9ListeningPanel.tsx` (`180` lines), `Stage12SrsCreationCard.tsx` (`44` lines), and `Stage14OutcomeSection.tsx` (`141` lines) under `src/presentation/components/lesson/`, trimming `LessonPlayerScreen.tsx` from `2,414` → `2,164` lines (**`-250` net lines**) while preserving static `9/9` and dynamic `3/3` `data-testid` parity, audio/TTS cleanups, and keyboard shortcuts.

### Fixed & Accessibility
- **Form Input Labels (Batch 1):** Linked `htmlFor`/`id` and added `aria-label` across **22** unlabelled inputs, selects, and textareas in 10 files (`SettingsScreen`, `SettingsNotificationsSection`, `SettingsNotebookLmSection`, `CustomSrsCardModal`, `LessonNotesDrawer`, `CommandPaletteModal`, `NotebookLmBridgeModal`, `NotesHubModal`, `AITutorSidebar`, `AITutorScreen`) with zero visual changes.
- **Mobile Tap Targets & Micro-Label Readability:** Added invisible `after:-inset-*` hit-area expansions on 6 compact icon/checkbox buttons (`DailyLoopCard`, `KanjiDrawer`, `UIFeedbackContext`, `TimerWidget` × 2, `AITutorScreen`) plus 3 bonus `aria-label` fixes (`KanjiDrawer:421`, `TimerWidget:125,228`), and upgraded 11 safe `text-[9px]` micro-labels to `text-[10px]` (keeping tight SVG/bar-axis labels intact).

## [1.3.5] — 2026-12-27

### Performance
- **Client Bundle Cleanup (`src/services/ai-tutor-prompt.ts`, `src/services/ai-tutor-client.ts`, `server/gemini-tutor-service.ts`):** Extracted pure `FREEMODEL_ENDPOINT` and `assembleSystemInstruction` to remove the server-only `@google/genai` SDK (`vendor-genai`, ~`123.7 KiB` JS / ~`26.58 KiB` gzip) from the browser bundle and initial `modulepreload`.
- **Lazy Font Loading (`src/services/lazy-fonts.ts`, `src/main.tsx`):** Moved sliced `@fontsource/noto-serif-jp` (`400`/`700`) imports to a post-paint async chunk via `requestIdleCallback`, reducing initial render-blocking CSS from `350.9 KiB` (`95.7 KiB` gzip) to `165.4 KiB` (`31.9 KiB` gzip, **`-66.7%`** gzip).

### Refactored
- **`SettingsScreen.tsx` Modularization:** Extracted 8 self-contained child components under `src/presentation/components/settings/` (`SettingSwitch`, `SettingsNotificationsSection`, `SettingsNotebookLmSection`, `SettingsShortcutsSection`, `SettingsOfflineCachePanel`, `SettingsAppearanceSection`, `SettingsAnkiExportCard`, `SettingsTtsVoiceSection`), trimming `SettingsScreen.tsx` from `2,856` → `1,472` lines (**`-48.5%`**) with `35/35` `data-testid` parity.

### Fixed & Accessibility
- **Modal & Drawer Accessibility (`ModalShell.tsx`, `KanjiDrawer.tsx`, `LessonNotesDrawer.tsx`, `TimerWidget.tsx`, `QuarantineDrillScreen.tsx`):** Added `Tab`/`Shift+Tab` focus trap and `document.activeElement` restore in `ModalShell`, `role="dialog"` / `aria-modal="true"` / `aria-label` on `KanjiDrawer`, `aria-modal="true"` and `Escape` close on `LessonNotesDrawer`, `aria-label="Skip Block"` on `TimerWidget`, and fixed the `h1 → h3` heading skip to `h2` in `QuarantineDrillScreen`.
- **Mobile Scroll Readability (`OfficialMockExamScreen.tsx`, `ActiveRecallMaskingBar.tsx`, `TimerWidget.tsx`, `Navigation.tsx`):** Switched sticky headers, masking bar, minimized timer dock, and mobile bottom nav to solid surfaces on mobile to eliminate blur bleed-through during scroll.

## [1.3.4] — 2026-12-26

### Added
- **Standalone Dokkai Burmese Translation Toggle (`DokkaiReaderWorkbench.tsx`, `TestsScreen.tsx`, `dokkai-translations-my.ts`):** Added optional `passageTranslationsMyById` support and pure-Unicode Burmese translations (`0` Zawgyi) for all **19/19** standalone Dokkai passages (`3` curated N2 + `16` N5–N2 supplements), defaulting to collapsed with zero edits to protected content/domain paths.

## [1.3.3] — 2026-12-26

### Added
- **Portable Learner State Backup (`src/services/learner-state-backup.ts`, `src/services/bulk-study-backup.ts`):** Export/restore 26 allowlisted non-secret `localStorage` keys (plus `nihongo_drill_stats_` prefix) with union-merge for bookmarks, kanji confusion wrong IDs, and suspended SRS IDs.

### Changed
- **PWA Workbox Config (`vite.config.ts`):** Removed dead Google Fonts `runtimeCaching` rules and duplicate comment after self-hosting fonts.
- **Mock Exam Header (`MockExamScreen.tsx`):** Updated the active sticky header surface to solid `bg-card`.

## [1.3.2] — 2026-12-26

### Added
- **SRS Review (`SRSReviewScreen.tsx`):** Added estimated session remaining time pill (`~Xm`) and persistent `A- / A / A+` Japanese prompt font-size switcher (`nihongo_srs_jp_font_v1`).
- **Mock Exam (`MockExamScreen.tsx`):** Added persistent `A- / A / A+` text-size toggle (`nihongo_mock_jp_font_v1`) scaling passages and prompts, plus `All / Unanswered / Flagged` filter pills inside the Question Navigator modal.
- **AI Tutor (`AITutorScreen.tsx`):** Added progressive-enhancement Japanese voice mic input (`SpeechRecognition` / `webkitSpeechRecognition`, `ja-JP`, safely hidden when unsupported) and one-click `NotebookLM` Markdown copy button for chat Q&A.
- **Mobile Native UX (`index.html`, `src/index.css`):** Added `viewport-fit=cover`, `overscroll-behavior-y: contain` (prevent accidental pull-to-refresh), and `touch-action: manipulation` (eliminate 300ms tap delay).

## [1.3.1] — 2026-12-26

### Fixed
- **N5 Listening Turns (124 turns / 26 packs):** Replaced fake placeholder `turn.my` (`အခြေခံစကားပြော လေ့ကျင့်ခန်း (N)`) and duplicated English strings inside `turn.translationMy` / `turn.myanmar` with natural pure-Unicode Burmese translations matching each Japanese line (`n5.l02, l04, l07–l30`). Added `TURNS_MY_PLACEHOLDER` and `TURNS_MY_NON_MYANMAR` rules to `scripts/validate-content.mjs`.
- **Stage 8 Dokkai Burmese Translation Toggle:** Added a collapsible `မြန်မာဘာသာပြန် ပြရန် / ပိတ်မည်` toggle (`data-testid="dokkai-burmese-translation-toggle"`, default hidden) inside `DokkaiReaderWorkbench.tsx` wired to `pack.reading.translationMy` so learners can view the real Burmese passage translation across all 174 lessons.
- Bumped `CURRICULUM_CACHE_REV` to `2026-12-26-n5-turns-v10`.

## [1.3.0] — 2026-12-26

### Content & Burmese Localization (174 / 174 Lessons Complete)
- Filled **100%** of Burmese metadata across all 174 lessons (`N5` 30, `N4` 36, `N3` 48, `N2` 60): `titleMy` (+ `titleMyanmar`, 96 packs filled), `descriptionMy` (78 packs filled), `reading.translationMy` (N5 30 + N4 26 boilerplate replaced), and `listening.translationMy` (N5 30 boilerplate replaced), all pure Unicode with `0` Zawgyi.
- Populated `reading.glossary` for **174/174** packs (`0` empty) with verified passage vocabulary and tap-to-save SRS mining.
- Completed `similarGrammarIds` for **427/427** grammar points (`649/649` valid cross-references, `0` broken) and linked 60 same-pack grammar examples.
- Cleared all content validation errors and warnings (`validate:content` 0 errors / 0 warnings; baseline ratchet 0/0), refined generic N3/N2 `promptMy` strings, stripped `(မြန်မာဘာသာပြန်)` suffixes, and rebuilt `n3.l41–l48`.
- Added VOICEVOX Japanese listening MP3 audio for **174/174** lessons (`47.30 MB`, `0` broken, `0` orphan) with transcript fallback.

### Features & Learning Loop
- **NotebookLM Bridge & Direct Drive Hub:** One-click source Markdown export (`.md`), 6-mode Audio Overview prompt generator, Apps Script / webhook auto-sync, Direct Google Drive Hub Doc update (`autoDriveSyncOnComplete`), and consolidated master compiler (`npm run export:notebooklm`).
- **JLPT Timed Mock Exam (N5–N2):** Authentic section timings, question counts (`65/70/80/90`), `19/60` section minimums, paused quit/exit resume checkpoint, and weakest-section `Filter Missed` / `Drill Missed` / `Audio Recap`.
- **Active Learning Suite:** Daily Loop card, Active Recall production drills, Context Cloze, Interleaving, Weakness Practice, Grammar Compare lab (with Mini-Quiz & NotebookLM export), Listen-and-Write Dictation lab, 42 Kanji Confusion Pairs (with `Wrong Only` filter), and Choukai hard-line bookmarks (`★`).
- **Offline & PWA:** Local PC & Android PWA daily/SRS reminders, per-level MP3 cache warming, trimmed legacy `.woff` fonts (`dist/` reduced `86.74 MB → 77.37 MB`), dynamic `kanji-catalog` lazy loading, and `CURRICULUM_CACHE_REV` invalidation (`2026-12-25-all-174-meta-v9`).

### UI, Accessibility & Security
- Visual polish pass across desktop (`1280x800`) and mobile (`375x812`) with `0px` horizontal overflow: `Header`, `Home`, `Curriculum`, `SRS`, `Settings`, `StageMinimap`, `MockExam`, `AITutor`, `LevelBulkStudy`, `Quarantine`, `LessonHeaderBar`, `CommandPaletteModal`, and `ModalShell` (`bottom-sheet` desktop max-width fix).
- WCAG AA contrast tuning across default light/dark palettes, seasonal palette visual verification (`sakura`, `matcha`, `fuji`, `yuzu`), and dark-mode modal checks.
- Fixed Stage 9 listening multi-question progression, Stage-skip completion guard, audio failure warnings, lesson number search, and `vercel.json` CSP origins for Apps Script / n8n sync.
- Applied non-breaking `npm audit fix` patches resolving critical/high vulnerabilities in `vite`, `cross-spawn`, and `body-parser`.

## [1.2.0]
- Initial JLPT mission-control velocity planner, leech drill, blind listening, recall masking, and Anki export milestone.
