import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { UserProfile } from '../../../domain/models/types';
import { ToastTone } from '../../context/UIFeedbackContext';
import {
  DEFAULT_NOTEBOOKLM_LABEL,
  DEFAULT_NOTEBOOKLM_URL,
  NOTEBOOKLM_MODES,
  NotebookLmAudioMode,
  NotebookLmSlot,
  NotebookLmSyncConfig,
  addNotebookLmSlot,
  buildNotebookLmAudioPrompt,
  formatRollingHubMarkdown,
  getNotebookLmDisplayLabel,
  getNotebookLmUrl,
  isValidNotebookLmUrl,
  isValidWebhookUrl,
  loadNotebookLmSlots,
  loadNotebookLmSyncConfig,
  removeNotebookLmSlot,
  resetNotebookLmUrl,
  saveNotebookLmSyncConfig,
  saveNotebookLmUrl,
  syncLessonToOneNotebookHub,
} from '../../../services/notebooklm-bridge';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';

export interface SettingsNotebookLmSectionProps {
  profileLevel: UserProfile['level'];
  currentLessonId?: string;
  onNotify?: (message: string, tone: ToastTone, durationMs?: number) => void;
}

export const SettingsNotebookLmSection: React.FC<SettingsNotebookLmSectionProps> = ({
  profileLevel,
  currentLessonId,
  onNotify,
}) => {
  const [notebookLmUrlInput, setNotebookLmUrlInput] = useState<string>(() => getNotebookLmUrl());
  const [notebookLmError, setNotebookLmError] = useState<string | null>(null);
  const [notebookLmSlots, setNotebookLmSlots] = useState<NotebookLmSlot[]>(() => loadNotebookLmSlots());
  const [newSlotLabel, setNewSlotLabel] = useState<string>('');
  const [newSlotUrl, setNewSlotUrl] = useState<string>('');

  const handleAddNotebookLmSlot = () => {
    const label = newSlotLabel.trim();
    const url = newSlotUrl.trim();
    if (!label) {
      onNotify?.('Notebook Slot နာမည်ကို ထည့်ပေးပါ (ဥပမာ JLPT N2 Master)။', 'warning');
      return;
    }
    const next = addNotebookLmSlot(label, url);
    if (!next) {
      onNotify?.('HTTPS NotebookLM သို့မဟုတ် Gemini Notebook URL မှန်ကန်စွာ ထည့်ပါ။', 'warning');
      return;
    }
    setNotebookLmSlots(next);
    setNewSlotLabel('');
    setNewSlotUrl('');
    onNotify?.(`"${label}" slot ကို ထည့်ပြီးပါပြီ။`, 'success');
  };

  const handleActivateNotebookLmSlot = (slot: NotebookLmSlot) => {
    const saved = saveNotebookLmUrl(slot.url);
    setNotebookLmUrlInput(saved);
    setNotebookLmError(null);
    onNotify?.(`Active NotebookLM ကို "${slot.label}" သို့ ပြောင်းပြီးပါပြီ။`, 'success');
  };

  const handleDeleteNotebookLmSlot = (slotId: string) => {
    const next = removeNotebookLmSlot(slotId);
    setNotebookLmSlots(next);
    setNotebookLmUrlInput(getNotebookLmUrl());
    onNotify?.('Custom NotebookLM slot ကို ဖျက်ပြီးပါပြီ။', 'info');
  };

  const [notebookLmSync, setNotebookLmSync] = useState<NotebookLmSyncConfig>(() =>
    loadNotebookLmSyncConfig()
  );
  const [webhookInput, setWebhookInput] = useState<string>(
    () => loadNotebookLmSyncConfig().syncWebhookUrl
  );
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState<string>(
    () => loadNotebookLmSyncConfig().syncToken || ''
  );
  const [isSyncingNotebookLm, setIsSyncingNotebookLm] = useState<boolean>(false);

  const handleSaveNotebookLmSync = () => {
    const trimmedUrl = webhookInput.trim();
    if (trimmedUrl && !isValidWebhookUrl(trimmedUrl)) {
      const msg =
        'HTTPS https://script.google.com/... သို့မဟုတ် https://*.n8n.cloud/... Webhook URL သာ လက်ခံပါသည်။';
      setWebhookError(msg);
      onNotify?.(msg, 'warning', 5000);
      return;
    }
    const saved = saveNotebookLmSyncConfig({
      enabled: notebookLmSync.enabled,
      syncWebhookUrl: trimmedUrl,
      syncToken: tokenInput.trim(),
      defaultMode: notebookLmSync.defaultMode,
    });
    setNotebookLmSync(saved);
    setWebhookInput(saved.syncWebhookUrl);
    setWebhookError(null);
    onNotify?.('NotebookLM Auto-Sync ဆက်တင်ကို သိမ်းဆည်းပြီးပါပြီ။', 'success');
  };

  const handleSyncLatestNotebookLm = async () => {
    const trimmedUrl = webhookInput.trim();
    if (!trimmedUrl || !isValidWebhookUrl(trimmedUrl)) {
      const msg = 'အရင်ဆုံး မှန်ကန်သော HTTPS Webhook URL (script.google.com သို့မဟုတ် *.n8n.cloud) ကို ဖြည့်သွင်းပါ။';
      setWebhookError(msg);
      onNotify?.(msg, 'warning', 5000);
      return;
    }
    const cfg = saveNotebookLmSyncConfig({
      enabled: notebookLmSync.enabled,
      syncWebhookUrl: trimmedUrl,
      syncToken: tokenInput.trim(),
      defaultMode: notebookLmSync.defaultMode,
    });
    setNotebookLmSync(cfg);
    setWebhookError(null);
    setIsSyncingNotebookLm(true);
    try {
      let payload = cfg.pendingSnapshot || null;
      if (!payload) {
        if (cfg.rollingHistory.length > 0) {
          const latest = cfg.rollingHistory[0];
          payload = {
            ...(cfg.syncToken ? { secretToken: cfg.syncToken } : {}),
            title: latest.title,
            notebookMode: cfg.defaultMode,
            lessonMarkdown: formatRollingHubMarkdown(cfg.rollingHistory),
            audioPrompt: buildNotebookLmAudioPrompt(latest.title, latest.level, cfg.defaultMode),
            updatedAt: new Date().toISOString(),
          };
        } else {
          onNotify?.(
            'Sync လုပ်ရန် lesson မရှိသေးပါ — အရင်ဆုံး သင်ခန်းစာတစ်ခု ဖွင့်ပြီး Sync Now နှိပ်ပါ။',
            'info'
          );
          return;
        }
      }
      await syncLessonToOneNotebookHub(payload, cfg, {
        onNotify: (msg, tone) => onNotify?.(msg, tone),
      });
      setNotebookLmSync(loadNotebookLmSyncConfig());
    } finally {
      setIsSyncingNotebookLm(false);
    }
  };

  const handleCopySettingsNotebookLmPrompt = async () => {
    const latest = notebookLmSync.rollingHistory[0];
    const prompt = buildNotebookLmAudioPrompt(
      latest?.title || currentLessonId || `${profileLevel} Lesson`,
      latest?.level || profileLevel,
      notebookLmSync.defaultMode
    );
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        onNotify?.('6-Control Audio Prompt ကို ကူးယူပြီးပါပြီ။', 'success');
        return;
      }
    } catch {
      // Fallback toast below
    }
    onNotify?.('Clipboard အလိုအလျောက် ကူးမရပါ — Lesson ထဲက NotebookLM Modal မှ Manual ကူးယူပါ။', 'warning');
  };

  const handleSaveNotebookLmUrl = () => {
    const trimmed = notebookLmUrlInput.trim();
    if (!trimmed) {
      const def = resetNotebookLmUrl();
      setNotebookLmUrlInput(def);
      setNotebookLmError(null);
      onNotify?.(`Default NotebookLM (${DEFAULT_NOTEBOOKLM_LABEL}) သို့ ပြန်သတ်မှတ်ပြီးပါပြီ။`, 'success');
      return;
    }
    if (!isValidNotebookLmUrl(trimmed)) {
      const msg =
        'HTTPS https://notebooklm.google.com/... သို့မဟုတ် https://gemini.google.com/notebook/... URL သာ လက်ခံပါသည်။';
      setNotebookLmError(msg);
      onNotify?.(msg, 'warning', 5000);
      return;
    }
    const saved = saveNotebookLmUrl(trimmed);
    setNotebookLmUrlInput(saved);
    setNotebookLmError(null);
    onNotify?.(`NotebookLM URL ကို သိမ်းဆည်းပြီးပါပြီ (${getNotebookLmDisplayLabel(saved)})။`, 'success');
  };

  const handleResetNotebookLmUrl = () => {
    const def = resetNotebookLmUrl();
    setNotebookLmUrlInput(def);
    setNotebookLmError(null);
    onNotify?.(`Default NotebookLM (${DEFAULT_NOTEBOOKLM_LABEL}) သို့ ပြန်သတ်မှတ်ပြီးပါပြီ။`, 'success');
  };

  return (
    <PaperCard className="space-y-4">
      <SectionHeader
        title="NotebookLM Bridge"
        titleAs="h2"
        subtitle="Lesson Source (.md) နှင့် 6-Control Audio Prompt ကို ဖွင့်မည့် Google NotebookLM Link ကို သတ်မှတ်ပါ"
        icon={<BookOpen className="w-5 h-5 text-primary" />}
      />

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="settings-notebooklm-url"
            className="text-xs font-medium text-foreground"
          >
            Target Notebook URL
          </label>
          <span className="text-[11px] font-mono text-[var(--tone-indigo-fg)] bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] px-2 py-0.5 rounded-full">
            {getNotebookLmDisplayLabel(notebookLmUrlInput)}
          </span>
        </div>

        <input
          id="settings-notebooklm-url"
          data-testid="notebooklm-url-input"
          type="url"
          value={notebookLmUrlInput}
          onChange={(e) => {
            setNotebookLmUrlInput(e.target.value);
            if (notebookLmError) setNotebookLmError(null);
          }}
          placeholder={DEFAULT_NOTEBOOKLM_URL}
          className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
        />

        {notebookLmError && (
          <p className="text-[11px] text-[var(--tone-rose-fg)] font-myanmar leading-[1.68] py-0.5">
            {notebookLmError}
          </p>
        )}

        <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
          Default: <span className="font-mono text-foreground">{DEFAULT_NOTEBOOKLM_LABEL}</span> •
          ခွင့်ပြုသော URL မှာ <span className="font-mono">https://notebooklm.google.com/...</span> သို့မဟုတ်{' '}
          <span className="font-mono">https://gemini.google.com/notebook/...</span> ဖြစ်ရပါမည်။
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            type="button"
            variant="primary"
            size="sm"
            data-testid="notebooklm-url-save-btn"
            onClick={handleSaveNotebookLmUrl}
          >
            Save URL
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="notebooklm-url-reset-btn"
            onClick={handleResetNotebookLmUrl}
          >
            Reset Default
          </Button>
        </div>

        {/* Multi-Notebook Quick Slots */}
        <div className="pt-3 border-t border-border/70 space-y-2">
          <div className="text-[11px] font-semibold text-foreground font-mono uppercase tracking-wider">
            Saved Notebook Slots ({notebookLmSlots.length})
          </div>
          <div className="space-y-1.5">
            {notebookLmSlots.map((slot) => {
              const isActive = slot.url === notebookLmUrlInput;
              return (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-[var(--surface-subtle)] px-2.5 py-1.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-foreground truncate">{slot.label}</div>
                    <div className="text-[10px] font-mono text-muted-foreground truncate">{slot.url}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant={isActive ? 'tint-emerald' : 'secondary'}
                      size="xs"
                      onClick={() => handleActivateNotebookLmSlot(slot)}
                    >
                      {isActive ? 'Active' : 'Use'}
                    </Button>
                    {slot.id !== 'tak-book' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => handleDeleteNotebookLmSlot(slot.id)}
                        aria-label={`Remove ${slot.label}`}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <input
              type="text"
              data-testid="notebooklm-slot-label-input"
              aria-label="New NotebookLM slot label"
              value={newSlotLabel}
              onChange={(e) => setNewSlotLabel(e.target.value)}
              placeholder="Slot label (e.g. N2 Master)"
              className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
            />
            <input
              type="url"
              data-testid="notebooklm-slot-url-input"
              aria-label="New NotebookLM slot URL"
              value={newSlotUrl}
              onChange={(e) => setNewSlotUrl(e.target.value)}
              placeholder="https://notebooklm.google.com/notebook/..."
              className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-2.5 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
            />
            <Button
              type="button"
              variant="secondary"
              size="xs"
              data-testid="notebooklm-slot-add-btn"
              onClick={handleAddNotebookLmSlot}
            >
              + Add Slot
            </Button>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5">
              Auto-Update Drive Doc on Lesson Complete
            </div>
            <div className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              Google Sign In ဝင်ထားပါက သင်ခန်းစာ ပြီးဆုံးတိုင်း Active Lesson Hub Google Doc ကို အလိုအလျောက် Update လုပ်ပေးမည် (Apps Script မလို)
            </div>
          </div>
          <button
            type="button"
            role="switch"
            data-testid="notebooklm-drive-autosync-toggle"
            aria-checked={Boolean(notebookLmSync.autoDriveSyncOnComplete)}
            aria-label="Toggle Direct Google Drive Doc Auto-Update"
            onClick={() =>
              setNotebookLmSync((prev) => {
                const next = {
                  ...prev,
                  autoDriveSyncOnComplete: !prev.autoDriveSyncOnComplete,
                };
                saveNotebookLmSyncConfig({
                  autoDriveSyncOnComplete: next.autoDriveSyncOnComplete,
                });
                return next;
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              notebookLmSync.autoDriveSyncOnComplete ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                notebookLmSync.autoDriveSyncOnComplete ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5">
              Auto-Sync to Single Google Doc Hub (Webhook)
            </div>
            <div className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              Stage 9 သို့မဟုတ် Stage 15 ပြီးတိုင်း နောက်ဆုံး သင်ခန်းစာ ၅ ခုကို Background Sync လုပ်ပေးမည်
            </div>
          </div>
          <button
            type="button"
            role="switch"
            data-testid="notebooklm-autosync-toggle"
            aria-checked={notebookLmSync.enabled}
            aria-label="Toggle NotebookLM Auto-Sync"
            onClick={() =>
              setNotebookLmSync((prev) => {
                const next = { ...prev, enabled: !prev.enabled };
                saveNotebookLmSyncConfig({ enabled: next.enabled });
                return next;
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              notebookLmSync.enabled ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                notebookLmSync.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-notebooklm-webhook"
            className="text-xs font-medium text-foreground block"
          >
            Sync Webhook URL (Apps Script / n8n)
          </label>
          <input
            id="settings-notebooklm-webhook"
            data-testid="notebooklm-webhook-input"
            type="url"
            value={webhookInput}
            onChange={(e) => {
              setWebhookInput(e.target.value);
              if (webhookError) setWebhookError(null);
            }}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
          />
          {webhookError && (
            <p className="text-[11px] text-[var(--tone-rose-fg)] font-myanmar leading-[1.68] py-0.5 break-words">
              {webhookError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="settings-notebooklm-token"
              className="text-xs font-medium text-foreground block"
            >
              Optional Secret Token
            </label>
            <input
              id="settings-notebooklm-token"
              data-testid="notebooklm-token-input"
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Optional webhook passphrase"
              className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            />
            <p className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              မှတ်ချက် — ဤ token ကို browser <span className="font-mono">localStorage</span> တွင်သာ သိမ်းသဖြင့် ကိုယ်ပိုင် low-stakes webhook အတွက်သာ သုံးပါ။
            </p>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="settings-notebooklm-mode"
              className="text-xs font-medium text-foreground block"
            >
              Default Audio Mode
            </label>
            <select
              id="settings-notebooklm-mode"
              data-testid="notebooklm-default-mode-select"
              value={notebookLmSync.defaultMode}
              onChange={(e) => {
                const nextMode = e.target.value as NotebookLmAudioMode;
                setNotebookLmSync((prev) => ({ ...prev, defaultMode: nextMode }));
                saveNotebookLmSyncConfig({ defaultMode: nextMode });
              }}
              className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              {NOTEBOOKLM_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.duration})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              Rolling History: {notebookLmSync.rollingHistory.length}/5 lessons
              {notebookLmSync.lastSyncedAt ? ` • Last: ${notebookLmSync.lastSyncedAt.slice(0, 10)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            type="button"
            variant="primary"
            size="sm"
            data-testid="notebooklm-sync-save-btn"
            onClick={handleSaveNotebookLmSync}
          >
            Save Sync
          </Button>
          <Button
            type="button"
            variant="tint-indigo"
            size="sm"
            data-testid="notebooklm-settings-sync-btn"
            loading={isSyncingNotebookLm}
            onClick={handleSyncLatestNotebookLm}
          >
            Sync Latest Now
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="notebooklm-settings-copy-prompt-btn"
            onClick={handleCopySettingsNotebookLmPrompt}
          >
            Copy Prompt
          </Button>
        </div>
      </div>
    </PaperCard>
  );
};
