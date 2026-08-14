// ── HR Service Request Store ────────────────────────────────────────────────
// Employee raises → HR admin reviews → closed with resolution.
// Persisted to localStorage so Admin portal can always read it.

export type HRServiceStatus = "Open" | "In Review" | "Closed";

export interface HRServiceRequest {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  designation: string;
  client: string;
  type: string;
  subject: string;
  body: string;
  status: HRServiceStatus;
  submittedOn: string;
  sla: string;
  assignedTo?: string;
  resolution?: string;
  closedOn?: string;
  closedBy?: string;
}

const STORAGE_KEY = "rudlyn_hr_service_requests";
const STORAGE_VER = "v1";
const VER_KEY     = "rudlyn_hr_service_requests_ver";

const SLA_MAP: Record<string, string> = {
  "Leave Adjustment": "2d",
  "Letter Request":   "3d",
  "Payroll Query":    "2d",
  "Benefits Enrollment": "1d",
  "Address Update":   "1d",
  "Bank Update":      "1d",
  "Transfer Request": "3d",
  "Other":            "3d",
};

const SEED: HRServiceRequest[] = [
  {
    id: "HSR-2026-0041",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    type: "Leave Adjustment",
    subject: "Convert sick leave to earned leave",
    body: "I was on leave on May 9–10 due to a client emergency that was later reclassified as work-related. Requesting conversion from sick leave to earned leave.",
    status: "In Review", submittedOn: "2026-05-11", sla: "2d",
    assignedTo: "Neha Agarwal",
  },
  {
    id: "HSR-2026-0039",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    type: "Address Update",
    subject: "Update permanent address (Pune)",
    body: "Relocated permanently to Pune. Please update my address records. New address: 14B, Kalyani Nagar, Pune 411014.",
    status: "Closed", submittedOn: "2026-04-30", sla: "1d",
    assignedTo: "Sunita Reddy", resolution: "Address updated in HRMS. Updated records will reflect in next payslip.",
    closedOn: "2026-05-01", closedBy: "Sunita Reddy",
  },
  {
    id: "HSR-2026-0036",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    type: "Letter Request",
    subject: "Employment letter for UK visa application",
    body: "Travelling to London for Horizon Foods QBR in June. Require an employment letter confirming designation, CTC band, and duration of employment for UK Tier-4 visa.",
    status: "Open", submittedOn: "2026-05-12", sla: "3d",
  },
  {
    id: "HSR-2026-0028",
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    designation: "Performance Marketing Lead", client: "Horizon Foods",
    type: "Payroll Query",
    subject: "HRA deduction mismatch in April payslip",
    body: "April payslip shows HRA deduction of ₹12,400 but I submitted rent receipts for ₹18,000. Please clarify and rectify.",
    status: "Open", submittedOn: "2026-05-15", sla: "2d",
  },
  {
    id: "HSR-2026-0025",
    empId: "RUD-2024-1108", empName: "Riya Mehta", empInitials: "RM",
    designation: "Brand Strategist", client: "Tanishq",
    type: "Benefits Enrollment",
    subject: "Add spouse to group health insurance",
    body: "Got married on April 20. Requesting to add my spouse Rahul Mehta (DOB: 1992-03-15) under the group health insurance scheme.",
    status: "In Review", submittedOn: "2026-05-10", sla: "1d",
    assignedTo: "Neha Agarwal",
  },
];

function load(): HRServiceRequest[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HRServiceRequest[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: HRServiceRequest[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: HRServiceRequest[] = load();

export const HR_SERVICE_EVENT = "hrServiceStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(HR_SERVICE_EVENT)); }

export function getHRServiceRequests(empId?: string): HRServiceRequest[] {
  return empId ? _store.filter(r => r.empId === empId) : [..._store];
}

export function addHRServiceRequest(payload: {
  empId: string; empName: string; empInitials: string;
  designation: string; client: string;
  type: string; subject: string; body: string;
}): HRServiceRequest {
  const today = new Date().toISOString().slice(0, 10);
  const req: HRServiceRequest = {
    ...payload,
    id: `HSR-${new Date().getFullYear()}-${String(_store.length + 1).padStart(4, "0")}`,
    status: "Open",
    submittedOn: today,
    sla: SLA_MAP[payload.type] ?? "3d",
  };
  _store = [req, ..._store];
  save(_store);
  emit();
  return req;
}

export function assignHRRequest(id: string, assignedTo: string): void {
  _store = _store.map(r => r.id !== id ? r : { ...r, status: "In Review", assignedTo });
  save(_store);
  emit();
}

export function closeHRRequest(id: string, resolution: string, closedBy: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : { ...r, status: "Closed", resolution, closedBy, closedOn: today });
  save(_store);
  emit();
}
