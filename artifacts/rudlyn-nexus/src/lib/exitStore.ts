// ── Exit Management Store ───────────────────────────────────────────────────
// Employee submits resignation → HR approves → Client approves → 90-day exit.

export type ExitPhase = "pending_hr" | "pending_client" | "approved" | "completed";
export type ExitReason = "Better Opportunity" | "Personal Reasons" | "Relocation" | "Higher Education" | "Health" | "Other";

export interface ExitCase {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  designation: string;
  client: string;
  exitReason: ExitReason;
  reasonDetail: string;
  noticePeriodDays: number;
  lastWorkingDay: string;
  phase: ExitPhase;
  submittedOn: string;
  hrApprovedBy?: string;
  hrApprovedOn?: string;
  hrNote?: string;
  clientApprovedBy?: string;
  clientApprovedOn?: string;
  clientNote?: string;
  milestoneProgress: number;
}

const STORAGE_KEY = "rudlyn_exit_cases";
const STORAGE_VER = "v1";
const VER_KEY     = "rudlyn_exit_cases_ver";

const SEED: ExitCase[] = [
  {
    id: "EXIT-2026-0003",
    empId: "RUD-2023-0290", empName: "Sneha Reddy", empInitials: "SR",
    designation: "Lifecycle Marketing Manager", client: "Zomato",
    exitReason: "Better Opportunity",
    reasonDetail: "Received a senior leadership offer at a Series B startup.",
    noticePeriodDays: 90, lastWorkingDay: "2026-08-10",
    phase: "approved", submittedOn: "2026-05-12",
    hrApprovedBy: "Neha Agarwal", hrApprovedOn: "2026-05-14",
    hrNote: "Exit accepted. KT plan to be submitted by May 20.",
    clientApprovedBy: "Riya Sengupta", clientApprovedOn: "2026-05-15",
    clientNote: "Acknowledged. Replacement request raised with talent team.",
    milestoneProgress: 15,
  },
  {
    id: "EXIT-2026-0002",
    empId: "RUD-2025-0033", empName: "Karthik Iyer", empInitials: "KI",
    designation: "MarTech Engineer", client: "Maruti Suzuki",
    exitReason: "Personal Reasons",
    reasonDetail: "Family relocation to USA.",
    noticePeriodDays: 30, lastWorkingDay: "2026-06-15",
    phase: "pending_client", submittedOn: "2026-05-16",
    hrApprovedBy: "Sunita Reddy", hrApprovedOn: "2026-05-17",
    hrNote: "HR approved. Pending client acknowledgement.",
    milestoneProgress: 0,
  },
];

function load(): ExitCase[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ExitCase[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: ExitCase[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: ExitCase[] = load();

export const EXIT_EVENT = "exitStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(EXIT_EVENT)); }

export function getAllExitCases(): ExitCase[] { return [..._store]; }

export function getExitCase(empId: string): ExitCase | undefined {
  return _store.find(r => r.empId === empId);
}

export function submitResignation(payload: {
  empId: string; empName: string; empInitials: string;
  designation: string; client: string;
  exitReason: ExitReason; reasonDetail: string;
  noticePeriodDays: number; lastWorkingDay: string;
}): ExitCase {
  const today = new Date().toISOString().slice(0, 10);
  const existing = _store.find(r => r.empId === payload.empId && r.phase !== "completed");
  if (existing) return existing;
  const c: ExitCase = {
    ...payload,
    id: `EXIT-${new Date().getFullYear()}-${String(_store.length + 1).padStart(4, "0")}`,
    phase: "pending_hr",
    submittedOn: today,
    milestoneProgress: 0,
  };
  _store = [c, ..._store];
  save(_store);
  emit();
  return c;
}

export function hrApproveExit(id: string, approvedBy: string, note: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : {
    ...r, phase: "pending_client" as ExitPhase,
    hrApprovedBy: approvedBy, hrApprovedOn: today, hrNote: note,
  });
  save(_store);
  emit();
}

export function clientApproveExit(id: string, approvedBy: string, note: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : {
    ...r, phase: "approved" as ExitPhase,
    clientApprovedBy: approvedBy, clientApprovedOn: today, clientNote: note,
  });
  save(_store);
  emit();
}

export function updateExitMilestone(id: string, progress: number): void {
  _store = _store.map(r => r.id !== id ? r : { ...r, milestoneProgress: progress });
  save(_store);
  emit();
}

export function completeExit(id: string): void {
  _store = _store.map(r => r.id !== id ? r : { ...r, phase: "completed" as ExitPhase, milestoneProgress: 90 });
  save(_store);
  emit();
}

export const EXIT_PHASE_LABEL: Record<ExitPhase, string> = {
  pending_hr:     "Pending HR",
  pending_client: "Pending Client",
  approved:       "Exit In Progress",
  completed:      "Exit Complete",
};

export const EXIT_PHASE_COLOR: Record<ExitPhase, string> = {
  pending_hr:     "#D97706",
  pending_client: "#7C3AED",
  approved:       "#0a579f",
  completed:      "#059669",
};
