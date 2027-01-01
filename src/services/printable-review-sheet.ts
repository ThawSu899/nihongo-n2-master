import { SRSCard } from '../domain/models/types';
import type { UserLessonNote } from '../domain/notes/lesson-notes';

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface PrintableWeakSpotInput {
  level: string;
  generatedDate: string;
  weakCards: SRSCard[];
  failedLessons: Array<{ lessonId: string; failedSkills: string[] }>;
  notes: UserLessonNote[];
}

/**
 * Generates an XSS-safe, A4 print-ready HTML review sheet containing weak/leech
 * SRS cards, lessons with failed skills, and bookmarked personal notes with
 * Japanese and Burmese typography rules.
 */
export function buildPrintableWeakSpotHtml(input: PrintableWeakSpotInput): string {
  const { level, generatedDate, weakCards, failedLessons, notes } = input;

  const weakCardRows =
    weakCards.length > 0
      ? weakCards
          .map(
            (card) => `
          <tr>
            <td class="jp strong">${escapeHtml(card.prompt)}</td>
            <td class="jp muted">${escapeHtml(card.reading || '—')}</td>
            <td class="my">${escapeHtml(card.meaning || '—')}</td>
            <td class="mono center">${card.lapses}${card.isLeech ? ' ★' : ''}</td>
          </tr>`
          )
          .join('')
      : '<tr><td colspan="4" class="empty">No weak or leech SRS cards recorded yet.</td></tr>';

  const lessonRows =
    failedLessons.length > 0
      ? failedLessons
          .map(
            (item) => `
          <li>
            <span class="mono strong">${escapeHtml(item.lessonId.toUpperCase())}</span>
            — Review: ${escapeHtml(item.failedSkills.join(', '))}
          </li>`
          )
          .join('')
      : '<li class="empty">No lessons currently flagged with failed skills.</li>';

  const noteItems =
    notes.length > 0
      ? notes
          .map(
            (n) => `
          <div class="note-card">
            <div class="note-head">
              <span class="mono strong">${escapeHtml(n.lessonId.toUpperCase())}</span>
              ${n.bookmarked ? '<span class="badge">★ Bookmarked</span>' : ''}
            </div>
            <p class="my">${escapeHtml(n.notes?.trim() || 'Bookmarked for exam-week review.')}</p>
          </div>`
          )
          .join('')
      : '<p class="empty">No bookmarked lessons or personal notes saved yet.</p>';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Nihongo N2 Master — ${escapeHtml(level)} Weak-Spot Review Sheet</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      color: #1c1917;
      background: #ffffff;
      margin: 0 auto;
      max-width: 780px;
      padding: 20px;
      font-size: 12px;
      line-height: 1.5;
    }
    .header {
      border-bottom: 2px solid #1c1917;
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
    }
    h1 { font-size: 18px; margin: 0; }
    h2 {
      font-size: 13px;
      margin: 18px 0 8px;
      padding-bottom: 4px;
      border-bottom: 1px solid #d6d3d1;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .meta { font-family: ui-monospace, monospace; font-size: 11px; color: #57534e; }
    .jp { font-family: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif; }
    .my { font-family: "Noto Sans Myanmar", "Padauk", "Pyidaungsu", sans-serif; line-height: 1.68; }
    .mono { font-family: ui-monospace, monospace; }
    .strong { font-weight: 700; }
    .muted { color: #57534e; }
    .center { text-align: center; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    th, td { border: 1px solid #e7e5e4; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #f5f5f4; font-size: 11px; }
    tr { break-inside: avoid; }
    ul { margin: 6px 0; padding-left: 18px; }
    li { margin-bottom: 4px; break-inside: avoid; }
    .note-card {
      border: 1px solid #e7e5e4;
      border-radius: 6px;
      padding: 8px 10px;
      margin-bottom: 8px;
      break-inside: avoid;
      background: #fafaf9;
    }
    .note-head { display: flex; justify-content: space-between; margin-bottom: 4px; }
    .badge { font-size: 10px; color: #92400e; background: #fffbeb; border: 1px solid #fde68a; border-radius: 4px; padding: 1px 6px; }
    .empty { color: #78716c; font-style: italic; }
    .print-bar { margin-bottom: 14px; text-align: right; }
    .print-btn {
      padding: 6px 12px; border: 1px solid #4f46e5; background: #4f46e5; color: #fff;
      border-radius: 6px; font-weight: 600; cursor: pointer;
    }
    @media print {
      body { padding: 0; max-width: none; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button type="button" class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </div>
  <div class="header">
    <div>
      <h1>Nihongo N2 Master — ${escapeHtml(level)} Weak-Spot Review Sheet</h1>
      <div class="my muted">အားနည်းချက်၊ မှားယွင်းတတ်သည့် ကတ်များနှင့် မှတ်သားထားသော သင်ခန်းစာ အကျဉ်းချုပ်</div>
    </div>
    <div class="meta">${escapeHtml(generatedDate)}</div>
  </div>

  <h2>1. Weak &amp; Leech SRS Cards (${weakCards.length})</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 24%">Prompt (JP)</th>
        <th style="width: 22%">Reading</th>
        <th>Meaning</th>
        <th style="width: 12%" class="center">Lapses</th>
      </tr>
    </thead>
    <tbody>${weakCardRows}</tbody>
  </table>

  <h2>2. Lessons Needing Skill Review (${failedLessons.length})</h2>
  <ul>${lessonRows}</ul>

  <h2>3. Bookmarked Lessons &amp; Notes (${notes.length})</h2>
  ${noteItems}
</body>
</html>`;
}
