import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  Headphones,
  AlertTriangle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { LessonPack } from '../../domain/models/types';
import { isGoogleConnected } from '../../integrations/auth/firebase-auth';
import { GoogleDriveService } from '../../integrations/drive/google-drive-service';
import {
  NOTEBOOKLM_MODES,
  NOTEBOOKLM_OCR_GUARDRAIL_MY,
  NotebookLmAudioMode,
  NotebookLmCustomSource,
  NotebookLmMissedItem,
  NotebookLmSlot,
  buildAutoFocusNote,
  buildLessonSyncPayload,
  buildNotebookLmAudioPrompt,
  buildNotebookLmSourceMarkdown,
  formatRollingHubMarkdown,
  getNotebookLmDisplayLabel,
  getNotebookLmFilename,
  getNotebookLmUrl,
  isValidWebhookUrl,
  loadNotebookLmSlots,
  loadNotebookLmSyncConfig,
  saveNotebookLmSyncConfig,
  syncLessonToOneNotebookHub,
} from '../../services/notebooklm-bridge';
import { getWeakestItems, loadWeaknessStore } from '../../services/learning-loop';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

const DRIVE_HUB_DOC_URL_KEY = 'google_drive_notebooklm_hub_doc_url';

export interface NotebookLmBridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  pack?: LessonPack;
  missedItems?: NotebookLmMissedItem[];
  customSource?: NotebookLmCustomSource;
}

export const NotebookLmBridgeModal: React.FC<NotebookLmBridgeModalProps> = ({
  isOpen,
  onClose,
  pack,
  missedItems = [],
  customSource,
}) => {
  const feedback = useUIFeedbackOptional();
  const [mode, setMode] = useState<NotebookLmAudioMode>(customSource?.defaultMode || 'deep');
  const [focusNote, setFocusNote] = useState<string>(customSource?.defaultFocusNote || '');
  const [slots, setSlots] = useState<NotebookLmSlot[]>(() => loadNotebookLmSlots());
  const [targetUrl, setTargetUrl] = useState<string>(() => getNotebookLmUrl());
  const [copiedAction, setCopiedAction] = useState<'source' | 'prompt' | null>(null);
  const [manualCopyKind, setManualCopyKind] = useState<'source' | 'prompt' | null>(null);
  const [syncWebhookConfigured, setSyncWebhookConfigured] = useState<boolean>(() =>
    isValidWebhookUrl(loadNotebookLmSyncConfig().syncWebhookUrl)
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isDriveConnected, setIsDriveConnected] = useState<boolean>(() => isGoogleConnected());
  const [isSavingDriveDoc, setIsSavingDriveDoc] = useState<boolean>(false);
  const [driveDocUrl, setDriveDocUrl] = useState<string | null>(() => {
    if (typeof localStorage === 'undefined') return null;
    try {
      return localStorage.getItem(DRIVE_HUB_DOC_URL_KEY);
    } catch {
      return null;
    }
  });

  const effectiveTitle = customSource?.title || pack?.title || 'Study Session';
  const effectiveLevel = customSource?.level || pack?.level || 'N2';
  const effectiveFilename = customSource?.filename || (pack ? getNotebookLmFilename(pack) : 'notebooklm-study.md');

  useEffect(() => {
    if (isOpen) {
      setSlots(loadNotebookLmSlots());
      setTargetUrl(getNotebookLmUrl());
      const cfg = loadNotebookLmSyncConfig();
      setMode(customSource?.defaultMode || cfg.defaultMode);
      setFocusNote(customSource?.defaultFocusNote || '');
      setSyncWebhookConfigured(isValidWebhookUrl(cfg.syncWebhookUrl));
      setIsDriveConnected(isGoogleConnected());
      if (typeof localStorage !== 'undefined') {
        try {
          setDriveDocUrl(localStorage.getItem(DRIVE_HUB_DOC_URL_KEY));
        } catch {
          // ignore
        }
      }
      setCopiedAction(null);
      setManualCopyKind(null);
    }
  }, [isOpen, customSource?.defaultMode, customSource?.defaultFocusNote]);

  useEffect(() => {
    if (!copiedAction) return;
    const timer = window.setTimeout(() => setCopiedAction(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedAction]);

  const notebookLabel = useMemo(() => {
    const matched = slots.find((s) => s.url === targetUrl);
    return matched ? matched.label : getNotebookLmDisplayLabel(targetUrl);
  }, [slots, targetUrl]);

  const sourceMarkdown = useMemo(
    () =>
      customSource
        ? customSource.markdown
        : pack
          ? buildNotebookLmSourceMarkdown(pack, missedItems)
          : '',
    [customSource, pack, missedItems]
  );

  const audioPrompt = useMemo(
    () => buildNotebookLmAudioPrompt(effectiveTitle, effectiveLevel, mode, focusNote),
    [effectiveTitle, effectiveLevel, mode, focusNote]
  );

  const handleAutoFillWeakSpots = () => {
    const weak = getWeakestItems(loadWeaknessStore(), 4).map((w) => ({
      label: w.label,
      section: w.section,
      wrongCount: w.wrongCount,
    }));
    const note = buildAutoFocusNote(weak, effectiveTitle);
    setFocusNote(note);
    feedback?.showToast(
      weak.length > 0
        ? `အားနည်းချက် ${weak.length} ခုကို Focus Note ထဲသို့ ဖြည့်သွင်းပြီးပါပြီ။`
        : 'Weakness record မရှိသေးသဖြင့် default study focus ဖြည့်ပေးထားပါသည်။',
      'info'
    );
  };

  const copyWithFallback = async (
    text: string,
    kind: 'source' | 'prompt',
    successMessage: string
  ) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedAction(kind);
        setManualCopyKind(null);
        feedback?.showToast(successMessage, 'success');
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      setManualCopyKind(kind);
      feedback?.showToast(
        'Clipboard အလိုအလျောက် ကူးမရပါ — အောက်က စာကွက်ထဲမှ Manual ကူးယူနိုင်ပါသည်။',
        'warning',
        5000
      );
    }
  };

  const handleCopySource = () => {
    void copyWithFallback(
      sourceMarkdown,
      'source',
      'Source Markdown ကို ကူးယူပြီးပါပြီ — NotebookLM တွင် Paste သို့မဟုတ် Source ထည့်နိုင်ပါသည်။'
    );
  };

  const handleCopyPrompt = () => {
    void copyWithFallback(
      audioPrompt,
      'prompt',
      '6-Control Audio Prompt ကို ကူးယူပြီးပါပြီ — Audio Overview Custom Prompt တွင် Paste လုပ်ပါ။'
    );
  };

  const handleDownloadMarkdown = () => {
    try {
      const filename = effectiveFilename;
      const blob = new Blob([sourceMarkdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      feedback?.showToast(`${filename} ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။`, 'success');
    } catch {
      setManualCopyKind('source');
      feedback?.showToast('ဖိုင်ဒေါင်းလုဒ် မအောင်မြင်ပါ — Source ကို Copy ကူးယူသုံးနိုင်ပါသည်။', 'warning');
    }
  };

  const handleOpenNotebookLm = () => {
    if (!targetUrl) {
      feedback?.showToast(
        'Settings → Cloud & Sync တွင် သင်၏ NotebookLM URL ကို အရင်ဆုံး ထည့်သွင်းသိမ်းဆည်းပါ။',
        'info',
        4500
      );
      return;
    }
    if (typeof window !== 'undefined') {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSaveToDriveDoc = async () => {
    const connected = isGoogleConnected();
    setIsDriveConnected(connected);
    if (!connected) {
      feedback?.showToast(
        'Settings → Cloud & Sync တွင် Google Sign In အရင်လုပ်ပြီး Drive Doc တိုက်ရိုက်သိမ်းနိုင်ပါသည်။',
        'info',
        5500
      );
      return;
    }

    setIsSavingDriveDoc(true);
    try {
      const cfg = loadNotebookLmSyncConfig();
      let hubText = '';
      let updatedHistory = cfg.rollingHistory;

      if (pack) {
        const built = buildLessonSyncPayload(pack, cfg, {
          mode,
          focusNote,
          missedItems,
        });
        updatedHistory = built.updatedHistory;
        hubText = `${built.payload.lessonMarkdown}\n\n---\n\n## Audio Overview Prompt (${mode})\n\n${built.payload.audioPrompt}`;
      } else {
        hubText = `${sourceMarkdown.trim()}\n\n---\n\n${formatRollingHubMarkdown(cfg.rollingHistory)}\n\n---\n\n## Audio Overview Prompt (${mode})\n\n${audioPrompt}`;
      }

      const result = await GoogleDriveService.upsertNotebookLmHubDoc(hubText);
      const nowIso = new Date().toISOString();
      saveNotebookLmSyncConfig({
        ...cfg,
        rollingHistory: updatedHistory,
        lastSyncedAt: nowIso,
      });
      setDriveDocUrl(result.webViewLink);
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(DRIVE_HUB_DOC_URL_KEY, result.webViewLink);
        } catch {
          // ignore
        }
      }
      feedback?.showToast(
        `"${result.name}" Google Doc ကို တိုက်ရိုက် အပ်ဒိတ်လုပ်ပြီးပါပြီ — NotebookLM တွင် Drive Source အဖြစ် တစ်ကြိမ်ချိတ်ထားနိုင်ပါသည်။`,
        'success',
        6000
      );
    } catch (err: any) {
      feedback?.showToast(
        `Google Drive Doc သိမ်းမရပါ: ${err?.message || 'Unknown error'}`,
        'warning',
        6000
      );
    } finally {
      setIsSavingDriveDoc(false);
    }
  };

  const handleSyncNow = async () => {
    const cfg = loadNotebookLmSyncConfig();
    if (!isValidWebhookUrl(cfg.syncWebhookUrl)) {
      feedback?.showToast(
        'Settings → NotebookLM Bridge တွင် HTTPS Webhook URL အရင်သတ်မှတ်ပါ။',
        'info'
      );
      return;
    }
    setIsSyncing(true);
    try {
      if (pack) {
        const { payload, updatedHistory } = buildLessonSyncPayload(pack, cfg, {
          mode,
          focusNote,
          missedItems,
        });
        await syncLessonToOneNotebookHub(payload, cfg, {
          updatedHistory,
          onNotify: (msg, tone) => feedback?.showToast(msg, tone),
        });
      } else {
        const payload = {
          ...(cfg.syncToken ? { secretToken: cfg.syncToken } : {}),
          title: effectiveTitle,
          notebookMode: mode,
          lessonMarkdown: `${sourceMarkdown.trim()}\n\n---\n\n${formatRollingHubMarkdown(cfg.rollingHistory)}`,
          audioPrompt,
          updatedAt: new Date().toISOString(),
        };
        await syncLessonToOneNotebookHub(payload, cfg, {
          onNotify: (msg, tone) => feedback?.showToast(msg, tone),
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      placement="bottom-sheet"
      icon={<Headphones className="w-5 h-5 text-[var(--tone-indigo-fg)]" />}
      title="NotebookLM Audio Bridge"
      subtitle={
        <span className="font-myanmar leading-[1.68] py-0.5 block">
          {effectiveLevel} • {effectiveTitle}
        </span>
      }
      bodyClassName="p-4 sm:p-5 space-y-4 overflow-y-auto"
    >
      <div
        data-testid="notebooklm-bridge-modal"
        className="space-y-4 w-full min-w-0"
      >
        {/* Target Notebook Info, Slot Switcher & OCR Reminder */}
        <div className="rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] p-3 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--tone-amber-fg)] min-w-0">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="font-myanmar leading-[1.68] py-0.5">
                Physical Textbook Cross-Check
              </span>
            </div>
            <StatusBadge tone="indigo" size="xs" className="font-mono shrink-0">
              {notebookLabel}
            </StatusBadge>
          </div>
          <p className="text-[11px] text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
            {NOTEBOOKLM_OCR_GUARDRAIL_MY}
          </p>
          {slots.length > 1 && (
            <div className="pt-1 flex flex-wrap items-center gap-1.5">
              {slots.map((slot) => {
                const active = slot.url === targetUrl;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    data-testid={`notebooklm-slot-pill-${slot.id}`}
                    onClick={() => setTargetUrl(slot.url)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono border cursor-pointer transition ${
                      active
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 6 Mode Pills */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground font-mono">
            Audio Overview Mode
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NOTEBOOKLM_MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`notebooklm-mode-${m.id}`}
                  aria-pressed={active}
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left transition cursor-pointer min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] ring-1 ring-indigo-500/25 shadow-2xs'
                      : 'bg-card border-border text-foreground hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold font-mono">{m.label}</span>
                    <span className="text-[10px] text-muted-foreground font-mono shrink-0">
                      {m.duration}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                    {m.labelMy}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Focus Note */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="notebooklm-focus-note"
              className="text-xs font-medium text-foreground font-myanmar leading-[1.68] py-0.5 block"
            >
              ဦးစားပေး မှတ်ချက် (Optional Focus Note)
            </label>
            <button
              type="button"
              data-testid="notebooklm-autofill-focus-btn"
              onClick={handleAutoFillWeakSpots}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] hover:brightness-95 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Auto-fill Weak Spots</span>
            </button>
          </div>
          <input
            id="notebooklm-focus-note"
            type="text"
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="ဥပမာ — 〜ほど နဲ့ 〜くらい ကွာခြားချက်ကို အဓိကထားရှင်းပေးပါ"
            className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground font-myanmar leading-[1.68] focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          />
        </div>

        {/* One-Click Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            fullWidth
            data-testid="notebooklm-copy-source-btn"
            onClick={handleCopySource}
            leftIcon={
              copiedAction === 'source' ? (
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
              ) : (
                <Copy className="w-4 h-4" />
              )
            }
          >
            {copiedAction === 'source' ? 'Copied Source (.md)' : 'Copy Source (.md)'}
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="md"
            fullWidth
            data-testid="notebooklm-download-md-btn"
            onClick={handleDownloadMarkdown}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Download .md
          </Button>

          <Button
            type="button"
            variant="tint-indigo"
            size="md"
            fullWidth
            data-testid="notebooklm-copy-prompt-btn"
            onClick={handleCopyPrompt}
            leftIcon={
              copiedAction === 'prompt' ? (
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
              ) : (
                <Headphones className="w-4 h-4" />
              )
            }
          >
            {copiedAction === 'prompt' ? 'Copied Audio Prompt' : 'Copy Audio Prompt'}
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            fullWidth
            data-testid="notebooklm-open-link-btn"
            onClick={handleOpenNotebookLm}
            rightIcon={<ExternalLink className="w-4 h-4 shrink-0" />}
            className="min-w-0"
          >
            <span className="truncate">Open {notebookLabel}</span>
          </Button>
        </div>

        {/* Direct Google Drive Doc Sync (Reuses existing drive.file OAuth login — no Apps Script needed) */}
        <div className="rounded-2xl border border-border bg-[var(--surface-subtle)] p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[11px] text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
              {isDriveConnected
                ? 'Apps Script မလိုဘဲ "Nihongo-N2-Master Active Lesson Hub" Google Doc သို့ တိုက်ရိုက် Update လုပ်နိုင်ပါသည်။'
                : 'Settings → Cloud & Sync တွင် Google Sign In ဝင်ထားပါက Google Doc သို့ တိုက်ရိုက် Update လုပ်နိုင်ပါသည်။'}
            </p>
            {driveDocUrl && (
              <a
                href={driveDocUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="notebooklm-drive-doc-link"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--tone-indigo-fg)] hover:underline"
              >
                <span>Open Active Lesson Hub Doc</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="notebooklm-drive-direct-btn"
            loading={isSavingDriveDoc}
            onClick={handleSaveToDriveDoc}
            leftIcon={<HardDrive className="w-3.5 h-3.5" />}
            className="shrink-0 w-full sm:w-auto"
          >
            Save to Drive Doc
          </Button>
        </div>

        {/* Optional One-Click Auto-Sync to Rolling Google Doc Hub via Webhook */}
        <div className="rounded-2xl border border-border bg-[var(--surface-subtle)] p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 min-w-0">
            {syncWebhookConfigured
              ? 'Webhook ဖြင့် Google Doc Hub သို့ နောက်ဆုံး သင်ခန်းစာ ၅ ခု Rolling Sync ပို့နိုင်ပါသည်။'
              : 'Auto-Sync Webhook သုံးလိုပါက Settings → NotebookLM Bridge တွင် URL ထည့်ပါ။'}
          </p>
          <Button
            type="button"
            variant="tint-indigo"
            size="sm"
            data-testid="notebooklm-sync-now-btn"
            disabled={!syncWebhookConfigured}
            loading={isSyncing}
            onClick={handleSyncNow}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="shrink-0 w-full sm:w-auto"
          >
            Sync Now
          </Button>
        </div>

        {/* Graceful Manual Copy Fallback / Preview */}
        {manualCopyKind && (
          <div className="space-y-1.5 rounded-2xl border border-[var(--tone-amber-border)] bg-[var(--tone-amber-bg)] p-3">
            <div className="text-[11px] font-semibold text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">
              {manualCopyKind === 'source'
                ? 'Source Markdown (Manual Copy)'
                : 'Audio Prompt (Manual Copy)'}
            </div>
            <textarea
              readOnly
              rows={6}
              aria-label="NotebookLM manual copy text"
              value={manualCopyKind === 'source' ? sourceMarkdown : audioPrompt}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full bg-card border border-border rounded-xl p-2.5 text-[11px] font-mono text-foreground resize-y"
            />
          </div>
        )}

        <details className="rounded-2xl border border-border bg-[var(--surface-subtle)] p-3">
          <summary className="text-xs font-semibold text-foreground cursor-pointer font-myanmar leading-[1.68] py-0.5">
            Generated Audio Prompt &amp; Source Preview
          </summary>
          <div className="mt-2.5 space-y-2.5">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-muted-foreground">
                Custom Prompt ({mode})
              </div>
              <pre className="whitespace-pre-wrap break-words text-[11px] leading-[1.68] font-myanmar bg-card border border-border rounded-xl p-2.5 text-foreground max-h-40 overflow-y-auto">
                {audioPrompt}
              </pre>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-muted-foreground">
                Source Markdown ({effectiveFilename})
              </div>
              <pre className="whitespace-pre-wrap break-words text-[11px] leading-relaxed font-mono bg-card border border-border rounded-xl p-2.5 text-foreground max-h-40 overflow-y-auto">
                {sourceMarkdown}
              </pre>
            </div>
          </div>
        </details>
      </div>
    </ModalShell>
  );
};
