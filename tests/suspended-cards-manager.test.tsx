import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  SRS_SUSPENDED_STORAGE_KEY,
  getSuspendedSrsCardIds,
  suspendSrsCardId,
  unsuspendSrsCardId,
  unsuspendSrsCardIds,
  clearSuspendedSrsCardIds,
} from '../src/services/srs-preferences';
import { SuspendedCardsModal } from '../src/presentation/components/SuspendedCardsModal';

function createMockLocalStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, val);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

describe('Per-card SRS Suspend / Unsuspend Manager', () => {
  beforeEach(() => {
    const mockStorage = createMockLocalStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: mockStorage },
      configurable: true,
    });
    mockStorage.removeItem(SRS_SUSPENDED_STORAGE_KEY);
  });

  it('unsuspendSrsCardId removes only the target card while keeping others suspended', () => {
    suspendSrsCardId('n5.l01.v1:recog');
    suspendSrsCardId('n5.l01.v2:recog');
    suspendSrsCardId('n5.l01.v3:recall');

    const after = unsuspendSrsCardId('n5.l01.v2:recog');
    expect(after.has('n5.l01.v1:recog')).toBe(true);
    expect(after.has('n5.l01.v2:recog')).toBe(false);
    expect(after.has('n5.l01.v3:recall')).toBe(true);

    const persisted = getSuspendedSrsCardIds();
    expect(Array.from(persisted).sort()).toEqual(['n5.l01.v1:recog', 'n5.l01.v3:recall']);

    const afterBatch = unsuspendSrsCardIds(['n5.l01.v1:recog', 'n5.l01.v3:recall']);
    expect(afterBatch.size).toBe(0);
    expect(getSuspendedSrsCardIds().size).toBe(0);
  });

  it('unsuspendSrsCardIds leaves unselected cards suspended', () => {
    suspendSrsCardId('n5.l01.v1:recog');
    suspendSrsCardId('n4.l02.v1:recog');
    suspendSrsCardId('n2.l05.v1:recall');

    const remaining = unsuspendSrsCardIds(['n5.l01.v1:recog', 'n2.l05.v1:recall']);
    expect(Array.from(remaining)).toEqual(['n4.l02.v1:recog']);
    clearSuspendedSrsCardIds();
    expect(getSuspendedSrsCardIds().size).toBe(0);
  });

  it('renders SuspendedCardsModal cleanly in closed and open empty states', () => {
    const closedHtml = renderToStaticMarkup(
      React.createElement(SuspendedCardsModal, {
        isOpen: false,
        onClose: () => {},
        suspendedIds: new Set(['n5.l01.v1:recog']),
        onUnsuspendCard: () => {},
        onRestoreAll: () => {},
      })
    );
    expect(closedHtml).toBe('');

    const emptyOpenHtml = renderToStaticMarkup(
      React.createElement(SuspendedCardsModal, {
        isOpen: true,
        onClose: () => {},
        suspendedIds: new Set<string>(),
        onUnsuspendCard: () => {},
        onRestoreAll: () => {},
      })
    );
    expect(emptyOpenHtml).toContain('srs-suspended-modal');
    expect(emptyOpenHtml).toContain('No suspended cards');
    expect(emptyOpenHtml).not.toContain('srs-modal-restore-all-btn');
  });
});
