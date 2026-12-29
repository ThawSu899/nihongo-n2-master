import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/noto-sans-myanmar/400.css';
import '@fontsource/noto-sans-myanmar/500.css';
import '@fontsource/noto-sans-myanmar/600.css';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './presentation/styles/dark-theme-harmony.css';
import { registerSW } from 'virtual:pwa-register';
import { GlobalShortcutProvider } from './presentation/context/GlobalShortcutContext';
import { pwaUpdateManager } from './services/pwa-update-manager';
import { attemptGuardedChunkReload } from './services/chunk-recovery';

// Register PWA service worker with update lifecycle detection
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    console.info('[PWA] New content detected; awaiting user reload confirmation.');
    pwaUpdateManager.triggerUpdateAvailable();
  },
  onOfflineReady() {
    console.info('[PWA] Nihongo N2 Master is fully primed for offline execution.');
  },
  onRegistered(r) {
    console.info('[PWA] Service Worker registered with scope:', r?.scope);
    if (r) {
      pwaUpdateManager.attachRegistration(r);
    }
  },
  onRegisterError(error) {
    console.warn('[PWA] Service Worker registration failed:', error);
  },
});

pwaUpdateManager.init(updateSW);

createRoot(document.getElementById('root')!).render(
  <GlobalShortcutProvider>
    <App />
  </GlobalShortcutProvider>
);

// Load sliced Noto Serif JP (400/700) asynchronously after first paint so
// ~185.5 KiB of @font-face rules never block initial render.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    if (attemptGuardedChunkReload()) {
      event.preventDefault();
    }
  });

  const loadSerifFonts = () => {
    void import('./services/lazy-fonts');
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadSerifFonts, { timeout: 2000 });
  } else {
    globalThis.setTimeout(loadSerifFonts, 1500);
  }
}

