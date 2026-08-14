// ── Reimbursement Claim Store ──────────────────────────────────────────────────
// Flow: employee submits → manager approves → finance processes in payroll.

export type ClaimStatus = "Pending" | "Approved" | "Rejected" | "Processed";

export interface ReimbursementClaim {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  category: string;
  merchant: string;
  amount: number;
  date: string;
  submittedDate: string;
  description: string;
  project: string;
  payment: string;
  receipts: number;
  status: ClaimStatus;
  managerNote?: string;
  reviewedBy?: string;
  reviewedOn?: string;
}

const STORAGE_KEY = "rudlyn_reimbursement_claims";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_reimbursement_claims_ver";

const SEED: ReimbursementClaim[] = [
  {
    id: "REIMB-2026-0049", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    category: "Travel", merchant: "OYO Rooms", amount: 3200, date: "2026-05-10",
    submittedDate: "2026-05-12", description: "Accommodation — client site visit, Mumbai",
    project: "Client visit — Mumbai", payment: "Personal card", receipts: 1,
    status: "Pending",
  },
  {
    id: "REIMB-2026-0042", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    category: "Travel", merchant: "Indigo Airlines", amount: 8400, date: "2026-05-10",
    submittedDate: "2026-05-11", description: "Client visit — Horizon Foods, Mumbai",
    project: "Helios Modernization", payment: "Personal card", receipts: 2,
    status: "Approved", reviewedBy: "Priya Menon", reviewedOn: "2026-05-12",
  },
  {
    id: "REIMB-2026-0038", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    category: "Meals", merchant: "The Bombay Canteen", amount: 1800, date: "2026-05-10",
    submittedDate: "2026-05-11", description: "Team lunch — client visit day",
    project: "Helios Modernization", payment: "Personal card", receipts: 1,
    status: "Approved", reviewedBy: "Priya Menon", reviewedOn: "2026-05-12",
  },
  {
    id: "REIMB-2026-0035", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    category: "Learning", merchant: "HubSpot Academy", amount: 12000, date: "2026-04-28",
    submittedDate: "2026-04-29", description: "HubSpot Marketing Certification — FY26 L&D budget",
    project: "Internal", payment: "Personal card", receipts: 1,
    status: "Processed", reviewedBy: "Neha Agarwal", reviewedOn: "2026-04-30",
  },
  // Team members — pending manager approval (Arjun as Sr. Marketing Manager)
  {
    id: "REIMB-2026-0051", empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    category: "Travel", merchant: "Ola Corporate", amount: 2100, date: "2026-05-15",
    submittedDate: "2026-05-16", description: "Travel to client office — weekly stand-up",
    project: "Project Nexus Alpha", payment: "Personal card", receipts: 1,
    status: "Pending",
  },
  {
    id: "REIMB-2026-0052", empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    category: "Equipment", merchant: "Logitech India", amount: 4800, date: "2026-05-12",
    submittedDate: "2026-05-13", description: "Ergonomic mouse + USB-C hub for WFH setup",
    project: "Internal", payment: "Personal card", receipts: 2,
    status: "Pending",
  },
  {
    id: "REIMB-2026-0044", empId: "RUD-2023-0891", empName: "Vikram Singhania", empInitials: "VS",
    category: "Meals", merchant: "Swiggy Corporate", amount: 1400, date: "2026-05-08",
    submittedDate: "2026-05-09", description: "Working lunch — Q2 campaign planning session",
    project: "Project Nexus Alpha", payment: "Personal card", receipts: 1,
    status: "Approved", reviewedBy: "Arjun Patra", reviewedOn: "2026-05-10",
  },
];

function load(): ReimbursementClaim[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ReimbursementClaim[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: ReimbursementClaim[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: ReimbursementClaim[] = load();

export const REIMB_EVENT = "reimbursementStoreChange";
export function emitReimbChange() {
  window.dispatchEvent(new CustomEvent(REIMB_EVENT));
}

export function getClaims(empId?: string): ReimbursementClaim[] {
  // Guard against records missing/malformed submittedDate (e.g. from localStorage)
  const all = _store.map(c => ({
    ...c,
    submittedDate: typeof c.submittedDate === "string" ? c.submittedDate : "",
  }));
  return empId ? all.filter(c => c.empId === empId) : all;
}

export function addClaim(claim: ReimbursementClaim): void {
  _store = [claim, ..._store];
  save(_store);
  emitReimbChange();
}

export function updateClaimStatus(
  id: string,
  status: "Approved" | "Rejected" | "Processed",
  reviewedBy: string,
  note?: string,
): void {
  _store = _store.map(c =>
    c.id !== id ? c : {
      ...c,
      status,
      reviewedBy,
      reviewedOn: new Date().toISOString().slice(0, 10),
      managerNote: note,
    },
  );
  save(_store);
  emitReimbChange();
}
