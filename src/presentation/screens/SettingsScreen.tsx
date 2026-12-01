import React, { useState, useRef, useEffect } from 'react';
import {
  Settings,
  Shield,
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
  Smartphone,
  BookOpen,
  Zap,
  Activity,
  Layers,
  Sparkles,
  Keyboard,
  RotateCcw,
  Trash2,
  AlertTriangle,
  Volume2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  User,
  Clock,
} from 'lucide-react';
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
import { resetApplicationData } from '../../data/db/reset-app';
import { BackupManager } from '../../data/backup/backup-manager';
import { AnkiExporter, AnkiExportScope } from '../../data/backup/anki-exporter';
import {
  OfflineSyncManager,
  OfflineStorageDiagnostics,
} from '../../data/sync/offline-sync-manager';
import { StorageDiagnosticsModal } from '../components/StorageDiagnosticsModal';
import { AnkiSyncManager } from '../components/AnkiSyncManager';
import { PWAInstallGuideCard } from '../components/PWAInstallGuideCard';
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
import { ModalShell } from '../components/ui/ModalShell';

const SettingSwitch: React.FC<{
  checked: boolean;
  label: string;
  onToggle: () => void;
}> = ({ checked, label, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      checked ? 'bg-indigo-600 justify-end' : 'bg-[var(--border-strong)] justify-start'
    }`}
  >
    <span className="bg-white w-4 h-4 rounded-full shadow-xs" />
  </button>
);

interface SettingsScreenProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onDataRestored?: () => void;
  onOpenDiagnosticsModal?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  profile,
  onUpdateProfile,
  onDataRestored,
  onOpenDiagnosticsModal,
}) => {
  const [backupStatus, setBackupStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [diag, setDiag] = useState<OfflineStorageDiagnostics | null>(null);
  const [loadingDiag, setLoadingDiag] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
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

  useEffect(() => {
    checkJapaneseVoiceSupport().then(setTtsDiag);
  }, []);

  const handleTestVoice = async () => {
    setTtsTesting(true);
    setTtsTestResult(null);
    const res = await testJapaneseVoiceSpeech();
    setTtsTesting(false);
    if (res.success) {
      setTtsTestResult(`အသံထွက် စမ်းသပ်မှု အောင်မြင်ပါသည် (${res.voiceName})`);
    } else {
      setTtsTestResult(`အသံထွက် ချို့ယွင်းချက်: ${res.error}`);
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
      setShortcutFeedbackMsg(`"${SHORTCUT_REGISTRY[recordingAction]?.nameMy}" အတွက် ခလုတ်ပြောင်းလဲပြီးပါပြီ`);
      setTimeout(() => setShortcutFeedbackMsg(null), 3500);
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
      const json = await BackupManager.exportToJson();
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
      setActionLoading('import');
      const text = await file.text();
      const result = await BackupManager.restoreFromJson(text);
      if (result.success) {
        setBackupStatus({ type: 'success', message: result.message || 'Backup successfully restored.' });
        if (onDataRestored) {
          onDataRestored();
        }
        fetchDiagnostics();
      } else {
        setBackupStatus({ type: 'error', message: result.message });
      }
    } catch (err: any) {
      setBackupStatus({ type: 'error', message: 'Failed to parse backup file.' });
    } finally {
      setActionLoading(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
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
    if (!window.confirm('Clear temporary lesson cache and re-sync local IndexedDB indices? Your study records, SRS cards, and profile will be safely preserved and verified.')) {
      return;
    }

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

      const jsonContent = await BackupManager.exportToJson();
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

      const restoreResult = await BackupManager.restoreFromJson(backupJson);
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
              <p className="text-[11px] text-muted-foreground font-myanmar leading-relaxed py-0.5">
                {ttsDiag?.hasJaVoice
                  ? `စက်အတွင်း ဂျပန်အသံထွက် (${ttsDiag.japaneseVoices.length} ခု) အဆင်သင့်ရှိပါသည်။ Shadowing နှင့် Listening များတွင် အလိုအလျောက် သုံးစွဲမည်။`
                  : 'စက်တွင် ဂျပန်အသံထွက် မရှိသေးပါသဖြင့် Romaji ဖတ်နည်းနှင့် Pitch Accent အသံအတက်အကျ မျဉ်းကွေးများဖြင့် အထောက်အကူပြုထားပါသည်။'}
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={handleTestVoice}
              disabled={ttsTesting}
              leftIcon={<Volume2 className="w-3.5 h-3.5" />}
              className="shrink-0"
            >
              <span className="font-myanmar">
                {ttsTesting ? 'စမ်းသပ်နေသည်...' : 'Test Voice (အသံ စမ်းသပ်မည်)'}
              </span>
            </Button>
          </div>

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
              value={profile.dailyTargetMinutes}
              onChange={(e) => handleChange('dailyTargetMinutes', Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
            >
              <option value={360}>6 Hours (360 min) — Standard Full-Day Immersion</option>
              <option value={180}>3 Hours (180 min) — Accelerated Part-Time</option>
              <option value={120}>2 Hours (120 min) — Consistent Pace</option>
              <option value={60}>1 Hour (60 min) — Maintenance</option>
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
            <div>
              <span className="text-xs font-semibold text-foreground block">Browser Notifications</span>
              <span className="text-[11px] text-muted-foreground">Best-effort notification API alerts</span>
            </div>
            <SettingSwitch
              checked={profile.notificationSettings.browser}
              label="Toggle Browser Notifications"
              onToggle={() =>
                handleChange('notificationSettings', {
                  ...profile.notificationSettings,
                  browser: !profile.notificationSettings.browser,
                })
              }
            />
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

      {/* Keyboard Shortcuts Customization Section */}
      <PaperCard className="space-y-4">
        <SectionHeader
          title="ကီးဘုတ် ဖြတ်လမ်းခလုတ်များ (Keyboard Shortcuts)"
          titleAs="h2"
          subtitle="လေ့ကျင့်ခန်း၊ အသံဖွင့်ခြင်းနှင့် SRS ကတ်များအတွက် မိမိစိတ်ကြိုက် ကီးဘုတ်ခလုတ်များကို သတ်မှတ်နိုင်ပါသည်"
          icon={<Keyboard className="w-5 h-5 text-primary" />}
          actions={
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                resetAllBindings();
                setShortcutFeedbackMsg('မူလဖြတ်လမ်းခလုတ်များအတိုင်း အားလုံးပြန်လည်သတ်မှတ်ပြီးပါပြီ');
                setTimeout(() => setShortcutFeedbackMsg(null), 3500);
              }}
              leftIcon={<RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />}
            >
              <span className="font-myanmar">မူလအတိုင်း ပြန်ထားမည် (Reset Defaults)</span>
            </Button>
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
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {[
            { id: 'all', label: 'အားလုံး (All)' },
            { id: 'study', label: 'လေ့ကျင့်ခန်း (Study)' },
            { id: 'choices', label: 'ရွေးချယ်မှု (Choices)' },
            { id: 'srs', label: 'SRS ကတ်များ' },
            { id: 'shadowing', label: 'လိုက်ဆိုမှု (Shadowing)' },
            { id: 'dokkai', label: 'စာဖတ် (Dokkai)' },
            { id: 'global', label: 'အထွေထွေ (Global)' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedShortcutCategory(cat.id as any)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition cursor-pointer text-xs font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selectedShortcutCategory === cat.id
                  ? 'bg-indigo-600 text-white font-medium shadow-xs'
                  : 'bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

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
                      <span className="text-xs font-semibold text-foreground truncate font-myanmar leading-relaxed">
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
                    <button
                      type="button"
                      onClick={() => setRecordingAction(s.id)}
                      className={`min-w-[58px] px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold border transition cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isRecording
                          ? 'bg-indigo-600 border-transparent text-white shadow-xs'
                          : 'bg-card hover:bg-muted border-border text-foreground shadow-2xs'
                      }`}
                      title="ကလစ်နှိပ်၍ ခလုတ်ပြောင်းလဲနိုင်ပါသည်"
                    >
                      {isRecording ? 'နှိပ်ပါ...' : currentBadge}
                    </button>

                    {isCustomized && (
                      <button
                        type="button"
                        onClick={() => updateKeyBinding(s.id, s.defaultKeys)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                        title="မူလခလုတ်အတိုင်း ပြန်ထားမည်"
                        aria-label={`Reset shortcut for ${s.nameEn}`}
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </PaperCard>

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
              <p className="text-[11px] text-muted-foreground font-myanmar leading-relaxed py-0.5">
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
                variant="tint-rose"
                size="xs"
                onClick={handleGoogleSignIn}
                disabled={googleAuthLoading}
              >
                Re-Authorize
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
                <button
                  key={scopeItem.id}
                  type="button"
                  onClick={() => setAnkiScope(scopeItem.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? scopeItem.isRose
                        ? 'bg-rose-600 text-white font-bold shadow-xs'
                        : 'bg-indigo-600 text-white font-bold shadow-xs'
                      : 'bg-card hover:bg-muted text-foreground border border-border shadow-2xs'
                  }`}
                >
                  {scopeItem.label}
                </button>
              );
            })}
          </div>
        </PaperCard>
      </PaperCard>

      {/* PWA Installation & Share Guide Hub in Burmese */}
      <PWAInstallGuideCard
        isInstalled={isInstalled}
        deferredPrompt={deferredPrompt}
        onInstall={handleInstallApp}
      />

      {/* Danger Zone: Reset App / New Game */}
      <PaperCard variant="danger" accent="rose" className="space-y-4">
        <SectionHeader
          title="Danger Zone · အန္တရာယ်ဇုန် (Reset Application)"
          titleAs="h2"
          subtitle="လေ့ကျင့်ထားသော တိုးတက်မှုများ၊ စာမေးပွဲရလဒ်များနှင့် ဆက်တင်အားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပြီး ပထမနေ့အတိုင်း အသစ်ပြန်စတင်ပါမည်"
          icon={<AlertTriangle className="w-5 h-5 text-[var(--tone-rose-fg)]" />}
        />

        <div className="p-4 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-foreground block">
              Reset App Progress (New Game)
            </span>
            <p className="text-[11px] text-muted-foreground max-w-xl leading-relaxed">
              Permanently wipes all SRS review intervals, mastery records, grammar cram logs, customized keyboard shortcuts, and local storage. The app will immediately reload into a fresh, Day 1 state.
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsResetModalOpen(true)}
            leftIcon={<Trash2 className="w-4 h-4" />}
            className="shrink-0"
          >
            Reset App Progress (New Game)
          </Button>
        </div>
      </PaperCard>

      {/* Strict Confirmation Modal for Reset Application / New Game */}
      <ModalShell
        isOpen={isResetModalOpen}
        onClose={() => !isResetting && setIsResetModalOpen(false)}
        size="md"
        title="Are you sure you want to completely wipe all learning progress and start from zero?"
        subtitle="This action cannot be undone. (ဤလုပ်ဆောင်ချက်ကို ပြန်လည်ပြင်ဆင်၍ မရနိုင်ပါ။)"
        icon={<AlertTriangle className="w-5 h-5 text-[var(--tone-rose-fg)]" />}
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={isResetting}
              onClick={() => setIsResetModalOpen(false)}
            >
              <span className="font-myanmar">မဖျက်တော့ပါ (Cancel)</span>
            </Button>

            <Button
              variant="danger"
              size="sm"
              disabled={isResetting}
              onClick={handleConfirmReset}
              leftIcon={
                isResetting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )
              }
            >
              <span className="font-myanmar">
                {isResetting
                  ? 'အချက်အလက်များ ရှင်းလင်းနေပါသည်...'
                  : 'ဟုတ်ကဲ့၊ အကုန်ဖျက်ပြီး အသစ်ပြန်စမည် (Wipe & Restart)'}
              </span>
            </Button>
          </div>
        }
      >
        <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-2 text-xs text-foreground">
          <span className="text-[11px] font-semibold text-muted-foreground block uppercase tracking-wider font-myanmar">
            အောက်ပါ အချက်အလက်များ အားလုံး အပြီးတိုင် ပျက်ပြယ်သွားပါမည်:
          </span>
          <ul className="space-y-1.5 text-[11px] text-muted-foreground font-myanmar leading-relaxed">
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              <span>All SRS Flashcards &amp; Repetition Intervals (SRS ကတ်များ)</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              <span>Grammar Cram, Star Scramble &amp; Choukai Drills (လေ့ကျင့်ခန်းမှတ်တမ်းများ)</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              <span>Official Mock Exam Scores &amp; Readiness Tests (စာမေးပွဲရလဒ်များ)</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              <span>Custom Keyboard Shortcuts &amp; Preferences (စိတ်ကြိုက်ဆက်တင်များ)</span>
            </li>
          </ul>
        </div>
      </ModalShell>

      {/* Storage Diagnostics Modal */}
      <StorageDiagnosticsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDataRestored={() => {
          if (onDataRestored) onDataRestored();
          fetchDiagnostics();
        }}
      />
    </PageContainer>
  );
};
