// ── Timesheet Approval Store — 2-stage: Client → Rudlyn Admin HR ─────────────
// Flow: employee submits → client approves → admin HR approves → done.

export type TSClientStatus = "pending" | "approved" | "rejected";
export type TSHRStatus = "pending" | "approved" | "rejected" | "not_reached";

export interface TimesheetEntry {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  client: string;
  week: string;         // e.g. "May W3 (19–23 May 2026)"
  weekCode: string;     // e.g. "W19-2026"
  totalHours: number;
  billableHours: number;
  tasks: string[];
  submittedOn: string;
  // Stage 1 — Client approval
  clientStatus: TSClientStatus;
  clientReviewedBy?: string;
  clientReviewedOn?: string;
  clientNote?: string;
  // Stage 2 — Rudlyn Admin HR approval (only reached when clientStatus === "approved")
  hrStatus: TSHRStatus;
  hrReviewedBy?: string;
  hrReviewedOn?: string;
  hrNote?: string;
}

export function tsStageLabel(r: TimesheetEntry): string {
  if (r.clientStatus === "rejected") return "Rejected · Client";
  if (r.clientStatus === "pending")  return "Awaiting Client";
  if (r.hrStatus === "rejected")     return "Rejected · HR";
  if (r.hrStatus === "pending")      return "Awaiting HR";
  if (r.hrStatus === "approved")     return "Approved";
  return "Pending";
}

export function tsStageColor(r: TimesheetEntry): string {
  if (r.clientStatus === "rejected" || r.hrStatus === "rejected") return "#dc2626";
  if (r.clientStatus === "pending")  return "#d97706";
  if (r.hrStatus === "pending")      return "#0891b2";
  if (r.hrStatus === "approved")     return "#059669";
  return "#94a3b8";
}

const STORAGE_KEY = "rudlyn_timesheet_entries";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_timesheet_entries_ver";

const SEED: TimesheetEntry[] = [
  {
    id: "TS-W20-2026-0847",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    client: "Horizon Foods", week: "May W3 (19–23 May 2026)", weekCode: "W20-2026",
    totalHours: 42, billableHours: 38,
    tasks: ["Campaign Setup", "Analytics Review", "Client Meeting", "Reporting"],
    submittedOn: "2026-05-23",
    clientStatus: "pending", hrStatus: "not_reached",
  },
  {
    id: "TS-W19-2026-0847",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    client: "Horizon Foods", week: "May W2 (12–16 May 2026)", weekCode: "W19-2026",
    totalHours: 40, billableHours: 36,
    tasks: ["Development", "Integration", "Client Meeting"],
    submittedOn: "2026-05-16",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-17",
    hrStatus: "approved", hrReviewedBy: "Sunita Reddy", hrReviewedOn: "2026-05-18",
  },
  {
    id: "TS-W18-2026-0847",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    client: "Horizon Foods", week: "May W1 (5–9 May 2026)", weekCode: "W18-2026",
    totalHours: 38, billableHours: 34,
    tasks: ["Campaign Setup", "Data Analysis", "Client Meeting"],
    submittedOn: "2026-05-09",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-10",
    hrStatus: "approved", hrReviewedBy: "Neha Agarwal", hrReviewedOn: "2026-05-11",
  },
  {
    id: "TS-W20-2026-0512",
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    client: "Horizon Foods", week: "May W3 (19–23 May 2026)", weekCode: "W20-2026",
    totalHours: 40, billableHours: 38,
    tasks: ["Analytics Review", "Reporting", "Data Analysis", "Client Meeting"],
    submittedOn: "2026-05-23",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-23",
    hrStatus: "pending",
  },
  {
    id: "TS-W20-2026-1102",
    empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    client: "Horizon Foods", week: "May W3 (19–23 May 2026)", weekCode: "W20-2026",
    totalHours: 36, billableHours: 32,
    tasks: ["Development", "Testing & QA", "Research"],
    submittedOn: "2026-05-23",
    clientStatus: "pending", hrStatus: "not_reached",
  },
  {
    id: "TS-W20-2026-0891",
    empId: "RUD-2023-0891", empName: "Vikram Singhania", empInitials: "VS",
    client: "Horizon Foods", week: "May W3 (19–23 May 2026)", weekCode: "W20-2026",
    totalHours: 40, billableHours: 36,
    tasks: ["Content QA", "Reporting", "Client Meeting"],
    submittedOn: "2026-05-23",
    clientStatus: "approved", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-23",
    hrStatus: "approved", hrReviewedBy: "Neha Agarwal", hrReviewedOn: "2026-05-24",
  },
  {
    id: "TS-W20-2026-0233",
    empId: "RUD-2025-0233", empName: "Sneha Reddy", empInitials: "SR",
    client: "Horizon Foods", week: "May W3 (19–23 May 2026)", weekCode: "W20-2026",
    totalHours: 44, billableHours: 40,
    tasks: ["Data Analysis", "Analytics Review", "Reporting", "Research"],
    submittedOn: "2026-05-23",
    clientStatus: "rejected", clientReviewedBy: "Sarah Mitchell", clientReviewedOn: "2026-05-23",
    clientNote: "Hours logged for Thursday appear incorrect — no client meetings were scheduled. Please resubmit with corrections.",
    hrStatus: "not_reached",
  },
];

function load(): TimesheetEntry[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TimesheetEntry[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: TimesheetEntry[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: TimesheetEntry[] = load();

export const TIMESHEET_EVENT = "timesheetStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(TIMESHEET_EVENT)); }

export function getTimesheetEntries(): TimesheetEntry[] {
  return [..._store];
}

export function addTimesheetEntry(entry: TimesheetEntry): void {
  _store = [entry, ..._store];
  save(_store);
  emit();
}

export function updateTSClientStatus(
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

export function updateTSHRStatus(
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
