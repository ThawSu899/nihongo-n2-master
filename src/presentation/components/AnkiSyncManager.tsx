import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw,
  Layers,
  Radio,
  Laptop,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  UploadCloud,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import {
  ankiSyncService,
  AnkiSyncStatus,
  AnkiDryRunReport,
  DEFAULT_ANKI_TARGET_DECK,
  isRemoteHttpsContext,
} from '../../services/anki-sync';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

export type AnkiConnectionStatus = 'checking' | 'connected' | 'disconnected';

export interface AnkiSyncManagerProps {
  className?: string;
  onStatusChange?: (status: AnkiConnectionStatus) => void;
}

export const AnkiSyncManager: React.FC<AnkiSyncManagerProps> = ({
  className = '',
  onStatusChange,
}) => {
  const [syncStatus, setSyncStatus] = useState<AnkiSyncStatus>(ankiSyncService.getStatus());
  const [showDeckList, setShowDeckList] = useState<boolean>(false);
  const [recentSyncMessage, setRecentSyncMessage] = useState<string | null>(null);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customDeckInput, setCustomDeckInput] = useState<string>('');
  const [deckSearchQuery, setDeckSearchQuery] = useState<string>('');
  const [dryRunReport, setDryRunReport] = useState<AnkiDryRunReport | null>(null);
  const [isVerifyingDryRun, setIsVerifyingDryRun] = useState<boolean>(false);

  // Subscribe to AnkiSyncService updates
  useEffect(() => {
    const unsubscribe = ankiSyncService.subscribe((status) => {
      setSyncStatus(status);
      const conn: AnkiConnectionStatus = status.isChecking
        ? 'checking'
        : status.isConnected
        ? 'connected'
        : 'disconnected';
      onStatusChange?.(conn);
    });

    // Initial check on mount only if auto-sync is explicitly opted-in
    if (ankiSyncService.config.autoSyncEnabled) {
      ankiSyncService.checkConnection();
    }
    ankiSyncService.refreshCounts();

    return () => {
      unsubscribe();
    };
  }, [onStatusChange]);

  const handleTestConnection = useCallback(async () => {
    await ankiSyncService.checkConnection();
    await ankiSyncService.refreshCounts();
  }, []);

  const handleDryRunVerify = useCallback(async () => {
    setIsVerifyingDryRun(true);
    try {
      const report = await ankiSyncService.verifyAnkiDryRun();
      setDryRunReport(report);
    } finally {
      setIsVerifyingDryRun(false);
    }
  }, []);

  const handleSyncNow = useCallback(async () => {
    setRecentSyncMessage(null);
    const result = await ankiSyncService.syncNow();
    if (result.success) {
      if (result.syncedCount > 0) {
        setRecentSyncMessage(`✓ ကတ် ${result.syncedCount} ခုကို Anki Desktop သို့ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ။`);
      } else {
        setRecentSyncMessage('✓ အသစ်ထည့်သွင်းရန် ကတ်မရှိပါ (ကတ်အားလုံး Sync လုပ်ပြီးဖြစ်ပါသည်)။');
      }
    }
  }, []);

  const handleToggleAutoSync = useCallback(() => {
    ankiSyncService.toggleAutoSync();
  }, []);

  const handleSelectDeck = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__CUSTOM__') {
      setIsCustomMode(true);
      setCustomDeckInput(syncStatus.targetDeck || DEFAULT_ANKI_TARGET_DECK);
    } else if (val) {
      ankiSyncService.setTargetDeck(val);
      setIsCustomMode(false);
      setRecentSyncMessage(`✓ အသုံးပြုမည့် Deck အဖြစ် "${val}" ကို သတ်မှတ်လိုက်ပါပြီ။`);
    }
  }, [syncStatus.targetDeck]);

  const handleSaveCustomDeck = useCallback(() => {
    const trimmed = customDeckInput.trim();
    if (trimmed) {
      ankiSyncService.setTargetDeck(trimmed);
      setIsCustomMode(false);
      setRecentSyncMessage(`✓ အသုံးပြုမည့် Deck အဖြစ် "${trimmed}" ကို သတ်မှတ်လိုက်ပါပြီ။`);
    }
  }, [customDeckInput]);

  const handleCancelCustomMode = useCallback(() => {
    setIsCustomMode(false);
    setCustomDeckInput('');
  }, []);

  const filteredDecks = useMemo(() => {
    const base = syncStatus.availableDecks;
    if (!deckSearchQuery.trim()) return base;
    const q = deckSearchQuery.toLowerCase();
    return base.filter((d) => d.toLowerCase().includes(q));
  }, [syncStatus.availableDecks, deckSearchQuery]);

  const connectionStatus: AnkiConnectionStatus = syncStatus.isChecking
    ? 'checking'
    : syncStatus.isConnected
    ? 'connected'
    : 'disconnected';

  // Card style based on status
  const cardTheme = {
    connected: {
      border: 'border-[var(--tone-emerald-border)]',
      glow: 'shadow-xs',
      bg: 'bg-[var(--tone-emerald-bg)]',
      indicator: 'bg-success',
    },
    disconnected: {
      border: 'border-border',
      glow: 'shadow-xs',
      bg: 'bg-card',
      indicator: 'bg-destructive',
    },
    checking: {
      border: 'border-[var(--tone-amber-border)]',
      glow: 'shadow-xs',
      bg: 'bg-[var(--tone-amber-bg)]',
      indicator: 'bg-warning',
    },
  }[connectionStatus];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border ${cardTheme.border} ${cardTheme.bg} ${cardTheme.glow} p-4 sm:p-5 transition-all duration-300 ${className}`}
    >
      {/* Remote HTTPS / Vercel Mixed-Content Guard Banner */}
      {isRemoteHttpsContext() && (
        <div
          data-testid="anki-remote-origin-warning"
          className="mb-3 p-3 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs text-foreground flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0 mt-0.5" />
          <div className="space-y-0.5 font-myanmar leading-[1.68] py-0.5">
            <p className="font-semibold text-[var(--tone-amber-fg)]">
              HTTPS Production Origin မှ Local AnkiConnect (localhost:8765) သို့ တိုက်ရိုက် ချိတ်ဆက်မရပါ
            </p>
            <p className="text-[11px] text-muted-foreground">
              Browser security မူဝါဒအရ Anki Desktop နှင့် တိုက်ရိုက် sync လုပ်လိုပါက local server (<code className="font-mono text-foreground">http://localhost:3000</code>) မှ ဖွင့်၍ သုံးပါ။
            </p>
          </div>
        </div>
      )}

      {/* Header Row: Title, Port Badge & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <Radio className="w-4 h-4 text-primary" />
            <h3 className="text-xs sm:text-sm font-bold text-foreground tracking-wide">
              Anki Desktop Live Bridge & Auto-Sync
            </h3>
            <StatusBadge tone="neutral" size="xs" className="font-mono">
              http://localhost:8765
            </StatusBadge>
          </div>
          <p className="text-[11px] text-muted-foreground font-myanmar py-0.5">
            AnkiConnect REST API အခြေအနေ၊ ကတ်များ Auto-Sync နှင့် Deck စီမံမှု
          </p>
        </div>

        {/* Action Buttons: Sync Now & Test Connection */}
        <div className="flex items-center space-x-2 self-start sm:self-auto shrink-0 flex-wrap gap-y-2">
          {/* Sync Now Button */}
          <Button
            type="button"
            variant={syncStatus.isConnected ? 'primary' : 'secondary'}
            size="sm"
            onClick={handleSyncNow}
            disabled={!syncStatus.isConnected || syncStatus.isSyncing}
            leftIcon={
              syncStatus.isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UploadCloud className="w-3.5 h-3.5" />
              )
            }
          >
            <span className="font-myanmar py-0.5">
              {syncStatus.isSyncing
                ? syncStatus.retryAttempt > 0
                  ? `ပြန်ကြိုးစားနေဆဲ (${syncStatus.retryAttempt}/${syncStatus.maxRetries})...`
                  : 'Sync လုပ်နေသည်...'
                : 'Sync Now (အခုပဲ တင်မည်)'}
            </span>
            {syncStatus.queueCount > 0 && !syncStatus.isSyncing && (
              <StatusBadge tone="indigo" size="xs" className="font-mono ml-1">
                {syncStatus.queueCount}
              </StatusBadge>
            )}
          </Button>

          {/* Retry Failed Queue Button */}
          {syncStatus.queueCount > 0 && !syncStatus.isSyncing && (
            <Button
              data-testid="anki-retry-failed-btn"
              type="button"
              variant="tint-amber"
              size="sm"
              onClick={handleSyncNow}
              disabled={!syncStatus.isConnected}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              <span className="font-mono">{`Retry Queued (${syncStatus.queueCount})`}</span>
            </Button>
          )}

          {/* Dry-Run Compatibility Verify Button */}
          <Button
            data-testid="anki-dryrun-verify-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleDryRunVerify}
            disabled={isVerifyingDryRun || syncStatus.isSyncing}
          >
            <span className="font-mono">{isVerifyingDryRun ? 'Verifying...' : 'Dry-Run Verify'}</span>
          </Button>

          {/* Test Connection Button */}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleTestConnection}
            disabled={syncStatus.isChecking || syncStatus.isSyncing}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  syncStatus.isChecking ? 'animate-spin text-warning' : ''
                }`}
              />
            }
          >
            <span className="font-myanmar py-0.5">စစ်ဆေးမည်</span>
          </Button>
        </div>
      </div>

      {/* Main Status Display Banner */}
      <div className="pt-3.5 space-y-3">
        <div className="flex items-start sm:items-center justify-between flex-wrap gap-2">
          {/* Status Label */}
          <div className="flex items-center space-x-2.5">
            <span className="relative flex h-3 w-3 shrink-0">
              {connectionStatus === 'connected' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              )}
              {connectionStatus === 'checking' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${cardTheme.indicator}`}
              ></span>
            </span>

            <div className="text-xs sm:text-sm font-bold font-myanmar py-0.5 leading-relaxed">
              {connectionStatus === 'connected' && (
                <span className="text-[var(--tone-emerald-fg)]">
                  🟢 Anki ချိတ်ဆက်ထားပါသည် (Connected)
                </span>
              )}
              {connectionStatus === 'disconnected' && (
                <span className="text-[var(--tone-rose-fg)]">
                  🔴 Anki Desktop ကို ဖွင့်ရန် လိုအပ်ပါသည် (Disconnected)
                </span>
              )}
              {connectionStatus === 'checking' && (
                <span className="text-[var(--tone-amber-fg)]">
                  🟡 Anki ချိတ်ဆက်မှုကို စစ်ဆေးနေပါသည်...
                </span>
              )}
            </div>
          </div>

          {/* Latency & Timestamp Badge */}
          {syncStatus.lastCheckedTime && (
            <div className="flex items-center space-x-2 text-[10px] text-muted-foreground font-mono">
              {syncStatus.latencyMs !== undefined && (
                <StatusBadge tone="neutral" size="xs" className="font-mono">
                  {syncStatus.latencyMs}ms
                </StatusBadge>
              )}
              <span>{new Date(syncStatus.lastCheckedTime).toLocaleTimeString()}</span>
            </div>
          )}
        </div>

        {/* Sync Metric Statistics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {/* Pending in Queue */}
          <div className="p-2.5 rounded-xl bg-card border border-border flex flex-col justify-between shadow-xs">
            <span className="text-[10px] text-muted-foreground font-myanmar py-0.5">တန်းစီဇယား (Queue)</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className={`text-base font-bold font-mono ${syncStatus.queueCount > 0 ? 'text-[var(--tone-amber-fg)]' : 'text-foreground'}`}>
                {syncStatus.queueCount}
              </span>
              <span className="text-[10px] text-muted-foreground font-myanmar">ကတ်</span>
            </div>
          </div>

          {/* Total Synced */}
          <div className="p-2.5 rounded-xl bg-card border border-border flex flex-col justify-between shadow-xs">
            <span className="text-[10px] text-muted-foreground font-myanmar py-0.5">Anki သို့ တင်ပြီး (Synced)</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-base font-bold font-mono text-[var(--tone-emerald-fg)]">
                {syncStatus.syncedCount}
              </span>
              <span className="text-[10px] text-muted-foreground font-myanmar">ကတ်</span>
            </div>
          </div>

          {/* Last Sync Time */}
          <div className="p-2.5 rounded-xl bg-card border border-border flex flex-col justify-between shadow-xs">
            <span className="text-[10px] text-muted-foreground font-myanmar py-0.5">နောက်ဆုံး Sync ချိန်</span>
            <span className="text-xs font-mono text-foreground mt-1 truncate">
              {syncStatus.lastSyncTime
                ? new Date(syncStatus.lastSyncTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'မရှိသေးပါ'}
            </span>
          </div>

          {/* Auto-Sync Toggle Status */}
          <button
            type="button"
            onClick={handleToggleAutoSync}
            className={`p-2.5 rounded-xl border flex flex-col justify-between text-left transition cursor-pointer shadow-xs ${
              syncStatus.autoSyncActive
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
                : 'bg-card border-border hover:bg-[var(--surface-subtle)]'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] text-muted-foreground font-myanmar">Auto-Sync</span>
              <Zap className={`w-3 h-3 ${syncStatus.autoSyncActive ? 'text-[var(--tone-emerald-fg)] animate-pulse' : 'text-muted-foreground'}`} />
            </div>
            <span className={`text-xs font-semibold mt-1 font-myanmar py-0.5 ${syncStatus.autoSyncActive ? 'text-[var(--tone-emerald-fg)]' : 'text-muted-foreground'}`}>
              {syncStatus.autoSyncActive ? 'ဖွင့်ထားသည် (Active)' : 'ပိတ်ထားသည်'}
            </span>
          </button>
        </div>

        {/* Target Deck (ရည်ရွယ်ရာ Deck) Selector Row */}
        <div className="p-3.5 rounded-xl bg-card border border-border space-y-2.5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <Layers className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-semibold text-foreground font-myanmar py-0.5">
                Target Deck (ရည်ရွယ်ရာ Deck):
              </span>
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                {syncStatus.targetDeck || DEFAULT_ANKI_TARGET_DECK}
              </StatusBadge>
            </div>

            {!isCustomMode ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setCustomDeckInput(syncStatus.targetDeck || DEFAULT_ANKI_TARGET_DECK);
                  setIsCustomMode(true);
                }}
                className="self-start sm:self-auto"
              >
                <span className="font-myanmar py-0.5">+ အမည်သစ် ရိုက်ထည့်မည်</span>
              </Button>
            ) : null}
          </div>

          {!isCustomMode ? (
            <div className="space-y-2">
              {/* If user has many decks (e.g. > 6), provide search filter */}
              {syncStatus.availableDecks.length > 6 && (
                <div className="relative">
                  <input
                    type="text"
                    aria-label="Search Anki decks"
                    value={deckSearchQuery}
                    onChange={(e) => setDeckSearchQuery(e.target.value)}
                    placeholder="Deck အမည် ရှာဖွေရန် (Search decks)..."
                    className="w-full bg-card border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary font-mono"
                  />
                  {deckSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDeckSearchQuery('')}
                      className="absolute right-2 top-1.5 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}

              {/* Deck Dropdown Selector */}
              <select
                value={syncStatus.targetDeck || DEFAULT_ANKI_TARGET_DECK}
                onChange={handleSelectDeck}
                aria-label="Target Anki Deck"
                className="w-full bg-card border border-border text-foreground text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer font-mono"
              >
                {/* Ensure current target deck is visible in options if not in filtered list */}
                {syncStatus.targetDeck && !filteredDecks.includes(syncStatus.targetDeck) && (
                  <option value={syncStatus.targetDeck}>
                    ★ {syncStatus.targetDeck} (Current Target)
                  </option>
                )}

                {/* Default fallback option if list empty */}
                {filteredDecks.length === 0 && !syncStatus.targetDeck && (
                  <option value={DEFAULT_ANKI_TARGET_DECK}>
                    {DEFAULT_ANKI_TARGET_DECK}
                  </option>
                )}

                {/* Render fetched / available decks */}
                {filteredDecks.map((deck) => (
                  <option key={deck} value={deck}>
                    {deck}
                  </option>
                ))}

                <option value="__CUSTOM__">
                  ✍️ Custom Deck Name... (စိတ်ကြိုက်အမည် ရိုက်ထည့်မည်)
                </option>
              </select>
            </div>
          ) : (
            /* Custom Deck Name Input Form */
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <input
                type="text"
                aria-label="Custom Anki deck name"
                value={customDeckInput}
                onChange={(e) => setCustomDeckInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveCustomDeck();
                  } else if (e.key === 'Escape') {
                    handleCancelCustomMode();
                  }
                }}
                placeholder="e.g. Japanese::N5 Bootcamp"
                autoFocus
                className="flex-1 bg-card border border-[var(--tone-indigo-border)] rounded-xl px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring font-mono shadow-2xs"
              />
              <div className="flex items-center space-x-1.5 shrink-0">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveCustomDeck}
                  disabled={!customDeckInput.trim()}
                >
                  <span className="font-myanmar py-0.5">အတည်ပြုမည် (Save)</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelCustomMode}
                >
                  <span className="font-myanmar py-0.5">မလုပ်တော့ပါ</span>
                </Button>
              </div>
            </div>
          )}

          {/* Active target deck confirmation text */}
          <div className="text-[11px] text-muted-foreground font-myanmar py-0.5 flex items-center space-x-1.5">
            <span className="text-[var(--tone-emerald-fg)] font-bold">✓</span>
            <span>
              Auto-Sync နှင့် Manual Sync ပြုလုပ်ချိန်တွင် ကတ်များကို <strong className="text-foreground font-mono">{syncStatus.targetDeck || DEFAULT_ANKI_TARGET_DECK}</strong> ထဲသို့ တိုက်ရိုက်ထည့်သွင်းပေးပါမည်။
            </span>
          </div>
        </div>

        {/* Sync Success Notification Banner */}
        <AnimatePresence>
          {recentSyncMessage && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="p-2.5 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-myanmar py-0.5 flex items-center space-x-2 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{recentSyncMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Retry / Error Banner with Exponential Backoff Indicator */}
        <AnimatePresence>
          {syncStatus.error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="p-2.5 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] text-xs font-mono flex items-start space-x-2 shadow-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="break-words leading-relaxed">{syncStatus.error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Connected View: Deck Count & Expandable Deck List */}
        {connectionStatus === 'connected' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] space-y-2 text-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[var(--tone-emerald-fg)]">
                <Layers className="w-4 h-4" />
                <span className="font-myanmar py-0.5 font-medium">
                  ရရှိနိုင်သော Deck အရေအတွက် (Available Decks):
                </span>
                <span className="font-mono font-bold text-sm">
                  {syncStatus.availableDecks.length}
                </span>
                <span className="text-muted-foreground font-myanmar">ခု</span>
              </div>

              {syncStatus.availableDecks.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowDeckList((prev) => !prev)}
                  rightIcon={showDeckList ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                >
                  <span className="font-myanmar py-0.5">{showDeckList ? 'ဝှက်မည်' : 'အသေးစိတ် ကြည့်မည်'}</span>
                </Button>
              )}
            </div>

            {/* Expandable Deck Names Pill List */}
            <AnimatePresence>
              {showDeckList && syncStatus.availableDecks.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="pt-2 border-t border-border flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1"
                >
                  {syncStatus.availableDecks.map((deck) => (
                    <StatusBadge key={deck} tone="neutral" size="xs" className="font-mono">
                      {deck}
                    </StatusBadge>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Dry-Run Payload & Model Field Compatibility Preview */}
        {dryRunReport && (
          <div
            data-testid="anki-dryrun-preview"
            className="p-3 rounded-xl bg-card border border-border space-y-2 text-xs"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-bold text-foreground">
                Anki Dry-Run Preview ({dryRunReport.targetDeck})
              </span>
              <StatusBadge
                tone={
                  dryRunReport.connected && dryRunReport.missingFields.length === 0
                    ? 'emerald'
                    : 'amber'
                }
                size="xs"
                className="font-mono"
              >
                {dryRunReport.connected
                  ? `Deck: ${dryRunReport.deckExists ? 'OK' : 'Will Auto-Create'} · Model: ${
                      dryRunReport.modelExists ? 'OK' : 'Missing'
                    }`
                  : 'Offline / Unreachable'}
              </StatusBadge>
            </div>
            {dryRunReport.error && (
              <p className="text-[11px] text-[var(--tone-rose-fg)] font-mono">
                {dryRunReport.error}
              </p>
            )}
            {dryRunReport.missingFields.length > 0 && dryRunReport.connected && (
              <p className="text-[11px] text-[var(--tone-amber-fg)] font-mono">
                Missing Note Fields for &ldquo;{dryRunReport.targetModel}&rdquo;:{' '}
                {dryRunReport.missingFields.join(', ')}
              </p>
            )}
            {dryRunReport.previewPayloads.length > 0 ? (
              <div className="space-y-1">
                {dryRunReport.previewPayloads.map((p) => (
                  <div
                    key={p.cardId}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-border flex items-center justify-between text-[11px] font-mono"
                  >
                    <span className="truncate font-japanese">{p.prompt}</span>
                    <span className="text-muted-foreground shrink-0 ml-2">
                      Front:{p.hasFront ? '✓' : '✗'} Back:{p.hasBack ? '✓' : '✗'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground font-mono">
                No SRS cards queued locally to preview yet.
              </p>
            )}
          </div>
        )}

        {/* Disconnected View: Troubleshooting Instructions */}
        {connectionStatus === 'disconnected' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3.5 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] space-y-2 text-xs"
          >
            <div className="flex items-center space-x-2 text-[var(--tone-rose-fg)] font-medium">
              <Laptop className="w-4 h-4 shrink-0" />
              <span className="font-myanmar py-0.5">ချိတ်ဆက်နိုင်ရန် အောက်ပါအချက်များကို စစ်ဆေးပါ:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-foreground font-myanmar pl-1 text-[11px] leading-relaxed">
              {isRemoteHttpsContext() && (
                <li className="text-[var(--tone-rose-fg)] font-medium">
                  Vercel HTTPS site မှ သင့် PC ပေါ်ရှိ <code className="font-mono bg-card border border-[var(--tone-rose-border)] px-1 py-0.5 rounded">http://localhost:8765</code> သို့ တိုက်ရိုက် ချိတ်ဆက်၍ မရနိုင်ပါ — local app (<code className="font-mono bg-card border border-[var(--tone-rose-border)] px-1 py-0.5 rounded">http://localhost:3000</code>) မှသာ ချိတ်ဆက်အသုံးပြုနိုင်ပါမည်။
                </li>
              )}
              <li>သင့် Laptop/PC တွင် <strong>Anki Desktop</strong> ကို ဖွင့်ထားပါ။</li>
              <li>
                Anki Desktop တွင် <strong>AnkiConnect Add-on</strong> (Code: <code className="font-mono text-[var(--tone-rose-fg)] bg-card border border-[var(--tone-rose-border)] px-1 py-0.5 rounded">2055492159</code>) ထည့်သွင်းထားရပါမည်။
              </li>
              <li>
                Local Port <code className="font-mono text-foreground bg-card border border-border px-1 py-0.5 rounded">8765</code> (<code className="font-mono">http://localhost:8765</code>) ပွင့်နေပြီး AnkiConnect Config (<code className="font-mono">webCorsOriginList</code>) တွင် <code className="font-mono">"http://localhost:3000"</code> (သို့မဟုတ် <code className="font-mono">"*"</code>) ထည့်ထားကြောင်း စစ်ဆေးပါ။
              </li>
            </ul>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
