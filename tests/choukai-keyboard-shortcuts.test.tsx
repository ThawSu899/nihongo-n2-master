import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ChoukaiWorkbench,
  getNextChoukaiSpeed,
} from '../src/presentation/components/ChoukaiWorkbench';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

describe('ChoukaiWorkbench keyboard shortcuts', () => {
  it('cycles playback speed in order 0.75 -> 1.0 -> 1.25 -> 1.5 -> 0.75', () => {
    expect(getNextChoukaiSpeed(0.75)).toBe(1.0);
    expect(getNextChoukaiSpeed(1.0)).toBe(1.25);
    expect(getNextChoukaiSpeed(1.25)).toBe(1.5);
    expect(getNextChoukaiSpeed(1.5)).toBe(0.75);
  });

  it('renders shortcut hints for Space play/pause, R replay line, and S speed cycle', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(ChoukaiWorkbench)
      )
    );
    expect(html).toContain('Play Audio Scenario [Space]');
    expect(html).toContain('Replay active dialogue line [R]');
    expect(html).toContain('Cycle playback speed [S]');
    expect(html).toContain('data-testid="choukai-replay-line-btn"');
    expect(html).toContain('data-testid="choukai-speed-controls"');
    expect(html).toContain('aria-pressed="true"');
  });
});
