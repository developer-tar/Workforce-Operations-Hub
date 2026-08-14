// ── Approval Decision History Store ─────────────────────────────────────────
// Persists the manager approval-decision history shown on src/pages/Approvals.tsx
// so appended decision rows survive reload/remount. Seeded with the static
// records that used to live inline on the page.

export interface ApprovalHistoryRecord {
  id: string;
  type: string;
  title: string;
  requestedBy: string;
  requestedDate: string;
  status: "Pending" | "Approved" | "Rejected";
  note?: string;
}

const STORAGE_KEY = "rudlyn_approval_history";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_approval_history_ver";

const SEED: ApprovalHistoryRecord[] = [
  { id: "A-2026-031", type: "Access Request",   title: "HubSpot Marketing Hub — Admin access for Priya Sharma",    requestedBy: "Priya Sharma",  requestedDate: "2026-05-01", status: "Approved" },
  { id: "A-2026-028", type: "Purchase Request",  title: "SurveyMonkey Enterprise — Q2 research licence",            requestedBy: "Karan Mehta",   requestedDate: "2026-04-22", status: "Approved" },
  { id: "A-2026-022", type: "Access Request",   title: "Salesforce CRM — read access for campaign reporting",       requestedBy: "Sneha Reddy",   requestedDate: "2026-04-10", status: "Rejected", note: "Pending L3 justification — resubmit with business case." },
  { id: "A-2026-018", type: "Purchase Request",  title: "Canva Pro seats (3) — creative team FY26",                 requestedBy: "Vikram Singh",  requestedDate: "2026-04-02", status: "Approved" },
  { id: "A-2026-012", type: "Access Request",   title: "Google Analytics 4 — Horizon Foods property",              requestedBy: "Arjun Patra",   requestedDate: "2026-03-18", status: "Approved" },
];

function load(): ApprovalHistoryRecord[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ApprovalHistoryRecord[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: ApprovalHistoryRecord[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: ApprovalHistoryRecord[] = load();

export const APPROVAL_HISTORY_EVENT = "approvalHistoryStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(APPROVAL_HISTORY_EVENT)); }

export function getApprovalHistory(): ApprovalHistoryRecord[] {
  return [..._store];
}

export function addApprovalHistory(record: ApprovalHistoryRecord): void {
  _store = [record, ..._store];
  save(_store);
  emit();
}
