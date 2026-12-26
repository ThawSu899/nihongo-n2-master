import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { UserProfile } from '../../../domain/models/types';
import {
  BrowserNotificationPermission,
  NotificationPrefs,
  getNotificationPermission,
  getPermissionStatusMessageMy,
  loadNotificationPrefs,
  requestBrowserNotificationPermission,
  saveNotificationPrefs,
  sendBrowserNotification,
} from '../../../services/notifications';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';
import { SettingSwitch } from './SettingSwitch';

export interface SettingsNotificationsSectionProps {
  notificationSettings: UserProfile['notificationSettings'];
  onUpdateNotificationSettings: (next: UserProfile['notificationSettings']) => void;
}

export const SettingsNotificationsSection: React.FC<SettingsNotificationsSectionProps> = ({
  notificationSettings,
  onUpdateNotificationSettings,
}) => {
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
    const currentlyEnabled = Boolean(notificationSettings.browser);
    if (currentlyEnabled) {
      onUpdateNotificationSettings({
        ...notificationSettings,
        browser: false,
      });
      setNotifTestStatus('Browser Notification များကို ပိတ်ထားလိုက်ပါပြီ။');
      return;
    }

    const currentPerm = getNotificationPermission();
    setNotifPermission(currentPerm);

    if (currentPerm === 'unsupported' || currentPerm === 'denied') {
      onUpdateNotificationSettings({
        ...notificationSettings,
        browser: false,
      });
      setNotifTestStatus(getPermissionStatusMessageMy(currentPerm));
      return;
    }

    if (currentPerm === 'granted') {
      onUpdateNotificationSettings({
        ...notificationSettings,
        browser: true,
      });
      setNotifTestStatus(getPermissionStatusMessageMy('granted'));
      return;
    }

    // Only request permission in direct response to the user tapping enable
    const res = await requestBrowserNotificationPermission();
    setNotifPermission(res.permission);
    setNotifTestStatus(res.messageMy);
    onUpdateNotificationSettings({
      ...notificationSettings,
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

  return (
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
            checked={notificationSettings.inApp}
            label="Toggle In-App Sound and Banners"
            onToggle={() =>
              onUpdateNotificationSettings({
                ...notificationSettings,
                inApp: !notificationSettings.inApp,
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
            checked={Boolean(notificationSettings.browser) && notifPermission === 'granted'}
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
          <label htmlFor="settings-quiet-hours-start" className="text-xs font-medium text-foreground block">Quiet Hours Start</label>
          <input
            id="settings-quiet-hours-start"
            type="time"
            value={notificationSettings.quietHoursStart || '22:00'}
            onChange={(e) =>
              onUpdateNotificationSettings({
                ...notificationSettings,
                quietHoursStart: e.target.value,
              })
            }
            className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-quiet-hours-end" className="text-xs font-medium text-foreground block">Quiet Hours End</label>
          <input
            id="settings-quiet-hours-end"
            type="time"
            value={notificationSettings.quietHoursEnd || '07:00'}
            onChange={(e) =>
              onUpdateNotificationSettings({
                ...notificationSettings,
                quietHoursEnd: e.target.value,
              })
            }
            className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 shadow-2xs"
          />
        </div>
      </div>
    </PaperCard>
  );
};
