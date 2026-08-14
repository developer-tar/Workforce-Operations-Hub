// ── Document Request Store ──────────────────────────────────────────────────
// Employee requests a document → HR processes → marks Ready for download.

export type DocRequestStatus = "Pending" | "Processing" | "Ready" | "Rejected";

export interface DocumentRequestRecord {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  designation: string;
  client: string;
  docType: string;
  purpose: string;
  details: string;
  urgent: boolean;
  status: DocRequestStatus;
  submittedOn: string;
  sla: string;
  processedBy?: string;
  processedOn?: string;
  note?: string;
}

const STORAGE_KEY = "rudlyn_document_requests";
const STORAGE_VER = "v1";
const VER_KEY     = "rudlyn_document_requests_ver";

const SLA_MAP: Record<string, string> = {
  "Experience Letter":      "5 working days",
  "Salary Certificate":     "3 working days",
  "Address Proof Letter":   "3 working days",
  "No Objection Certificate": "5 working days",
  "Income Tax Computation": "7 working days",
  "PF/ESI Statement":       "5 working days",
  "Other (specify)":        "Variable",
};

const SEED: DocumentRequestRecord[] = [
  {
    id: "DOC-2026-0012",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    docType: "Salary Certificate", purpose: "Bank loan / credit card",
    details: "Required for HDFC Bank home loan application. Please issue on company letterhead with CTC breakup.",
    urgent: false, status: "Ready", submittedOn: "2026-05-06", sla: "3 working days",
    processedBy: "Sunita Reddy", processedOn: "2026-05-08",
    note: "Salary certificate issued and available for download.",
  },
  {
    id: "DOC-2026-0009",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    docType: "Experience Letter", purpose: "Visa application",
    details: "UK business visa application for Horizon Foods QBR. Required by June 1.",
    urgent: true, status: "Processing", submittedOn: "2026-05-04", sla: "5 working days",
    processedBy: "Neha Agarwal",
  },
  {
    id: "DOC-2026-0007",
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    designation: "Performance Marketing Lead", client: "Horizon Foods",
    docType: "Address Proof Letter", purpose: "New rental agreement",
    details: "New flat in Koramangala, Bengaluru. Landlord requires company address proof.",
    urgent: false, status: "Pending", submittedOn: "2026-05-13", sla: "3 working days",
  },
  {
    id: "DOC-2026-0005",
    empId: "RUD-2022-0411", empName: "Anita Rao", empInitials: "AR",
    designation: "CRM Lead", client: "Zomato",
    docType: "No Objection Certificate", purpose: "Higher education",
    details: "Applying for part-time MBA at IIM Bengaluru. Requires NOC from employer.",
    urgent: false, status: "Ready", submittedOn: "2026-04-28", sla: "5 working days",
    processedBy: "Neha Agarwal", processedOn: "2026-05-02",
    note: "NOC issued. Please download from My Documents.",
  },
];

function load(): DocumentRequestRecord[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DocumentRequestRecord[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: DocumentRequestRecord[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: DocumentRequestRecord[] = load();

export const DOC_REQUEST_EVENT = "documentRequestStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(DOC_REQUEST_EVENT)); }

export function getDocumentRequests(empId?: string): DocumentRequestRecord[] {
  return empId ? _store.filter(r => r.empId === empId) : [..._store];
}

export function addDocumentRequest(payload: {
  empId: string; empName: string; empInitials: string;
  designation: string; client: string;
  docType: string; purpose: string; details: string; urgent: boolean;
}): DocumentRequestRecord {
  const today = new Date().toISOString().slice(0, 10);
  const req: DocumentRequestRecord = {
    ...payload,
    id: `DOC-${new Date().getFullYear()}-${String(_store.length + 1).padStart(4, "0")}`,
    status: "Pending",
    submittedOn: today,
    sla: SLA_MAP[payload.docType] ?? "5 working days",
  };
  _store = [req, ..._store];
  save(_store);
  emit();
  return req;
}

export function processDocumentRequest(id: string, status: DocRequestStatus, processedBy: string, note: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : { ...r, status, processedBy, processedOn: today, note });
  save(_store);
  emit();
}
