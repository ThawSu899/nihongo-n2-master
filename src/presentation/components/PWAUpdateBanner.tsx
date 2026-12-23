import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X } from 'lucide-react';
import { pwaUpdateManager, PWAUpdateManager } from '../../services/pwa-update-manager';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';

export interface PWAUpdateBannerProps {
  customManager?: PWAUpdateManager;
}

export const PWAUpdateBanner: React.FC<PWAUpdateBannerProps> = ({
  customManager = pwaUpdateManager,
}) => {
  const [hasUpdate, setHasUpdate] = useState<boolean>(() => customManager.getHasUpdate());
  const [isReloading, setIsReloading] = useState<boolean>(false);

  useEffect(() => {
    // 1. Subscribe to update notifications from update manager
    const unsubscribe = customManager.subscribe((updateAvailable) => {
      setHasUpdate(updateAvailable);
    });

    // 2. Ensure update manager is initialized
    customManager.init();

    return () => {
      unsubscribe();
    };
  }, [customManager]);

  const handleReload = () => {
    setIsReloading(true);
    customManager.applyUpdate();
  };

  const handleDismiss = () => {
    customManager.dismiss();
    setHasUpdate(false);
  };

  if (!hasUpdate) return null;

  return (
    <AnimatePresence>
      <motion.div
        role="alert"
        aria-live="polite"
        initial={{ opacity: 0, y: -20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.96 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="fixed top-4 left-3 right-3 sm:left-auto sm:right-6 sm:top-5 z-50 max-w-md mx-auto sm:mx-0 pointer-events-none"
      >
        <PaperCard
          variant="elevated"
          accent="indigo"
          padding="sm"
          radius="2xl"
          className="pointer-events-auto shadow-xl text-foreground"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] flex items-center justify-center shrink-0 mt-0.5">
              <RefreshCw className={`w-4 h-4 ${isReloading ? 'animate-spin' : ''}`} />
            </div>

            <div className="flex-1 min-w-0 pr-6">
              <h3 className="text-xs sm:text-sm font-bold text-foreground leading-[1.68] font-myanmar py-0.5">
                Update Available • ဗားရှင်းအသစ် ရရှိနေပါပြီ
              </h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 leading-normal">
                A new version of Nihongo Master is ready. Reload to apply the latest fixes.
              </p>

              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  data-testid="pwa-update-reload-btn"
                  onClick={handleReload}
                  disabled={isReloading}
                  leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isReloading ? 'animate-spin' : ''}`} />}
                >
                  <span className="font-myanmar py-0.5">Reload Now • အသစ်ပြောင်းမည်</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  data-testid="pwa-update-dismiss-btn"
                  onClick={handleDismiss}
                >
                  <span className="font-myanmar py-0.5">Later • နောက်မှ</span>
                </Button>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleDismiss}
              aria-label="Dismiss update notification"
              className="absolute top-3 right-3 px-1.5"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </PaperCard>
      </motion.div>
    </AnimatePresence>
  );
};
