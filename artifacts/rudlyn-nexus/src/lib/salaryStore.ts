import { useEffect, useState } from "react";
// ── Salary Payment Store — Admin Finance → Employee bank accounts ────────────
// Tracks the per-employee disbursement lifecycle for each monthly pay cycle.
// Status flow: scheduled → processing → paid
// Both employee portal and client portal read from this store.
// Persisted to localStorage (paymentStore convention) so admin actions like
// "Mark Paid" survive reloads; SALARY_EVENT notifies live consumers.

export type SalaryStatus = "scheduled" | "processing" | "paid" | "on-hold";

export interface SalaryPayment {
  empId: string;
  empName: string;
  empInitials: string;
  client: string;
  role: string;
  grossINR: number;
  deductionsINR: number;
  netINR: number;
  bank: string;
  status: SalaryStatus;
  scheduledDate: string;
  paidDate?: string;
  reference?: string;
}

export type CycleStatus = "not_started" | "initiated" | "bank_file_sent" | "credited";

export interface PayCycle {
  period: string;
  runInitiatedOn?: string;
  runInitiatedBy?: string;
  bankFileOn?: string;
  creditDate: string;
  status: CycleStatus;
}

export const SALARY_EVENT = "rudlyn:salary:update";

const PAYMENTS_KEY = "rudlyn:salary:payments";
const CYCLE_KEY = "rudlyn:salary:cycle";
const VER_KEY = "rudlyn:salary:ver";
const STORAGE_VER = "1";

const DEFAULT_CYCLE: PayCycle = {
  period: "May 2026",
  runInitiatedOn: "2026-05-24",
  runInitiatedBy: "Rashmi Gupta",
  bankFileOn: "2026-05-27",
  creditDate: "2026-05-28",
  status: "bank_file_sent",
};

const DEFAULT_PAYMENTS: SalaryPayment[] = [
  {
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    client: "Horizon Foods", role: "Sr. Marketing Manager",
    grossINR: 184200, deductionsINR: 25200, netINR: 159000,
    bank: "HDFC ****4892", status: "processing", scheduledDate: "2026-05-28",
  },
  {
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    client: "Horizon Foods", role: "Performance Marketing Lead",
    grossINR: 210000, deductionsINR: 29400, netINR: 180600,
    bank: "ICICI ****7731", status: "paid", scheduledDate: "2026-05-28",
    paidDate: "2026-05-28", reference: "UTR826510039042",
  },
  {
    empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    client: "Horizon Foods", role: "Sr. UI/UX Designer",
    grossINR: 163800, deductionsINR: 22800, netINR: 141000,
    bank: "HDFC ****2218", status: "paid", scheduledDate: "2026-05-28",
    paidDate: "2026-05-28", reference: "UTR826510038961",
  },
  {
    empId: "RUD-2025-0233", empName: "Sneha Reddy", empInitials: "SR",
    client: "Horizon Foods", role: "Sr. Data Analyst",
    grossINR: 147600, deductionsINR: 20600, netINR: 127000,
    bank: "SBI ****9905", status: "scheduled", scheduledDate: "2026-05-28",
  },
  {
    empId: "RUD-2023-0891", empName: "Vikram Singhania", empInitials: "VS",
    client: "Horizon Foods", role: "Sr. Copywriter",
    grossINR: 138000, deductionsINR: 19200, netINR: 118800,
    bank: "Axis ****3347", status: "paid", scheduledDate: "2026-05-28",
    paidDate: "2026-05-28", reference: "UTR826510038887",
  },
  {
    empId: "RUD-2024-0455", empName: "Neha Iyer", empInitials: "NI",
    client: "Horizon Foods", role: "Social Media Manager",
    grossINR: 117900, deductionsINR: 16400, netINR: 101500,
    bank: "HDFC ****6614", status: "paid", scheduledDate: "2026-05-28",
    paidDate: "2026-05-28", reference: "UTR826510038821",
  },
  {
    empId: "RUD-2025-0418", empName: "Rohan Khanna", empInitials: "RK",
    client: "Horizon Foods", role: "MarTech Engineer",
    grossINR: 171900, deductionsINR: 24000, netINR: 147900,
    bank: "Kotak ****5589", status: "scheduled", scheduledDate: "2026-05-28",
  },
  {
    empId: "RUD-2023-0277", empName: "Ananya Nair", empInitials: "AN",
    client: "Horizon Foods", role: "Sr. Brand Strategist",
    grossINR: 228000, deductionsINR: 32000, netINR: 196000,
    bank: "HDFC ****1123", status: "paid", scheduledDate: "2026-05-28",
    paidDate: "2026-05-28", reference: "UTR826510038755",
  },
];

function ensureVersion(): void {
  try {
    if (localStorage.getItem(VER_KEY) !== STORAGE_VER) {
      localStorage.removeItem(PAYMENTS_KEY);
      localStorage.removeItem(CYCLE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
    }
  } catch {}
}

function load<T>(key: string, fallback: T): T {
  try {
    ensureVersion();
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  try {
    ensureVersion();
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(SALARY_EVENT));
  } catch {}
}

export function getPayCycle(): PayCycle {
  return load<PayCycle>(CYCLE_KEY, DEFAULT_CYCLE);
}

export function getSalaryPayments(): SalaryPayment[] {
  return load<SalaryPayment[]>(PAYMENTS_KEY, DEFAULT_PAYMENTS);
}

const genRef = () =>
  `UTR82651${Math.floor(Math.random() * 10000000).toString().padStart(7, "0")}`;

export function updatePaymentStatus(empId: string, status: SalaryStatus): void {
  const next = getSalaryPayments().map(p =>
    p.empId !== empId ? p : {
      ...p,
      status,
      paidDate: status === "paid" ? "2026-05-28" : p.paidDate,
      reference: status === "paid" ? (p.reference ?? genRef()) : p.reference,
    },
  );
  save(PAYMENTS_KEY, next);
}

export function markAllPaid(): void {
  const next = getSalaryPayments().map(p => ({
    ...p,
    status: "paid" as const,
    paidDate: "2026-05-28",
    reference: p.reference ?? genRef(),
  }));
  save(PAYMENTS_KEY, next);
  save(CYCLE_KEY, { ...getPayCycle(), status: "credited" as const });
}

// React hook: bumps a version whenever the salary store changes, so
// memoized consumers can use it as a dependency and stay live.
export function useSalaryVersion(): number {
  const [ver, setVer] = useState(0);
  useEffect(() => {
    const bump = () => setVer(v => v + 1);
    window.addEventListener(SALARY_EVENT, bump);
    return () => window.removeEventListener(SALARY_EVENT, bump);
  }, []);
  return ver;
}

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export { fmtINR as fmtSalaryINR };
