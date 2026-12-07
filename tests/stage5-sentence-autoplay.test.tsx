import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { LessonPlayerScreen } from '../src/presentation/screens/LessonPlayerScreen';
import { ContentLoader } from '../src/data/content/content-loader';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { LessonPack } from '../src/domain/models/types';

describe('LessonPlayerScreen Stage 5 Example Sentences Auto-Play & Highlight', () => {
  it('renders Stage 5 sentences with Play All (1x) control, row badges, and 3x Loop buttons', async () => {
    const pack = await ContentLoader.getLessonPack('n5.l01');
    expect(pack).not.toBeNull();
    const loadedPack = pack as LessonPack;

    const html = renderToString(
      React.createElement(LessonPlayerScreen, {
        pack: loadedPack,
        profile: DEFAULT_USER_PROFILE,
        initialStage: 5,
        onMasteryUpdated: vi.fn(),
        onExit: vi.fn(),
        onLessonCompleted: vi.fn(),
        onTestActiveChange: vi.fn(),
      })
    );

    expect(html).toContain('အဆင့် ၅ • နမူနာဝါကျများ (Sentences)');
    expect(html).toContain('ဝါကျတွင်း လက်တွေ့အသုံးများ');
    expect(html).toContain('Play All (1x)');
    expect(html).toContain('3x Loop');
    expect(html).toContain('data-active-sentence="false"');
    expect(html).toContain('data-testid="lesson-player-exit-btn"');
    if (loadedPack.sentences.length > 0) {
      expect(html).toContain('#1');
      expect(html).toContain(loadedPack.sentences[0].ja);
    }
  });

  it('preserves Stage 15 completion testid when entering final stage directly', async () => {
    const pack = await ContentLoader.getLessonPack('n5.l01');
    expect(pack).not.toBeNull();

    const html = renderToString(
      React.createElement(LessonPlayerScreen, {
        pack: pack as LessonPack,
        profile: DEFAULT_USER_PROFILE,
        initialStage: 15,
        onMasteryUpdated: vi.fn(),
        onExit: vi.fn(),
        onLessonCompleted: vi.fn(),
        onTestActiveChange: vi.fn(),
      })
    );

    expect(html).toContain('data-testid="stage-15-return-btn"');
  });
});
