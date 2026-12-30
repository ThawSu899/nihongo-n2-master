import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Stage9ListeningPanel,
  getNextLessonAudioSpeed,
} from '../src/presentation/components/lesson/Stage9ListeningPanel';
import { LessonPack } from '../src/domain/models/types';

const SAMPLE_LISTENING: LessonPack['listening'] = {
  id: 'n2.l01.listening',
  lessonId: 'n2.l01',
  title: 'Meeting Update',
  titleMy: 'အစည်းအဝေး အပ်ဒိတ်',
  level: 'N2',
  audio: { kind: 'tts', lang: 'ja-JP' },
  speakers: ['A'],
  transcript: '資料を修正してください。',
  translation: 'Please revise the document.',
  questionIds: [],
  difficulty: 2,
  prov: {
    source: 'unit-test',
    license: 'MIT',
    status: 'reviewed',
    updatedAt: '2026-12-29',
    rev: 1,
  },
  turns: [
    {
      speaker: 'A',
      ja: '資料を修正してください。',
      kana: 'しりょうをしゅうせいしてください。',
      en: 'Please revise the document.',
      my: 'စာရွက်စာတမ်းကို ပြင်ဆင်ပေးပါ။',
    },
  ],
};

describe('Stage9ListeningPanel keyboard shortcuts', () => {
  it('cycles lesson TTS speed presets in order 0.75 -> 1.0 -> 1.2 -> 0.75', () => {
    expect(getNextLessonAudioSpeed(0.75)).toBe(1.0);
    expect(getNextLessonAudioSpeed(1.0)).toBe(1.2);
    expect(getNextLessonAudioSpeed(1.2)).toBe(0.75);
    expect(getNextLessonAudioSpeed(1.5)).toBe(0.75);
  });

  it('renders Space, R, and S shortcut hints and preserves existing Stage 9 testids', () => {
    const html = renderToStaticMarkup(
      React.createElement(Stage9ListeningPanel, {
        listening: SAMPLE_LISTENING,
        isPlaying: false,
        isShadowing3x: false,
        shadowing3xIteration: 0,
        currentPlayingText: null,
        hasAnsweredListening: false,
        showTranscript: true,
        showKana: true,
        playbackRate: 1.0,
        onCycleSpeed: () => {},
        onToggleTranscript: () => {},
        onToggleKana: () => {},
        onPlay: () => {},
        onPlay3xLoop: () => {},
        onStop: () => {},
      })
    );

    expect(html).toContain('data-testid="listening-speed-cycle-btn"');
    expect(html).toContain('title="Cycle playback speed [S]"');
    expect(html).toContain('>Space</kbd>');
    expect(html).toContain('>R</kbd>');
    expect(html).toContain('>S</kbd>');
    expect(html).toContain('data-testid="listening-transcript-toggle"');
    expect(html).toContain('data-testid="listening-kana-toggle"');
    expect(html).toContain('data-testid="listening-turn-0"');
    expect(html).toContain('data-testid="listening-turn-kana-0"');
    expect(html).toContain('data-testid="listening-turn-en-0"');
  });

  it('wires InteractiveKanjiText on Stage 9 dialogue turns when onInspectKanji is provided', () => {
    const html = renderToStaticMarkup(
      React.createElement(Stage9ListeningPanel, {
        listening: SAMPLE_LISTENING,
        isPlaying: false,
        isShadowing3x: false,
        shadowing3xIteration: 0,
        currentPlayingText: null,
        hasAnsweredListening: false,
        showTranscript: true,
        showKana: true,
        onToggleTranscript: () => {},
        onToggleKana: () => {},
        onPlay: () => {},
        onPlay3xLoop: () => {},
        onStop: () => {},
        onInspectKanji: () => {},
      })
    );

    expect(html).toContain('title="漢字: 資 (長押し/ダブルクリック/右クリックで詳細)"');
    expect(html).toContain('data-testid="listening-turn-0"');
  });
});
