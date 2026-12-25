import React, { Suspense, lazy, useState, useRef, useEffect } from 'react';
import {
  Settings,
  Globe,
  Bell,
  Calendar,
  Database,
  HardDrive,
  Download,
  Upload,
  RefreshCw,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Zap,
  Activity,
  Keyboard,
  RotateCcw,
  Volume2,
  Cloud,
  LogIn,
  LogOut,
  User,
  Clock,
  Palette,
  Sparkles,
} from 'lucide-react';
import {
  getStoredPalette,
  applyPalette,
  getStoredTheme,
  applyTheme,
  getAnimationsEnabled,
  applyAnimationsPreference,
  PALETTE_CATALOG,
  VALID_PALETTES,
  ColorPalette,
  ThemeMode,
} from '../../services/theme';
import {
  analyzeBackupJsonPreview,
  saveRollbackSnapshot,
  BackupRestorePreview,
} from '../../services/backup-preview';
import {
  CacheableLevel,
  LevelOfflineCacheStat,
  getLevelOfflineCacheStats,
  warmLevelPacks,
  clearLevelPackCache,
} from '../../services/offline-pack-cache';
import {
  getDefaultShowFurigana,
  setDefaultShowFurigana,
  exportUiPreferencesJson,
  importUiPreferencesJson,
} from '../../services/storage';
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
} from '../../services/notebooklm-bridge';
import {
  BrowserNotificationPermission,
  NotificationPrefs,
  getNotificationPermission,
  getPermissionStatusMessageMy,
  loadNotificationPrefs,
  requestBrowserNotificationPermission,
  saveNotificationPrefs,
  sendBrowserNotification,
} from '../../services/notifications';
import { SettingsBackupPreviewCard } from '../components/settings/SettingsBackupPreviewCard';
import { SettingsDangerResetSection } from '../components/settings/SettingsDangerResetSection';
import {
  signInWithGoogle,
  signOutUser,
  isGoogleConnected,
  auth,
  UserAuthProfile,
} from '../../integrations/auth/firebase-auth';
import { GoogleDriveAdapter } from '../../integrations/drive/drive-adapter';
import { GoogleDriveService } from '../../integrations/drive/google-drive-service';
import {
  googleDriveAutoBackup,
  AutoBackupStatus,
} from '../../services/google-drive-auto-backup';
import {
  checkJapaneseVoiceSupport,
  testJapaneseVoiceSpeech,
  JapaneseVoiceDiagnostics,
} from '../../services/audio-resiliency';
import { UserProfile } from '../../domain/models/types';
import { db } from '../../data/db/dexie-db';
import {
  exportFullBackupSnapshot,
  restoreFullBackupSnapshot,
} from '../../services/bulk-study-backup';
import { resetApplicationData } from '../../data/db/reset-app';
import { AnkiExporter, AnkiExportScope } from '../../data/backup/anki-exporter';
import {
  OfflineSyncManager,
  OfflineStorageDiagnostics,
} from '../../data/sync/offline-sync-manager';
import { AnkiSyncManager } from '../components/AnkiSyncManager';
const StorageDiagnosticsModal = lazy(() =>
  import('../components/StorageDiagnosticsModal').then((m) => ({
    default: m.StorageDiagnosticsModal,
  }))
);
const VoiceSetupGuideModal = lazy(() =>
  import('../components/VoiceSetupGuideModal').then((m) => ({
    default: m.VoiceSetupGuideModal,
  }))
);
import {
  useGlobalShortcuts,
  SHORTCUT_REGISTRY,
  ShortcutAction,
} from '../context/GlobalShortcutContext';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge, StatusTone } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import {
  DAILY_TARGET_PRESET_STORAGE_KEY,
  isValidDailyTargetPreset,
  saveStoredDailyTargetPreset,
} from '../utils/mission-control-planner';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';

const SettingSwitch: React.FC<{
  checked: boolean;
  label: string;
  onToggle: () => void;
  'data-testid'?: string;
}> = ({ checked, label, onToggle, 'data-testid': dataTestId }) => (
  <button
    type="button"
    role="switch"
    data-testid={dataTestId}
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      checked ? 'bg-primary justify-end' : 'bg-[var(--border-strong)] justify-start'
    }`}
  >
    <span className="bg-white w-4 h-4 rounded-full shadow-xs" />
  </button>
);

export type SettingsTab = 'general' | 'shortcuts' | 'sync' | 'system';

export const SETTINGS_ACTIVE_TAB_STORAGE_KEY = 'nihongo_settings_active_tab_v1';
const VALID_SETTINGS_TABS = new Set<SettingsTab>(['general', 'shortcuts', 'sync', 'system']);

function resolveInitialSettingsTab(explicitTab?: SettingsTab): SettingsTab {
  if (explicitTab) return explicitTab;
  if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
    try {
      const saved = window.sessionStorage.getItem(SETTINGS_ACTIVE_TAB_STORAGE_KEY) as SettingsTab | null;
      if (saved && VALID_SETTINGS_TABS.has(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return 'general';
}

interface SettingsScreenProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onDataRestored?: () => void;
  onOpenDiagnosticsModal?: () => void;
  initialTab?: SettingsTab;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  profile,
  onUpdateProfile,
  onDataRestored,
  onOpenDiagnosticsModal,
  initialTab,
}) => {
  const feedback = useUIFeedbackOptional();
  const [activeTab, setActiveTabState] = useState<SettingsTab>(() =>
    resolveInitialSettingsTab(initialTab)
  );
  const setActiveTab = (nextTab: SettingsTab) => {
    setActiveTabState(nextTab);
    if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
      try {
        window.sessionStorage.setItem(SETTINGS_ACTIVE_TAB_STORAGE_KEY, nextTab);
      } catch {
        // Ignore storage quota errors
      }
    }
  };
  const [backupStatus, setBackupStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [diag, setDiag] = useState<OfflineStorageDiagnostics | null>(null);
  const [, setLoadingDiag] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [pendingBackupPreview, setPendingBackupPreview] = useState<BackupRestorePreview | null>(null);
  const [ankiScope, setAnkiScope] = useState<AnkiExportScope>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    keyBindings,
    updateKeyBinding,
    resetAllBindings,
    getDisplayBadge,
    registerModal,
    unregisterModal,
  } = useGlobalShortcuts();

  const [recordingAction, setRecordingAction] = useState<ShortcutAction | null>(null);
  const [defaultFurigana, setDefaultFuriganaState] = useState<boolean>(() =>
    getDefaultShowFurigana()
  );
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette>(() => getStoredPalette());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getStoredTheme());
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() =>
    getAnimationsEnabled()
  );
  const [selectedShortcutCategory, setSelectedShortcutCategory] = useState<
    'all' | 'study' | 'choices' | 'srs' | 'shadowing' | 'dokkai' | 'global'
  >('all');
  const [shortcutFeedbackMsg, setShortcutFeedbackMsg] = useState<string | null>(null);

  // Reset App / New Game state
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Google Account & Cloud Backup State
  const [isGoogleAuthConnected, setIsGoogleAuthConnected] = useState<boolean>(() => isGoogleConnected());
  const [googleUser, setGoogleUser] = useState<UserAuthProfile | null>(() => auth.currentUser);
  const [googleAuthLoading, setGoogleAuthLoading] = useState<boolean>(false);
  const [driveActionLoading, setDriveActionLoading] = useState<'backup' | 'restore' | null>(null);
  const [driveStatus, setDriveStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [notebookLmUrlInput, setNotebookLmUrlInput] = useState<string>(() => getNotebookLmUrl());
  const [notebookLmError, setNotebookLmError] = useState<string | null>(null);
  const [notebookLmSlots, setNotebookLmSlots] = useState<NotebookLmSlot[]>(() => loadNotebookLmSlots());
  const [newSlotLabel, setNewSlotLabel] = useState<string>('');
  const [newSlotUrl, setNewSlotUrl] = useState<string>('');

  const handleAddNotebookLmSlot = () => {
    const label = newSlotLabel.trim();
    const url = newSlotUrl.trim();
    if (!label) {
      feedback?.showToast('Notebook Slot နာမည်ကို ထည့်ပေးပါ (ဥပမာ JLPT N2 Master)။', 'warning');
      return;
    }
    const next = addNotebookLmSlot(label, url);
    if (!next) {
      feedback?.showToast('HTTPS NotebookLM သို့မဟုတ် Gemini Notebook URL မှန်ကန်စွာ ထည့်ပါ။', 'warning');
      return;
    }
    setNotebookLmSlots(next);
    setNewSlotLabel('');
    setNewSlotUrl('');
    feedback?.showToast(`"${label}" slot ကို ထည့်ပြီးပါပြီ။`, 'success');
  };

  const handleActivateNotebookLmSlot = (slot: NotebookLmSlot) => {
    const saved = saveNotebookLmUrl(slot.url);
    setNotebookLmUrlInput(saved);
    setNotebookLmError(null);
    feedback?.showToast(`Active NotebookLM ကို "${slot.label}" သို့ ပြောင်းပြီးပါပြီ။`, 'success');
  };

  const handleDeleteNotebookLmSlot = (slotId: string) => {
    const next = removeNotebookLmSlot(slotId);
    setNotebookLmSlots(next);
    setNotebookLmUrlInput(getNotebookLmUrl());
    feedback?.showToast('Custom NotebookLM slot ကို ဖျက်ပြီးပါပြီ။', 'info');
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
      feedback?.showToast(msg, 'warning', 5000);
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
    feedback?.showToast('NotebookLM Auto-Sync ဆက်တင်ကို သိမ်းဆည်းပြီးပါပြီ။', 'success');
  };

  const handleSyncLatestNotebookLm = async () => {
    const trimmedUrl = webhookInput.trim();
    if (!trimmedUrl || !isValidWebhookUrl(trimmedUrl)) {
      const msg = 'အရင်ဆုံး မှန်ကန်သော HTTPS Webhook URL (script.google.com သို့မဟုတ် *.n8n.cloud) ကို ဖြည့်သွင်းပါ။';
      setWebhookError(msg);
      feedback?.showToast(msg, 'warning', 5000);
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
          feedback?.showToast(
            'Sync လုပ်ရန် lesson မရှိသေးပါ — အရင်ဆုံး သင်ခန်းစာတစ်ခု ဖွင့်ပြီး Sync Now နှိပ်ပါ။',
            'info'
          );
          return;
        }
      }
      await syncLessonToOneNotebookHub(payload, cfg, {
        onNotify: (msg, tone) => feedback?.showToast(msg, tone),
      });
      setNotebookLmSync(loadNotebookLmSyncConfig());
    } finally {
      setIsSyncingNotebookLm(false);
    }
  };

  const handleCopySettingsNotebookLmPrompt = async () => {
    const latest = notebookLmSync.rollingHistory[0];
    const prompt = buildNotebookLmAudioPrompt(
      latest?.title || profile.currentLessonId || `${profile.level} Lesson`,
      latest?.level || profile.level,
      notebookLmSync.defaultMode
    );
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        feedback?.showToast('6-Control Audio Prompt ကို ကူးယူပြီးပါပြီ။', 'success');
        return;
      }
    } catch {
      // Fallback toast below
    }
    feedback?.showToast('Clipboard အလိုအလျောက် ကူးမရပါ — Lesson ထဲက NotebookLM Modal မှ Manual ကူးယူပါ။', 'warning');
  };

  const handleSaveNotebookLmUrl = () => {
    const trimmed = notebookLmUrlInput.trim();
    if (!trimmed) {
      const def = resetNotebookLmUrl();
      setNotebookLmUrlInput(def);
      setNotebookLmError(null);
      feedback?.showToast(`Default NotebookLM (${DEFAULT_NOTEBOOKLM_LABEL}) သို့ ပြန်သတ်မှတ်ပြီးပါပြီ။`, 'success');
      return;
    }
    if (!isValidNotebookLmUrl(trimmed)) {
      const msg =
        'HTTPS https://notebooklm.google.com/... သို့မဟုတ် https://gemini.google.com/notebook/... URL သာ လက်ခံပါသည်။';
      setNotebookLmError(msg);
      feedback?.showToast(msg, 'warning', 5000);
      return;
    }
    const saved = saveNotebookLmUrl(trimmed);
    setNotebookLmUrlInput(saved);
    setNotebookLmError(null);
    feedback?.showToast(`NotebookLM URL ကို သိမ်းဆည်းပြီးပါပြီ (${getNotebookLmDisplayLabel(saved)})။`, 'success');
  };

  const handleResetNotebookLmUrl = () => {
    const def = resetNotebookLmUrl();
    setNotebookLmUrlInput(def);
    setNotebookLmError(null);
    feedback?.showToast(`Default NotebookLM (${DEFAULT_NOTEBOOKLM_LABEL}) သို့ ပြန်သတ်မှတ်ပြီးပါပြီ။`, 'success');
  };

  const [lastDriveBackupTime, setLastDriveBackupTime] = useState<string | null>(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem('google_drive_last_backup_time');
      }
    } catch {}
    return null;
  });

  // Google Drive Automatic 24-Hour Backup Scheduler State
  const [autoBackupStatus, setAutoBackupStatus] = useState<AutoBackupStatus>(() =>
    googleDriveAutoBackup.getStatus()
  );

  useEffect(() => {
    const unsub = googleDriveAutoBackup.onStatusChange(setAutoBackupStatus);
    return () => {
      unsub();
    };
  }, []);

  const handleToggleAutoBackup = (enabled: boolean) => {
    googleDriveAutoBackup.setEnabled(enabled);
  };

  const handleRunAutoBackupNow = async () => {
    await googleDriveAutoBackup.triggerBackup();
  };

  // Browser Notification Permission & Local Reminder Preferences (PC Chrome + Android PWA)
  const [notifPermission, setNotifPermission] = useState<BrowserNotificationPermission>(() =>
    getNotificationPermission()
  );
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() => loadNotificationPrefs());
  const [notifTestStatus, setNotifTestStatus] = useState<string | null>(null);

  // Sync permission badge if changed externally in browser/Android settings (never prompts)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncPerm = () => setNotifPermission(getNotificationPermission());
    document.addEventListener('visibilitychange', syncPerm);
    return () => document.removeEventListener('visibilitychange', syncPerm);
  }, []);

  const updateNotifPrefs = (patch: Partial<NotificationPrefs>) => {
    const next = saveNotificationPrefs(patch);
    setNotifPrefs(next);
  };

  const handleToggleBrowserNotifications = async () => {
    const currentlyEnabled = Boolean(profile.notificationSettings.browser);
    if (currentlyEnabled) {
      handleChange('notificationSettings', {
        ...profile.notificationSettings,
        browser: false,
      });
      setNotifTestStatus('Browser Notification များကို ပိတ်ထားလိုက်ပါပြီ။');
      return;
    }

    const currentPerm = getNotificationPermission();
    setNotifPermission(currentPerm);

    if (currentPerm === 'unsupported' || currentPerm === 'denied') {
      handleChange('notificationSettings', {
        ...profile.notificationSettings,
        browser: false,
      });
      setNotifTestStatus(getPermissionStatusMessageMy(currentPerm));
      return;
    }

    if (currentPerm === 'granted') {
      handleChange('notificationSettings', {
        ...profile.notificationSettings,
        browser: true,
      });
      setNotifTestStatus(getPermissionStatusMessageMy('granted'));
      return;
    }

    // Only request permission in direct response to the user tapping enable
    const res = await requestBrowserNotificationPermission();
    setNotifPermission(res.permission);
    setNotifTestStatus(res.messageMy);
    handleChange('notificationSettings', {
      ...profile.notificationSettings,
      browser: res.permission === 'granted',
    });
  };

  const handleTestReminderNotification = async () => {
    const res = await requestBrowserNotificationPermission();
    setNotifPermission(res.permission);
    if (res.permission !== 'granted') {
      setNotifTestStatus(res.messageMy);
      return;
    }
    const sendRes = await sendBrowserNotification({
      title: 'Nihongo N2 Master — စမ်းသပ် သတိပေးချက်',
      body: 'စမ်းသပ် Notification အောင်မြင်ပါသည်။ နေ့စဉ်လေ့လာချိန်နှင့် SRS သတိပေးချက်များ အဆင်သင့်ဖြစ်ပါပြီ။',
      tag: 'nihongo-test-reminder',
    });
    if (sendRes.sent) {
      setNotifTestStatus(
        sendRes.via === 'service-worker'
          ? 'စမ်းသပ် Notification ပေးပို့ပြီးပါပြီ (PWA Service Worker မှ)။'
          : 'စမ်းသပ် Notification ပေးပို့ပြီးပါပြီ။'
      );
    } else {
      setNotifTestStatus(
        'Notification ပေးပို့၍ မရပါ။ Android Chrome တွင် PWA အဖြစ် Install လုပ်ပြီး App Settings → Notifications ကို ဖွင့်ထားကြောင်း စစ်ဆေးပါ။'
      );
    }
  };

  // Item 5: Per-Level Offline Pack Cache Manager
  const [levelCacheStats, setLevelCacheStats] = useState<LevelOfflineCacheStat[]>([]);
  const [activeLevelCacheOp, setActiveLevelCacheOp] = useState<CacheableLevel | null>(null);

  const refreshLevelCacheStats = async () => {
    const stats = await getLevelOfflineCacheStats();
    setLevelCacheStats(stats);
  };

  useEffect(() => {
    refreshLevelCacheStats();
  }, []);

  const handleWarmLevelCache = async (lvl: CacheableLevel) => {
    setActiveLevelCacheOp(lvl);
    try {
      const res = await warmLevelPacks(lvl);
      setBackupStatus({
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
      const removed = await clearLevelPackCache(lvl);
      setBackupStatus({
        type: 'info',
        message: `Cleared ${removed} cached ${lvl} pack(s) from offline cache.`,
      });
      await refreshLevelCacheStats();
    } finally {
      setActiveLevelCacheOp(null);
    }
  };

  useEffect(() => {
    setIsGoogleAuthConnected(isGoogleConnected());
    setGoogleUser(auth.currentUser);
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setIsGoogleAuthConnected(isGoogleConnected());
      setGoogleUser(user);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Audio Resiliency & TTS Diagnostic State
  const [ttsDiag, setTtsDiag] = useState<JapaneseVoiceDiagnostics | null>(null);
  const [ttsTesting, setTtsTesting] = useState<boolean>(false);
  const [ttsTestResult, setTtsTestResult] = useState<string | null>(null);
  const [isVoiceGuideOpen, setIsVoiceGuideOpen] = useState<boolean>(false);

  const isMountedRef = useRef<boolean>(true);
  const shortcutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (shortcutTimerRef.current) {
        clearTimeout(shortcutTimerRef.current);
        shortcutTimerRef.current = null;
      }
    };
  }, []);

  const showShortcutFeedback = (msg: string) => {
    if (!isMountedRef.current) return;
    setShortcutFeedbackMsg(msg);
    if (shortcutTimerRef.current) {
      clearTimeout(shortcutTimerRef.current);
    }
    shortcutTimerRef.current = setTimeout(() => {
      shortcutTimerRef.current = null;
      if (isMountedRef.current) {
        setShortcutFeedbackMsg(null);
      }
    }, 3500);
  };

  useEffect(() => {
    let isCancelled = false;
    checkJapaneseVoiceSupport().then((diag) => {
      if (!isCancelled) {
        setTtsDiag(diag);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleTestVoice = async () => {
    setTtsTesting(true);
    setTtsTestResult(null);
    const res = await testJapaneseVoiceSpeech();
    setTtsTesting(false);
    if (res.success) {
      setTtsTestResult(`အသံထွက် စမ်းသပ်မှု အောင်မြင်ပါသည် (${res.voiceName})`);
    } else {
      const msg = `အသံထွက် ချို့ယွင်းချက်: ${res.error}`;
      setTtsTestResult(msg);
      feedback?.showToast(msg, 'warning', 4500);
    }
  };

  const handleRecheckVoices = async () => {
    const refreshed = await checkJapaneseVoiceSupport(true);
    if (isMountedRef.current) {
      setTtsDiag(refreshed);
      feedback?.showToast(
        refreshed.hasJaVoice
          ? `Detected ${refreshed.japaneseVoices.length} Japanese voice(s).`
          : 'No native ja-JP voice detected yet.',
        refreshed.hasJaVoice ? 'success' : 'warning'
      );
    }
  };

  useEffect(() => {
    if (isResetModalOpen) {
      registerModal('reset_confirm_modal');
    } else {
      unregisterModal('reset_confirm_modal');
    }
  }, [isResetModalOpen, registerModal, unregisterModal]);

  const handleConfirmReset = async () => {
    try {
      setIsResetting(true);
      await resetApplicationData();
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } catch (err: any) {
      console.error('Failed to reset app data:', err);
      setIsResetting(false);
      setBackupStatus({
        type: 'error',
        message: `Reset failed: ${err.message || 'Unknown error'}`,
      });
      setIsResetModalOpen(false);
    }
  };

  // Global key capture listener when remapping an action
  useEffect(() => {
    if (!recordingAction) return;

    registerModal('shortcut_key_recorder');

    const handleKeyCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecordingAction(null);
        unregisterModal('shortcut_key_recorder');
        return;
      }

      const newKey = e.code || e.key;
      updateKeyBinding(recordingAction, [newKey]);
      showShortcutFeedback(`"${SHORTCUT_REGISTRY[recordingAction]?.nameMy}" အတွက် ခလုတ်ပြောင်းလဲပြီးပါပြီ`);
      setRecordingAction(null);
      unregisterModal('shortcut_key_recorder');
    };

    window.addEventListener('keydown', handleKeyCapture, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyCapture, { capture: true });
      unregisterModal('shortcut_key_recorder');
    };
  }, [recordingAction, updateKeyBinding, registerModal, unregisterModal]);

  const fetchDiagnostics = async () => {
    try {
      setLoadingDiag(true);
      const data = await OfflineSyncManager.getDiagnostics();
      setDiag(data);
    } catch (e: any) {
      console.warn('Diagnostics fetch failed:', e);
    } finally {
      setLoadingDiag(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
        setIsInstalled(true);
      }
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const handleChange = async (field: keyof UserProfile, value: any) => {
    const updated = { ...profile, [field]: value };
    onUpdateProfile(updated);
    await db.profile.put({ ...updated, id: 'current_user' });
    fetchDiagnostics();
  };

  const handleExportBackup = async () => {
    try {
      setActionLoading('export');
      const json = await exportFullBackupSnapshot();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nihongo-n2-backup-${new Date().toISOString().substring(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupStatus({ type: 'success', message: 'Local backup JSON successfully exported.' });
      fetchDiagnostics();
    } catch (err: any) {
      setBackupStatus({ type: 'error', message: err.message || 'Export failed.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const completedCount = diag?.tables.masteryRecords ?? 0;
      const preview = analyzeBackupJsonPreview(text, {
        srsCards: diag?.tables.srsCards ?? 0,
        masteryRecords: diag?.tables.masteryRecords ?? 0,
        lessonsCompleted: completedCount,
        quizLogs: diag?.tables.assessments ?? 0,
        aiSessions: 0,
      });
      setPendingBackupPreview(preview);
      setBackupStatus(null);
    } catch {
      setBackupStatus({ type: 'error', message: 'Failed to read backup file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImportBackup = async () => {
    if (!pendingBackupPreview || !pendingBackupPreview.valid) return;
    try {
      setActionLoading('import');
      try {
        const currentJson = await exportFullBackupSnapshot();
        if (currentJson) saveRollbackSnapshot(currentJson);
      } catch {
        // Non-fatal if rollback snapshot fails
      }
      const result = await restoreFullBackupSnapshot(pendingBackupPreview.rawJson);
      if (result.success) {
        setPendingBackupPreview(null);
        setBackupStatus({ type: 'success', message: result.message || 'Backup successfully restored.' });
        if (onDataRestored) {
          onDataRestored();
        }
        fetchDiagnostics();
      } else {
        setBackupStatus({ type: 'error', message: result.message });
      }
    } catch {
      setBackupStatus({ type: 'error', message: 'Failed to restore backup file.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportAnki = async () => {
    try {
      setActionLoading('anki');
      const result = await AnkiExporter.downloadStandard5ColTsv({ scope: ankiScope });
      setBackupStatus({
        type: 'success',
        message: `Successfully exported ${result.count} cards to Anki TSV (${result.filename}). Clean UTF-8 TSV ready for import.`,
      });
      fetchDiagnostics();
    } catch (err: any) {
      setBackupStatus({ type: 'error', message: err.message || 'Anki export failed.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleClearCacheAndResync = async () => {
    const ok = feedback
      ? await feedback.confirmAction({
          title: 'Clear Cache & Re-sync',
          message:
            'Clear temporary lesson cache and re-sync local IndexedDB indices? Your study records, SRS cards, and profile will be safely preserved and verified.',
          confirmLabel: 'Clear & Re-sync',
        })
      : true;
    if (!ok) return;

    try {
      setActionLoading('resync');
      const res = await OfflineSyncManager.clearCacheAndResync();
      if (res.success) {
        setBackupStatus({ type: 'success', message: res.message });
        if (onDataRestored) {
          onDataRestored();
        }
        fetchDiagnostics();
      } else {
        setBackupStatus({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setBackupStatus({ type: 'error', message: `Re-sync failed: ${err.message}` });
    } finally {
      setActionLoading(null);
    }
  };

  const handlePrecacheAll = async () => {
    try {
      setActionLoading('precache');
      await OfflineSyncManager.warmAllPublishedPacks();
      setBackupStatus({
        type: 'success',
        message: 'All published lesson packs pre-cached into IndexedDB for offline access.',
      });
      fetchDiagnostics();
    } catch (err: any) {
      setBackupStatus({ type: 'error', message: `Pre-cache failed: ${err.message}` });
    } finally {
      setActionLoading(null);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setGoogleAuthLoading(true);
      setDriveStatus({ type: null, message: '' });
      await signInWithGoogle();
      setIsGoogleAuthConnected(isGoogleConnected());
      setGoogleUser(auth.currentUser);
      setDriveStatus({
        type: 'success',
        message: 'Successfully signed in with Google. Cloud backup is now active.',
      });
    } catch (err: any) {
      setDriveStatus({
        type: 'error',
        message: err?.message || 'Google sign-in failed.',
      });
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      setGoogleAuthLoading(true);
      setDriveStatus({ type: null, message: '' });
      await signOutUser();
      setIsGoogleAuthConnected(isGoogleConnected());
      setGoogleUser(null);
      setDriveStatus({
        type: 'success',
        message: 'Signed out of Google Account. Operating in offline-first mode with IndexedDB.',
      });
    } catch (err: any) {
      setDriveStatus({
        type: 'error',
        message: err?.message || 'Google sign-out failed.',
      });
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleGoogleDriveBackup = async () => {
    try {
      setDriveActionLoading('backup');
      setDriveStatus({ type: null, message: '' });

      if (!isGoogleConnected()) {
        setDriveStatus({
          type: 'error',
          message: 'Please sign in with Google first to backup to Google Drive.',
        });
        return;
      }

      const jsonContent = await exportFullBackupSnapshot();
      const driveAdapter = new GoogleDriveAdapter();
      const filename = `nihongo_master_backup_${new Date().toISOString().substring(0, 10)}.json`;
      const success = await driveAdapter.saveBackup(filename, jsonContent);

      if (success) {
        const now = new Date().toISOString();
        if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
          localStorage.setItem('google_drive_last_backup_time', now);
        }
        setLastDriveBackupTime(now);
        setDriveStatus({
          type: 'success',
          message: `Successfully backed up study progress to Google Drive (${filename}).`,
        });
      } else {
        const detail = driveAdapter.lastError;
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        setDriveStatus({
          type: 'error',
          message: isOffline
            ? 'Failed to backup to Google Drive. You appear to be offline. Please check your network connection.'
            : detail
            ? `Failed to backup to Google Drive: ${detail}`
            : 'Failed to backup to Google Drive. Please verify your Google Drive permissions.',
        });
      }
    } catch (err: any) {
      setDriveStatus({
        type: 'error',
        message: err?.message || 'Failed to backup to Google Drive.',
      });
    } finally {
      setDriveActionLoading(null);
    }
  };

  const handleGoogleDriveRestore = async () => {
    try {
      setDriveActionLoading('restore');
      setDriveStatus({ type: null, message: '' });

      if (!isGoogleConnected()) {
        setDriveStatus({
          type: 'error',
          message: 'Please sign in with Google first to restore from Google Drive.',
        });
        return;
      }

      const backups = await GoogleDriveService.listBackups();
      if (!backups || backups.length === 0) {
        setDriveStatus({
          type: 'error',
          message: 'No Nihongo N2 Master backups found in your Google Drive folder.',
        });
        return;
      }

      const latestBackup = backups[0];
      const driveAdapter = new GoogleDriveAdapter();
      const backupJson = await driveAdapter.getBackup(latestBackup.id);

      if (!backupJson) {
        const detail = driveAdapter.lastError;
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        setDriveStatus({
          type: 'error',
          message: isOffline
            ? 'Could not retrieve backup file from Google Drive. You appear to be offline. Please check your network connection.'
            : detail
            ? `Could not retrieve backup file from Google Drive: ${detail}`
            : `Could not retrieve backup file "${latestBackup.name}" from Google Drive.`,
        });
        return;
      }

      const restoreResult = await restoreFullBackupSnapshot(backupJson);
      if (restoreResult.success) {
        setDriveStatus({
          type: 'success',
          message: `Successfully restored study progress from Google Drive (${latestBackup.name}).`,
        });
        if (onDataRestored) {
          onDataRestored();
        }
        fetchDiagnostics();
      } else {
        setDriveStatus({
          type: 'error',
          message: restoreResult.message || 'Failed to parse backup content from Google Drive.',
        });
      }
    } catch (err: any) {
      setDriveStatus({
        type: 'error',
        message: err?.message || 'Failed to restore from Google Drive.',
      });
    } finally {
      setDriveActionLoading(null);
    }
  };

  const handleOpenModal = () => {
    if (onOpenDiagnosticsModal) {
      onOpenDiagnosticsModal();
    } else {
      setIsModalOpen(true);
    }
  };

  return (
    <PageContainer size="standard" className="pb-28">
      {/* Header */}
      <SectionHeader
        title="System Settings"
        titleAs="h1"
        subtitle="Configure learning parameters, study schedule goals, kana display policies, and offline storage."
        icon={<Settings className="w-5 h-5 text-primary" />}
        divider
      />

      {/* Tabbed Navigation Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap" data-testid="settings-tabs">
        <SegmentedControl<SettingsTab>
          ariaLabel="Settings sections"
          variant="primary"
          size="md"
          layout="scroll"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              value: 'general',
              label: 'Study & Audio',
              icon: <Globe className="w-3.5 h-3.5" />,
            },
            {
              value: 'shortcuts',
              label: 'Shortcuts',
              icon: <Keyboard className="w-3.5 h-3.5" />,
            },
            {
              value: 'sync',
              label: 'Cloud & Sync',
              icon: <Cloud className="w-3.5 h-3.5" />,
            },
            {
              value: 'system',
              label: 'Install & Reset',
              icon: <ShieldCheck className="w-3.5 h-3.5" />,
            },
          ]}
        />
      </div>

      {/* Tab 1: Study, Schedule, Reminders & Speech */}
      <div
        role="tabpanel"
        data-testid="settings-panel-general"
        hidden={activeTab !== 'general'}
        aria-hidden={activeTab !== 'general'}
        className={activeTab === 'general' ? 'space-y-6' : 'hidden'}
      >
      {/* Curriculum & Display Preferences */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="Language & Kana Policy"
          titleAs="h2"
          icon={<Globe className="w-4 h-4 text-primary" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Furigana Display Policy</label>
            <select
              value={profile.furiganaMode}
              onChange={(e) => handleChange('furiganaMode', e.target.value)}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value="always">Always Show Furigana (Default N5)</option>
              <option value="unlearned">Only Unlearned / New Kanji</option>
              <option value="never">Hide Furigana (Kanji Mastery Mode)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Explanation Language</label>
            <select
              value={profile.explanationLang}
              onChange={(e) => handleChange('explanationLang', e.target.value)}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value="en">English (Primary)</option>
              <option value="my">Myanmar / Burmese (Unicode)</option>
              <option value="ja">Japanese (Monolingual)</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div>
              <span className="text-xs font-semibold text-foreground block">Romaji Reading Assist</span>
              <span className="text-[11px] text-muted-foreground">
                Displays romanized spelling under furigana. Recommended for beginners on N5 Day 1.
              </span>
            </div>
            <SettingSwitch
              checked={profile.showRomaji}
              label="Toggle Romaji Reading Assist"
              onToggle={() => handleChange('showRomaji', !profile.showRomaji)}
            />
          </div>
        </div>
      </PaperCard>

      {/* Speech & Japanese Audio Resiliency Section */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="Japanese Speech Synthesis (TTS) & Voice Health"
          titleAs="h2"
          icon={<Volume2 className="w-4 h-4 text-primary" />}
          actions={
            <span className="text-xs text-muted-foreground font-myanmar leading-relaxed">
              အသံထွက် အခြေအနေ
            </span>
          }
        />

        <PaperCard variant="subtle" padding="sm" className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    ttsDiag?.hasJaVoice ? 'bg-success' : 'bg-warning'
                  }`}
                />
                <span className="text-xs font-bold text-foreground font-mono">
                  {ttsDiag?.hasJaVoice
                    ? `Native Japanese Voice Detected: ${ttsDiag.defaultVoiceName || 'Default ja-JP'}`
                    : 'No Native Japanese Voice Found — Fallback Visual Phonetics Active'}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                {ttsDiag?.hasJaVoice
                  ? `စက်အတွင်း ဂျပန်အသံထွက် (${ttsDiag.japaneseVoices.length} ခု) အဆင်သင့်ရှိပါသည်။ Shadowing နှင့် Listening များတွင် အလိုအလျောက် သုံးစွဲမည်။`
                  : 'စက်တွင် ဂျပန်အသံထွက် မရှိသေးပါသဖြင့် Romaji ဖတ်နည်းနှင့် Pitch Accent အသံအတက်အကျ မျဉ်းကွေးများဖြင့် အထောက်အကူပြုထားပါသည်။'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <Button
                data-testid="settings-voice-guide-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsVoiceGuideOpen(true)}
                leftIcon={<BookOpen className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
              >
                <span className="font-myanmar">Voice Setup Guide</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleTestVoice}
                disabled={ttsTesting}
                leftIcon={<Volume2 className="w-3.5 h-3.5" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">
                  {ttsTesting ? 'စမ်းသပ်နေသည်...' : 'Test Voice (အသံ စမ်းသပ်မည်)'}
                </span>
              </Button>
            </div>
          </div>

          {ttsDiag && !ttsDiag.hasJaVoice && (
            <div
              data-testid="tts-missing-voice-guide-callout"
              className="p-3 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs text-[var(--tone-amber-fg)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span className="font-myanmar leading-[1.68] py-0.5">
                စက်တွင် Native Japanese Voice မတွေ့ရသေးပါ — Windows / macOS / Android / iOS တွင် ဂျပန်အသံထွက် ထည့်သွင်းနည်းကို ကြည့်ရှုနိုင်ပါသည်။
              </span>
              <Button
                type="button"
                variant="tint-amber"
                size="xs"
                onClick={() => setIsVoiceGuideOpen(true)}
                className="shrink-0 self-start sm:self-auto"
              >
                Open Voice Guide
              </Button>
            </div>
          )}

          {ttsTestResult && (
            <div className="text-xs font-myanmar leading-relaxed p-2.5 rounded-lg bg-card border border-border text-foreground">
              {ttsTestResult}
            </div>
          )}
        </PaperCard>
      </PaperCard>

      {/* Daily Schedule & Rollover Settings */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="Study Schedule & SRS Rollover"
          titleAs="h2"
          icon={<Calendar className="w-4 h-4 text-primary" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Daily Study Target</label>
            <select
              data-testid="settings-daily-target-select"
              value={profile.dailyTargetMinutes}
              onChange={(e) => {
                const nextMinutes = Number(e.target.value);
                if (isValidDailyTargetPreset(nextMinutes)) {
                  saveStoredDailyTargetPreset(nextMinutes);
                } else if (typeof globalThis.localStorage !== 'undefined') {
                  try {
                    globalThis.localStorage.removeItem(DAILY_TARGET_PRESET_STORAGE_KEY);
                  } catch {
                    // ignore storage errors
                  }
                }
                handleChange('dailyTargetMinutes', nextMinutes);
              }}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value={360}>6 Hours (360 min) — Standard Full-Day Immersion</option>
              <option value={180}>3 Hours (180 min) — Accelerated Part-Time</option>
              <option value={120}>2 Hours (120 min) — Consistent Pace</option>
              <option value={90}>1.5 Hours (90 min) — Balanced Standard</option>
              <option value={60}>1 Hour (60 min) — Maintenance</option>
              <option value={30}>30 Min (30 min) — Micro Habit</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Daily Rollover Hour</label>
            <select
              value={profile.dayRolloverHour}
              onChange={(e) => handleChange('dayRolloverHour', Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value={4}>04:00 AM (Default — Night-owl friendly)</option>
              <option value={0}>00:00 Midnight</option>
              <option value={5}>05:00 AM</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-daily-new-cap" className="text-xs font-medium text-foreground block">
              Daily New Cards Cap
            </label>
            <select
              id="settings-daily-new-cap"
              data-testid="settings-daily-new-cap"
              value={profile.dailyNewCap ?? 30}
              onChange={(e) => handleChange('dailyNewCap', Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value={10}>10 new cards / day (Light)</option>
              <option value={20}>20 new cards / day (Steady)</option>
              <option value={30}>30 new cards / day (Default)</option>
              <option value={50}>50 new cards / day (Intensive)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-daily-review-cap" className="text-xs font-medium text-foreground block">
              Daily SRS Review Cap
            </label>
            <select
              id="settings-daily-review-cap"
              data-testid="settings-daily-review-cap"
              value={profile.dailyReviewCap ?? 200}
              onChange={(e) => handleChange('dailyReviewCap', Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value={50}>50 reviews / day</option>
              <option value={100}>100 reviews / day</option>
              <option value={200}>200 reviews / day (Default)</option>
              <option value={300}>300 reviews / day</option>
              <option value={500}>500 reviews / day (Unlimited)</option>
            </select>
          </div>
        </div>

        {/* Global Default Furigana Toggle */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-foreground block">
              Default Furigana Display (ဖတ်ရှုမှုပုံစံ မူလသတ်မှတ်ချက်)
            </span>
            <span className="text-[11px] text-muted-foreground block font-myanmar">
              Dokkai နှင့် Shadowing စာမျက်နှာများ ဖွင့်တိုင်း Furigana အလိုအလျောက် ပြသထားမည်
            </span>
          </div>
          <SettingSwitch
            data-testid="settings-furigana-toggle"
            checked={defaultFurigana}
            label="Toggle Default Furigana Display"
            onToggle={() => {
              const nextVal = !defaultFurigana;
              setDefaultShowFurigana(nextVal);
              setDefaultFuriganaState(nextVal);
            }}
          />
        </div>
      </PaperCard>

      {/* Appearance: Japanese Color Theme & Motion Accessibility */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="Color Theme & Motion Accessibility"
          titleAs="h2"
          subtitle="Choose a vibrant Japanese palette (WCAG AA compliant) or toggle UI motion for comfort."
          icon={<Palette className="w-4 h-4 text-primary" />}
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {VALID_PALETTES.map((pid) => {
            const pMeta = PALETTE_CATALOG[pid];
            const isSelected = selectedPalette === pid;
            return (
              <button
                key={pid}
                type="button"
                data-testid={`settings-palette-${pid}`}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedPalette(pid);
                  applyPalette(pid);
                }}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1.5 ${
                  isSelected
                    ? 'bg-[var(--surface-subtle)] border-primary ring-2 ring-ring/20 shadow-xs'
                    : 'bg-card border-border hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: pMeta.swatchHex }}
                  />
                  {isSelected && (
                    <span className="text-[10px] font-mono font-bold text-primary">ACTIVE</span>
                  )}
                </div>
                <div className="text-xs font-bold text-foreground truncate">{pMeta.label}</div>
                <div className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                  {pMeta.labelMy}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground block">
                Dark Mode (Obsidian / Night)
              </span>
              <span className="text-[11px] text-muted-foreground block">
                Applies dark surface contrast for your active palette
              </span>
            </div>
            <SettingSwitch
              data-testid="settings-darkmode-toggle"
              checked={themeMode === 'dark'}
              label="Toggle Dark Mode"
              onToggle={() => {
                const nextTheme: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
                setThemeMode(nextTheme);
                applyTheme(nextTheme);
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Animations &amp; Motion</span>
              </span>
              <span className="text-[11px] text-muted-foreground block font-myanmar">
                Animation များ ပိတ်ထားလိုပါက OFF လုပ်နိုင်ပါသည် (Low-end mobile / motion sensitivity)
              </span>
            </div>
            <SettingSwitch
              data-testid="settings-animations-toggle"
              checked={animationsEnabled}
              label="Toggle UI Animations"
              onToggle={() => {
                const next = !animationsEnabled;
                setAnimationsEnabled(next);
                applyAnimationsPreference(next);
              }}
            />
          </div>
        </div>
      </PaperCard>

      {/* Notification Preferences & Quiet Hours */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="Reminders & Quiet Hours"
          titleAs="h2"
          icon={<Bell className="w-4 h-4 text-primary" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div>
              <span className="text-xs font-semibold text-foreground block">In-App Sound &amp; Banners</span>
              <span className="text-[11px] text-muted-foreground">Alerts when blocks finish or break starts</span>
            </div>
            <SettingSwitch
              checked={profile.notificationSettings.inApp}
              label="Toggle In-App Sound and Banners"
              onToggle={() =>
                handleChange('notificationSettings', {
                  ...profile.notificationSettings,
                  inApp: !profile.notificationSettings.inApp,
                })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-foreground block">Browser Notifications</span>
                <StatusBadge
                  data-testid="settings-notif-permission-badge"
                  tone={notifPermission === 'granted' ? 'emerald' : notifPermission === 'denied' ? 'rose' : 'neutral'}
                  size="xs"
                  className="font-mono uppercase"
                >
                  {notifPermission}
                </StatusBadge>
              </div>
              <span className="text-[11px] text-muted-foreground block">Best-effort notification API alerts</span>
              <Button
                data-testid="settings-test-notification-btn"
                type="button"
                variant="secondary"
                size="xs"
                onClick={handleTestReminderNotification}
              >
                Send Test Reminder
              </Button>
            </div>
            <SettingSwitch
              checked={Boolean(profile.notificationSettings.browser) && notifPermission === 'granted'}
              label="Toggle Browser Notifications"
              onToggle={() => {
                void handleToggleBrowserNotifications();
              }}
            />
          </div>

          {(notifTestStatus || notifPermission === 'unsupported' || notifPermission === 'denied') && (
            <div
              data-testid="settings-notif-status-message"
              className={`sm:col-span-2 p-3 rounded-xl border text-xs font-myanmar leading-[1.68] py-2 ${
                notifPermission === 'denied'
                  ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                  : notifPermission === 'unsupported'
                  ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                  : 'bg-[var(--surface-subtle)] border-border text-foreground'
              }`}
            >
              {notifTestStatus || getPermissionStatusMessageMy(notifPermission)}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div className="space-y-1.5 min-w-0 flex-1">
              <span className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5 block">
                နေ့စဉ် လေ့လာချိန် သတိပေးချက် (Daily Study Reminder)
              </span>
              <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 block">
                ရွေးချယ်ထားသော အချိန်တွင် တစ်နေ့တစ်ကြိမ် သတိပေးပါမည် (Server Push မလို၊ Account မလို)။
              </span>
              <div className="flex items-center gap-2 pt-0.5">
                <label
                  htmlFor="daily-reminder-time"
                  className="text-[11px] font-medium text-foreground font-myanmar py-0.5 shrink-0"
                >
                  သတိပေးချိန်:
                </label>
                <input
                  id="daily-reminder-time"
                  data-testid="settings-daily-reminder-time"
                  type="time"
                  value={notifPrefs.dailyReminderTime}
                  disabled={!notifPrefs.dailyReminderEnabled}
                  onChange={(e) =>
                    updateNotifPrefs({ dailyReminderTime: e.target.value })
                  }
                  className="bg-card border border-border rounded-lg px-2.5 py-1 text-xs font-mono text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:opacity-50"
                />
              </div>
            </div>
            <SettingSwitch
              checked={notifPrefs.dailyReminderEnabled}
              label="Toggle Daily Study Reminder"
              onToggle={() =>
                updateNotifPrefs({ dailyReminderEnabled: !notifPrefs.dailyReminderEnabled })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
            <div className="space-y-1 min-w-0">
              <span className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5 block">
                SRS ပြန်လည်လေ့ကျင့်ရန် သတိပေးချက် (SRS-Due Reminder)
              </span>
              <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 block">
                ပြန်ဖြေရန် SRS ကတ် ကျန်ရှိနေပါက တစ်နေ့တစ်ကြိမ် သတိပေးပါမည်။
              </span>
            </div>
            <SettingSwitch
              checked={notifPrefs.srsReminderEnabled}
              label="Toggle SRS Due Reminder"
              onToggle={() =>
                updateNotifPrefs({ srsReminderEnabled: !notifPrefs.srsReminderEnabled })
              }
            />
          </div>

          <div className="sm:col-span-2 text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            မှတ်ချက် — PC Chrome နှင့် Install လုပ်ထားသော Android PWA တွင် App/Tab ဖွင့်ထားချိန် သို့မဟုတ် ပြန်ဖွင့်ချိန်တွင် သတိပေးချက် အလုပ်လုပ်ပါမည်။ Server Push နှင့် Account မသုံးထားပါ။
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Quiet Hours Start</label>
            <input
              type="time"
              value={profile.notificationSettings.quietHoursStart || '22:00'}
              onChange={(e) =>
                handleChange('notificationSettings', {
                  ...profile.notificationSettings,
                  quietHoursStart: e.target.value,
                })
              }
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">Quiet Hours End</label>
            <input
              type="time"
              value={profile.notificationSettings.quietHoursEnd || '07:00'}
              onChange={(e) =>
                handleChange('notificationSettings', {
                  ...profile.notificationSettings,
                  quietHoursEnd: e.target.value,
                })
              }
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            />
          </div>
        </div>
      </PaperCard>

      {/* NotebookLM One-Click Bridge Settings */}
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
                value={newSlotLabel}
                onChange={(e) => setNewSlotLabel(e.target.value)}
                placeholder="Slot label (e.g. N2 Master)"
                className="w-full min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
              />
              <input
                type="url"
                data-testid="notebooklm-slot-url-input"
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

      </div>

      {/* Tab 2: Keyboard Shortcuts */}
      <div
        role="tabpanel"
        data-testid="settings-panel-shortcuts"
        hidden={activeTab !== 'shortcuts'}
        aria-hidden={activeTab !== 'shortcuts'}
        className={activeTab === 'shortcuts' ? 'space-y-6' : 'hidden'}
      >
      {/* Keyboard Shortcuts Customization Section */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="ကီးဘုတ် ဖြတ်လမ်းခလုတ်များ (Keyboard Shortcuts)"
          titleAs="h2"
          subtitle="လေ့ကျင့်ခန်း၊ အသံဖွင့်ခြင်းနှင့် SRS ကတ်များအတွက် မိမိစိတ်ကြိုက် ကီးဘုတ်ခလုတ်များကို သတ်မှတ်နိုင်ပါသည်"
          icon={<Keyboard className="w-5 h-5 text-primary" />}
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                data-testid="settings-export-prefs-btn"
                variant="secondary"
                size="xs"
                onClick={() => {
                  const rawJson = exportUiPreferencesJson();
                  const blob = new Blob([rawJson], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `nihongo-preferences-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  showShortcutFeedback('UI နှင့် ကီးဘုတ်ဆက်တင်များကို JSON အဖြစ် သိမ်းဆည်းပြီးပါပြီ');
                }}
                leftIcon={<Download className="w-3.5 h-3.5 text-muted-foreground" />}
              >
                Export Preferences
              </Button>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  data-testid="settings-import-prefs-input"
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    const res = importUiPreferencesJson(text);
                    if (res.ok) {
                      setDefaultFuriganaState(getDefaultShowFurigana());
                      showShortcutFeedback('UI နှင့် ကီးဘုတ်ဆက်တင်များကို ပြန်လည်တင်သွင်းပြီးပါပြီ');
                    } else {
                      showShortcutFeedback(res.message);
                    }
                    e.target.value = '';
                  }}
                />
                <span
                  data-testid="settings-import-prefs-btn"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition shadow-2xs"
                >
                  <Upload className="w-3.5 h-3.5 text-muted-foreground" />
                  Import Preferences
                </span>
              </label>
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  resetAllBindings();
                  showShortcutFeedback('မူလဖြတ်လမ်းခလုတ်များအတိုင်း အားလုံးပြန်လည်သတ်မှတ်ပြီးပါပြီ');
                }}
                leftIcon={<RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">မူလအတိုင်း ပြန်ထားမည် (Reset Defaults)</span>
              </Button>
            </div>
          }
        />

        {shortcutFeedbackMsg && (
          <div className="p-2.5 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs flex items-center space-x-2 font-myanmar leading-relaxed">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{shortcutFeedbackMsg}</span>
          </div>
        )}

        {recordingAction && (
          <div className="p-3.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-xs text-[var(--tone-indigo-fg)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping shrink-0" />
              <span className="font-myanmar leading-relaxed">
                <strong>{SHORTCUT_REGISTRY[recordingAction]?.nameMy}</strong> ({SHORTCUT_REGISTRY[recordingAction]?.nameEn}) အတွက် ကီးဘုတ်ခလုတ်အသစ်ကို နှိပ်ပါ...
              </span>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setRecordingAction(null)}
              className="self-end sm:self-auto"
            >
              <span className="font-myanmar">ပယ်ဖျက်ရန် (Esc)</span>
            </Button>
          </div>
        )}

        {/* Category Filter Pills */}
        <SegmentedControl
          ariaLabel="Keyboard shortcut categories"
          variant="primary"
          size="sm"
          layout="scroll"
          value={selectedShortcutCategory}
          onChange={(val) => setSelectedShortcutCategory(val)}
          options={[
            { value: 'all', label: 'အားလုံး (All)' },
            { value: 'study', label: 'လေ့ကျင့်ခန်း (Study)' },
            { value: 'choices', label: 'ရွေးချယ်မှု (Choices)' },
            { value: 'srs', label: 'SRS ကတ်များ' },
            { value: 'shadowing', label: 'လိုက်ဆိုမှု (Shadowing)' },
            { value: 'dokkai', label: 'စာဖတ် (Dokkai)' },
            { value: 'global', label: 'အထွေထွေ (Global)' },
          ]}
          className="font-myanmar py-0.5"
        />

        {/* Shortcut Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
          {Object.values(SHORTCUT_REGISTRY)
            .filter((s) => selectedShortcutCategory === 'all' || s.category === selectedShortcutCategory)
            .map((s) => {
              const isRecording = recordingAction === s.id;
              const currentBadge = getDisplayBadge(s.id);
              const isCustomized =
                keyBindings[s.id] &&
                JSON.stringify(keyBindings[s.id]) !== JSON.stringify(s.defaultKeys);

              return (
                <div
                  key={s.id}
                  className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                    isRecording
                      ? 'border-primary ring-2 ring-ring/20 bg-[var(--tone-indigo-bg)]'
                      : 'bg-[var(--surface-subtle)] border-border hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                        {s.nameMy}
                      </span>
                      {isCustomized && (
                        <StatusBadge tone="amber" size="xs" className="font-mono">
                          စိတ်ကြိုက်
                        </StatusBadge>
                      )}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {s.nameEn} &bull; {s.descriptionMy}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <Button
                      type="button"
                      variant={isRecording ? 'primary' : 'secondary'}
                      size="xs"
                      onClick={() => setRecordingAction(s.id)}
                      className="min-w-[58px] font-mono"
                      title="ကလစ်နှိပ်၍ ခလုတ်ပြောင်းလဲနိုင်ပါသည်"
                    >
                      {isRecording ? 'နှိပ်ပါ...' : currentBadge}
                    </Button>

                    {isCustomized && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => updateKeyBinding(s.id, s.defaultKeys)}
                        title="မူလခလုတ်အတိုင်း ပြန်ထားမည်"
                        aria-label={`Reset shortcut for ${s.nameEn}`}
                        className="px-1.5"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </PaperCard>

      </div>

      {/* Tab 3: Cloud Backup, Anki & Storage Diagnostics */}
      <div
        role="tabpanel"
        data-testid="settings-panel-sync"
        hidden={activeTab !== 'sync'}
        aria-hidden={activeTab !== 'sync'}
        className={activeTab === 'sync' ? 'space-y-6' : 'hidden'}
      >
      {/* Google Account & Drive Cloud Backup Section */}
      <PaperCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                isGoogleAuthConnected
                  ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)]'
                  : 'bg-[var(--surface-subtle)] text-muted-foreground border-border'
              }`}
            >
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground flex items-center flex-wrap gap-2">
                Google Account &amp; Drive Backup
                <StatusBadge tone={isGoogleAuthConnected ? 'emerald' : 'neutral'} size="xs" className="font-mono">
                  {isGoogleAuthConnected ? 'Connected' : 'Offline / Local Only'}
                </StatusBadge>
              </h2>
              <p className="text-xs text-muted-foreground font-myanmar leading-relaxed py-0.5">
                Google Drive သို့ သင်ယူမှုမှတ်တမ်းများ Cloud Backup သိမ်းဆည်းခြင်းနှင့် ပြန်လည်ရယူခြင်း
              </p>
            </div>
          </div>

          <div>
            {isGoogleAuthConnected ? (
              <Button
                variant="tint-rose"
                size="sm"
                onClick={handleGoogleSignOut}
                disabled={googleAuthLoading || !!driveActionLoading}
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
              >
                {googleAuthLoading ? 'Signing out...' : 'Sign out'}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleGoogleSignIn}
                disabled={googleAuthLoading || !!driveActionLoading}
                leftIcon={<LogIn className="w-3.5 h-3.5" />}
              >
                {googleAuthLoading ? 'Connecting...' : 'Sign in with Google'}
              </Button>
            )}
          </div>
        </div>

        {/* User / Connection Details */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2.5">
            <User className={`w-4 h-4 ${isGoogleAuthConnected ? 'text-primary' : 'text-muted-foreground'}`} />
            <div>
              <span className="font-semibold text-foreground block">
                {isGoogleAuthConnected
                  ? googleUser?.displayName || 'Google Connected User'
                  : 'No Google Account Linked'}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {isGoogleAuthConnected
                  ? 'Authenticated via Google Identity Services (Drive, Sheets & Calendar Scopes)'
                  : 'Operating in 100% offline-first mode with IndexedDB local storage.'}
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span className="text-[11px] text-muted-foreground block">Last Cloud Backup:</span>
            <span className="font-mono font-medium text-foreground text-[11px]">
              {lastDriveBackupTime ? new Date(lastDriveBackupTime).toLocaleString() : 'Never'}
            </span>
          </div>
        </div>

        {/* Drive Action Status Banner */}
        {driveStatus.message && (
          <div
            className={`p-3 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2 border ${
              driveStatus.type === 'success'
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
            }`}
          >
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              {driveStatus.type === 'success' ? (
                <CheckCircle className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span className="break-words">{driveStatus.message}</span>
            </div>
            {driveStatus.type === 'error' &&
              /permission|unauthorized|expired|insufficient|401|403|scope/i.test(driveStatus.message) && (
                <Button
                  variant="tint-rose"
                  size="xs"
                  onClick={handleGoogleSignIn}
                  disabled={googleAuthLoading}
                >
                  Re-Authorize • ပြန်လည်ချိတ်ဆက်မည်
                </Button>
              )}
          </div>
        )}

        {/* Automatic Cloud Backup (24-Hour Schedule) Card */}
        <PaperCard variant="subtle" padding="sm" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs font-semibold text-foreground">
                  Automatic Cloud Backup (24-Hour Schedule)
                </span>
                {(() => {
                  let badgeTone: StatusTone = 'neutral';
                  let labelText = 'Disabled';
                  if (autoBackupStatus.enabled) {
                    if (autoBackupStatus.state === 'backing_up') {
                      badgeTone = 'indigo';
                      labelText = 'Backing up...';
                    } else if (autoBackupStatus.state === 'auth_required') {
                      badgeTone = 'rose';
                      labelText = 'Auth Required';
                    } else if (autoBackupStatus.state === 'offline') {
                      badgeTone = 'amber';
                      labelText = 'Paused (Offline)';
                    } else if (autoBackupStatus.state === 'error') {
                      badgeTone = 'rose';
                      labelText = 'Retry Pending';
                    } else {
                      badgeTone = 'emerald';
                      labelText = 'Active (24h)';
                    }
                  }
                  return (
                    <StatusBadge
                      tone={badgeTone}
                      size="xs"
                      pulse={autoBackupStatus.state === 'backing_up'}
                      className="font-mono"
                    >
                      {labelText}
                    </StatusBadge>
                  );
                })()}
              </div>
              <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                ၂၄ နာရီတစ်ကြိမ် သင်ယူမှုမှတ်တမ်းများကို Google Drive သို့ အလိုအလျောက် သီးသန့် backup ပြုလုပ်ပေးပါမည်
              </p>
            </div>

            <SettingSwitch
              checked={autoBackupStatus.enabled}
              label="Toggle Automatic Cloud Backup"
              onToggle={() => handleToggleAutoBackup(!autoBackupStatus.enabled)}
            />
          </div>

          {/* Schedule & Backup Timing Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
            <div className="p-2.5 rounded-lg bg-card border border-border space-y-1">
              <span className="text-[11px] text-muted-foreground block">Last Auto Backup:</span>
              <span className="font-mono font-medium text-foreground text-[11px]">
                {autoBackupStatus.lastSuccessfulBackup
                  ? new Date(autoBackupStatus.lastSuccessfulBackup).toLocaleString()
                  : 'Never (Pending initial run)'}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-card border border-border space-y-1">
              <span className="text-[11px] text-muted-foreground block">Next Scheduled Backup:</span>
              <span className="font-mono font-medium text-foreground text-[11px]">
                {!autoBackupStatus.enabled
                  ? 'Disabled'
                  : autoBackupStatus.nextScheduledBackup && !isNaN(Date.parse(autoBackupStatus.nextScheduledBackup))
                  ? new Date(autoBackupStatus.nextScheduledBackup).toLocaleString()
                  : autoBackupStatus.nextScheduledBackup || 'Every 24 Hours'}
              </span>
            </div>
          </div>

          {/* Auth Required Alert Banner */}
          {autoBackupStatus.enabled && autoBackupStatus.state === 'auth_required' && (
            <div className="p-3 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-xs text-[var(--tone-rose-fg)] flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  {autoBackupStatus.lastError ||
                    'Google authorization required. Please connect or re-authorize to resume automatic backups.'}
                </span>
              </div>
              <Button
                data-testid="settings-reauth-autobackup-btn"
                variant="tint-rose"
                size="xs"
                onClick={async () => {
                  await handleGoogleSignIn();
                  await handleRunAutoBackupNow();
                }}
                disabled={googleAuthLoading || autoBackupStatus.inProgress}
              >
                Re-Authorize &amp; Backup Now
              </Button>
            </div>
          )}

          {/* Error Banner with Retry */}
          {autoBackupStatus.enabled && autoBackupStatus.state === 'error' && autoBackupStatus.lastError && (
            <div className="p-2.5 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs text-[var(--tone-amber-fg)] flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="break-words">
                Backup issue: {autoBackupStatus.lastError}. Retrying automatically with backoff.
              </span>
            </div>
          )}

          {/* Manual Run Now Action for Auto Backup */}
          {autoBackupStatus.enabled && isGoogleAuthConnected && autoBackupStatus.state !== 'auth_required' && (
            <div className="flex justify-end pt-0.5">
              <Button
                variant="tint-indigo"
                size="xs"
                onClick={handleRunAutoBackupNow}
                disabled={autoBackupStatus.inProgress}
                leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${autoBackupStatus.inProgress ? 'animate-spin' : ''}`} />}
              >
                {autoBackupStatus.inProgress ? 'Backing up...' : 'Run Auto Backup Now'}
              </Button>
            </div>
          )}
        </PaperCard>

        {/* Cloud Backup & Restore Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Button
            variant="primary"
            size="sm"
            onClick={handleGoogleDriveBackup}
            disabled={!isGoogleAuthConnected || !!driveActionLoading}
            leftIcon={<Upload className={`w-3.5 h-3.5 ${driveActionLoading === 'backup' ? 'animate-bounce' : ''}`} />}
          >
            {driveActionLoading === 'backup' ? 'Backing up to Drive...' : 'Backup to Google Drive'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleGoogleDriveRestore}
            disabled={!isGoogleAuthConnected || !!driveActionLoading}
            leftIcon={<Download className={`w-3.5 h-3.5 ${driveActionLoading === 'restore' ? 'animate-bounce' : ''}`} />}
          >
            {driveActionLoading === 'restore' ? 'Restoring from Drive...' : 'Restore from Google Drive'}
          </Button>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Backups are encrypted in transit and saved to your personal Google Drive in the{' '}
          <code className="bg-[var(--surface-subtle)] border border-border px-1.5 py-0.5 rounded font-mono text-[10px]">
            Japanese-N2-Master
          </code>{' '}
          folder.
        </p>
      </PaperCard>

      {/* PWA Offline Storage & Sync Diagnostics Section */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="PWA Offline Storage & Sync Diagnostics"
          titleAs="h2"
          icon={<Database className="w-4 h-4 text-[var(--tone-emerald-fg)]" />}
          actions={
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <Button
                variant="secondary"
                size="xs"
                onClick={handleOpenModal}
                leftIcon={<Activity className="w-3.5 h-3.5 text-primary" />}
              >
                Full Diagnostic Inspector
              </Button>
              <StatusBadge tone="emerald" size="xs" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                100% Offline-First
              </StatusBadge>
            </div>
          }
        />

        {backupStatus && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center space-x-2 border ${
              backupStatus.type === 'success'
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
            }`}
          >
            {backupStatus.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{backupStatus.message}</span>
          </div>
        )}

        {/* Clear Health Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* 1. Local Storage Usage / Quota Status */}
          <PaperCard variant="subtle" padding="sm" className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground flex items-center">
                <HardDrive className="w-3.5 h-3.5 mr-1.5 text-[var(--tone-emerald-fg)]" /> Storage Usage
              </span>
              <StatusBadge tone="emerald" size="xs" className="font-mono">
                {diag?.storage.isPersisted ? 'Persistent' : 'Best-effort'}
              </StatusBadge>
            </div>
            <div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-lg font-bold text-foreground font-mono tabular-nums">
                  {diag?.storage.usageFormatted || '0 B'}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  / {diag?.storage.quotaFormatted || 'Quota'}
                </span>
              </div>
              <ProgressBar
                value={Math.max(2, diag?.storage.usagePercentage || 0)}
                size="xs"
                tone="emerald"
                className="mt-1.5"
              />
              <span className="text-[10px] text-muted-foreground mt-1 block">
                {diag?.storage.usagePercentage || 0}% of allocated disk quota
              </span>
            </div>
          </PaperCard>

          {/* 2. Total Cached Lesson Packs Count & Sync Status */}
          <PaperCard variant="subtle" padding="sm" className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground flex items-center">
                <BookOpen className="w-3.5 h-3.5 mr-1.5 text-primary" /> Cached Lesson Packs
              </span>
              <StatusBadge
                tone={diag?.cacheAndSync.syncStatus === 'synced' ? 'emerald' : 'amber'}
                size="xs"
                className="font-mono"
              >
                {diag?.cacheAndSync.syncStatus === 'synced' ? 'Synced (100%)' : 'Partial Cache'}
              </StatusBadge>
            </div>
            <div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-lg font-bold text-foreground font-mono tabular-nums">
                  {diag?.cacheAndSync.cachedPacksCount ?? 0}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  / {diag?.cacheAndSync.totalPublishedPacks ?? 0} published
                </span>
              </div>
              <ProgressBar
                value={diag?.cacheAndSync.syncPercentage || 0}
                size="xs"
                tone="indigo"
                className="mt-1.5"
              />
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1">
                <span>{diag?.cacheAndSync.syncPercentage || 0}% cached offline</span>
                {diag?.cacheAndSync.syncStatus !== 'synced' && (
                  <button
                    type="button"
                    onClick={handlePrecacheAll}
                    disabled={!!actionLoading}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Pre-cache all
                  </button>
                )}
              </div>
            </div>
          </PaperCard>

          {/* 3. Pending Offline Actions Queue Count */}
          <PaperCard variant="subtle" padding="sm" className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground flex items-center">
                <Zap className="w-3.5 h-3.5 mr-1.5 text-[var(--tone-amber-fg)]" /> Offline Action Queue
              </span>
              <StatusBadge
                tone={(diag?.pendingQueue.count || 0) === 0 ? 'emerald' : 'amber'}
                size="xs"
                className="font-mono"
              >
                {(diag?.pendingQueue.count || 0) === 0 ? 'In Sync' : 'Queued'}
              </StatusBadge>
            </div>
            <div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-lg font-bold text-foreground font-mono tabular-nums">
                  {diag?.pendingQueue.count ?? 0}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  pending operations
                </span>
              </div>
              <ProgressBar
                value={(diag?.pendingQueue.count || 0) > 0 ? 100 : 0}
                size="xs"
                tone="amber"
                className="mt-1.5"
              />
              <span className="text-[10px] text-muted-foreground mt-1 block">
                {(diag?.pendingQueue.count || 0) === 0
                  ? 'Local IndexedDB state up-to-date'
                  : 'Pending local synchronization'}
              </span>
            </div>
          </PaperCard>
        </div>

        {/* Live IndexedDB Record Inspection Snapshot */}
        <PaperCard variant="subtle" padding="sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-foreground">
              IndexedDB (Dexie) Live Entity Breakdown
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">
              Database: {diag?.dbStatus.name || 'NihongoN2MasterDB'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded-lg bg-card border border-border">
              <span className="text-sm font-bold text-primary font-mono tabular-nums block">
                {diag?.tables.srsCards ?? 0}
              </span>
              <span className="text-[10px] text-muted-foreground">SRS Cards</span>
            </div>
            <div className="p-2 rounded-lg bg-card border border-border">
              <span className="text-sm font-bold text-[var(--tone-emerald-fg)] font-mono tabular-nums block">
                {diag?.tables.masteryRecords ?? 0}
              </span>
              <span className="text-[10px] text-muted-foreground">Mastery Records</span>
            </div>
            <div className="p-2 rounded-lg bg-card border border-border">
              <span className="text-sm font-bold text-foreground font-mono tabular-nums block">
                {diag?.tables.kanaRecords ?? 0}
              </span>
              <span className="text-[10px] text-muted-foreground">Kana Records</span>
            </div>
            <div className="p-2 rounded-lg bg-card border border-border">
              <span className="text-sm font-bold text-foreground font-mono tabular-nums block">
                {diag?.tables.assessments ?? 0}
              </span>
              <span className="text-[10px] text-muted-foreground">Readiness Tests</span>
            </div>
          </div>
        </PaperCard>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <Button
            variant="tint-emerald"
            size="sm"
            onClick={handleExportBackup}
            disabled={!!actionLoading}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export JSON Backup
          </Button>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => fileInputRef.current?.click()}
              disabled={!!actionLoading}
              leftIcon={<Upload className="w-3.5 h-3.5 text-muted-foreground" />}
            >
              Import JSON Backup
            </Button>
          </div>

          <Button
            variant="tint-rose"
            size="sm"
            onClick={handleClearCacheAndResync}
            disabled={!!actionLoading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${actionLoading === 'resync' ? 'animate-spin' : ''}`} />}
          >
            Clear Cache &amp; Re-sync
          </Button>
        </div>

        {/* Dry-Run Backup Restore Preview Card (Pre-Import Safety) */}
        {pendingBackupPreview && (
          <SettingsBackupPreviewCard
            preview={pendingBackupPreview}
            isRestoring={actionLoading === 'import'}
            onConfirmRestore={handleConfirmImportBackup}
            onCancel={() => setPendingBackupPreview(null)}
          />
        )}

        {/* Per-Level Offline Lesson Pack Downloader (N5-N2 Selective Runtime Cache) */}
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
                    {st.cachedPacks}/{st.totalPacks} ({st.percentage}%)
                  </span>
                </div>
                <div className="text-[10px] font-mono text-muted-foreground flex items-center justify-between">
                  <span>MP3: {st.cachedAudio}/{st.totalAudio}</span>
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

        {/* Anki Live Connection Status & Bridge */}
        <AnkiSyncManager className="mt-2" />

        {/* Anki Flashcard Deck Exporter Card */}
        <PaperCard variant="subtle" padding="sm" className="space-y-3 mt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <span className="text-sm font-bold text-foreground font-myanmar leading-relaxed">
                  📤 Export to Anki (.tsv) — Weak Items / Level Deck
                </span>
                <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                  Anki 2.1+ / AnkiDroid
                </StatusBadge>
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Generate clean UTF-8 tab-separated values (<strong>Japanese_Kanji</strong>, <strong>Reading_Furigana</strong>, <strong>Burmese_Meaning</strong>, <strong>Example_Sentence</strong>, <strong>JLPT_Level_Tag</strong>) ready for 1-click import into Anki Desktop or AnkiDroid.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={handleExportAnki}
              disabled={!!actionLoading}
              leftIcon={<Download className="w-4 h-4" />}
              className="shrink-0"
            >
              {actionLoading === 'anki' ? 'Exporting...' : 'Download Anki (.tsv)'}
            </Button>
          </div>

          {/* Scope Selector Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider font-semibold">
              Deck Scope:
            </span>
            {[
              { id: 'weak_items' as const, label: '🔥 Weak Items (အားနည်းချက်များ)', isRose: true },
              { id: 'n2' as const, label: 'N2 Level', isRose: false },
              { id: 'n3' as const, label: 'N3 Level', isRose: false },
              { id: 'n4' as const, label: 'N4 Level', isRose: false },
              { id: 'n5' as const, label: 'N5 Level', isRose: false },
              { id: 'all' as const, label: `All Saved (${diag?.tables.srsCards ?? 0})`, isRose: false },
              { id: 'mined' as const, label: 'Mined Only', isRose: false },
            ].map((scopeItem) => {
              const active = ankiScope === scopeItem.id;
              return (
                <Button
                  key={scopeItem.id}
                  type="button"
                  size="xs"
                  variant={active ? (scopeItem.isRose ? 'danger' : 'primary') : 'secondary'}
                  onClick={() => setAnkiScope(scopeItem.id)}
                  className="font-mono"
                >
                  {scopeItem.label}
                </Button>
              );
            })}
          </div>
        </PaperCard>
      </PaperCard>

      </div>

      {/* Tab 4: App Install Guide, Danger Zone & Reset Confirmation Modal */}
      <SettingsDangerResetSection
        activeTab={activeTab}
        isInstalled={isInstalled}
        deferredPrompt={deferredPrompt}
        onInstallApp={handleInstallApp}
        isResetModalOpen={isResetModalOpen}
        setIsResetModalOpen={setIsResetModalOpen}
        isResetting={isResetting}
        onConfirmReset={handleConfirmReset}
      />

      {/* Storage Diagnostics Modal (lazy on demand) */}
      {isModalOpen && (
        <Suspense fallback={null}>
          <StorageDiagnosticsModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onDataRestored={() => {
              if (onDataRestored) onDataRestored();
              fetchDiagnostics();
            }}
          />
        </Suspense>
      )}

      {/* Japanese Voice Setup Guide Modal (lazy on demand) */}
      {isVoiceGuideOpen && (
        <Suspense fallback={null}>
          <VoiceSetupGuideModal
            isOpen={isVoiceGuideOpen}
            onClose={() => setIsVoiceGuideOpen(false)}
            ttsDiag={ttsDiag}
            onRecheckVoices={handleRecheckVoices}
            onTestVoice={handleTestVoice}
            isTesting={ttsTesting}
          />
        </Suspense>
      )}
    </PageContainer>
  );
};
