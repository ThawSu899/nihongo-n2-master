import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { SoundEqualizer } from '../src/presentation/components/ui/SoundEqualizer';
import { Button } from '../src/presentation/components/ui/Button';
import { SegmentedControl } from '../src/presentation/components/ui/SegmentedControl';
import { Navigation } from '../src/presentation/components/Navigation';
import { ProgressScreen } from '../src/presentation/screens/ProgressScreen';
import { ChoukaiWorkbench } from '../src/presentation/components/ChoukaiWorkbench';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

describe('UI Phase 2: Tactile Buttons, SoundEqualizer, 3D Flip, Sliding Pills & Bento Rings', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('SoundEqualizer renders active vs idle bars cleanly and ChoukaiWorkbench mounts it', () => {
    const activeHtml = renderToString(<SoundEqualizer isPlaying={true} />);
    expect(activeHtml).toContain('data-testid="sound-equalizer"');
    expect(activeHtml).toContain('eq-bar-animate');

    const idleHtml = renderToString(<SoundEqualizer isPlaying={false} />);
    expect(idleHtml).toContain('opacity-40');

    const choukaiHtml = renderToString(
      <GlobalShortcutProvider>
        <ChoukaiWorkbench />
      </GlobalShortcutProvider>
    );
    expect(choukaiHtml).toContain('sound-equalizer');
  });

  it('Button applies tactile bottom-border & translate press physics cleanly', () => {
    const html = renderToString(<Button variant="primary">Practice</Button>);
    expect(html).toContain('active:translate-y-[1px]');
    expect(html).toContain('border-b-2');
  });

  it('SegmentedControl and Navigation render sliding active tab/nav indicator cleanly', () => {
    const segHtml = renderToString(
      <SegmentedControl
        value="a"
        onChange={vi.fn()}
        options={[
          { value: 'a', label: 'Tab A' },
          { value: 'b', label: 'Tab B' },
        ]}
      />
    );
    expect(segHtml).toContain('Tab A');

    const navHtml = renderToString(
      <Navigation
        currentView="home"
        onNavigate={vi.fn()}
        dueSrsCount={3}
      />
    );
    expect(navHtml).toContain('Home');
  });

  it('ProgressScreen renders colorful Bento cards with ProgressRings', () => {
    const html = renderToString(<ProgressScreen />);
    expect(html).toContain('progress-bento-grid');
    expect(html).toContain('30-Day True Retention');
    expect(html).toContain('Mastered Lessons');
  });
});
