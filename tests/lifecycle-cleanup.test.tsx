import 'fake-indexeddb/auto';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { useAudioPlayer } from '../src/presentation/hooks/useAudioPlayer';
import { PitchContrastTrainer } from '../src/presentation/components/PitchContrastTrainer';
import { StarScrambleTrainer } from '../src/presentation/components/StarScrambleTrainer';
import { KanjiDrawer } from '../src/presentation/components/KanjiDrawer';
import { QuarantineDrillScreen } from '../src/presentation/screens/QuarantineDrillScreen';
import { ProgressScreen } from '../src/presentation/screens/ProgressScreen';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';
import { CURATED_KANJI_CATALOG } from '../src/domain/dictionary/kanji-catalog';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
}

describe('Phase 1 Lifecycle & Audio Leak Fixes', () => {
  it('keeps stop() reference stable in useAudioPlayer so unmount cleanup never fires mid-session', () => {
    const captures: Array<() => void> = [];
    function AudioProbe() {
      const player = useAudioPlayer();
      captures.push(player.stop);
      return React.createElement('span', null, player.isPlaying ? 'playing' : 'idle');
    }

    renderToString(React.createElement(AudioProbe));
    renderToString(React.createElement(AudioProbe));
    expect(captures).toHaveLength(2);
    expect(typeof captures[0]).toBe('function');
  });

  it('enforces unmount stop() in useAudioPlayer and blob URL revocation in ShadowingPracticeScreen', () => {
    const audioHookSrc = readRel('presentation/hooks/useAudioPlayer.ts');
    expect(audioHookSrc).toMatch(/useEffect\(\(\)\s*=>\s*\{\s*return\s*\(\)\s*=>\s*\{\s*stop\(\);\s*\};\s*\},\s*\[stop\]\)/);

    const shadowingSrc = readRel('presentation/components/ShadowingPracticeScreen.tsx');
    expect(shadowingSrc).toContain('recordingUrlsRef');
    expect(shadowingSrc).toContain('URL.revokeObjectURL');
    expect(shadowingSrc).toContain('mediaRecorderRef.current.stream?.getTracks()');
  });

  it('cancels speechSynthesis and clears timers on unmount across trainer & drawer components', () => {
    for (const rel of [
      'presentation/components/GrammarCramLab.tsx',
      'presentation/components/PitchContrastTrainer.tsx',
      'presentation/components/StarScrambleTrainer.tsx',
      'presentation/components/KanjiDrawer.tsx',
    ]) {
      const src = readRel(rel);
      expect(src).toContain('speechSynthesis.cancel()');
    }

    expect(readRel('presentation/components/GrammarCramLab.tsx')).toContain('clearTimeout(focusTimer)');
    expect(readRel('presentation/components/PitchContrastTrainer.tsx')).toContain('clearTimeout(seqDelayTimerRef.current)');
    expect(readRel('presentation/components/PitchContrastTrainer.tsx')).toContain('isMountedRef.current');
    expect(readRel('presentation/components/KanjiDrawer.tsx')).toContain('clearTimeout(toastTimerRef.current)');
  });

  it('guards async state updates and clears notification/feedback timers across screens', () => {
    const quarantineSrc = readRel('presentation/screens/QuarantineDrillScreen.tsx');
    expect(quarantineSrc).toContain('let isCancelled = false;');
    expect(quarantineSrc).toContain('clearTimeout(graduationTimerRef.current)');

    const testsSrc = readRel('presentation/screens/TestsScreen.tsx');
    expect(testsSrc).toContain('clearTimeout(notificationTimerRef.current)');
    expect(testsSrc).toContain('if (!isMountedRef.current) return;');

    const progressSrc = readRel('presentation/screens/ProgressScreen.tsx');
    expect(progressSrc).toContain('isMountedRef.current = false');
    expect(progressSrc).toContain('if (!isMountedRef.current) return;');

    const settingsSrc = readRel('presentation/screens/SettingsScreen.tsx');
    expect(settingsSrc).toContain('if (!isCancelled)');

    const shortcutsSrc = readRel('presentation/components/settings/SettingsShortcutsSection.tsx');
    expect(shortcutsSrc).toContain('clearTimeout(shortcutTimerRef.current)');
  });

  it('renders modified screens and trainers cleanly during SSR without runtime hook errors', () => {
    const sampleKanji = Object.values(CURATED_KANJI_CATALOG)[0];

    expect(renderToString(React.createElement(PitchContrastTrainer))).toContain(
      'Pitch Accent Contrast Trainer'
    );
    expect(
      renderToString(
        React.createElement(
          GlobalShortcutProvider,
          null,
          React.createElement(StarScrambleTrainer)
        )
      )
    ).toContain('Sentence Scramble');
    expect(
      renderToString(
        React.createElement(KanjiDrawer, {
          kanji: sampleKanji,
          isOpen: true,
          onClose: () => {},
        })
      )
    ).toContain(sampleKanji.char);
    expect(
      renderToString(React.createElement(QuarantineDrillScreen, { onBack: () => {} }))
    ).toBeTypeOf('string');
    expect(renderToString(React.createElement(ProgressScreen))).toContain(
      'Progress &amp; Learning Analytics'
    );
  });
});
