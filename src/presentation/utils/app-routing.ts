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
  const currentHash = window.location.hash || '';
  if (parseViewFromLocationHash(currentHash) === view && currentHash.includes('?')) {
    return;
  }
  const expectedHash = `#/${view}`;
  if (currentHash !== expectedHash) {
    window.location.hash = expectedHash;
  }
}

export const KANJI_STROKE_STUDIO_BASE_URL = 'https://kanji-stroke-studio.vercel.app';

export interface CurriculumDeepLinkParams {
  lessonId: string | null;
  kanji: string | null;
}

export function parseCurriculumDeepLinkFromHash(hashStr: string): CurriculumDeepLinkParams {
  if (!hashStr) return { lessonId: null, kanji: null };
  const qIdx = hashStr.indexOf('?');
  if (qIdx === -1) return { lessonId: null, kanji: null };
  const params = new URLSearchParams(hashStr.slice(qIdx + 1));
  const rawLesson = (params.get('lesson') ?? '').trim().toLowerCase();
  const rawKanji = (params.get('kanji') ?? '').trim();
  return {
    lessonId: rawLesson || null,
    kanji: rawKanji || null,
  };
}

export function buildKanjiStrokeStudioUrl(options: {
  kanji: string;
  lessonId?: string | null;
  mode?: 'animate' | 'trace' | 'quiz';
  lang?: 'en' | 'my';
}): string {
  const params = new URLSearchParams();
  const cleanKanji = options.kanji.trim();
  if (cleanKanji) {
    params.set('kanji', cleanKanji);
  }
  const cleanLesson = options.lessonId?.trim().toLowerCase();
  if (cleanLesson) {
    params.set('lesson', cleanLesson);
  }
  params.set('mode', options.mode ?? 'quiz');
  params.set('lang', options.lang ?? 'my');
  return `${KANJI_STROKE_STUDIO_BASE_URL}/?${params.toString()}`;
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
