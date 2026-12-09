// Turning notifications on for this phone. On an iPhone this only works once
// the app has been added to the Home Screen and opened from there, and the
// question can only be asked right after a tap.

import { api, type Slot } from './api';

export type PushStatus =
  /** this browser can't do notifications at all */
  | 'unsupported'
  /** iPhone/iPad in Safari: add to the Home Screen first */
  | 'needs-home-screen'
  /** we can ask */
  | 'ask'
  /** said no before; only the phone's Settings can change that now */
  | 'denied'
  /** on */
  | 'on';

const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const standalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

let reg: Promise<ServiceWorkerRegistration | null> | null = null;

/** register the little background helper that shows notifications (safe to call often) */
export function registerWorker() {
  if (!('serviceWorker' in navigator)) return Promise.resolve(null);
  reg ??= navigator.serviceWorker.register('/sw.js').catch(() => null);
  return reg;
}

export async function pushStatus(): Promise<PushStatus> {
  if (isIos() && !standalone()) return 'needs-home-screen';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  if (Notification.permission === 'granted') {
    const r = await registerWorker();
    const sub = await r?.pushManager.getSubscription();
    if (sub) return 'on';
  }
  return 'ask';
}

const fromB64u = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/** ask (must run straight from a tap) and tell the server where to send */
export async function turnOn(me: Slot): Promise<PushStatus> {
  const r = await registerWorker();
  if (!r) return 'unsupported';
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'ask';
  const { key } = await api.push.get(me);
  let sub = await r.pushManager.getSubscription();
  // subscribed with an old key (or for someone else's seat): start fresh
  if (sub && sub.options.applicationServerKey) {
    const old = new Uint8Array(sub.options.applicationServerKey);
    const now = fromB64u(key);
    if (old.length !== now.length || old.some((b, i) => b !== now[i])) {
      await sub.unsubscribe();
      sub = null;
    }
  }
  sub ??= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(key) });
  await api.push.subscribe(me, sub.toJSON());
  return 'on';
}

/** after "not you?", stop sending this phone the other seat's notifications */
export async function forget(me: Slot) {
  const r = await registerWorker();
  const sub = await r?.pushManager.getSubscription();
  if (!sub) return;
  await api.push.unsubscribe(me, sub.endpoint).catch(() => {});
  // so the next person on this phone starts fresh
  await sub.unsubscribe().catch(() => {});
}
