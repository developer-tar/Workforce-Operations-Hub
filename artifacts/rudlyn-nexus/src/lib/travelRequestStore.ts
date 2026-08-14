// ── Travel Request Store ────────────────────────────────────────────────────
// Employee raises travel request → manager/admin approves → completed.

export type TravelStatus = "Pending" | "Approved" | "Rejected" | "In Review" | "Completed";
export type TravelType = "Domestic" | "International";

export interface TravelRequest {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  designation: string;
  client: string;
  tripType: TravelType;
  destination: string;
  departDate: string;
  returnDate: string;
  purpose: string;
  visaRequired: boolean;
  bookingNeeded: boolean;
  hotelNeeded: boolean;
  status: TravelStatus;
  submittedOn: string;
  estimatedBudget?: string;
  approvedBy?: string;
  approvedOn?: string;
  approvalNote?: string;
}

const STORAGE_KEY = "rudlyn_travel_requests";
const STORAGE_VER = "v1";
const VER_KEY     = "rudlyn_travel_requests_ver";

const SEED: TravelRequest[] = [
  {
    id: "TRV-2026-0031",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    tripType: "International", destination: "London, UK",
    departDate: "2026-06-02", returnDate: "2026-06-09",
    purpose: "Client onsite — Horizon Foods QBR",
    visaRequired: true, bookingNeeded: true, hotelNeeded: true,
    status: "Approved", submittedOn: "2026-05-01",
    estimatedBudget: "₹1,85,000",
    approvedBy: "Priya Menon", approvedOn: "2026-05-03",
    approvalNote: "Approved. Please book flights via Cleartrip corporate portal.",
  },
  {
    id: "TRV-2026-0029",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    tripType: "Domestic", destination: "Bangalore",
    departDate: "2026-05-22", returnDate: "2026-05-23",
    purpose: "All-hands · Rudlyn HQ",
    visaRequired: false, bookingNeeded: true, hotelNeeded: false,
    status: "Approved", submittedOn: "2026-05-10",
    estimatedBudget: "₹18,500",
    approvedBy: "Priya Menon", approvedOn: "2026-05-11",
  },
  {
    id: "TRV-2026-0027",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    designation: "Sr. Marketing Manager", client: "Horizon Foods",
    tripType: "Domestic", destination: "Mumbai → Delhi",
    departDate: "2026-05-05", returnDate: "2026-05-06",
    purpose: "Business development meeting",
    visaRequired: false, bookingNeeded: true, hotelNeeded: true,
    status: "Completed", submittedOn: "2026-04-28",
    estimatedBudget: "₹22,000",
    approvedBy: "Priya Menon", approvedOn: "2026-04-29",
  },
  {
    id: "TRV-2026-0022",
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    designation: "Performance Marketing Lead", client: "Horizon Foods",
    tripType: "Domestic", destination: "Bengaluru → Hyderabad",
    departDate: "2026-05-20", returnDate: "2026-05-21",
    purpose: "Client review meeting with Horizon Foods product team",
    visaRequired: false, bookingNeeded: true, hotelNeeded: true,
    status: "Pending", submittedOn: "2026-05-14",
    estimatedBudget: "₹15,000",
  },
  {
    id: "TRV-2026-0020",
    empId: "RUD-2024-1108", empName: "Riya Mehta", empInitials: "RM",
    designation: "Brand Strategist", client: "Tanishq",
    tripType: "Domestic", destination: "Mumbai",
    departDate: "2026-05-19", returnDate: "2026-05-19",
    purpose: "Tanishq brand shoot attendance",
    visaRequired: false, bookingNeeded: false, hotelNeeded: false,
    status: "In Review", submittedOn: "2026-05-12",
    estimatedBudget: "₹8,000",
  },
];

function load(): TravelRequest[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TravelRequest[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: TravelRequest[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: TravelRequest[] = load();

export const TRAVEL_EVENT = "travelStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(TRAVEL_EVENT)); }

export function getTravelRequests(empId?: string): TravelRequest[] {
  return empId ? _store.filter(r => r.empId === empId) : [..._store];
}

export function addTravelRequest(payload: Omit<TravelRequest,
  "id" | "status" | "submittedOn" | "approvedBy" | "approvedOn" | "approvalNote"
>): TravelRequest {
  const today = new Date().toISOString().slice(0, 10);
  const req: TravelRequest = {
    ...payload,
    id: `TRV-${new Date().getFullYear()}-${String(_store.length + 1).padStart(4, "0")}`,
    status: "Pending",
    submittedOn: today,
  };
  _store = [req, ..._store];
  save(_store);
  emit();
  return req;
}

export function approveTravelRequest(id: string, approvedBy: string, note: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : { ...r, status: "Approved", approvedBy, approvedOn: today, approvalNote: note });
  save(_store);
  emit();
}

export function rejectTravelRequest(id: string, approvedBy: string, note: string): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(r => r.id !== id ? r : { ...r, status: "Rejected", approvedBy, approvedOn: today, approvalNote: note });
  save(_store);
  emit();
}

export function completeTravelRequest(id: string): void {
  _store = _store.map(r => r.id !== id ? r : { ...r, status: "Completed" });
  save(_store);
  emit();
}
