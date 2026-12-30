# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/nihongo-n2-master/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Nihongo N2 Master (Japanese JLPT Learning App)
**Generated:** 2026-12-01
**Stack:** React 19 + Tailwind CSS v4 (`@theme` semantic tokens)
**Style Direction:** Minimalism & Swiss Style (Editorial Stone & Paper)
**Design Dials:** Variance 2/10 (Centered / Minimal) | Density 6/10 (Standard)

---

## Global Rules

### 1. Color Palette (Light Theme — Strict Ink & Button Contrast)

> **STRICT CONSTRAINT:** Light theme uses dark stone text (`stone-900` / `stone-600`) across all page, card, badge, and muted surfaces. Pure white text (`#FFFFFF`) is permitted **ONLY** on solid Indigo (`#4F46E5` / `bg-indigo-600`) or solid Pink/Rose (`#E11D48` / `#DB2777`) buttons.

| Role | Tailwind Reference | Hex | CSS Variable (`@theme`) | Usage Rule |
|------|--------------------|-----|-------------------------|------------|
| Background | `stone-100` | `#F5F5F4` | `--color-background` | Warm paper app canvas |
| Surface / Card | `white` | `#FFFFFF` | `--color-card` | Primary elevated paper card |
| Subtle Surface | `stone-50` | `#FAFAF9` | `--color-surface-subtle` | Sidebar, inset wells, table headers |
| Primary Text | `stone-900` | `#1C1917` | `--color-foreground` | Headings, Japanese prompts, body ink (≥14:1 on white) |
| Secondary / Muted Text | `stone-600` | `#57534E` | `--color-muted-foreground` | Labels, metadata, helper copy (≥7:1 on white, ≥5.9:1 on stone-100) |
| Primary Action (Solid Indigo) | `indigo-600` | `#4F46E5` | `--color-primary` | Solid primary CTA & active tab/button fills |
| On Primary CTA | `white` | `#FFFFFF` | `--color-primary-foreground` | **White text permitted here ONLY** |
| Secondary CTA (Solid Pink/Rose) | `pink-600` / `rose-600` | `#DB2777` / `#E11D48` | `--color-secondary` | Solid drill / urgent CTA fills |
| On Secondary CTA | `white` | `#FFFFFF` | `--color-secondary-foreground` | **White text permitted here ONLY** |
| Border | `stone-200` | `#E7E5E4` | `--color-border` | Crisp 1px structural card & divider borders |
| Strong Border | `stone-300` | `#D6D3D1` | `--color-border-strong` | Hover borders, inputs, active outlines |
| Destructive (Solid) | `rose-600` | `#E11D48` | `--color-destructive` | Destructive action buttons (with white ink only when solid) |
| Focus Ring | `indigo-600` | `#4F46E5` | `--color-ring` | Visible 2px keyboard focus ring (`focus-visible:ring-2`) |

#### Paired Semantic Tints (Dark Ink Always — Never White Text)
- **Indigo Tint:** bg `#EEF2FF` / border `#C7D2FE` / text `#3730A3` (`indigo-800`)
- **Pink / Rose Tint:** bg `#FDF2F8` / border `#FBCFE8` / text `#9D174D` (`pink-800`)
- **Emerald Tint:** bg `#ECFDF5` / border `#A7F3D0` / text `#047857` (`emerald-700`)
- **Amber Tint:** bg `#FFFBEB` / border `#FDE68A` / text `#92400E` (`amber-800`)
- **Neutral Stone Tint:** bg `#F5F5F4` / border `#E7E5E4` / text `#44403C` (`stone-700`)

---

### 2. Typography (Multilingual UI + Japanese + Burmese)

- **UI / Latin Font:** Plus Jakarta Sans (with geometric sans fallback)
- **Japanese Font (`ja`):** **Noto Sans JP** (`weights 100..900`) — variable geometric sans for crisp kanji strokes & kana legibility
- **Burmese Font (`my`):** **Noto Sans Myanmar** (`weights 100..900`, `Padauk` fallback) — **mandatory** for all Myanmar/Burmese explanations, labels, and prompts
- **Burmese Readability Rule:** Always apply `line-height: 1.68` (`leading-relaxed` / `.font-myanmar`) with vertical padding (`py-0.5`) so Burmese subscript/stacked glyphs and tonal marks never clip.
- **Google Fonts:**
  - [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)
  - [Noto Sans JP](https://fonts.google.com/specimen/Noto+Sans+JP)
  - [Noto Sans Myanmar](https://fonts.google.com/specimen/Noto+Sans+Myanmar)

**CSS Import & Font Utility Rules (self-hosted offline via `@fontsource` — no runtime Google Fonts CDN `@import`):**
```css
/* Bundled locally via @fontsource/plus-jakarta-sans, @fontsource/noto-sans-myanmar (src/main.tsx), and deferred @fontsource/noto-serif-jp (src/services/lazy-fonts.ts) */

.font-japanese {
  font-family: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif;
}

.font-myanmar {
  font-family: "Noto Sans Myanmar", "Padauk", "Pyidaungsu", sans-serif;
  line-height: 1.68;
  letter-spacing: normal;
}
```

---

### 3. Spacing Variables (Density: 6/10 — Standard)

| Token | Value | Tailwind Equivalent | Usage |
|-------|-------|---------------------|-------|
| `--space-xs` | `4px` / `0.25rem` | `gap-1` / `p-1` | Tight icon/badge gaps |
| `--space-sm` | `8px` / `0.5rem` | `gap-2` / `p-2` | Inline controls, badge clusters |
| `--space-md` | `16px` / `1rem` | `gap-4` / `p-4` | Compact card padding, form stacking |
| `--space-lg` | `24px` / `1.5rem` | `gap-6` / `p-6` | Standard card interior & section gap |
| `--space-xl` | `32px` / `2rem` | `gap-8` / `p-8` | Major section separation |
| `--space-2xl` | `48px` / `3rem` | `my-12` | Screen-level rhythm |

---

### 4. Tailwind v4 `@theme` Elevation & Radii

- `--shadow-sm`: `0 1px 2px rgba(28, 25, 23, 0.05)` (Subtle paper card lift)
- `--shadow-md`: `0 4px 6px rgba(28, 25, 23, 0.07)` (Popover / active widget)
- `--shadow-lg`: `0 10px 15px rgba(28, 25, 23, 0.09)` (Modal / drawer)
- **Radii:** Cards `rounded-2xl` (`16px`), Buttons & Inputs `rounded-xl` (`12px`), Badges/Pills `rounded-full` (`9999px`)

---

## Component Specs (React + Tailwind Classes)

### Buttons

1. **Primary CTA (Solid Indigo — White Text Allowed):**
   ```tsx
   <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 shadow-xs transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
     Continue Study
   </button>
   ```
2. **Urgent / Drill CTA (Solid Pink — White Text Allowed):**
   ```tsx
   <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold px-4 py-2.5 shadow-xs transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2">
     Start Drill
   </button>
   ```
3. **Secondary / Ghost / Outline Button (Dark Text Only — `stone-900`/`stone-600`):**
   ```tsx
   <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-stone-50 text-stone-900 border border-stone-200 hover:border-stone-300 font-medium px-4 py-2 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
     View Details
   </button>
   ```

### Cards

```tsx
<section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs text-stone-900 space-y-4">
  <h2 className="text-base font-bold text-stone-900">Card Heading</h2>
  <p className="text-sm text-stone-600 font-myanmar leading-relaxed py-0.5">
    မြန်မာဘာသာ ရှင်းလင်းချက်
  </p>
</section>
```

### Inputs (Japanese / Romaji Cloze & Search)

```tsx
<input
  type="text"
  className="w-full rounded-xl bg-stone-50 border border-stone-300 px-4 py-2.5 text-stone-900 placeholder:text-stone-600/75 font-japanese focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-colors duration-200"
  placeholder="ひらがなで入力..."
/>
```

### Modals & Drawers

- Scrim: `bg-stone-900/50 backdrop-blur-xs`
- Container: `bg-white border border-stone-200 rounded-2xl p-6 shadow-lg text-stone-900 max-w-lg w-full`

---

## Stack & UX Guidelines

### Style Guidelines (`Minimalism & Swiss Style`)
- High-legibility warm paper light surfaces (`#F5F5F4` / `#FFFFFF`) with strict text contrast (`stone-900` `#1C1917` and `stone-600` `#57534E`).
- Crisp hairline borders (`stone-200`) instead of heavy multi-layer drop shadows or neon gradients.
- Subtle 150–250ms color/border transitions (`prefers-reduced-motion` respected).

### React + Tailwind Best Practices (Verified)
- Register semantic tokens inside `@theme` so Tailwind v4 emits direct utilities (`bg-primary`, `text-foreground`, `text-muted-foreground`) instead of ad-hoc arbitrary bracket syntax (`bg-[...]`).
- Keep state derived during render rather than duplicating values in `useState`; lift shared state only where siblings require synchronization, and reserve `React.memo` for measured list bottlenecks.
- Use SVG icon libraries (`lucide-react`) rather than emojis as structural UI icons, paired with `aria-hidden="true"` when decorative beside visible text.

---

## Anti-Patterns (Do NOT Use)

- ❌ **White text on light, neutral, outlined, or pastel surfaces** — White ink (`#FFFFFF`) is reserved strictly for solid Indigo (`bg-indigo-600`) or solid Pink (`bg-pink-600` / `bg-rose-600`) buttons.
- ❌ **Low-contrast gray text** — Never use `stone-400` or lighter for readable body text on light backgrounds; keep minimum contrast ≥ 4.5:1 (`stone-600` / `stone-900`).
- ❌ **Tight Burmese line height (`leading-none` / `leading-tight`)** — Always preserve `Noto Sans Myanmar` stacked vowel/diacritic vertical headroom (`line-height: 1.68`, `py-0.5`).
- ❌ **Emojis as structural UI icons** — Use SVG icons (`lucide-react`).
- ❌ **Layout-shifting hovers** — Avoid geometry/scale shifts that move sibling cards on hover.
- ❌ **Invisible focus states or missing `cursor-pointer`** — Every interactive control needs a visible focus ring and pointer affordance.

---

## Pre-Delivery Checklist

- [ ] Light background (`#F5F5F4` / `#FFFFFF`) with `stone-900` primary text and `stone-600` secondary text across all non-CTA surfaces (≥ 4.5:1 contrast)
- [ ] White text (`#FFFFFF`) used strictly on solid Indigo or solid Pink buttons only
- [ ] `Noto Sans Myanmar` applied cleanly to all Burmese text with `leading-relaxed` (`≥ 1.625–1.68`) and no glyph clipping
- [ ] `Noto Sans JP` applied cleanly to all Japanese kana/kanji prompts and example sentences
- [ ] SVG icons only (no structural emoji icons), with `aria-hidden="true"` when paired with labels
- [ ] All clickable elements include `cursor-pointer`, smooth `150–250ms` transitions, and visible `focus-visible` outlines
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive verified at `360px` / `375px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow
