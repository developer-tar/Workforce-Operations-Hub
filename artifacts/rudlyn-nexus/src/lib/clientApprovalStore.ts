// ── Client Team-Request Decision Store ──────────────────────────────────────
// Persists client decisions on the static APPROVALS data (non-timesheet team
// requests) shown on src/pages/client/ClientApprovals.tsx "Team Requests" tab.
// Only the status override (keyed by request id) is stored; the request list
// itself is static data in clientData.ts.

export type ClientApprovalStatus = "approved" | "rejected";

const STORAGE_KEY = "rudlyn_client_approval_decisions";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_client_approval_decisions_ver";

type Decisions = Record<string, ClientApprovalStatus>;

function load(): Decisions {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return {};
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Decisions;
  } catch { /* fallback */ }
  return {};
}

function save(data: Decisions) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: Decisions = load();

export const CLIENT_APPROVAL_EVENT = "clientApprovalStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(CLIENT_APPROVAL_EVENT)); }

/** Returns the persisted decisions map (id → status). */
export function getClientApprovalDecisions(): Decisions {
  return { ..._store };
}

export function setClientApprovalDecision(id: string, status: ClientApprovalStatus): void {
  _store = { ..._store, [id]: status };
  save(_store);
  emit();
}
