// ── Salary Bank Account Store — 3-stage workflow: Employee → HR → Finance ────
// Module-level mutable store with localStorage backing + custom events.
// Stages: pending_hr → hr_verified → active
// Also: rejected_hr, on_hold (Finance), superseded (older record replaced by mod)

export type BankAccountStatus =
  | "pending_hr"
  | "hr_verified"
  | "active"
  | "rejected_hr"
  | "on_hold"
  | "superseded";

export type AccountType = "Savings" | "Current";

export interface BankAccountRequest {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  designation: string;
  client: string;

  holderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: AccountType;
  branch: string;
  city: string;

  isModification: boolean;

  submittedOn: string;
  status: BankAccountStatus;

  hrReviewedBy?: string;
  hrReviewedOn?: string;
  hrNote?: string;

  financeScheduledBy?: string;
  financeScheduledOn?: string;
  financeNote?: string;
  scheduledPaymentDate?: string;
}

const STORAGE_KEY = "rudlyn_bank_accounts";
const STORAGE_VER  = "v3";
const VER_KEY      = "rudlyn_bank_accounts_ver";

const SEED: BankAccountRequest[] = [
  {
    id: "BA-2025-0442",
    empId: "RUD-2024-0847",
    empName: "Arjun Patra",
    empInitials: "AP",
    designation: "Sr. Marketing Manager",
    client: "Horizon Foods",
    holderName: "Arjun Patra",
    bankName: "HDFC Bank",
    accountNumber: "501000234894892",
    ifscCode: "HDFC0001542",
    accountType: "Savings",
    branch: "Banjara Hills",
    city: "Hyderabad",
    isModification: false,
    submittedOn: "2024-09-15",
    status: "active",
    hrReviewedBy: "Neha Agarwal",
    hrReviewedOn: "2024-09-16",
    hrNote: "Verified against onboarding KYC documents.",
    financeScheduledBy: "Rashmi Gupta",
    financeScheduledOn: "2024-09-18",
    financeNote: "Account activated for monthly salary disbursement.",
    scheduledPaymentDate: "28th of every month",
  },
  {
    id: "BA-2026-0018",
    empId: "RUD-2023-0512",
    empName: "Priya Sharma",
    empInitials: "PS",
    designation: "Performance Marketing Lead",
    client: "Horizon Foods",
    holderName: "Priya Sharma",
    bankName: "ICICI Bank",
    accountNumber: "001205012345",
    ifscCode: "ICIC0000123",
    accountType: "Savings",
    branch: "Kondapur",
    city: "Hyderabad",
    isModification: false,
    submittedOn: "2026-04-10",
    status: "pending_hr",
    hrNote: undefined,
  },
  {
    id: "BA-2026-0019",
    empId: "RUD-2025-0310",
    empName: "Vikram Nanda",
    empInitials: "VN",
    designation: "Content Strategist",
    client: "Horizon Foods",
    holderName: "Vikram Nanda",
    bankName: "State Bank of India",
    accountNumber: "32199876543210",
    ifscCode: "SBIN0007845",
    accountType: "Savings",
    branch: "Madhapur",
    city: "Hyderabad",
    isModification: false,
    submittedOn: "2026-04-12",
    status: "hr_verified",
    hrReviewedBy: "Neha Agarwal",
    hrReviewedOn: "2026-04-14",
    hrNote: "Verified against onboarding documents.",
  },
];

function load(): BankAccountRequest[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as BankAccountRequest[];
  } catch { /* fallback to seed */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: BankAccountRequest[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: BankAccountRequest[] = load();

function emit() {
  window.dispatchEvent(new CustomEvent("bankAccountStoreChange"));
}

export function getAllRequests(): BankAccountRequest[] {
  return [..._store];
}

export function getBankAccount(empId: string): BankAccountRequest | undefined {
  return [..._store]
    .filter(r => r.empId === empId && r.status !== "superseded")
    .sort((a, b) => b.submittedOn.localeCompare(a.submittedOn))[0];
}

export function getActiveAccount(empId: string): BankAccountRequest | undefined {
  return _store.find(r => r.empId === empId && r.status === "active");
}

export function getAccountHistory(empId: string): BankAccountRequest[] {
  return [..._store]
    .filter(r => r.empId === empId)
    .sort((a, b) => b.submittedOn.localeCompare(a.submittedOn));
}

export function submitBankAccount(payload: Omit<BankAccountRequest,
  "id" | "submittedOn" | "status" | "hrReviewedBy" | "hrReviewedOn" | "hrNote" |
  "financeScheduledBy" | "financeScheduledOn" | "financeNote" | "scheduledPaymentDate"
>): BankAccountRequest {
  const today = new Date().toISOString().slice(0, 10);
  const newReq: BankAccountRequest = {
    ...payload,
    id: `BA-${new Date().getFullYear()}-${String(_store.length + 1).padStart(4, "0")}`,
    submittedOn: today,
    status: "pending_hr",
  };

  if (payload.isModification) {
    _store = _store.map(r =>
      r.empId === payload.empId && (r.status === "active" || r.status === "hr_verified")
        ? { ...r, status: "superseded" as BankAccountStatus }
        : r
    );
  }

  _store = [newReq, ..._store];
  save(_store);
  emit();
  return newReq;
}

export function hrAction(
  id: string,
  approve: boolean,
  reviewedBy: string,
  note: string
): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => {
    if (r.id !== id) return r;
    return {
      ...r,
      status: approve ? "hr_verified" : "rejected_hr",
      hrReviewedBy: reviewedBy,
      hrReviewedOn: today,
      hrNote: note,
    };
  });
  save(_store);
  emit();
}

export function financeAction(
  id: string,
  schedule: boolean,
  scheduledBy: string,
  note: string,
  paymentDate: string
): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => {
    if (r.id !== id) return r;
    return {
      ...r,
      status: schedule ? "active" : "on_hold",
      financeScheduledBy: scheduledBy,
      financeScheduledOn: today,
      financeNote: note,
      scheduledPaymentDate: schedule ? paymentDate : undefined,
    };
  });
  save(_store);
  emit();
}

export function maskAccount(num: string): string {
  if (num.length <= 4) return num;
  return "•".repeat(num.length - 4) + num.slice(-4);
}

export function statusLabel(s: BankAccountStatus): string {
  return {
    pending_hr:  "Awaiting HR Verification",
    hr_verified: "Awaiting Finance Scheduling",
    active:      "Active",
    rejected_hr: "Rejected by HR",
    on_hold:     "On Hold — Finance",
    superseded:  "Superseded",
  }[s];
}

export function statusColor(s: BankAccountStatus): string {
  return {
    pending_hr:  "#d97706",
    hr_verified: "#0891b2",
    active:      "#059669",
    rejected_hr: "#dc2626",
    on_hold:     "#7c3aed",
    superseded:  "#94a3b8",
  }[s];
}
