import { CurriculumMapItem, MasteryRecord } from '../../domain/models/types';
import { APP_STORAGE_KEYS, safeReadSession, safeWriteSession } from '../../services/storage';

export const ACTIVE_VIEW_STORAGE_KEY = APP_STORAGE_KEYS.ACTIVE_VIEW;

export const VALID_APP_VIEWS = new Set<string>([
  'home',
  'curriculum',
  'player',
  'srs',
  'ai-tutor',
  'my-learning',
  'level-bulk-study',
  'mock-exam',
  'tests',
  'progress',
  'settings',
  'kana',
  'shadowing',
  'quarantine',
]);

export function parseViewFromLocationHash(hashStr: string): string | null {
  if (!hashStr) return null;
  const cleaned = hashStr.replace(/^#\/?/, '').split('?')[0].trim();
  return VALID_APP_VIEWS.has(cleaned) ? cleaned : null;
}

export function resolveInitialAppView(): string {
  if (typeof window === 'undefined') return 'home';
  const fromHash = parseViewFromLocationHash(window.location.hash || '');
  if (fromHash) return fromHash;
  const saved = safeReadSession(ACTIVE_VIEW_STORAGE_KEY);
  if (saved && VALID_APP_VIEWS.has(saved)) {
    return saved;
  }
  return 'home';
}

export function persistActiveViewLocation(view: string): void {
  if (typeof window === 'undefined') return;
  safeWriteSession(ACTIVE_VIEW_STORAGE_KEY, view);
  const expectedHash = `#/${view}`;
  if (window.location.hash !== expectedHash) {
    window.location.hash = expectedHash;
  }
}

export function getNextActiveLessonId(
  curriculum: CurriculumMapItem[],
  records: Record<string, MasteryRecord>,
  preferredLessonId?: string
): string {
  if (preferredLessonId) {
    const savedRecord = records[preferredLessonId];
    if (!savedRecord || (savedRecord.state !== 'mastered' && savedRecord.state !== 'retained')) {
      return preferredLessonId;
    }
    const savedIndex = curriculum.findIndex((item) => item.id === preferredLessonId);
    if (savedIndex !== -1) {
      for (let i = savedIndex + 1; i < curriculum.length; i++) {
        if (curriculum[i].status === 'published') {
          return curriculum[i].id;
        }
      }
    }
  }
  const firstUnmastered = curriculum.find(
    (item) =>
      item.status === 'published' &&
      (!records[item.id] || (records[item.id].state !== 'mastered' && records[item.id].state !== 'retained'))
  );
  return firstUnmastered?.id || 'n5.l01';
}
