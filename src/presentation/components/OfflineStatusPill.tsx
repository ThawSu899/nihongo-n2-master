import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

interface OfflineStatusPillProps {
  visibleInDistractionFreeMode: boolean;
}

/**
 * Surfaces online/offline connectivity transitions inside distraction-free modes
 * where the global top Header is hidden (AI Tutor, SRS Focus Mode, Lesson Player).
 */
export const OfflineStatusPill: React.FC<OfflineStatusPillProps> = ({
  visibleInDistractionFreeMode,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [justReconnected, setJustReconnected] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => setJustReconnected(false), 3500);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setJustReconnected(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!visibleInDistractionFreeMode) return null;
  if (isOnline && !justReconnected) return null;

  return (
    <div
      data-testid="global-offline-status-pill"
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 md:bottom-4 right-3 z-30 px-3 py-1.5 rounded-full border text-xs font-mono shadow-sm flex items-center gap-1.5 ${
        isOnline
          ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
          : 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
      }`}
    >
      {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
      <span>{isOnline ? 'Back Online' : 'Offline Mode'}</span>
    </div>
  );
};
