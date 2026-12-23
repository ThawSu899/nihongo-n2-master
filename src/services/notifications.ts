/**
 * Client-side browser & installed Android PWA notification service.
 *
 * Strictly local (no server push, no account required).
 * - Never calls Notification.requestPermission() automatically; callers must
 *   invoke requestBrowserNotificationPermission() only from an explicit user tap.
 * - Prefers ServiceWorkerRegistration.showNotification() so notifications work
 *   in installed Android Chrome PWAs (where `new Notification()` throws), and
 *   falls back to `new Notification()` on desktop browsers without an active SW.
 */

export type BrowserNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export interface NotificationPrefs {
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // Local 'HH:mm'
  srsReminderEnabled: boolean;
  lastDailyReminderDate: string | null; // Local 'YYYY-MM-DD'
  lastSrsReminderDate: string | null; // Local 'YYYY-MM-DD'
}

export const NOTIFICATION_PREFS_STORAGE_KEY = 'nihongo_notification_prefs_v1';
export const NOTIFICATION_PREFS_EVENT = 'nihongo-notification-prefs-change';
const NOTIFICATION_ICON = '/pwa-192x192.png';
const SW_READY_TIMEOUT_MS = 1500;

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  dailyReminderEnabled: true,
  dailyReminderTime: '19:00',
  srsReminderEnabled: true,
  lastDailyReminderDate: null,
  lastSrsReminderDate: null,
};

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidTimeHHmm(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

export function loadNotificationPrefs(): NotificationPrefs {
  if (typeof globalThis.localStorage === 'undefined') {
    return { ...DEFAULT_NOTIFICATION_PREFS };
  }
  try {
    const raw = globalThis.localStorage.getItem(NOTIFICATION_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFS };
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      dailyReminderEnabled:
        typeof parsed.dailyReminderEnabled === 'boolean'
          ? parsed.dailyReminderEnabled
          : DEFAULT_NOTIFICATION_PREFS.dailyReminderEnabled,
      dailyReminderTime: isValidTimeHHmm(parsed.dailyReminderTime)
        ? parsed.dailyReminderTime
        : DEFAULT_NOTIFICATION_PREFS.dailyReminderTime,
      srsReminderEnabled:
        typeof parsed.srsReminderEnabled === 'boolean'
          ? parsed.srsReminderEnabled
          : DEFAULT_NOTIFICATION_PREFS.srsReminderEnabled,
      lastDailyReminderDate:
        typeof parsed.lastDailyReminderDate === 'string' ? parsed.lastDailyReminderDate : null,
      lastSrsReminderDate:
        typeof parsed.lastSrsReminderDate === 'string' ? parsed.lastSrsReminderDate : null,
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFS };
  }
}

export function saveNotificationPrefs(patch: Partial<NotificationPrefs>): NotificationPrefs {
  const next: NotificationPrefs = {
    ...loadNotificationPrefs(),
    ...patch,
  };
  if (!isValidTimeHHmm(next.dailyReminderTime)) {
    next.dailyReminderTime = DEFAULT_NOTIFICATION_PREFS.dailyReminderTime;
  }
  if (typeof globalThis.localStorage !== 'undefined') {
    try {
      globalThis.localStorage.setItem(NOTIFICATION_PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(NOTIFICATION_PREFS_EVENT, { detail: next }));
  }
  return next;
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): BrowserNotificationPermission {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    return window.Notification.permission;
  } catch {
    return 'unsupported';
  }
}

export function getPermissionStatusMessageMy(permission: BrowserNotificationPermission): string {
  switch (permission) {
    case 'unsupported':
      return 'ဤ Browser သို့မဟုတ် စက်တွင် Notification စနစ်ကို မပံ့ပိုးပါ။ Desktop Chrome သို့မဟုတ် Android Chrome တွင် PWA အဖြစ် Install လုပ်၍ အသုံးပြုနိုင်ပါသည်။';
    case 'denied':
      return 'Notification ခွင့်ပြုချက်ကို Browser မှ ပိတ်ထားပါသည်။ Address bar ရှိ Lock / Site settings သို့မဟုတ် Android App Settings → Notifications တွင် ပြန်ဖွင့်ပေးပါ။';
    case 'granted':
      return 'Notification ခွင့်ပြုပြီးပါပြီ။ PC Chrome နှင့် Android PWA တွင် လေ့လာရန် သတိပေးချက်များ ပေးပို့နိုင်ပါမည်။';
    case 'default':
    default:
      return 'Notification ခွင့်ပြုချက် မပေးရသေးပါ။ ဖွင့်ရန် ခလုတ်ကို နှိပ်မှသာ Browser မှ ခွင့်ပြုချက် တောင်းဆိုပါမည်။';
  }
}

/**
 * Explicitly requests permission. MUST only be called in direct response to a user gesture.
 */
export async function requestBrowserNotificationPermission(): Promise<{
  permission: BrowserNotificationPermission;
  messageMy: string;
}> {
  if (!isNotificationSupported()) {
    return {
      permission: 'unsupported',
      messageMy: getPermissionStatusMessageMy('unsupported'),
    };
  }
  let permission: NotificationPermission = window.Notification.permission;
  if (permission === 'default') {
    try {
      permission = await window.Notification.requestPermission();
    } catch {
      permission = 'default';
    }
  }
  if (permission === 'default') {
    return {
      permission: 'default',
      messageMy: 'Notification ခွင့်ပြုချက် တောင်းဆိုမှုကို ပယ်ဖျက်လိုက်ပါသည်။ လိုအပ်ပါက နောက်မှ ပြန်လည်ဖွင့်နိုင်ပါသည်။',
    };
  }
  return {
    permission,
    messageMy: getPermissionStatusMessageMy(permission),
  };
}

export interface BrowserNotificationPayload {
  title: string;
  body: string;
  tag: string;
}

export interface SendNotificationResult {
  sent: boolean;
  via?: 'service-worker' | 'window';
  reason?: 'unsupported' | 'permission' | 'failed';
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const existing = await navigator.serviceWorker.getRegistration?.();
    if (existing?.showNotification) return existing;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const raceResult = await Promise.race<ServiceWorkerRegistration | null>([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => {
          timeoutId = setTimeout(() => resolve(null), SW_READY_TIMEOUT_MS);
        }),
      ]);
      return raceResult && typeof raceResult.showNotification === 'function' ? raceResult : null;
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  } catch {
    return null;
  }
}

/**
 * Dispatches a local browser notification compatible with both desktop Chrome
 * and installed Android Chrome PWAs (via ServiceWorkerRegistration.showNotification).
 */
export async function sendBrowserNotification(
  payload: BrowserNotificationPayload
): Promise<SendNotificationResult> {
  if (!isNotificationSupported()) {
    return { sent: false, reason: 'unsupported' };
  }
  if (getNotificationPermission() !== 'granted') {
    return { sent: false, reason: 'permission' };
  }

  const swReg = await getReadyServiceWorkerRegistration();
  if (swReg) {
    try {
      await swReg.showNotification(payload.title, {
        body: payload.body,
        icon: NOTIFICATION_ICON,
        badge: NOTIFICATION_ICON,
        tag: payload.tag,
      });
      return { sent: true, via: 'service-worker' };
    } catch {
      // Fall through to window Notification constructor for desktop environments
    }
  }

  try {
    new window.Notification(payload.title, {
      body: payload.body,
      icon: NOTIFICATION_ICON,
      tag: payload.tag,
    });
    return { sent: true, via: 'window' };
  } catch {
    return { sent: false, reason: 'failed' };
  }
}

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalHHmm(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function parseMinutes(hhmm: string): number | null {
  if (!isValidTimeHHmm(hhmm)) return null;
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  return h * 60 + m;
}

export function isWithinQuietHours(now: Date, start = '22:00', end = '07:00'): boolean {
  const startMin = parseMinutes(start);
  const endMin = parseMinutes(end);
  if (startMin === null || endMin === null || startMin === endMin) {
    return false;
  }
  const curMin = now.getHours() * 60 + now.getMinutes();
  if (startMin < endMin) {
    return curMin >= startMin && curMin < endMin;
  }
  // Overnight quiet window (e.g. 22:00 -> 07:00)
  return curMin >= startMin || curMin < endMin;
}

export interface ReminderCheckInput {
  browserEnabled: boolean;
  permission: BrowserNotificationPermission;
  prefs: NotificationPrefs;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  dueSrsCount: number;
  now?: Date;
}

export function shouldTriggerDailyReminder(input: ReminderCheckInput): boolean {
  const now = input.now ?? new Date();
  if (!input.browserEnabled || input.permission !== 'granted') return false;
  if (!input.prefs.dailyReminderEnabled) return false;
  if (isWithinQuietHours(now, input.quietHoursStart, input.quietHoursEnd)) return false;

  const todayKey = formatLocalDateKey(now);
  if (input.prefs.lastDailyReminderDate === todayKey) return false;

  const curTime = formatLocalHHmm(now);
  return curTime >= input.prefs.dailyReminderTime;
}

export function shouldTriggerSrsReminder(input: ReminderCheckInput): boolean {
  const now = input.now ?? new Date();
  if (!input.browserEnabled || input.permission !== 'granted') return false;
  if (!input.prefs.srsReminderEnabled) return false;
  if (input.dueSrsCount <= 0) return false;
  if (isWithinQuietHours(now, input.quietHoursStart, input.quietHoursEnd)) return false;

  const todayKey = formatLocalDateKey(now);
  return input.prefs.lastSrsReminderDate !== todayKey;
}

/**
 * Checks whether local daily study or SRS-due reminders are due right now and
 * sends each at most once per calendar day (outside quiet hours).
 */
export async function checkAndSendScheduledReminders(params: {
  browserEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  dueSrsCount: number;
  now?: Date;
}): Promise<{ dailySent: boolean; srsSent: boolean }> {
  const now = params.now ?? new Date();
  const permission = getNotificationPermission();
  const prefs = loadNotificationPrefs();
  const todayKey = formatLocalDateKey(now);

  const checkInput: ReminderCheckInput = {
    browserEnabled: params.browserEnabled,
    permission,
    prefs,
    quietHoursStart: params.quietHoursStart,
    quietHoursEnd: params.quietHoursEnd,
    dueSrsCount: params.dueSrsCount,
    now,
  };

  let dailySent = false;
  let srsSent = false;

  if (shouldTriggerDailyReminder(checkInput)) {
    const res = await sendBrowserNotification({
      title: 'Nihongo N2 Master — နေ့စဉ် လေ့လာချိန်',
      body: `သတ်မှတ်ထားသော လေ့လာချိန် (${prefs.dailyReminderTime}) ရောက်ရှိပါပြီ။ ဒီနေ့ ဂျပန်စာ သင်ခန်းစာကို စတင်လိုက်ပါ။`,
      tag: 'nihongo-daily-reminder',
    });
    if (res.sent) {
      saveNotificationPrefs({ lastDailyReminderDate: todayKey });
      dailySent = true;
    }
  }

  if (shouldTriggerSrsReminder(checkInput)) {
    const res = await sendBrowserNotification({
      title: 'Nihongo N2 Master — SRS ပြန်လည်လေ့ကျင့်ရန်',
      body: `ပြန်လည်ဖြေဆိုရန် SRS ကတ် ${params.dueSrsCount} ခု ကျန်ရှိနေပါသည်။ မှတ်ဉာဏ်ခိုင်မြဲစေရန် အခုပြန်လေ့ကျင့်လိုက်ပါ။`,
      tag: 'nihongo-srs-due',
    });
    if (res.sent) {
      saveNotificationPrefs({ lastSrsReminderDate: todayKey });
      srsSent = true;
    }
  }

  return { dailySent, srsSent };
}
