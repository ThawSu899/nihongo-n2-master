import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Share, PlusSquare, Sparkles } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PWAInstallBannerProps {
  isHidden?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ isHidden = false }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [installSuccess, setInstallSuccess] = useState<boolean>(false);
  const installSuccessTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (installSuccessTimerRef.current) {
        clearTimeout(installSuccessTimerRef.current);
        installSuccessTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // 1. Check if already running in standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // 2. Check session dismissal
    if (sessionStorage.getItem('nihongo_pwa_install_dismissed') === '1') {
      setIsDismissed(true);
    }

    // 3. Detect iOS Safari
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(isIOSDevice);

    // 4. Capture beforeinstallprompt event (Chromium, Edge, Samsung Internet)
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallSuccess(true);
      setDeferredPrompt(null);
      if (installSuccessTimerRef.current) clearTimeout(installSuccessTimerRef.current);
      installSuccessTimerRef.current = setTimeout(() => {
        setInstallSuccess(false);
        installSuccessTimerRef.current = null;
      }, 4000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }

    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setInstallSuccess(true);
        if (installSuccessTimerRef.current) clearTimeout(installSuccessTimerRef.current);
        installSuccessTimerRef.current = setTimeout(() => {
          setInstallSuccess(false);
          installSuccessTimerRef.current = null;
        }, 4000);
      }
      setDeferredPrompt(null);
    } catch (err) {
      console.warn('PWA install prompt error:', err);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('nihongo_pwa_install_dismissed', '1');
  };

  // Hide banner cleanly when an immersive full-screen workspace (e.g. AI Tutor) is active
  if (isHidden) return null;

  // If already installed or explicitly dismissed, don't show
  if (isInstalled && !installSuccess) return null;
  if (isDismissed && !installSuccess) return null;

  // Only show when prompt is captured or on iOS if not dismissed
  const shouldShow = Boolean(deferredPrompt) || (isIOS && !isDismissed) || installSuccess;
  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-3 right-3 sm:right-auto sm:left-4 sm:max-w-xs md:bottom-[6.25rem] md:left-[calc(16rem+1.5rem)] md:max-w-sm lg:bottom-6 lg:max-w-md z-40 mx-auto sm:mx-0 pointer-events-none"
      >
        <div className="pointer-events-auto relative overflow-hidden rounded-2xl bg-card border border-border shadow-md p-3.5 sm:p-4 text-foreground group">
          {/* Subtle top accent hairline */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary/80" />

          {installSuccess ? (
            <div className="flex items-center space-x-3 py-1">
              <div className="w-8 h-8 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--tone-emerald-fg)]">Nihongo N2 Master Installed!</p>
                <p className="text-[11px] text-muted-foreground">Launch from your home screen anytime offline.</p>
              </div>
            </div>
          ) : showIOSGuide ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-primary" /> Install on iOS Safari
                </span>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close iOS install instructions"
                  className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-[11px] text-foreground space-y-1.5 bg-muted/60 p-2.5 rounded-xl border border-border">
                <p className="flex items-center gap-1.5">
                  1. Tap the <Share className="w-3.5 h-3.5 text-primary inline" /> <strong>Share</strong> button in Safari toolbar.
                </p>
                <p className="flex items-center gap-1.5">
                  2. Scroll down and choose <PlusSquare className="w-3.5 h-3.5 text-success inline" /> <strong>Add to Home Screen</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-1.5 rounded-lg bg-muted hover:bg-muted/80 border border-border text-foreground text-xs font-medium transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                {/* App Icon Mon */}
                <div className="w-9 h-9 rounded-xl bg-primary border border-primary/25 flex items-center justify-center font-bold text-primary-foreground shadow-xs shrink-0">
                  <span className="font-japanese text-sm">日</span>
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-foreground truncate font-sans">
                      Install Nihongo N2 Master
                    </span>
                    <StatusBadge tone="emerald" size="xs" className="font-mono font-semibold">
                      Offline PWA
                    </StatusBadge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Fast cold boots &amp; zero-latency IndexedDB study.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="px-3 py-1.5 rounded-xl bg-primary hover:brightness-110 text-primary-foreground font-semibold text-xs transition active:scale-95 shadow-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install</span>
                </button>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  title="Dismiss"
                  aria-label="Dismiss install prompt"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
