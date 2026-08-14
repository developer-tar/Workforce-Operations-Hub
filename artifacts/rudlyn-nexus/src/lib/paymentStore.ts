export type PayReqStatus =
  | "submitted"
  | "approved"
  | "rejected"
  | "processing"
  | "completed"
  | "failed";

export interface RudlynPayAccount {
  id: string;
  label: string;
  bankName: string;
  beneficiary: string;
  swift: string;
  iban: string;
  ifsc: string;
  currency: string;
  isDefault: boolean;
  addedAt: string;
}

export interface StoredClientMethod {
  type: "wire" | "card";
  wire?: { bankName: string; accountName: string; swift: string; iban: string };
  card?: { holder: string; last4: string; expiry: string };
  autoPay: boolean;
  savedAt: string;
}

export interface PaymentRequest {
  id: string;
  clientCode: string;
  clientName: string;
  invoiceNumber: string;
  amountUSD: number;
  billingMonth: string;
  notes: string;
  submittedBy: string;
  submittedByName: string;
  submittedAt: string;
  superAdminApprovedBy?: string;
  superAdminApprovedAt?: string;
  superAdminNote?: string;
  clientApprovedAt?: string;
  clientTxnRef?: string;
  status: PayReqStatus;
  rejectedReason?: string;
  rudlynAccountId: string;
}

const KEYS = {
  accounts: "rudlyn:pay:accounts",
  requests: "rudlyn:pay:requests",
  clientMethods: "rudlyn:pay:client_methods",
};

const DEFAULT_ACCOUNTS: RudlynPayAccount[] = [
  {
    id: "acc-001",
    label: "HDFC Bank · Hyderabad (Primary · USD)",
    bankName: "HDFC Bank Ltd.",
    beneficiary: "Rudlyn Technology Pvt. Ltd.",
    swift: "HDFCINBB",
    iban: "IN04HDFC0000001234521",
    ifsc: "HDFC0000123",
    currency: "USD",
    isDefault: true,
    addedAt: "2025-01-01",
  },
  {
    id: "acc-002",
    label: "ICICI Bank · Hyderabad (Secondary · USD)",
    bankName: "ICICI Bank Ltd.",
    beneficiary: "Rudlyn Technology Pvt. Ltd.",
    swift: "ICICINBB",
    iban: "IN04ICIC0000009876543",
    ifsc: "ICIC0000456",
    currency: "USD",
    isDefault: false,
    addedAt: "2025-03-15",
  },
];

const SEED_REQUESTS: PaymentRequest[] = [
  {
    id: "PAY-2026-0001",
    clientCode: "HF",
    clientName: "Horizon Foods",
    invoiceNumber: "INV-2026-0512",
    amountUSD: 48500,
    billingMonth: "May 2026",
    notes: "Monthly retainer + 3 dedicated offshore specialists (Performance Marketing, CRM Lead, MarTech Engineer). Includes Rudlyn global employer compliance per SOW PNA-2024.",
    submittedBy: "finance@rudlyn.com",
    submittedByName: "Finance Admin",
    submittedAt: "2026-05-12T09:00:00Z",
    superAdminApprovedBy: "admin@rudlyn.com",
    superAdminApprovedAt: "2026-05-13T11:30:00Z",
    superAdminNote: "Verified against SOW PNA-2024 and May timesheet. All FTE hours reconciled. Approved for client payment.",
    status: "approved",
    rudlynAccountId: "acc-001",
  },
  {
    id: "PAY-2026-0002",
    clientCode: "HF",
    clientName: "Horizon Foods",
    invoiceNumber: "INV-2026-0498",
    amountUSD: 2100,
    billingMonth: "April 2026 (Adj.)",
    notes: "Reimbursement top-up: 2 FTE certifications (Adobe Experience Cloud, Google Analytics 4). SOW Clause 7.3 — learning & certification cost sharing.",
    submittedBy: "finance@rudlyn.com",
    submittedByName: "Finance Admin",
    submittedAt: "2026-05-14T14:20:00Z",
    status: "submitted",
    rudlynAccountId: "acc-001",
  },
];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("rudlyn:pay:update"));
  } catch {}
}

export function getRudlynAccounts(): RudlynPayAccount[] {
  const stored = load<RudlynPayAccount[] | null>(KEYS.accounts, null);
  if (!stored) {
    save(KEYS.accounts, DEFAULT_ACCOUNTS);
    return DEFAULT_ACCOUNTS;
  }
  return stored;
}

export function saveRudlynAccounts(accounts: RudlynPayAccount[]): void {
  save(KEYS.accounts, accounts);
}

export function getPaymentRequests(): PaymentRequest[] {
  const stored = load<PaymentRequest[] | null>(KEYS.requests, null);
  if (!stored) {
    save(KEYS.requests, SEED_REQUESTS);
    return SEED_REQUESTS;
  }
  return stored;
}

export function savePaymentRequests(requests: PaymentRequest[]): void {
  save(KEYS.requests, requests);
}

export function getClientMethod(clientCode: string): StoredClientMethod | null {
  const all = load<Record<string, StoredClientMethod>>(KEYS.clientMethods, {});
  return all[clientCode] ?? null;
}

export function saveClientMethod(clientCode: string, method: StoredClientMethod): void {
  const all = load<Record<string, StoredClientMethod>>(KEYS.clientMethods, {});
  all[clientCode] = method;
  save(KEYS.clientMethods, all);
}
