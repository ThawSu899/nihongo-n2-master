import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { Stage1To4LearningSection } from '../src/presentation/components/Stage1To4LearningSection';
import { LessonPack, UserProfile } from '../src/domain/models/types';

function loadN5L01(): LessonPack {
  const raw = fs.readFileSync(
    path.resolve(process.cwd(), 'content/packs/n5/n5.l01.json'),
    'utf8'
  );
  return JSON.parse(raw) as LessonPack;
}

function renderStage(stage: number, pack: LessonPack, onSelectKanji?: (char: string, ctx: string) => void) {
  return renderToStaticMarkup(
    React.createElement(Stage1To4LearningSection, {
      currentStage: stage,
      setCurrentStage: () => {},
      pack,
      profile: { id: 'test-user', level: 'N5', showRomaji: false } as unknown as UserProfile,
      vocabContainerRef: { current: null },
      vocabIndex: 0,
      setVocabIndex: () => {},
      vocabChunks: [],
      activePartIndex: 0,
      setActivePartIndex: () => {},
      playbackRate: 1.0,
      setPlaybackRate: () => {},
      blindListeningMode: false,
      blindRevealed: true,
      setBlindRevealed: () => {},
      maskState: { hideKanji: false, hideFurigana: false, hideBurmese: false },
      revealedItems: {},
      toggleRevealItem: () => {},
      isPlaying: false,
      currentPlayingText: null,
      stop: () => {},
      play: () => {},
      isShadowing3x: false,
      play3xShadowingLoop: () => {},
      shadowing3xIteration: 0,
      replayCount: {},
      getDisplayBadge: (a) => a,
      getMatchingMistakes: () => [],
      onOpenTrapsReference: () => {},
      onSelectKanji,
    })
  );
}

describe('Stage1To4LearningSection polish & Kanji lookup', () => {
  it('renders unified TTS_SPEED_PRESETS (0.75x, 1.0x, 1.2x) on Stage 2 without 1.25x or 1.5x', () => {
    const html = renderStage(2, loadN5L01());
    expect(html).toContain('>0.75x</button>');
    expect(html).toContain('>1.0x</button>');
    expect(html).toContain('>1.2x</button>');
    expect(html).not.toContain('>1.25x</button>');
    expect(html).not.toContain('>1.5x</button>');
  });

  it('renders interactive Kanji inspection buttons on Stage 3 when onSelectKanji is provided', () => {
    const pack = loadN5L01();
    const firstKanji = pack.kanjis[0].char;
    const html = renderStage(3, pack, () => {});
    expect(html).toContain(`aria-label="Inspect Kanji ${firstKanji} stroke order"`);
  });

  it('wires InteractiveKanjiText on Stage 4 grammar headings and suppresses duplicate nuanceExplanationMy', () => {
    const base = loadN5L01();
    const baseGrammar = base.grammars[0];
    const primary = 'PRIMARY_EXPLANATION_STAGE4';
    const distinctNuance = 'UNIQUE_NUANCE_MARKER_STAGE4';

    const dupPack: LessonPack = {
      ...base,
      grammars: [
        {
          ...baseGrammar,
          pattern: '〜学',
          explanation: { ...baseGrammar.explanation, my: primary },
          nuanceExplanationMy: primary,
        },
        {
          ...baseGrammar,
          id: `${baseGrammar.id}-distinct`,
          pattern: '〜語',
          explanation: { ...baseGrammar.explanation, my: primary },
          nuanceExplanationMy: distinctNuance,
        },
      ],
    };

    const html = renderStage(4, dupPack, () => {});
    expect(html).toContain('title="漢字: 学 (長押し/ダブルクリック/右クリックで詳細)"');
    expect(html).toContain('title="漢字: 語 (長押し/ダブルクリック/右クリックで詳細)"');
    expect(html).toContain(distinctNuance);
    expect(html.split(primary).length - 1).toBe(2);
  });
});
