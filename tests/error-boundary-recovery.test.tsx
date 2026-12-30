import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const { mockAttemptGuardedChunkReload } = vi.hoisted(() => ({
  mockAttemptGuardedChunkReload: vi.fn(() => true),
}));

vi.mock('../src/services/chunk-recovery', async () => {
  const actual = await vi.importActual<typeof import('../src/services/chunk-recovery')>(
    '../src/services/chunk-recovery'
  );
  return {
    ...actual,
    attemptGuardedChunkReload: mockAttemptGuardedChunkReload,
  };
});

import { ErrorBoundary } from '../src/presentation/components/ErrorBoundary';

describe('ErrorBoundary stale-chunk recovery & Reload icon', () => {
  beforeEach(() => {
    mockAttemptGuardedChunkReload.mockClear();
  });

  it('renders RefreshCw icon instead of Home icon on the Reload Page button', () => {
    const instance = new ErrorBoundary({ componentName: 'TestPanel' });
    instance.state = {
      hasError: true,
      error: new Error('Boom'),
      errorInfo: null,
    };

    const html = renderToStaticMarkup(instance.render() as React.ReactElement);
    const reloadBtnHtml = html.split('<button').find((part) => part.includes('Reload Page')) || '';
    expect(reloadBtnHtml).not.toBe('');
    expect(reloadBtnHtml).toContain('lucide-refresh-cw');
    expect(reloadBtnHtml).not.toContain('lucide-house');
    expect(reloadBtnHtml).not.toContain('lucide-home');
  });

  it('invokes attemptGuardedChunkReload once for stale dynamic-import errors and skips ordinary errors', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const instance = new ErrorBoundary({ componentName: 'LazyPanel' });
      const setStateSpy = vi.spyOn(instance, 'setState').mockImplementation(() => {});

      instance.componentDidCatch(new TypeError('Ordinary render bug'), {
        componentStack: 'at Broken',
      });
      expect(mockAttemptGuardedChunkReload).not.toHaveBeenCalled();

      instance.componentDidCatch(
        new Error('Failed to fetch dynamically imported module: /assets/SettingsScreen-abc.js'),
        { componentStack: 'at LazyRoute' }
      );
      expect(mockAttemptGuardedChunkReload).toHaveBeenCalledTimes(1);
      expect(setStateSpy).toHaveBeenCalledTimes(2);
    } finally {
      errSpy.mockRestore();
    }
  });
});
