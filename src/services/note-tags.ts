export const NOTE_QUICK_TAGS = ['#trap', '#keigo', '#vocab', '#particle'] as const;

export type NoteQuickTag = (typeof NOTE_QUICK_TAGS)[number];

/**
 * Extracts normalized hashtag tokens from note content.
 */
export function extractNoteTags(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/#[a-zA-Z0-9_-]+/g) || [];
  return Array.from(new Set(matches.map((m) => m.toLowerCase())));
}

/**
 * Appends a hashtag cleanly if not already present in note text.
 */
export function appendNoteTag(text: string, tag: string): string {
  const existing = extractNoteTags(text);
  if (existing.includes(tag.toLowerCase())) {
    return text;
  }
  const trimmed = text.trimEnd();
  return trimmed ? `${trimmed}\n${tag}` : `${tag} `;
}
