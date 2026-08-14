// ── Helpdesk Ticket Store ──────────────────────────────────────────────────────
// Employee raises → assigned to support team → resolved.

export type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed";
export type TicketPriority = "Low" | "Medium" | "High" | "Critical";

export interface HelpTicket {
  id: string;
  empId: string;
  empName: string;
  title: string;
  category: string;
  priority: TicketPriority;
  description: string;
  status: TicketStatus;
  createdAt: string;
  resolvedAt?: string;
  attachments: number;
  assignedTo?: string;
  resolution?: string;
}

const STORAGE_KEY = "rudlyn_help_tickets";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_help_tickets_ver";

const SEED: HelpTicket[] = [
  {
    id: "TKT-2026-0041", empId: "RUD-2024-0847", empName: "Arjun Patra",
    title: "Unable to access HubSpot Marketing Hub — permissions error",
    category: "IT & Access", priority: "High",
    description: "Getting 403 when accessing HubSpot dashboard since Monday morning. Screenshot attached.",
    status: "Resolved", createdAt: "2026-05-08", resolvedAt: "2026-05-09", attachments: 1,
    assignedTo: "Rudlyn IT Team",
  },
  {
    id: "TKT-2026-0038", empId: "RUD-2024-0847", empName: "Arjun Patra",
    title: "May payslip not yet generated in portal",
    category: "Payroll & Finance", priority: "Medium",
    description: "Payslip for May 2026 is not showing in the payslips section. Other months are visible.",
    status: "In Progress", createdAt: "2026-05-14", attachments: 0,
    assignedTo: "Rashmi Gupta",
  },
  {
    id: "TKT-2026-0033", empId: "RUD-2024-0847", empName: "Arjun Patra",
    title: "Training budget approval for Salesforce certification",
    category: "Training", priority: "Low",
    description: "Requesting approval of ₹18,000 for Salesforce Admin certification — aligned with Q3 L&D plan.",
    status: "Closed", createdAt: "2026-04-22", resolvedAt: "2026-04-24", attachments: 2,
    assignedTo: "Neha Agarwal",
  },
  {
    id: "TKT-2026-0028", empId: "RUD-2024-0847", empName: "Arjun Patra",
    title: "VPN disconnects every 30 minutes on Windows 11",
    category: "IT & Access", priority: "Medium",
    description: "GlobalProtect VPN drops every 30 minutes requiring manual reconnect. Started after latest Windows update.",
    status: "Closed", createdAt: "2026-04-10", resolvedAt: "2026-04-11", attachments: 0,
    assignedTo: "Rudlyn IT Team",
  },
];

function load(): HelpTicket[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HelpTicket[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: HelpTicket[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

let _store: HelpTicket[] = load();

export const TICKET_EVENT = "ticketStoreChange";
export function emitTicketChange() {
  window.dispatchEvent(new CustomEvent(TICKET_EVENT));
}

export function getTickets(empId?: string): HelpTicket[] {
  const all = [..._store];
  return empId ? all.filter(t => t.empId === empId) : all;
}

export function addTicket(ticket: HelpTicket): void {
  _store = [ticket, ..._store];
  save(_store);
  emitTicketChange();
}

export function updateTicketStatus(id: string, status: TicketStatus): void {
  _store = _store.map(t => t.id !== id ? t : { ...t, status });
  save(_store);
  emitTicketChange();
}

export function resolveTicket(
  id: string,
  status: TicketStatus,
  assignedTo: string,
  resolution?: string,
): void {
  const today = new Date().toISOString().slice(0, 10);
  _store = _store.map(t => t.id !== id ? t : {
    ...t,
    status,
    assignedTo,
    resolution,
    resolvedAt: (status === "Resolved" || status === "Closed") ? today : t.resolvedAt,
  });
  save(_store);
  emitTicketChange();
}
