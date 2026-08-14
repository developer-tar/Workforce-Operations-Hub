// ── Notification Read-State Store ───────────────────────────────────────────
// Persists per-portal read state so "mark read" / "mark all read" and unread
// counts survive a reload. Two portals are tracked independently:
//   • "employee" — numeric notification ids (src/pages/Notifications.tsx)
//   • "client"   — string notification ids (src/pages/client/ClientNotifications.tsx)
// Only the *read* ids are stored (the notification list itself is static data).

export type NotifPortal = "employee" | "client";

const STORAGE_KEY = "rudlyn_notification_read";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_notification_read_ver";

interface ReadState {
  employee: string[];
  client: string[];
}

const SEED: ReadState = { employee: [], client: [] };

function load(): ReadState {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return { employee: [], client: [] };
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReadState>;
      return {
        employee: Array.isArray(parsed.employee) ? parsed.employee : [],
        client: Array.isArray(parsed.client) ? parsed.client : [],
      };
    }
  } catch { /* fallback */ }
  return { employee: [], client: [] };
}

function save(data: ReadState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: ReadState = load();

export const NOTIF_EVENT = "notificationStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(NOTIF_EVENT)); }

/** Returns the set of read notification ids for a portal. */
export function getReadIds(portal: NotifPortal): string[] {
  return [..._store[portal]];
}

/** Whether a given notification id has been read in this portal. */
export function isRead(portal: NotifPortal, id: string | number): boolean {
  return _store[portal].includes(String(id));
}

/** Mark a single notification read. */
export function markNotificationRead(portal: NotifPortal, id: string | number): void {
  const key = String(id);
  if (_store[portal].includes(key)) return;
  _store = { ..._store, [portal]: [..._store[portal], key] };
  save(_store);
  emit();
}

/** Mark every id in the supplied list read for a portal. */
export function markAllNotificationsRead(portal: NotifPortal, ids: Array<string | number>): void {
  const merged = Array.from(new Set([..._store[portal], ...ids.map(String)]));
  _store = { ..._store, [portal]: merged };
  save(_store);
  emit();
}
