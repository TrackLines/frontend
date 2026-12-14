'use client';

import Link from 'next/link';
import { Trans, useLingui } from '@lingui/react/macro';
import { BellIcon, SettingsIcon, XIcon } from 'lucide-react';
import { NotificationIcon } from '@/components/work/notification-icon';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { When } from '@/components/common/when';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { notifications, tickets, type AppNotification, type Assignee } from '@/lib/api';
import { newSince, newest, notificationHref, notificationLine, urgentToOpen } from '@/lib/work/notifications';
import { useAutoRefresh } from '@/lib/hooks/use-auto-refresh';
import { useToken } from '@/lib/hooks/use-token';
import { disablePush, enablePush, pushFailure, pushState, type PushState } from '@/lib/org/push';

const canNotify = () => typeof window !== 'undefined' && 'Notification' in window;

// NotificationsBell: the header bell with the unread count (polled), an inbox dropdown, and desktop
// popups for new ones while a Tracklines tab is open (Web Push with the tab closed comes later).
export function NotificationsBell() {
  const { t, i18n } = useLingui();
  const token = useToken();
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [people, setPeople] = useState<Assignee[]>([]);
  const [failed, setFailed] = useState(false);
  const [showRead, setShowRead] = useState(false); // read ones are hidden unless asked for
  const [menuOpen, setMenuOpen] = useState(false); // an urgent notification opens it for you (TL-883)
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('unsupported');
  const [pushOn, setPushOn] = useState<PushState>('unsupported'); // Web Push on this device (works with the tab closed)
  const [pushBusy, setPushBusy] = useState(false);
  const [pushError, setPushError] = useState('');
  const since = useRef<string | null>(null); // desktop popups have shown everything up to here
  const lastCount = useRef(0);

  useEffect(() => {
    if (canNotify()) setPermission(Notification.permission);
    since.current = new Date().toISOString().replace(/\.\d+Z$/, 'Z'); // only pop up what arrives from now on
  }, []);

  async function poll() {
    if (!token) return;
    const { count: n } = await notifications.unreadCount(token);
    setCount(n);
    // with Web Push on, the service worker shows them; in-tab popups would double up
    const popups = n > lastCount.current && pushOn !== 'on' && canNotify() && Notification.permission === 'granted';
    const urgentCheck = n > 0 && n !== lastCount.current; // the first poll too (lastCount starts at 0)
    const list = popups || urgentCheck ? await notifications.list(token) : [];
    const urgent = urgentToOpen(list);
    if (urgent) { // opens the bell once, then never again for it, here or in the apps (TL-883)
      await notifications.shown(urgent.id, token);
      setShowRead(false);
      setMenuOpen(true);
      void load();
    }
    if (popups) {
      const fresh = newSince(list, since.current).slice(-3); // a burst shows its latest three
      if (fresh.length) {
        const names = people.length ? people : await tickets.assignees(token).catch(() => []);
        for (const x of fresh) {
          const popup = new Notification('TrackLin.es', { body: notificationLine(i18n, x, names), tag: x.id });
          popup.onclick = () => { window.focus(); void open(x); };
        }
      }
      since.current = newest(list, since.current);
    }
    lastCount.current = n;
  }
  useEffect(() => { void poll().catch(() => {}); }, [token !== null]);
  useEffect(() => { if (token) void pushState(token).then(setPushOn, () => {}); }, [token !== null]);

  async function togglePush() {
    if (!token) return;
    setPushBusy(true);
    setPushError('');
    try {
      setPushOn(await (pushOn === 'on' ? disablePush(token) : enablePush(token)));
    } catch (err) {
      setPushError(pushFailure(i18n, err));
      setPushOn(await pushState(token).catch(() => 'off' as PushState));
    } finally {
      setPushBusy(false);
      if (canNotify()) setPermission(Notification.permission);
    }
  }
  useAutoRefresh(() => poll().catch(() => {}), token !== null);

  async function load() {
    if (!token) return;
    setFailed(false);
    try {
      const [list, names] = await Promise.all([notifications.list(token), people.length ? people : tickets.assignees(token).catch(() => [])]);
      setItems(list);
      setPeople(names);
    } catch {
      setFailed(true);
    }
  }

  async function open(n: AppNotification) {
    if (!token) return;
    if (!n.read_at) {
      await notifications.read(n.id, token).catch(() => {});
      setCount((c) => Math.max(0, c - 1));
      setItems((list) => list?.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)) ?? list);
    }
    const href = notificationHref(n);
    if (href) router.push(href);
  }

  async function dismiss(n: AppNotification) {
    if (!token) return;
    await notifications.dismiss(n.id, token).catch(() => {});
    if (!n.read_at) setCount((c) => Math.max(0, c - 1));
    setItems((list) => list?.filter((x) => x.id !== n.id) ?? list);
  }

  async function clearRead() {
    if (!token) return;
    await notifications.clearRead(token).catch(() => {});
    setItems((list) => list?.filter((x) => !x.read_at) ?? list);
    setShowRead(false);
  }

  async function readAll() {
    if (!token) return;
    await notifications.readAll(token).catch(() => {});
    setCount(0);
    lastCount.current = 0;
    setItems((list) => list?.map((x) => ({ ...x, read_at: x.read_at ?? new Date().toISOString() })) ?? list);
  }

  async function enableDesktop() {
    if (!canNotify()) return;
    setPermission(await Notification.requestPermission());
  }

  if (!token) return null;
  return (
    <DropdownMenu open={menuOpen} onOpenChange={(o) => { setMenuOpen(o); if (o) { setShowRead(false); void load(); } }}>
      <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" className="relative" aria-label={count ? t`Notifications, ${count} unread` : t`Notifications`} />}>
        <BellIcon aria-hidden />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] rounded-full bg-red-600 px-1 text-center text-[11px] leading-[1.125rem] font-medium text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-w-[calc(100vw-2rem)] p-0">
        <NotificationsList items={items} people={people} failed={failed} unread={count} showRead={showRead} settings
          onOpen={(n) => void open(n)} onDismiss={(n) => void dismiss(n)} onReadAll={() => void readAll()}
          onShowRead={setShowRead} onClearRead={() => void clearRead()} />
        {/* only when there's something to do here; why a browser can't (blocked, no push service) is on the settings page */}
        {(pushOn === 'on' || pushOn === 'off') ? (
          <PushControl state={pushOn} busy={pushBusy} error={pushError} onToggle={() => void togglePush()} />
        ) : pushOn !== 'blocked' && pushOn !== 'tabonly' && permission === 'default' && (
          <div className="border-t px-3 py-2 text-xs">
            <Trans><button type="button" className="font-medium hover:underline" onClick={() => void enableDesktop()}>Turn on desktop notifications</button>
            <span className="text-muted-foreground"> while TrackLin.es is open</span></Trans>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// NotificationsList: the inbox (pure, for tests): unread marked, newest-first within read/unread.
// Read ones are hidden unless showRead: opening or dismissing one takes it out of the bell.
export function NotificationsList({ items, people, failed, unread, showRead = false, settings = false, onOpen, onDismiss, onReadAll, onShowRead, onClearRead }: {
  items: AppNotification[] | null; people: Assignee[]; failed: boolean; unread: number; showRead?: boolean; settings?: boolean;
  onOpen: (n: AppNotification) => void; onDismiss?: (n: AppNotification) => void; onReadAll: () => void;
  onShowRead?: (show: boolean) => void; onClearRead?: () => void;
}) {
  const { t, i18n } = useLingui();
  const shown = items?.filter((n) => showRead || !n.read_at) ?? null;
  const readCount = items?.filter((n) => n.read_at).length ?? 0;
  return (
    <div className="grid">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <span className="text-sm font-semibold"><Trans>Notifications</Trans></span>
        <span className="flex items-center gap-2">
          {unread > 0 && <button type="button" className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline" onClick={onReadAll}><Trans>Mark all read</Trans></button>}
          {/* this device, Google Chat: Your settings */}
          {settings && (
            <Link href="/account" aria-label={t`Notification settings`} title={t`Notification settings`} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
              <SettingsIcon className="size-4" aria-hidden />
            </Link>
          )}
        </span>
      </div>
      {failed ? <p role="alert" className="px-3 py-6 text-center text-sm text-destructive"><Trans>Couldn&apos;t load notifications.</Trans></p>
        : shown === null ? <p role="status" className="px-3 py-6 text-center text-sm text-muted-foreground"><Trans>Loading…</Trans></p>
        : shown.length === 0 ? <p className="px-3 py-6 text-center text-sm text-muted-foreground"><Trans>You&apos;re all caught up.</Trans></p>
        : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {shown.map((n) => (
              <li key={n.id} data-urgent={n.urgent && !n.read_at ? '' : undefined}
                className={`group flex items-start hover:bg-muted ${n.urgent && !n.read_at ? 'bg-amber-50 dark:bg-amber-950/40' : ''}`}>
                <button type="button" onClick={() => onOpen(n)} className={`flex min-w-0 flex-1 gap-2 py-2.5 pl-3 text-left text-sm ${n.read_at ? 'text-muted-foreground' : ''}`}>
                  <span aria-hidden className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read_at ? '' : 'bg-primary'}`} />
                  {!n.read_at && <span className="sr-only"><Trans>Unread</Trans></span>}
                  <NotificationIcon kind={n.kind} />
                  <span className="grid min-w-0 gap-0.5">
                    <span className="break-words">{notificationLine(i18n, n, people)}</span>
                    <span className="text-xs text-muted-foreground"><When iso={n.created_at} /></span>
                  </span>
                </button>
                {onDismiss && (
                  <button type="button" aria-label={t`Clear: ${notificationLine(i18n, n, people)}`} title={t`Clear`}
                    className="m-1.5 rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground" onClick={() => onDismiss(n)}>
                    <XIcon className="size-3.5" aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      {onShowRead && readCount > 0 && (
        <div className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
          <button type="button" className="font-medium hover:text-foreground hover:underline" onClick={() => onShowRead(!showRead)}>
            {showRead ? <Trans>Hide read</Trans> : <Trans>Show read ({readCount})</Trans>}
          </button>
          {showRead && onClearRead && <button type="button" className="font-medium hover:text-foreground hover:underline" onClick={onClearRead}><Trans>Clear read</Trans></button>}
        </div>
      )}
    </div>
  );
}

// PushControl: "Notify me on this device" (Web Push: arrives even with Tracklines closed). Pure, for tests.
export function PushControl({ state, busy, error = '', onToggle }: { state: PushState; busy: boolean; error?: string; onToggle: () => void }) {
  const { t } = useLingui();
  if (state === 'blocked') {
    return <p className="border-t px-3 py-2 text-xs text-muted-foreground"><Trans>Notifications are blocked for this site in your browser settings.</Trans></p>;
  }
  if (state === 'tabonly') {
    return <p className="border-t px-3 py-2 text-xs text-muted-foreground"><Trans>Notifications are on while TrackLin.es is open (this browser can’t get them when it’s closed).</Trans></p>;
  }
  if (state !== 'on' && state !== 'off') return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-3 py-2 text-xs">
      <span>
        <span className="font-medium"><Trans>Notify me on this device</Trans></span>
        <span className="block text-muted-foreground">{state === 'on' ? t`On, even when TrackLin.es is closed` : t`Get notifications even when TrackLin.es is closed`}</span>
      </span>
      <Button type="button" size="sm" variant={state === 'on' ? 'outline' : 'default'} disabled={busy} aria-pressed={state === 'on'} onClick={onToggle}>
        {busy ? '…' : state === 'on' ? t`Turn off` : t`Turn on`}
      </Button>
      {error && <p role="alert" className="basis-full text-destructive">{error}</p>}
    </div>
  );
}
