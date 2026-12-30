# AGENTS.md — Nihongo N2 Master

## Project
JLPT N5→N2 learning web app. React 19 + TypeScript (strict) + Vite + Tailwind v4 + Dexie (IndexedDB). 174 lessons (N5 30, N4 36, N3 48, N2 60). Live: https://nihongo-n2-master-rewv.vercel.app (Vercel auto-deploys `main`).

## Commands
- Dev: `npm run dev` → http://localhost:3000
- Full check — must pass before every commit: `npm run lint` (`tsc --noEmit && oxlint src`, 0 errors) → `npm test` (vitest) → `npm run build` → `npm run check:bundle` / `npm run test:e2e`
- npm only. Never run two vitest runs at once.

## Hard rules — never break
- NEVER edit Burmese text fields in `content/packs/*.json` (or any Burmese content) unless the owner explicitly asks.
- NEVER delete `src/integrations/`.
- Protected paths — presentation work must not touch: `content/packs/`, `src/integrations/`, `src/domain/`, `src/data/`, `server.ts`.
- Never change FSRS/SRS scheduling calculations, grading logic, or learner records in a UI pass.
- Preserve all `data-testid`s, props, exported symbols, and visible text unless the task says otherwise. Key hooks: `lesson-player-exit-btn`, `stage-15-return-btn` (Stage 15 finish must navigate Home).

## Design system (Stone & Paper)
- Source of truth: `design-system/nihongo-n2-master/MASTER.md` — check `design-system/nihongo-n2-master/pages/` for per-page overrides first. If MASTER.md conflicts with the hard rules above, the hard rules win.
- Light theme: canvas stone-100 `#F5F5F4`, cards white, subtle surfaces stone-50; text stone-900 primary / stone-600 secondary. NO white body text on light surfaces.
- White text ONLY on solid indigo-600 `#4F46E5` primary buttons and solid pink/rose `#DB2777` / `#E11D48` urgent buttons. Tinted surfaces always use dark ink.
- Fonts: Plus Jakarta Sans (UI controls), Noto Sans JP (kana/kanji), Noto Sans Myanmar `.font-myanmar` with line-height 1.68 + `py-0.5` so Burmese glyphs do not clip. Contrast ≥ 4.5:1; keep dark-mode contrast.
- Shared primitives live in `src/presentation/components/ui/` (Button, ProgressBar/ProgressRing, PaperCard, StatusBadge, ModalShell, SectionHeader, PageContainer, MetricCard, EmptyStateCard, SegmentedControl). Use them on every screen — do not hand-roll per-screen styles, do not create a parallel `src/components/ui/`, one name per component (no aliases).
- For unclear design decisions, use the ui-ux-pro-max skill search instead of guessing.

## Workflow
- Work on a feature branch; never commit directly to `main`. Merging is the owner's decision.
- One screen/unit at a time: change → full check green → commit that unit only → push.
- `git add` with explicit file paths only — never `git add .`. Do not commit `.agents/` (tooling, reinstallable); do commit `design-system/`.
- Do not merge or delete the duplicate UIs (2 mock-exam UIs, Home vs My Learning dashboards, 3 kanji surfaces, 2 PWA install surfaces, 2 quarantine surfaces) without an explicit owner decision.
- `KanjiSlideOverDrawer.tsx` is imported by tests — do not delete it without deliberately updating those tests.

## Gotchas
- The PWA service worker caches aggressively in dev: if the UI looks stale, hard-reload (Ctrl+F5) or DevTools → Application → Service Workers → "Bypass for network" + "Update on reload". If the dev server is down, the SW serves a stale cached app and lesson packs fail to load — restart `npm run dev` first.
- Learner progress lives in browser IndexedDB per origin/profile; production and localhost have separate data. Google Drive backup signs in as aungkyawkyaw7425@gmail.com.
- StageMinimap only navigates to visited stages — future stages are locked by design (there is no skip-to-Stage-15).
