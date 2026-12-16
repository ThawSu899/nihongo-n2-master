import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Round 2 Phase 3: Keep-Alive Entrance Transitions & Desktop Layout Width', () => {
  it('#9 Keep-alive views in App.tsx wrap children with motion.div GPU entrance transitions', () => {
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('function getKeepAliveTransitionProps(isActive: boolean)');
    for (const viewKey of ['ai-tutor', 'player', 'mock-exam', 'tests']) {
      expect(appSrc).toContain(`data-testid="keepalive-${viewKey}"`);
      expect(appSrc).toContain(`getKeepAliveTransitionProps(currentView === '${viewKey}')`);
    }
    expect(appSrc).toContain('MotionConfig reducedMotion={animationsEnabled ? \'user\' : \'always\'}');
  });

  it('#10 SRSReviewScreen & LessonPlayerScreen widen max-width on desktop (lg:) without adding font packages', () => {
    const srsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/SRSReviewScreen.tsx'),
      'utf8'
    );
    const lessonSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/LessonPlayerScreen.tsx'),
      'utf8'
    );
    const pkgJson = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
    );

    expect(srsSrc).toContain('max-w-2xl lg:max-w-4xl');
    expect(lessonSrc).toContain('lg:max-w-6xl');
    expect(pkgJson.dependencies?.['@fontsource/noto-sans-jp']).toBeUndefined();
    expect(pkgJson.devDependencies?.['@fontsource/noto-sans-jp']).toBeUndefined();
  });

  it('Preserves #1c1917 print color inside NotesHubModal', () => {
    const notesSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/NotesHubModal.tsx'),
      'utf8'
    );
    expect(notesSrc).toContain('#1c1917');
  });
});
