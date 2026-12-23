import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import {
  DEFAULT_NOTIFICATION_PREFS,
  NOTIFICATION_PREFS_STORAGE_KEY,
  checkAndSendScheduledReminders,
  getPermissionStatusMessageMy,
  isWithinQuietHours,
  loadNotificationPrefs,
  requestBrowserNotificationPermission,
  saveNotificationPrefs,
  sendBrowserNotification,
  shouldTriggerDailyReminder,
  shouldTriggerSrsReminder,
} from '../src/services/notifications';
import { SettingsScreen } from '../src/presentation/screens/SettingsScreen';

describe('Local Browser & Android PWA Notifications (No Server Push)', () => {
  const originalWindowDesc = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const originalNavigatorDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const originalLocalStorage = globalThis.localStorage;

  const setMockWindow = (val: any) => {
    Object.defineProperty(globalThis, 'window', {
      value: val,
      configurable: true,
      writable: true,
    });
  };

  const setMockNavigator = (val: any) => {
    Object.defineProperty(globalThis, 'navigator', {
      value: val,
      configurable: true,
    });
  };

  beforeEach(() => {
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const k of Object.keys(store)) delete store[k];
      },
    };
  });

  afterEach(() => {
    if (originalWindowDesc) {
      Object.defineProperty(globalThis, 'window', originalWindowDesc);
    } else {
      delete (globalThis as any).window;
    }
    if (originalNavigatorDesc) {
      Object.defineProperty(globalThis, 'navigator', originalNavigatorDesc);
    }
    (globalThis as any).localStorage = originalLocalStorage;
    vi.restoreAllMocks();
  });

  it('persists daily reminder time and SRS toggle prefs safely with validation', () => {
    expect(loadNotificationPrefs()).toEqual(DEFAULT_NOTIFICATION_PREFS);
    const saved = saveNotificationPrefs({
      dailyReminderEnabled: true,
      dailyReminderTime: '08:30',
      srsReminderEnabled: false,
    });
    expect(saved.dailyReminderTime).toBe('08:30');
    expect(saved.srsReminderEnabled).toBe(false);
    expect(loadNotificationPrefs().dailyReminderTime).toBe('08:30');

    // Invalid time falls back safely to default 19:00
    saveNotificationPrefs({ dailyReminderTime: '99:99' });
    expect(loadNotificationPrefs().dailyReminderTime).toBe('19:00');
    expect(globalThis.localStorage.getItem(NOTIFICATION_PREFS_STORAGE_KEY)).toBeTruthy();
  });

  it('returns clear Burmese messages when unsupported or denied', async () => {
    setMockWindow({});
    const unsupported = await requestBrowserNotificationPermission();
    expect(unsupported.permission).toBe('unsupported');
    expect(unsupported.messageMy).toContain('မပံ့ပိုးပါ');

    expect(getPermissionStatusMessageMy('denied')).toContain('ပိတ်ထားပါသည်');
    expect(getPermissionStatusMessageMy('granted')).toContain('ခွင့်ပြုပြီးပါပြီ');
  });

  it('requests permission only when requestBrowserNotificationPermission is called explicitly', async () => {
    const reqMock = vi.fn().mockResolvedValue('granted');
    const NotificationMock = Object.assign(vi.fn(), {
      permission: 'default',
      requestPermission: reqMock,
    });
    setMockWindow({ Notification: NotificationMock });

    const res = await requestBrowserNotificationPermission();
    expect(reqMock).toHaveBeenCalledTimes(1);
    expect(res.permission).toBe('granted');
  });

  it('prefers ServiceWorkerRegistration.showNotification for Android PWA and falls back to window Notification', async () => {
    const showNotification = vi.fn().mockResolvedValue(undefined);
    const WindowNotif = vi.fn();
    (WindowNotif as any).permission = 'granted';
    setMockWindow({ Notification: WindowNotif });
    setMockNavigator({
      serviceWorker: {
        getRegistration: vi.fn().mockResolvedValue({ showNotification }),
        ready: Promise.resolve({ showNotification }),
      },
    });

    const swResult = await sendBrowserNotification({
      title: 'Test SW',
      body: 'Body SW',
      tag: 'tag-sw',
    });
    expect(swResult).toEqual({ sent: true, via: 'service-worker' });
    expect(showNotification).toHaveBeenCalledTimes(1);
    expect(WindowNotif).not.toHaveBeenCalled();

    // Fallback when no SW registration is available
    setMockNavigator({});
    const winResult = await sendBrowserNotification({
      title: 'Test Win',
      body: 'Body Win',
      tag: 'tag-win',
    });
    expect(winResult).toEqual({ sent: true, via: 'window' });
    expect(WindowNotif).toHaveBeenCalledTimes(1);
  });

  it('respects overnight quiet hours, chosen daily reminder time, and once-per-day deduplication', async () => {
    expect(isWithinQuietHours(new Date(2026, 11, 23, 23, 30), '22:00', '07:00')).toBe(true);
    expect(isWithinQuietHours(new Date(2026, 11, 23, 6, 59), '22:00', '07:00')).toBe(true);
    expect(isWithinQuietHours(new Date(2026, 11, 23, 19, 0), '22:00', '07:00')).toBe(false);

    const prefs = { ...DEFAULT_NOTIFICATION_PREFS, dailyReminderTime: '19:00' };
    // Before chosen time -> false
    expect(
      shouldTriggerDailyReminder({
        browserEnabled: true,
        permission: 'granted',
        prefs,
        dueSrsCount: 5,
        now: new Date(2026, 11, 23, 18, 59),
      })
    ).toBe(false);
    // At chosen time -> true
    expect(
      shouldTriggerDailyReminder({
        browserEnabled: true,
        permission: 'granted',
        prefs,
        dueSrsCount: 5,
        now: new Date(2026, 11, 23, 19, 0),
      })
    ).toBe(true);
    // SRS due -> true when > 0, false when 0
    expect(
      shouldTriggerSrsReminder({
        browserEnabled: true,
        permission: 'granted',
        prefs,
        dueSrsCount: 0,
        now: new Date(2026, 11, 23, 10, 0),
      })
    ).toBe(false);
    expect(
      shouldTriggerSrsReminder({
        browserEnabled: true,
        permission: 'granted',
        prefs,
        dueSrsCount: 12,
        now: new Date(2026, 11, 23, 10, 0),
      })
    ).toBe(true);

    // End-to-end once-per-day dedupe
    const showNotification = vi.fn().mockResolvedValue(undefined);
    const WindowNotif = Object.assign(vi.fn(), { permission: 'granted' });
    setMockWindow({ Notification: WindowNotif });
    setMockNavigator({
      serviceWorker: {
        getRegistration: vi.fn().mockResolvedValue({ showNotification }),
        ready: Promise.resolve({ showNotification }),
      },
    });

    const now = new Date(2026, 11, 23, 19, 15);
    const first = await checkAndSendScheduledReminders({
      browserEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      dueSrsCount: 7,
      now,
    });
    expect(first).toEqual({ dailySent: true, srsSent: true });
    expect(showNotification).toHaveBeenCalledTimes(2);

    const second = await checkAndSendScheduledReminders({
      browserEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      dueSrsCount: 7,
      now,
    });
    expect(second).toEqual({ dailySent: false, srsSent: false });
    expect(showNotification).toHaveBeenCalledTimes(2);
  });

  it('renders daily reminder time picker, SRS toggle, and Burmese unsupported notice in SettingsScreen', () => {
    delete (globalThis as any).window; // SSR environment without Notification API
    const html = renderToString(
      React.createElement(SettingsScreen, {
        profile: {
          ...DEFAULT_USER_PROFILE,
          notificationSettings: {
            ...DEFAULT_USER_PROFILE.notificationSettings,
            browser: false,
          },
        },
        onUpdateProfile: vi.fn(),
      })
    );
    expect(html).toContain('data-testid="settings-notif-permission-badge"');
    expect(html).toContain('data-testid="settings-notif-status-message"');
    expect(html).toContain('data-testid="settings-daily-reminder-time"');
    expect(html).toContain('နေ့စဉ် လေ့လာချိန် သတိပေးချက်');
    expect(html).toContain('SRS ပြန်လည်လေ့ကျင့်ရန် သတိပေးချက်');
    expect(html).toContain('မပံ့ပိုးပါ');
    expect(html).toContain('data-testid="settings-test-notification-btn"');
  });
});
