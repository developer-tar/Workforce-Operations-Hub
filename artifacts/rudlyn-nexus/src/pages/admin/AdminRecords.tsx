// ── Admin Records Hub ─────────────────────────────────────────────────────────
// Centralised read-only data browser across ALL platform entities.
// Only accessible to full_admin.

import { useState, useMemo } from "react";
import {
  Database, Users, Building2, IndianRupee, Clock, Receipt, Landmark,
  LifeBuoy, CreditCard, Search, Download, ChevronRight,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, VIOLET, EMERALD, GOLD } from "./_shared";
import { getSalaryPayments, fmtSalaryINR, useSalaryVersion } from "@/lib/salaryStore";
import { getTimesheetEntries, tsStageLabel, tsStageColor } from "@/lib/timesheetStore";
import { getClaims }          from "@/lib/reimbursementStore";
import { getAllRequests, maskAccount, statusLabel, statusColor } from "@/lib/bankAccountStore";
import { getTickets }         from "@/lib/ticketStore";
import { getPaymentRequests } from "@/lib/paymentStore";
import { useAccountStore }    from "@/lib/accountStore";
import { useToast }           from "@/hooks/use-toast";
import { ONBOARDED }          from "@/lib/clientData";

// ── Static seed data (mirrors AdminEmployees / AdminClients) ──────────────────
type Emp = { id: string; name: string; initials: string; designation: string; level: string; client: string; location: string; status: "Active"|"On Leave"|"Notice"|"Onboarding"; ctc: string; tenure: string; rating: number; };

// Canonical Horizon Foods roster — derived from clientData.ts (single source of truth).
const STATUS_MAP: Record<string, Emp["status"]> = { active: "Active", "on-leave": "On Leave", notice: "Notice" };
const fmtCtcL = (n: number) => `₹${(n / 100000).toFixed(1)}L`;
const fmtTenure = (m: number) => `${Math.floor(m / 12)}y ${m % 12}m`;
const HORIZON_EMPLOYEES: Emp[] = ONBOARDED.map(e => ({
  id: e.id, name: e.name, initials: e.initials, designation: e.role, level: e.level,
  client: "Horizon Foods", location: e.location, status: STATUS_MAP[e.status] ?? "Active",
  ctc: fmtCtcL(e.ctcAnnual), tenure: fmtTenure(e.tenureMonths), rating: e.rating,
}));

// Non-Horizon filler rows (other engagements). Distinct ids/names — must not
// contradict any canonical employee.
const FILLER_EMPLOYEES: Emp[] = [
  { id:"RUD-2024-1108", name:"Riya Mehta",          initials:"RM", designation:"Brand Strategist",            level:"L4", client:"Tanishq",        location:"Bengaluru", status:"Active",     ctc:"₹26.0L", tenure:"1y 8m", rating:4.5 },
  { id:"RUD-2025-0033", name:"Karthik Iyer",        initials:"KI", designation:"MarTech Engineer",            level:"L5", client:"Maruti Suzuki",  location:"Gurugram",  status:"Onboarding", ctc:"₹42.0L", tenure:"0y 2w", rating:0   },
  { id:"RUD-2022-0411", name:"Anita Rao",           initials:"AR", designation:"CRM Lead",                    level:"L4", client:"Zomato",         location:"Bengaluru", status:"Active",     ctc:"₹32.8L", tenure:"4y 0m", rating:4.7 },
  { id:"RUD-2023-0888", name:"Sandeep Kulkarni",    initials:"SK", designation:"Sr. Data Analyst",            level:"L4", client:"Tata 1mg",       location:"Pune",      status:"On Leave",   ctc:"₹29.5L", tenure:"2y 6m", rating:4.4 },
  { id:"RUD-2021-0156", name:"Megha Joshi",         initials:"MJ", designation:"Creative Director",           level:"L6", client:"HDFC Bank",      location:"Mumbai",    status:"Active",     ctc:"₹56.0L", tenure:"5y 2m", rating:4.9 },
  { id:"RUD-2024-0501", name:"Rohan Bhattacharya",  initials:"RB", designation:"SEO & Content Lead",          level:"L4", client:"Maruti Suzuki",  location:"Gurugram",  status:"Active",     ctc:"₹27.0L", tenure:"1y 0m", rating:4.3 },
  { id:"RUD-2022-0712", name:"Vikram Nair",         initials:"VN", designation:"Growth PM",                   level:"L5", client:"Tanishq",        location:"Mumbai",    status:"Active",     ctc:"₹40.0L", tenure:"3y 5m", rating:4.6 },
];

const EMPLOYEES: Emp[] = [...HORIZON_EMPLOYEES, ...FILLER_EMPLOYEES];

type Client = { code: string; name: string; logo: string; csm: string; phase: string; ftes: number; mrr: string; sla: string; renewal: string; health: "Healthy"|"Watch"|"At Risk"; };
const CLIENTS: Client[] = [
  { code:"CL-HDB-014", name:"HDFC Bank Ltd.",         logo:"HD", csm:"Ishaan Verma",   phase:"Operations",  ftes:124, mrr:"₹4.20 Cr", sla:"99.4%", renewal:"Mar 2027",   health:"Healthy" },
  { code:"CL-TNQ-001", name:"Tanishq · Titan Co.",    logo:"TN", csm:"Nikita Bansal",  phase:"Performance", ftes:88,  mrr:"₹3.05 Cr", sla:"99.7%", renewal:"Aug 2026",   health:"Healthy" },
  { code:"CL-MSI-008", name:"Maruti Suzuki India",    logo:"MS", csm:"Aditi Khanna",   phase:"Operations",  ftes:96,  mrr:"₹3.40 Cr", sla:"99.2%", renewal:"Jan 2027",   health:"Healthy" },
  { code:"CL-T1M-022", name:"Tata 1mg",               logo:"T1", csm:"Karthik Mahesh", phase:"Development", ftes:64,  mrr:"₹2.18 Cr", sla:"98.9%", renewal:"Sep 2026",   health:"Watch"   },
  { code:"CL-ZOM-031", name:"Zomato",                 logo:"ZO", csm:"Riya Sengupta",  phase:"Operations",  ftes:72,  mrr:"₹2.55 Cr", sla:"99.0%", renewal:"Dec 2026",   health:"Healthy" },
  { code:"CL-PSB-040", name:"Paytm Money",            logo:"PS", csm:"Aditi Khanna",   phase:"Integration", ftes:28,  mrr:"₹0.92 Cr", sla:"98.4%", renewal:"Onboarding", health:"Watch"   },
  { code:"CL-NYK-052", name:"Nykaa Fashion",          logo:"NY", csm:"Nikita Bansal",  phase:"Operations",  ftes:54,  mrr:"₹1.86 Cr", sla:"97.8%", renewal:"Jul 2026",   health:"At Risk" },
  { code:"CL-SWG-061", name:"Swiggy",                 logo:"SW", csm:"Ishaan Verma",   phase:"Performance", ftes:102, mrr:"₹3.65 Cr", sla:"99.5%", renewal:"Feb 2027",   health:"Healthy" },
];

// ── Tab definitions ────────────────────────────────────────────────────────────
const TABS = [
  { id:"employees",  label:"Employees",        icon: Users,         color: VIOLET },
  { id:"clients",    label:"Clients",           icon: Building2,     color: EMERALD },
  { id:"payroll",    label:"Payroll",           icon: IndianRupee,   color: GOLD },
  { id:"timesheets", label:"Timesheets",        icon: Clock,         color: "#0891b2" },
  { id:"reimb",      label:"Reimbursements",    icon: Receipt,       color: "#ea580c" },
  { id:"bankaccts",  label:"Bank Accounts",     icon: Landmark,      color: NAVY },
  { id:"helpdesk",   label:"Helpdesk",          icon: LifeBuoy,      color: "#e11d74" },
  { id:"payments",   label:"Payment Requests",  icon: CreditCard,    color: "#7c3aed" },
] as const;

type TabId = typeof TABS[number]["id"];

// ── Small helpers ──────────────────────────────────────────────────────────────
function Pill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ color, backgroundColor: bg }}>
      {label}
    </span>
  );
}

function Avatar({ initials, color = NAVY }: { initials: string; color?: string }) {
  return (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white text-[10px] font-black shrink-0"
      style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>
      {initials}
    </span>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`px-3 py-2.5 text-left text-[10px] font-black tracking-widest uppercase text-slate-400 ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-3 text-[12px] text-slate-700 ${className}`}>{children}</td>;
}

function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative flex-1 max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
      <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200" />
    </div>
  );
}

// ── Tab: Employees ─────────────────────────────────────────────────────────────
function EmpTable() {
  const [q, setQ] = useState("");
  const store = useAccountStore();
  const dynamic = store.employees.map(d => ({
    id: d.empId, name: d.name, initials: d.initials, designation: d.designation,
    level: d.level, client: d.client, location: d.location, status: d.status,
    ctc: d.ctc, tenure: "New", rating: 0,
  } as Emp));
  const all = useMemo(() => [...dynamic, ...EMPLOYEES], [dynamic]);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(e =>
      e.name.toLowerCase().includes(lq) || e.id.toLowerCase().includes(lq) ||
      e.client.toLowerCase().includes(lq) || e.designation.toLowerCase().includes(lq) ||
      e.location.toLowerCase().includes(lq)
    );
  }, [all, q]);

  const STATUS_COLOR: Record<string, [string, string]> = {
    Active:     ["#059669","#d1fae5"],
    Onboarding: ["#7c3aed","#ede9fe"],
    "On Leave": ["#d97706","#fef3c7"],
    Notice:     ["#dc2626","#fee2e2"],
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, ID, client, role, location…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Employee</Th>
              <Th>ID</Th>
              <Th className="hidden md:table-cell">Designation</Th>
              <Th className="hidden lg:table-cell">Lvl</Th>
              <Th className="hidden md:table-cell">Client</Th>
              <Th className="hidden lg:table-cell">Location</Th>
              <Th>Status</Th>
              <Th className="hidden md:table-cell">CTC</Th>
              <Th className="hidden lg:table-cell">Tenure</Th>
              <Th className="hidden lg:table-cell">Rating</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(e => {
              const [sc, sbg] = STATUS_COLOR[e.status] ?? ["#94a3b8","#f1f5f9"];
              return (
                <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={e.initials} color={VIOLET} />
                      <span className="font-bold text-slate-900">{e.name}</span>
                    </div>
                  </Td>
                  <Td><span className="font-mono text-[10.5px] text-slate-500">{e.id}</span></Td>
                  <Td className="hidden md:table-cell">{e.designation}</Td>
                  <Td className="hidden lg:table-cell">
                    <span className="font-bold text-violet-700">{e.level}</span>
                  </Td>
                  <Td className="hidden md:table-cell">{e.client}</Td>
                  <Td className="hidden lg:table-cell text-slate-500">{e.location}</Td>
                  <Td><Pill label={e.status} color={sc} bg={sbg} /></Td>
                  <Td className="hidden md:table-cell font-bold text-emerald-700">{e.ctc}</Td>
                  <Td className="hidden lg:table-cell text-slate-500">{e.tenure}</Td>
                  <Td className="hidden lg:table-cell">
                    {e.rating > 0 ? <span className="font-bold text-amber-600">★ {e.rating}</span> : <span className="text-slate-300">—</span>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Clients ───────────────────────────────────────────────────────────────
function ClientTable() {
  const [q, setQ] = useState("");
  const store = useAccountStore();
  const dynamic = store.clients.map(d => ({
    code: d.clientCode, name: d.org, logo: d.initials ?? d.org.slice(0,2).toUpperCase(),
    csm: d.csm, phase: d.phase, ftes: 0, mrr: "—", sla: "—", renewal: "Onboarding", health: "Healthy" as const,
  } as Client));
  const all = useMemo(() => [...dynamic, ...CLIENTS], [dynamic]);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(c =>
      c.name.toLowerCase().includes(lq) || c.code.toLowerCase().includes(lq) ||
      c.csm.toLowerCase().includes(lq) || c.phase.toLowerCase().includes(lq)
    );
  }, [all, q]);

  const HEALTH_COLOR: Record<string, [string, string]> = {
    Healthy:  ["#059669","#d1fae5"],
    Watch:    ["#d97706","#fef3c7"],
    "At Risk":["#dc2626","#fee2e2"],
  };
  const PHASE_COLOR: Record<string, string> = {
    Sourcing:"#d97706", Onboarding:"#7c3aed", Integration:"#4f46e5",
    Operations:"#0891b2", Development:"#059669", Performance:"#64748b",
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, code, CSM, phase…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Client</Th>
              <Th className="hidden md:table-cell">Code</Th>
              <Th className="hidden md:table-cell">CSM</Th>
              <Th>Phase</Th>
              <Th className="hidden lg:table-cell">FTEs</Th>
              <Th className="hidden md:table-cell">MRR</Th>
              <Th className="hidden lg:table-cell">SLA</Th>
              <Th className="hidden lg:table-cell">Renewal</Th>
              <Th>Health</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(c => {
              const [hc, hbg] = HEALTH_COLOR[c.health] ?? ["#94a3b8","#f1f5f9"];
              const pc = PHASE_COLOR[c.phase] ?? "#64748b";
              return (
                <tr key={c.code} className="hover:bg-slate-50 transition-colors">
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={c.logo} color={NAVY} />
                      <span className="font-bold text-slate-900">{c.name}</span>
                    </div>
                  </Td>
                  <Td className="hidden md:table-cell"><span className="font-mono text-[10.5px] text-slate-500">{c.code}</span></Td>
                  <Td className="hidden md:table-cell text-slate-600">{c.csm}</Td>
                  <Td><Pill label={c.phase} color={pc} bg={pc+"18"} /></Td>
                  <Td className="hidden lg:table-cell font-bold text-slate-800">{c.ftes || "—"}</Td>
                  <Td className="hidden md:table-cell font-bold text-emerald-700">{c.mrr}</Td>
                  <Td className="hidden lg:table-cell text-slate-600">{c.sla}</Td>
                  <Td className="hidden lg:table-cell text-slate-500">{c.renewal}</Td>
                  <Td><Pill label={c.health} color={hc} bg={hbg} /></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Payroll ───────────────────────────────────────────────────────────────
function PayrollTable() {
  const [q, setQ] = useState("");
  const salaryVer = useSalaryVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => getSalaryPayments(), [salaryVer]);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(p =>
      p.empName.toLowerCase().includes(lq) || p.empId.toLowerCase().includes(lq) ||
      p.client.toLowerCase().includes(lq) || p.role.toLowerCase().includes(lq)
    );
  }, [all, q]);

  const STATUS_COLOR: Record<string, [string, string]> = {
    paid:       ["#059669","#d1fae5"],
    processing: ["#0891b2","#cffafe"],
    scheduled:  ["#d97706","#fef3c7"],
    "on-hold":  ["#dc2626","#fee2e2"],
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, ID, client, role…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records (May 2026)</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Employee</Th>
              <Th className="hidden md:table-cell">Client</Th>
              <Th className="hidden md:table-cell">Role</Th>
              <Th>Gross</Th>
              <Th className="hidden lg:table-cell">Deductions</Th>
              <Th>Net Pay</Th>
              <Th className="hidden md:table-cell">Bank</Th>
              <Th>Status</Th>
              <Th className="hidden lg:table-cell">UTR / Ref</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(p => {
              const [sc, sbg] = STATUS_COLOR[p.status] ?? ["#94a3b8","#f1f5f9"];
              return (
                <tr key={p.empId} className="hover:bg-slate-50 transition-colors">
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={p.empInitials} color={GOLD} />
                      <div>
                        <div className="font-bold text-slate-900">{p.empName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{p.empId}</div>
                      </div>
                    </div>
                  </Td>
                  <Td className="hidden md:table-cell text-slate-600">{p.client}</Td>
                  <Td className="hidden md:table-cell text-slate-600">{p.role}</Td>
                  <Td className="font-semibold text-slate-700">{fmtSalaryINR(p.grossINR)}</Td>
                  <Td className="hidden lg:table-cell text-rose-600">−{fmtSalaryINR(p.deductionsINR)}</Td>
                  <Td className="font-black text-emerald-700">{fmtSalaryINR(p.netINR)}</Td>
                  <Td className="hidden md:table-cell text-slate-500 font-mono text-[11px]">{p.bank}</Td>
                  <Td><Pill label={p.status} color={sc} bg={sbg} /></Td>
                  <Td className="hidden lg:table-cell">
                    {p.reference
                      ? <span className="font-mono text-[10.5px] text-slate-500">{p.reference}</span>
                      : <span className="text-slate-300">—</span>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Timesheets ────────────────────────────────────────────────────────────
function TimesheetTable() {
  const [q, setQ] = useState("");
  const all = useMemo(() => getTimesheetEntries(), []);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(t =>
      t.empName.toLowerCase().includes(lq) || t.empId.toLowerCase().includes(lq) ||
      t.client.toLowerCase().includes(lq) || t.week.toLowerCase().includes(lq)
    );
  }, [all, q]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, client, week…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Employee</Th>
              <Th className="hidden md:table-cell">Client</Th>
              <Th>Week</Th>
              <Th>Total Hrs</Th>
              <Th className="hidden lg:table-cell">Billable Hrs</Th>
              <Th className="hidden md:table-cell">Submitted</Th>
              <Th>Stage</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(t => {
              const sc = tsStageColor(t);
              const sl = tsStageLabel(t);
              return (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={t.empInitials} color="#0891b2" />
                      <div>
                        <div className="font-bold text-slate-900">{t.empName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{t.empId}</div>
                      </div>
                    </div>
                  </Td>
                  <Td className="hidden md:table-cell text-slate-600">{t.client}</Td>
                  <Td className="text-slate-700">{t.week}</Td>
                  <Td className="font-bold text-slate-800">{t.totalHours}h</Td>
                  <Td className="hidden lg:table-cell text-emerald-700 font-semibold">{t.billableHours}h</Td>
                  <Td className="hidden md:table-cell text-slate-500">{t.submittedOn}</Td>
                  <Td><Pill label={sl} color={sc} bg={sc+"18"} /></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Reimbursements ────────────────────────────────────────────────────────
function ReimbTable() {
  const [q, setQ] = useState("");
  const all = useMemo(() => getClaims(), []);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(c =>
      c.empName.toLowerCase().includes(lq) || c.empId.toLowerCase().includes(lq) ||
      c.category.toLowerCase().includes(lq) || c.merchant.toLowerCase().includes(lq) ||
      c.project.toLowerCase().includes(lq)
    );
  }, [all, q]);

  const STATUS_COLOR: Record<string, [string, string]> = {
    Pending:   ["#d97706","#fef3c7"],
    Approved:  ["#0891b2","#cffafe"],
    Rejected:  ["#dc2626","#fee2e2"],
    Processed: ["#059669","#d1fae5"],
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, category, merchant, project…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>ID</Th>
              <Th>Employee</Th>
              <Th>Category</Th>
              <Th className="hidden md:table-cell">Merchant</Th>
              <Th>Amount</Th>
              <Th className="hidden md:table-cell">Date</Th>
              <Th className="hidden lg:table-cell">Project</Th>
              <Th>Status</Th>
              <Th className="hidden lg:table-cell">Reviewed By</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(c => {
              const [sc, sbg] = STATUS_COLOR[c.status] ?? ["#94a3b8","#f1f5f9"];
              return (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <Td><span className="font-mono text-[10.5px] text-slate-500">{c.id}</span></Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={c.empInitials} color="#ea580c" />
                      <span className="font-bold text-slate-900">{c.empName}</span>
                    </div>
                  </Td>
                  <Td className="text-slate-700">{c.category}</Td>
                  <Td className="hidden md:table-cell text-slate-600">{c.merchant}</Td>
                  <Td className="font-black text-emerald-700">₹{c.amount.toLocaleString()}</Td>
                  <Td className="hidden md:table-cell text-slate-500">{c.date}</Td>
                  <Td className="hidden lg:table-cell text-slate-500">{c.project}</Td>
                  <Td><Pill label={c.status} color={sc} bg={sbg} /></Td>
                  <Td className="hidden lg:table-cell text-slate-500">{c.reviewedBy ?? "—"}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Bank Accounts ─────────────────────────────────────────────────────────
function BankAcctTable() {
  const [q, setQ] = useState("");
  const all = useMemo(() => getAllRequests(), []);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(r =>
      r.empName.toLowerCase().includes(lq) || r.empId.toLowerCase().includes(lq) ||
      r.bankName.toLowerCase().includes(lq) || r.ifscCode.toLowerCase().includes(lq)
    );
  }, [all, q]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, ID, bank, IFSC…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Employee</Th>
              <Th>Bank</Th>
              <Th className="hidden md:table-cell">Account No.</Th>
              <Th className="hidden lg:table-cell">IFSC</Th>
              <Th className="hidden md:table-cell">Branch</Th>
              <Th className="hidden lg:table-cell">Type</Th>
              <Th>Status</Th>
              <Th className="hidden md:table-cell">Submitted</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(r => {
              const sc = statusColor(r.status);
              const sl = statusLabel(r.status);
              return (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={r.empInitials} color={NAVY} />
                      <div>
                        <div className="font-bold text-slate-900">{r.empName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{r.empId}</div>
                      </div>
                    </div>
                  </Td>
                  <Td className="font-semibold text-slate-800">{r.bankName}</Td>
                  <Td className="hidden md:table-cell font-mono text-[11px] text-slate-500">{maskAccount(r.accountNumber)}</Td>
                  <Td className="hidden lg:table-cell font-mono text-[11px] text-slate-500">{r.ifscCode}</Td>
                  <Td className="hidden md:table-cell text-slate-500">{r.branch}, {r.city}</Td>
                  <Td className="hidden lg:table-cell text-slate-600">{r.accountType}</Td>
                  <Td><Pill label={sl} color={sc} bg={sc+"18"} /></Td>
                  <Td className="hidden md:table-cell text-slate-500">{r.submittedOn}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Helpdesk ──────────────────────────────────────────────────────────────
function HelpdeskTable() {
  const [q, setQ] = useState("");
  const all = useMemo(() => getTickets(), []);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(t =>
      t.empName.toLowerCase().includes(lq) || t.empId.toLowerCase().includes(lq) ||
      t.title.toLowerCase().includes(lq) || t.category.toLowerCase().includes(lq) ||
      (t.assignedTo ?? "").toLowerCase().includes(lq)
    );
  }, [all, q]);

  const STATUS_C: Record<string, [string,string]> = {
    "Open":        ["#dc2626","#fee2e2"],
    "In Progress": ["#d97706","#fef3c7"],
    "Resolved":    ["#059669","#d1fae5"],
    "Closed":      ["#64748b","#f1f5f9"],
  };
  const PRI_C: Record<string, string> = { Low:"#64748b", Medium:"#d97706", High:"#ea580c", Critical:"#dc2626" };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by name, title, category, assignee…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>Ticket ID</Th>
              <Th>Employee</Th>
              <Th>Title</Th>
              <Th className="hidden md:table-cell">Category</Th>
              <Th>Priority</Th>
              <Th className="hidden lg:table-cell">Assigned To</Th>
              <Th>Status</Th>
              <Th className="hidden md:table-cell">Created</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(t => {
              const [sc, sbg] = STATUS_C[t.status] ?? ["#94a3b8","#f1f5f9"];
              const pc = PRI_C[t.priority] ?? "#64748b";
              return (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <Td><span className="font-mono text-[10.5px] text-slate-500">{t.id}</span></Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={t.empName.split(" ").map(w=>w[0]).join("")} color="#e11d74" />
                      <span className="font-bold text-slate-900">{t.empName}</span>
                    </div>
                  </Td>
                  <Td className="max-w-[180px] truncate text-slate-700">{t.title}</Td>
                  <Td className="hidden md:table-cell text-slate-600">{t.category}</Td>
                  <Td>
                    <Pill label={t.priority} color={pc} bg={pc+"18"} />
                  </Td>
                  <Td className="hidden lg:table-cell text-slate-500">{t.assignedTo ?? "Unassigned"}</Td>
                  <Td><Pill label={t.status} color={sc} bg={sbg} /></Td>
                  <Td className="hidden md:table-cell text-slate-500">{t.createdAt}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Tab: Payment Requests ──────────────────────────────────────────────────────
function PaymentsTable() {
  const [q, setQ] = useState("");
  const all = useMemo(() => getPaymentRequests(), []);
  const rows = useMemo(() => {
    const lq = q.toLowerCase();
    return !lq ? all : all.filter(p =>
      p.clientName.toLowerCase().includes(lq) || p.clientCode.toLowerCase().includes(lq) ||
      p.invoiceNumber.toLowerCase().includes(lq) || p.status.toLowerCase().includes(lq)
    );
  }, [all, q]);

  const STATUS_C: Record<string, [string,string]> = {
    submitted:  ["#d97706","#fef3c7"],
    approved:   ["#0891b2","#cffafe"],
    processing: ["#7c3aed","#ede9fe"],
    completed:  ["#059669","#d1fae5"],
    rejected:   ["#dc2626","#fee2e2"],
    failed:     ["#dc2626","#fee2e2"],
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SearchBar value={q} onChange={setQ} placeholder="Search by client, invoice, status…" />
        <span className="text-[11px] text-slate-500 font-semibold shrink-0">{rows.length} records</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <Th>ID</Th>
              <Th>Client</Th>
              <Th>Invoice</Th>
              <Th>Amount (USD)</Th>
              <Th className="hidden md:table-cell">Billing Month</Th>
              <Th className="hidden lg:table-cell">Submitted By</Th>
              <Th>Status</Th>
              <Th className="hidden md:table-cell">Submitted</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(p => {
              const [sc, sbg] = STATUS_C[p.status] ?? ["#94a3b8","#f1f5f9"];
              return (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <Td><span className="font-mono text-[10.5px] text-slate-500">{p.id}</span></Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Avatar initials={p.clientCode.slice(0,2)} color={NAVY} />
                      <span className="font-bold text-slate-900">{p.clientName}</span>
                    </div>
                  </Td>
                  <Td className="font-mono text-[11px] text-slate-600">{p.invoiceNumber}</Td>
                  <Td className="font-black text-emerald-700">${p.amountUSD.toLocaleString()}</Td>
                  <Td className="hidden md:table-cell text-slate-600">{p.billingMonth}</Td>
                  <Td className="hidden lg:table-cell text-slate-500">{p.submittedByName}</Td>
                  <Td><Pill label={p.status} color={sc} bg={sbg} /></Td>
                  <Td className="hidden md:table-cell text-slate-500">
                    {new Date(p.submittedAt).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function AdminRecords() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<TabId>("employees");

  // Live counts for KPI bar
  const salaryVer = useSalaryVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const payroll    = useMemo(() => getSalaryPayments(), [salaryVer]);
  const timesheets = useMemo(() => getTimesheetEntries(), []);
  const reimb      = useMemo(() => getClaims(), []);
  const bankAccts  = useMemo(() => getAllRequests(), []);
  const tickets    = useMemo(() => getTickets(), []);
  const payments   = useMemo(() => getPaymentRequests(), []);
  const store      = useAccountStore();

  const totalEmps    = EMPLOYEES.length + store.employees.length;
  const totalClients = CLIENTS.length   + store.clients.length;

  const handleExport = () => {
    toast({
      title: "Export initiated",
      description: `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} data export will be ready in your downloads shortly.`,
    });
  };

  return (
    <div className="min-h-full bg-[#F4F7FB] text-slate-900">
      <AdminPageHeader
        title="Records Hub"
        subtitle="Centralised read-only data browser across all platform entities — employees, clients, payroll, timesheets, reimbursements, bank accounts, helpdesk, and payments."
        eyebrow="Full Admin · Data Browser"
        actions={
          <button onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-bold border border-slate-200 bg-white text-slate-700 hover:border-slate-400 transition-all">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        }
      />

      <div className="px-8 py-6 max-w-[1300px] mx-auto space-y-6">
        {/* Cross-entity KPI bar */}
        <KpiStrip items={[
          { label: "Employees",          value: "8,412",              icon: Users,       accent: VIOLET, delta: "Platform-wide FTEs", deltaTone: "flat" },
          { label: "Anchor Engagements", value: String(totalClients), icon: Building2,   accent: EMERALD, delta: "of 248 active clients platform-wide", deltaTone: "flat" },
          { label: "Payroll Records",    value: String(payroll.length), icon: IndianRupee, accent: GOLD   },
          { label: "Open Timesheets",    value: String(timesheets.filter(t => t.hrStatus !== "approved").length), icon: Clock, accent: "#0891b2" },
          { label: "Pending Reimb.",     value: String(reimb.filter(r => r.status === "Pending").length), icon: Receipt, accent: "#ea580c" },
          { label: "Open Tickets",       value: String(tickets.filter(t => t.status === "Open" || t.status === "In Progress").length), icon: LifeBuoy, accent: "#e11d74" },
        ]} />

        {/* Tab bar */}
        <div className="flex items-center gap-1 flex-wrap rounded-2xl bg-white border border-slate-200 p-1.5 shadow-sm">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11.5px] font-bold transition-all ${
                  active ? "text-white shadow-md" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
                style={active ? { background: `linear-gradient(135deg, ${tab.color}, ${tab.color}cc)` } : {}}>
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {activeTab === "employees"  && <EmpTable />}
        {activeTab === "clients"    && <ClientTable />}
        {activeTab === "payroll"    && <PayrollTable />}
        {activeTab === "timesheets" && <TimesheetTable />}
        {activeTab === "reimb"      && <ReimbTable />}
        {activeTab === "bankaccts"  && <BankAcctTable />}
        {activeTab === "helpdesk"   && <HelpdeskTable />}
        {activeTab === "payments"   && <PaymentsTable />}

        {/* Disclaimer */}
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3 flex items-start gap-3">
          <Database className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-amber-800 leading-relaxed">
            <strong>Records Hub — Full Admin Only.</strong> This view displays live data from all platform stores.
            Bank account numbers are masked for security. To take action on any record, use the dedicated admin section
            for that domain (Finance, Workforce, Helpdesk, etc.).
          </p>
        </div>
      </div>
    </div>
  );
}
