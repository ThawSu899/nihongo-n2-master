import React, { useEffect, useState } from 'react';
import {
  CacheableLevel,
  LevelOfflineCacheStat,
  getLevelOfflineCacheStats,
  warmLevelPacks,
  clearLevelPackCache,
} from '../../../services/offline-pack-cache';
import { PaperCard } from '../ui/PaperCard';
import { Button } from '../ui/Button';

export interface SettingsOfflineCachePanelProps {
  onStatusMessage: (status: { type: 'success' | 'info'; message: string }) => void;
  onCacheStatsChanged?: () => void;
}

export const SettingsOfflineCachePanel: React.FC<SettingsOfflineCachePanelProps> = ({
  onStatusMessage,
  onCacheStatsChanged,
}) => {
  // Item 5: Per-Level Offline Pack Cache Manager
  const [levelCacheStats, setLevelCacheStats] = useState<LevelOfflineCacheStat[]>([]);
  const [activeLevelCacheOp, setActiveLevelCacheOp] = useState<CacheableLevel | null>(null);

  const refreshLevelCacheStats = async () => {
    const stats = await getLevelOfflineCacheStats();
    setLevelCacheStats(stats);
    onCacheStatsChanged?.();
  };

  useEffect(() => {
    let cancelled = false;
    getLevelOfflineCacheStats().then((stats) => {
      if (!cancelled) setLevelCacheStats(stats);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleWarmLevelCache = async (lvl: CacheableLevel) => {
    setActiveLevelCacheOp(lvl);
    try {
      const res = await warmLevelPacks(lvl);
      onStatusMessage({
        type: 'success',
        message: `Offline cache ready for ${lvl}: ${res.cachedCount}/${res.totalCount} packs and ${res.cachedAudioCount}/${res.totalAudioCount} MP3 audio files cached.`,
      });
      await refreshLevelCacheStats();
    } finally {
      setActiveLevelCacheOp(null);
    }
  };

  const handleClearLevelCache = async (lvl: CacheableLevel) => {
    setActiveLevelCacheOp(lvl);
    try {
      const { packsRemoved, audioRemoved } = await clearLevelPackCache(lvl);
      onStatusMessage({
        type: 'info',
        message: `Cleared ${packsRemoved} pack(s) and ${audioRemoved} MP3 file(s) from ${lvl} offline cache.`,
      });
      await refreshLevelCacheStats();
    } finally {
      setActiveLevelCacheOp(null);
    }
  };

  return (
    <PaperCard
      data-testid="offline-level-cache-panel"
      variant="subtle"
      padding="sm"
      className="space-y-2.5 mt-2"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-xs font-bold text-foreground">
          Per-Level Offline Pack Cache (N5 → N2)
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">
          Pre-cache only the JLPT level you need offline
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {levelCacheStats.map((st) => (
          <div
            key={st.level}
            className="p-2.5 rounded-xl bg-card border border-border space-y-1.5 text-xs"
          >
            <div className="flex items-center justify-between font-mono">
              <span className="font-bold text-foreground">{st.level}</span>
              <span className="text-[10px] text-muted-foreground">
                Packs: {st.cachedPacks}/{st.totalPacks} ({st.percentage}%)
              </span>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground flex items-center justify-between">
              <span>MP3: {st.cachedAudio}/{st.totalAudio} cached</span>
              <span>~{st.estimatedAudioMiB.toFixed(1)} MB</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="secondary"
                size="xs"
                fullWidth
                disabled={activeLevelCacheOp !== null}
                onClick={() => handleWarmLevelCache(st.level)}
              >
                {activeLevelCacheOp === st.level ? '...' : 'Cache'}
              </Button>
              {(st.cachedPacks > 0 || st.cachedAudio > 0) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={activeLevelCacheOp !== null}
                  onClick={() => handleClearLevelCache(st.level)}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </PaperCard>
  );
};
