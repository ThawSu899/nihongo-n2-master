import { getAnimationsEnabled } from './theme';

/**
 * Triggers a light celebratory confetti burst using dynamic import when animations are enabled.
 * Automatically honors reduced-motion and non-browser SSR/test environments.
 */
export async function triggerCelebrationConfetti(): Promise<boolean> {
  if (typeof window === 'undefined' || !getAnimationsEnabled()) {
    return false;
  }
  try {
    const mod = await import('canvas-confetti');
    const confettiFn = mod.default;
    if (typeof confettiFn !== 'function') return false;
    confettiFn({
      particleCount: 55,
      spread: 68,
      origin: { y: 0.65 },
      disableForReducedMotion: true,
    });
    return true;
  } catch {
    return false;
  }
}
