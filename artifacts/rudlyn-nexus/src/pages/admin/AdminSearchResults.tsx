import { useState, useMemo, useEffect } from "react";
import { useLocation, useSearch, Link } from "wouter";
import {
  Search, ChevronRight, Filter, Layers, Users, Building2, Receipt,
  FileText, UserSearch, Wallet, Hash, ArrowRight, Command, Star, Zap,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, VIOLET, EMERALD, GOLD, NAVY, NAVY_DK } from "./_shared";
import { useAuth, adminCan } from "@/lib/auth";
import { ONBOARDED, CONTRACTS, INVOICES, fmtUSDK } from "@/lib/clientData";
import { getRequisitions, getCandidates, RECRUIT_EVENT, type Requisition, type Candidate } from "@/lib/recruitmentStore";
import { getSalaryPayments, type SalaryPayment, fmtSalaryINR, useSalaryVersion } from "@/lib/salaryStore";

type Result = {
  key: string;
  type: string;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
  // Admin sub-role permission gate — the result is only shown when the current
  // admin can access this section (adminCan). Mirrors AdminNavDrawer scoping so
  // a recruiter can't discover finance/HR records via search, and vice versa.
  section: string;
  meta?: string;
  badge?: string;
};

const TYPE_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
  Page:      { color: NAVY,       icon: Layers,     label: "Pages & tools" },
  Employee:  { color: EMERALD,    icon: Users,      label: "Employees" },
  Client:    { color: "#0891B2",  icon: Building2,  label: "Clients" },
  Invoice:   { color: VIOLET,     icon: Receipt,    label: "Invoices" },
  Contract:  { color: "#059669",  icon: FileText,   label: "Contracts" },
  Payroll:   { color: "#7C3AED",  icon: Wallet,     label: "Payroll" },
  Talent:    { color: GOLD,       icon: UserSearch, label: "Requisitions & candidates" },
};

// Admin console page / nav destinations with synonyms.
const PAGE_INDEX: Result[] = [
  { key: "a-dash",       type: "Page", title: "Admin Dashboard",      subtitle: "Platform operations overview",             href: "/admin",                    section: "dashboard",          keywords: "home overview operations console" },
  { key: "a-employees",  type: "Page", title: "Employees",            subtitle: "Manage the workforce directory",           href: "/admin/employees",          section: "employees",          keywords: "employee workforce people staff directory roster" },
  { key: "a-clients",    type: "Page", title: "Clients",              subtitle: "Client accounts & engagements",            href: "/admin/clients",            section: "clients",            keywords: "client account partner engagement brand" },
  { key: "a-recruit",    type: "Page", title: "Recruitment",          subtitle: "Requisitions & candidate pipeline",        href: "/admin/recruitment",        section: "recruitment",        keywords: "recruit hiring requisition candidate pipeline talent" },
  { key: "a-onboard",    type: "Page", title: "Onboarding",           subtitle: "New joiner onboarding",                    href: "/admin/onboarding",         section: "onboarding",         keywords: "onboard joiner new hire" },
  { key: "a-perf",       type: "Page", title: "Performance",          subtitle: "Performance management",                   href: "/admin/performance",        section: "performance",        keywords: "performance rating appraisal review" },
  { key: "a-leave",      type: "Page", title: "Leave Management",     subtitle: "Leave requests & balances",                href: "/admin/leave",              section: "leave",              keywords: "leave time off vacation balance" },
  { key: "a-timesheet",  type: "Page", title: "Timesheet Management", subtitle: "Timesheets across the workforce",          href: "/admin/timesheet",          section: "timesheet",          keywords: "timesheet hours logged" },
  { key: "a-contracts",  type: "Page", title: "Contracts",            subtitle: "MSAs, SOWs & agreements",                  href: "/admin/contracts",          section: "clients",            keywords: "contract sow msa nda agreement legal" },
  { key: "a-talent",     type: "Page", title: "Talent Requests",      subtitle: "Client-raised talent requests",            href: "/admin/talent-requests",    section: "recruitment",        keywords: "talent request requisition role" },
  { key: "a-payroll",    type: "Page", title: "Payroll",              subtitle: "Pay runs & disbursement",                  href: "/admin/payroll",            section: "payroll",            keywords: "payroll pay run salary disbursement" },
  { key: "a-salaries",   type: "Page", title: "Salaries",             subtitle: "Salary structures & CTC",                  href: "/admin/salaries",           section: "salaries",           keywords: "salary compensation ctc pay" },
  { key: "a-billing",    type: "Page", title: "Billing",              subtitle: "Client billing & retainers",               href: "/admin/billing",            section: "billing",            keywords: "billing retainer revenue" },
  { key: "a-invoices",   type: "Page", title: "Invoices",             subtitle: "Client invoices & payments",               href: "/admin/invoices",           section: "invoices",           keywords: "invoice payment gst due paid" },
  { key: "a-compliance", type: "Page", title: "Compliance",           subtitle: "Statutory & EOR compliance",               href: "/admin/compliance",         section: "compliance",         keywords: "compliance pf esi tds statutory audit eor" },
  { key: "a-policies",   type: "Page", title: "Policies",             subtitle: "HR & governance policies",                 href: "/admin/policies",           section: "policies",           keywords: "policy hr governance guideline" },
  { key: "a-reports",    type: "Page", title: "Reports",              subtitle: "Analytics & MIS reports",                  href: "/admin/reports",            section: "reports",            keywords: "report analytics mis metrics" },
  { key: "a-users",      type: "Page", title: "Admin Users",          subtitle: "Console users & roles",                    href: "/admin/users",              section: "users",              keywords: "admin user role access permission rbac" },
  { key: "a-reimb",      type: "Page", title: "Reimbursements",       subtitle: "Expense reimbursement approvals",          href: "/admin/reimbursements",     section: "reimbursements",     keywords: "reimbursement expense claim" },
  { key: "a-helpdesk",   type: "Page", title: "Helpdesk",             subtitle: "Support tickets",                          href: "/admin/helpdesk",           section: "helpdesk",           keywords: "helpdesk ticket support issue" },
  { key: "a-records",    type: "Page", title: "Records",              subtitle: "Employee records vault",                   href: "/admin/records",            section: "records",            keywords: "records vault documents files" },
  { key: "a-hrreq",      type: "Page", title: "HR Requests",          subtitle: "HR service requests",                      href: "/admin/hr-requests",        section: "hr-requests",        keywords: "hr request service letter" },
  { key: "a-docreq",     type: "Page", title: "Document Requests",    subtitle: "Document generation requests",             href: "/admin/document-requests",  section: "document-requests",  keywords: "document request letter certificate" },
  { key: "a-travel",     type: "Page", title: "Travel Requests",      subtitle: "Travel & visa requests",                   href: "/admin/travel-requests",    section: "travel-requests",    keywords: "travel visa trip request" },
  { key: "a-exit",       type: "Page", title: "Exit Management",      subtitle: "Offboarding & exits",                      href: "/admin/exit-management",    section: "exit-management",    keywords: "exit offboard resignation separation" },
  { key: "a-promos",     type: "Page", title: "HR Promotions",        subtitle: "Promotion approvals",                      href: "/admin/hr-promotions",      section: "hr-promotions",      keywords: "promotion promote approval level" },
  { key: "a-payreq",     type: "Page", title: "Payment Requests",     subtitle: "Payment approval queue",                   href: "/admin/payment-requests",   section: "payment-requests",   keywords: "payment request approval finance" },
  { key: "a-banks",      type: "Page", title: "Bank Accounts",        subtitle: "Employee bank account vault",              href: "/admin/bank-accounts",      section: "bank-accounts",      keywords: "bank account salary credit" },
  { key: "a-notif",      type: "Page", title: "Notifications",        subtitle: "Console alerts",                           href: "/admin/notifications",      section: "dashboard",          keywords: "notification alert" },
  { key: "a-settings",   type: "Page", title: "Settings",             subtitle: "Console configuration",                    href: "/admin/settings",           section: "settings",           keywords: "settings configuration preferences" },
];

const EMPLOYEE_INDEX: Result[] = ONBOARDED.map(e => ({
  key: `emp-${e.id}`,
  type: "Employee",
  title: e.name,
  subtitle: `${e.role} · ${e.level} · ${e.team}`,
  href: "/admin/employees",
  section: "employees",
  keywords: `${e.id} ${e.level} ${e.location} ${e.email} ${e.team} ${e.certs.join(" ")}`,
  meta: `${e.id} · ${e.location}`,
  badge: e.status === "active" ? "Active" : e.status === "on-leave" ? "On Leave" : "Notice",
}));

const INVOICE_INDEX: Result[] = INVOICES.map(inv => ({
  key: `inv-${inv.number}`,
  type: "Invoice",
  title: inv.number,
  subtitle: `Horizon Foods · ${inv.period} · ${fmtUSDK(inv.total)}`,
  href: "/admin/invoices",
  section: "invoices",
  keywords: `invoice ${inv.number} ${inv.period} ${inv.status} horizon billing`,
  meta: `${inv.period} · ${inv.status}`,
  badge: inv.status.charAt(0).toUpperCase() + inv.status.slice(1),
}));

const CONTRACT_INDEX: Result[] = CONTRACTS.map(c => ({
  key: `con-${c.number}`,
  type: "Contract",
  title: `${c.type} · ${c.number}`,
  subtitle: c.title,
  href: "/admin/contracts",
  section: "clients",
  keywords: `contract ${c.type} ${c.number} ${c.title} ${c.status} agreement`,
  meta: `${c.status} · valid till ${c.validTill}`,
  badge: c.status.charAt(0).toUpperCase() + c.status.slice(1),
}));

function payToResult(p: SalaryPayment): Result {
  return {
    key: `pay-${p.empId}`,
    type: "Payroll",
    title: `${p.empName} — ${p.role}`,
    subtitle: `Net ${fmtSalaryINR(p.netINR)} · ${p.bank} · ${p.client}`,
    href: "/admin/payroll",
    section: "payroll",
    keywords: `payroll salary pay ${p.empName} ${p.empId} ${p.status} ${p.client} net gross`,
    meta: `${p.empId} · ${p.status}`,
    badge: p.status.charAt(0).toUpperCase() + p.status.slice(1),
  };
}

function reqToResult(r: Requisition): Result {
  return {
    key: `req-${r.id}`,
    type: "Talent",
    title: `${r.role} — ${r.client}`,
    subtitle: `${r.level} · ${r.team} · ${r.stage}`,
    href: "/admin/recruitment",
    section: "recruitment",
    keywords: `requisition ${r.id} ${r.role} ${r.client} ${r.level} ${r.team} ${r.stage} hire recruit`,
    meta: `${r.id} · ${r.recruiter}`,
    badge: r.status === "open" ? "Open" : "Closed",
  };
}

function candToResult(c: Candidate, i: number): Result {
  return {
    key: `cand-${c.name}-${i}`,
    type: "Talent",
    title: c.name,
    subtitle: `${c.role} · ${c.client} · ${c.stage}`,
    href: "/admin/recruitment",
    section: "recruitment",
    keywords: `candidate ${c.name} ${c.role} ${c.client} ${c.stage} hire`,
    meta: `${c.ctc} · ETA ${c.eta}`,
    badge: c.stage,
  };
}

// Clients — derived from distinct requisition clients + the canonical account.
function clientResults(reqs: Requisition[]): Result[] {
  const names = Array.from(new Set(["Horizon Foods", ...reqs.map(r => r.client)]));
  return names.map(name => ({
    key: `client-${name}`,
    type: "Client",
    title: name,
    subtitle: "Client account · workforce engagement",
    href: "/admin/clients",
    section: "clients",
    keywords: `client account ${name} engagement brand partner`,
    meta: "Account",
    badge: "Active",
  }));
}

const QUICK_LINKS = [
  { label: "Employees",   href: "/admin/employees",       icon: Users },
  { label: "Clients",     href: "/admin/clients",         icon: Building2 },
  { label: "Recruitment", href: "/admin/recruitment",     icon: UserSearch },
  { label: "Invoices",    href: "/admin/invoices",        icon: Receipt },
  { label: "Payroll",     href: "/admin/payroll",         icon: Wallet },
  { label: "Reports",     href: "/admin/reports",         icon: FileText },
];

const SUGGESTIONS = ["arjun", "horizon", "invoice", "requisition", "payroll", "contract"];

function match(r: Result, q: string) {
  const hay = `${r.title} ${r.subtitle} ${r.keywords} ${r.meta ?? ""}`.toLowerCase();
  return hay.includes(q);
}

export default function AdminSearchResults() {
  const { session } = useAuth();
  const searchStr = useSearch();
  const initialQ = new URLSearchParams(searchStr).get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState("All");
  const [, navigate] = useLocation();

  const [reqs, setReqs] = useState<Requisition[]>(() => getRequisitions());
  const [cands, setCands] = useState<Candidate[]>(() => getCandidates());
  useEffect(() => {
    const refresh = () => { setReqs(getRequisitions()); setCands(getCandidates()); };
    window.addEventListener(RECRUIT_EVENT, refresh);
    return () => window.removeEventListener(RECRUIT_EVENT, refresh);
  }, []);

  const salaryVer = useSalaryVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const payments = useMemo(() => getSalaryPayments(), [salaryVer]);

  // Scope BOTH the page index and the record/data index by the signed-in
  // admin's sub-role permissions (adminCan). Full admin sees everything;
  // recruiter/HR/finance only see the sections they can access — so a recruiter
  // can never discover finance/HR records (or vice versa) via search.
  const ALL_RESULTS = useMemo(() => [
    ...PAGE_INDEX,
    ...EMPLOYEE_INDEX,
    ...clientResults(reqs),
    ...INVOICE_INDEX,
    ...CONTRACT_INDEX,
    ...payments.map(payToResult),
    ...reqs.map(reqToResult),
    ...cands.map(candToResult),
  ].filter(r => adminCan(session, r.section)), [session, reqs, cands, payments]);

  const query = q.trim().toLowerCase();

  const filtered = useMemo(() => ALL_RESULTS.filter(r =>
    (type === "All" || r.type === type) && (!query || match(r, query))
  ), [ALL_RESULTS, query, type]);

  const grouped = Object.keys(TYPE_CONFIG)
    .map(t => ({ type: t, cfg: TYPE_CONFIG[t], items: filtered.filter(r => r.type === t) }))
    .filter(g => g.items.length > 0);

  const TYPES = ["All", ...Object.keys(TYPE_CONFIG)];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/admin/search?q=${encodeURIComponent(q.trim())}` : "/admin/search");
  };

  const badgeColor = (badge?: string) => {
    if (!badge) return { bg: "#f1f5f9", text: "#64748b" };
    const b = badge.toLowerCase();
    if (b === "processing" || b === "due" || b === "scheduled" || b === "sourcing") return { bg: "#FEF3C7", text: "#D97706" };
    if (b === "active" || b === "paid" || b === "open") return { bg: "#D1FAE5", text: "#059669" };
    if (b === "on leave" || b === "renewing" || b === "client interview" || b === "rudlyn screen") return { bg: "#E0E7FF", text: "#4F46E5" };
    if (b === "notice" || b === "overdue" || b === "closed" || b === "expired") return { bg: "#FEE2E2", text: "#DC2626" };
    return { bg: "#EDE9FE", text: "#5b21b6" };
  };

  return (
    <div className="min-h-full" style={{ backgroundColor: "#f5f4fb" }}>
      <AdminPageHeader
        eyebrow="Console Search"
        title="Search"
        subtitle="Find employees, clients, invoices, requisitions, payroll and pages across the admin console"
        breadcrumb={[{ label: "Search" }]}
      />

      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-6 space-y-6">
        <KpiStrip items={[
          { label: "Total Indexed", value: String(ALL_RESULTS.length), icon: Search,   accent: NAVY },
          { label: "Pages & Tools", value: String(ALL_RESULTS.filter(r => r.type === "Page").length), icon: Layers, accent: EMERALD },
          { label: "Records",       value: String(ALL_RESULTS.filter(r => r.type !== "Page").length), icon: UserSearch, accent: GOLD },
          { label: "Results Found", value: query ? String(filtered.length) : "—", icon: Filter, accent: VIOLET, delta: query ? `for "${q.trim()}"` : undefined, deltaTone: "flat" },
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    autoFocus
                    placeholder="Search employees, clients, invoices, pages…"
                    className="w-full pl-12 pr-24 py-3.5 rounded-xl border border-slate-200 text-[14px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/10 transition-all bg-slate-50 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-[12px] font-bold text-white transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY})` }}
                  >
                    Search
                  </button>
                </div>
              </form>

              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 w-full mb-1">Filter by type</p>
                {TYPES.map(t => {
                  const cfg = TYPE_CONFIG[t];
                  const count = t === "All" ? filtered.length : filtered.filter(r => r.type === t).length;
                  if (t !== "All" && count === 0 && query) return null;
                  return (
                    <button key={t} onClick={() => setType(t)}
                      className="flex items-center gap-1.5 text-[11.5px] font-bold px-3 py-1.5 rounded-full border transition-all"
                      style={type === t
                        ? { backgroundColor: cfg?.color ?? NAVY, color: "white", borderColor: cfg?.color ?? NAVY }
                        : { backgroundColor: "white", color: "#64748b", borderColor: "#e2e8f0" }}>
                      {cfg && <cfg.icon className="w-3 h-3" />}
                      {t === "All" ? "All results" : cfg?.label}
                      <span className="ml-0.5 text-[10px] opacity-75">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: VIOLET + "12" }}>
                  <Search className="w-8 h-8" style={{ color: VIOLET }} />
                </div>
                <p className="text-[15px] font-black text-slate-800 mb-2">No results {q.trim() && <>for <span style={{ color: VIOLET }}>"{q.trim()}"</span></>}</p>
                <p className="text-[12px] text-slate-400">Try a different keyword or browse a suggestion below</p>
                <div className="flex flex-wrap gap-2 justify-center mt-5">
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => setQ(s)} className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all">
                      Try "{s}"
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[12px] font-semibold text-slate-500 px-1">
                  <span className="font-black text-slate-700">{filtered.length}</span> result{filtered.length === 1 ? "" : "s"}
                  {query && <> for <span className="font-black text-slate-700">"{q.trim()}"</span></>}
                  {type !== "All" && <> · filtered by <span className="font-black" style={{ color: TYPE_CONFIG[type]?.color }}>{TYPE_CONFIG[type]?.label}</span></>}
                </p>

                {grouped.map(g => (
                  <div key={g.type} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100"
                      style={{ background: `linear-gradient(90deg, ${g.cfg.color}08 0%, transparent 100%)` }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: g.cfg.color + "15" }}>
                        <g.cfg.icon className="w-3.5 h-3.5" style={{ color: g.cfg.color }} />
                      </div>
                      <span className="text-[12px] font-black text-slate-700 uppercase tracking-wider">{g.cfg.label}</span>
                      <span className="ml-auto text-[10.5px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: g.cfg.color }}>
                        {g.items.length}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-50">
                      {g.items.map(r => {
                        const bc = badgeColor(r.badge);
                        return (
                          <Link key={r.key} href={r.href}>
                            <div className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50/70 transition-all cursor-pointer group">
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: g.cfg.color + "15" }}>
                                <g.cfg.icon className="w-5 h-5" style={{ color: g.cfg.color }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-[13.5px] font-bold text-slate-800 group-hover:text-[#7c3aed] transition-colors">{r.title}</p>
                                  {r.badge && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: bc.bg, color: bc.text }}>
                                      {r.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[12px] text-slate-500 mt-0.5 truncate">{r.subtitle}</p>
                                {r.meta && (
                                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                                    <Hash className="w-3 h-3" /> {r.meta}
                                  </p>
                                )}
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#7c3aed] transition-colors shrink-0 mt-0.5" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Command className="w-4 h-4" style={{ color: VIOLET }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Quick Navigate</h3>
              </div>
              <div className="space-y-1">
                {QUICK_LINKS.map(l => (
                  <Link key={l.href} href={l.href}>
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: VIOLET + "10" }}>
                        <l.icon className="w-3.5 h-3.5" style={{ color: VIOLET }} />
                      </div>
                      <span className="text-[12.5px] font-semibold text-slate-700 group-hover:text-[#7c3aed] transition-colors flex-1">{l.label}</span>
                      <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#7c3aed] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${NAVY_DK} 0%, ${VIOLET} 100%)` }}>
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/50 mb-2 flex items-center gap-1.5"><Zap className="w-3 h-3" /> Search Tips</div>
              <div className="space-y-2">
                {[
                  "Type an employee name or ID (e.g. 'RUD-2024') to find them",
                  "Search a client name to open their account",
                  "Search an invoice number or 'invoice' for billing",
                  "Type a role or 'requisition' to view the pipeline",
                ].map((t, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Star className="w-3 h-3 text-[#f4b740] mt-0.5 shrink-0" />
                    <p className="text-[11.5px] text-white/80 leading-snug">{t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
