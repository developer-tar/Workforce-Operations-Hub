// ── Leave Request Store — 2-stage approval: Client → Rudlyn HR ──────────────
// localStorage-backed store (version-guarded). Components call
// getLeaveRequests() + setState to stay reactive and listen to LEAVE_EVENT.
// In production this would be an API resource.

export type LeaveClientStatus = "pending" | "approved" | "rejected";
export type LeaveHRStatus = "pending" | "approved" | "rejected" | "not_reached";

export interface LeaveRequest {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  client: string;
  leaveType: "Annual" | "Sick" | "Casual" | "Comp-Off";
  from: string;
  to: string;
  days: number;
  reason: string;
  handover: string;
  raisedOn: string;
  // Stage 1 — Client approval
  clientStatus: LeaveClientStatus;
  clientReviewedBy?: string;
  clientReviewedOn?: string;
  clientNote?: string;
  // Stage 2 — Rudlyn HR approval (only reached when clientStatus === "approved")
  hrStatus: LeaveHRStatus;
  hrReviewedBy?: string;
  hrReviewedOn?: string;
  hrNote?: string;
  // Peer handover acknowledgement (set when the handover person confirms cover)
  handoverAcked?: boolean;
}

export function leaveStageLabel(r: LeaveRequest): string {
  if (r.clientStatus === "rejected") return "Rejected · Client";
  if (r.clientStatus === "pending")  return "Awaiting Client";
  if (r.hrStatus === "rejected")     return "Rejected · HR";
  if (r.hrStatus === "pending")      return "Awaiting HR";
  if (r.hrStatus === "approved")     return "Approved";
  return "Pending";
}

export function leaveStageColor(r: LeaveRequest): string {
  if (r.clientStatus === "rejected" || r.hrStatus === "rejected") return "#dc2626";
  if (r.clientStatus === "pending")  return "#d97706";
  if (r.hrStatus === "pending")      return "#0891b2";
  if (r.hrStatus === "approved")     return "#059669";
  return "#94a3b8";
}

const STORAGE_KEY = "rudlyn_leave_requests";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_leave_requests_ver";

const SEED: LeaveRequest[] = [
  {
    id: "LV-2026-0047", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    client: "Horizon Foods", leaveType: "Annual", from: "2026-05-26", to: "2026-05-30", days: 5,
    reason: "Family trip — Rajasthan. Sprint handover done. Priya Menon is point of contact during absence.",
    handover: "Priya Menon", raisedOn: "2026-05-13",
    clientStatus: "pending", hrStatus: "not_reached",
  },
  {
    id: "LV-2026-0046", empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    client: "Horizon Foods", leaveType: "Sick", from: "2026-05-14", to: "2026-05-15", days: 2,
    reason: "Fever and viral — doctor prescribed rest. Doctor's note attached.",
    handover: "Arjun Patra", raisedOn: "2026-05-14",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-14",
    hrStatus: "approved", hrReviewedBy: "Neha Agarwal", hrReviewedOn: "2026-05-14",
  },
  {
    id: "LV-2026-0045", empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    client: "Horizon Foods", leaveType: "Casual", from: "2026-05-18", to: "2026-05-19", days: 2,
    reason: "Planned personal commitment — sprint handover complete, design files shared in Figma.",
    handover: "Sneha Reddy", raisedOn: "2026-05-11",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-12",
    hrStatus: "pending",
  },
  {
    id: "LV-2026-0044", empId: "RUD-2023-0891", empName: "Vikram Singhania", empInitials: "VS",
    client: "Horizon Foods", leaveType: "Annual", from: "2026-05-05", to: "2026-05-08", days: 4,
    reason: "Pre-planned annual leave. Backup copywriter assigned — Mithun Rao from content pool.",
    handover: "Mithun Rao", raisedOn: "2026-05-04",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-04",
    hrStatus: "approved", hrReviewedBy: "Sunita Reddy", hrReviewedOn: "2026-05-05",
  },
  {
    id: "LV-2026-0040", empId: "RUD-2025-0233", empName: "Sneha Reddy", empInitials: "SR",
    client: "Horizon Foods", leaveType: "Annual", from: "2026-04-28", to: "2026-04-30", days: 3,
    reason: "Pre-planned travel — verbally pre-approved by client.",
    handover: "Arjun Patra", raisedOn: "2026-04-25",
    clientStatus: "rejected", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-04-26",
    clientNote: "Critical delivery period — Q2 analytics dashboard needed by Apr 30. Please reschedule.",
    hrStatus: "not_reached",
  },
];

function load(): LeaveRequest[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as LeaveRequest[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: LeaveRequest[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: LeaveRequest[] = load();

export const LEAVE_EVENT = "leaveStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(LEAVE_EVENT)); }

export function getLeaveRequests(): LeaveRequest[] {
  return [..._store];
}

export function updateClientStatus(
  id: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  note?: string,
): void {
  _store = _store.map(r =>
    r.id !== id ? r : {
      ...r,
      clientStatus: status,
      clientReviewedBy: reviewedBy,
      clientReviewedOn: new Date().toISOString().slice(0, 10),
      clientNote: note,
      hrStatus: status === "approved" ? "pending" : "not_reached",
    },
  );
  save(_store);
  emit();
}

export function updateHRStatus(
  id: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  note?: string,
): void {
  _store = _store.map(r =>
    r.id !== id ? r : {
      ...r,
      hrStatus: status,
      hrReviewedBy: reviewedBy,
      hrReviewedOn: new Date().toISOString().slice(0, 10),
      hrNote: note,
    },
  );
  save(_store);
  emit();
}

// Peer handover acknowledgement — persisted so it survives reload (BUG: acks lost).
export function acknowledgeLeaveHandover(id: string): void {
  _store = _store.map(r => r.id !== id ? r : { ...r, handoverAcked: true });
  save(_store);
  emit();
}

export function addLeaveRequest(req: LeaveRequest): void {
  _store = [req, ..._store];
  save(_store);
  emit();
}
