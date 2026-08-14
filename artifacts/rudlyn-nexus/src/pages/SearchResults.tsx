import { useState, useMemo } from "react";
import { useLocation, useSearch, Link } from "wouter";
import {
  Search, User, FileText, ArrowRight, Users, Clock, TrendingUp, Sparkles,
  ShieldCheck, Star, Zap, Command, Hash, ChevronRight, Filter,
  GraduationCap, LifeBuoy, Layers, Wallet,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { ONBOARDED } from "@/lib/clientData";

// ── Role-scoped in-memory search index (employee portal) ────────────────────
// Combines (a) nav / page destinations with title + synonyms, and (b) key
// records drawn from src/lib (the Horizon roster) — no data duplicated.

type Result = {
  key: string;
  type: string;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;   // extra searchable text (synonyms, ids, meta)
  meta?: string;
  badge?: string;
};

const TYPE_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
  Page:         { color: B.primary,  icon: Layers,       label: "Pages & tools" },
  People:       { color: B.emerald,  icon: Users,        label: "Colleagues" },
  Payslip:      { color: "#7C3AED",  icon: Wallet,       label: "Pay & payslips" },
  Policy:       { color: "#059669",  icon: ShieldCheck,  label: "Policies" },
};

// Employee-portal page/nav destinations with synonyms so plain-language
// searches (e.g. "payslip", "salary slip", "apply leave") land on the page.
const PAGE_INDEX: Result[] = [
  { key: "p-dashboard",  type: "Page", title: "My Dashboard",       subtitle: "Home · your day at a glance",                 href: "/dashboard",         keywords: "home overview start" },
  { key: "p-profile",    type: "Page", title: "My Profile",         subtitle: "Personal details & employment record",        href: "/profile",           keywords: "about me details personal" },
  { key: "p-payslips",   type: "Page", title: "Payslips",           subtitle: "Monthly salary slips · Form 16",              href: "/payslips",          keywords: "payslip salary slip form 16 tax pay stub" },
  { key: "p-payroll",    type: "Page", title: "Payroll",            subtitle: "Compensation, CTC breakup & pay history",     href: "/payroll",           keywords: "ctc compensation salary earnings pay" },
  { key: "p-reimb",      type: "Page", title: "Reimbursements",     subtitle: "Claim & track expense reimbursements",        href: "/reimbursements",    keywords: "expense claim reimburse money" },
  { key: "p-leave",      type: "Page", title: "Leave",              subtitle: "Leave balance & apply for time off",          href: "/leave",             keywords: "vacation holiday time off apply leave balance" },
  { key: "p-timesheet",  type: "Page", title: "Timesheet",          subtitle: "Log & submit weekly hours",                   href: "/timesheet",         keywords: "hours log time tracking" },
  { key: "p-tasks",      type: "Page", title: "Tasks",              subtitle: "Your tasks & to-dos",                         href: "/tasks",             keywords: "todo work items" },
  { key: "p-projects",   type: "Page", title: "Projects",           subtitle: "Active engagements & deliverables",           href: "/projects",          keywords: "engagements deliverables campaigns" },
  { key: "p-learning",   type: "Page", title: "Learning Hub",       subtitle: "Courses, paths & skill building",             href: "/learning",          keywords: "training upskill course learn development" },
  { key: "p-courses",    type: "Page", title: "Courses",            subtitle: "Browse & enrol in courses",                   href: "/courses",           keywords: "training class learn" },
  { key: "p-certs",      type: "Page", title: "Certifications",     subtitle: "Your certifications & badges",                href: "/certifications",    keywords: "certificate badge achievement credential" },
  { key: "p-perf",       type: "Page", title: "Performance",        subtitle: "Goals, ratings & OKRs",                       href: "/performance",       keywords: "goals okr rating appraisal review" },
  { key: "p-reviews",    type: "Page", title: "Reviews",            subtitle: "Performance reviews & feedback",              href: "/reviews",           keywords: "appraisal feedback assessment" },
  { key: "p-approvals",  type: "Page", title: "Approvals",          subtitle: "Requests awaiting your action",               href: "/approvals",         keywords: "approve pending requests" },
  { key: "p-helpdesk",   type: "Page", title: "Helpdesk",           subtitle: "Raise & track IT / HR tickets",               href: "/helpdesk",          keywords: "support ticket it hr issue raise" },
  { key: "p-orgchart",   type: "Page", title: "Org Chart",          subtitle: "Reporting structure & teams",                 href: "/org-chart",         keywords: "organisation hierarchy reporting team people" },
  { key: "p-docs",       type: "Page", title: "Documents",          subtitle: "Letters, certificates & files",               href: "/documents",         keywords: "letter certificate file form 16 employment letter" },
  { key: "p-benefits",   type: "Page", title: "Benefits",           subtitle: "Insurance, wellness & perks",                 href: "/benefits",          keywords: "insurance perks wellbeing mediclaim" },
  { key: "p-wellness",   type: "Page", title: "Wellness",           subtitle: "EAP, health checks & programmes",             href: "/wellness",          keywords: "health eap counselling mental wellbeing" },
  { key: "p-jobs",       type: "Page", title: "Internal Jobs",      subtitle: "Open roles & referrals",                      href: "/jobs",              keywords: "careers openings refer vacancy" },
  { key: "p-ai",         type: "Page", title: "AI Workspace",       subtitle: "Nexus AI copilot",                            href: "/ai-workspace",      keywords: "copilot assistant nexus ai" },
  { key: "p-ann",        type: "Page", title: "Announcements",      subtitle: "Company news & updates",                      href: "/announcements",     keywords: "news updates notice all-hands" },
  { key: "p-notif",      type: "Page", title: "Notifications",      subtitle: "Your alerts & updates",                       href: "/notifications",     keywords: "alerts updates bell" },
  { key: "p-settings",   type: "Page", title: "Settings",           subtitle: "Account & security settings",                 href: "/settings",          keywords: "account security password preferences" },
  { key: "p-promotion",  type: "Page", title: "My Promotion",       subtitle: "Promotion track & readiness",                 href: "/my-promotion",      keywords: "promote level up career growth" },
  { key: "p-salacct",    type: "Page", title: "Salary Account",     subtitle: "Bank account & disbursement",                 href: "/salary-account",    keywords: "bank account salary credit disbursement" },
];

// Policy destinations (deep-link into /policies/:slug).
const POLICY_INDEX: Result[] = [
  { key: "pol-leave",   type: "Policy", title: "Leave & Attendance Policy",   subtitle: "HR & People · leave rules and balances",     href: "/policies/leave-policy",                keywords: "leave attendance holiday vacation time off" },
  { key: "pol-wfh",     type: "Policy", title: "Work From Home Guidelines",   subtitle: "HR & People · hybrid & remote working",      href: "/policies/wfh-policy",                  keywords: "wfh remote hybrid work from home flexible" },
  { key: "pol-posh",    type: "Policy", title: "Anti-Harassment Policy (POSH)", subtitle: "HR & People · workplace conduct",          href: "/policies/posh-policy",                 keywords: "posh harassment safety conduct" },
  { key: "pol-conduct", type: "Policy", title: "Code of Conduct",             subtitle: "Governance · business ethics",               href: "/policies/code-of-conduct",             keywords: "conduct ethics behaviour dress code" },
  { key: "pol-comp",    type: "Policy", title: "Salary & Compensation Policy", subtitle: "Pay & Finance · pay structure",             href: "/policies/salary-compensation-policy",  keywords: "salary compensation pay ctc bonus" },
  { key: "pol-reimb",   type: "Policy", title: "Expense Reimbursement Policy", subtitle: "Pay & Finance · claim rules",               href: "/policies/expense-reimbursement-policy", keywords: "expense reimbursement claim money" },
  { key: "pol-travel",  type: "Policy", title: "Travel Policy",               subtitle: "Pay & Finance · travel & per diem",          href: "/policies/travel-policy",               keywords: "travel trip per diem flight hotel" },
  { key: "pol-sec",     type: "Policy", title: "Information Security Policy",  subtitle: "IT & Security · data & devices",             href: "/policies/information-security-policy", keywords: "security infosec data device it acceptable use" },
  { key: "pol-privacy", type: "Policy", title: "Data Privacy (DPDPA) Policy", subtitle: "Compliance · data protection",               href: "/policies/data-privacy-policy",         keywords: "privacy gdpr dpdpa data protection" },
  { key: "pol-eap",     type: "Policy", title: "EAP & Counselling Policy",    subtitle: "Wellbeing · employee assistance",            href: "/policies/eap-counselling-policy",      keywords: "eap wellbeing counselling mental health" },
];

// Records: the Horizon roster (colleagues) sourced from clientData.
const PEOPLE_INDEX: Result[] = ONBOARDED.map(e => ({
  key: `person-${e.id}`,
  type: "People",
  title: e.name,
  subtitle: `${e.role} · ${e.team}`,
  href: "/org-chart",
  keywords: `${e.id} ${e.level} ${e.location} ${e.email} ${e.team}`,
  meta: `${e.id} · ${e.level} · ${e.location}`,
  badge: e.status === "active" ? "Active" : e.status === "on-leave" ? "On Leave" : "Notice",
}));

// Payslip records for the signed-in employee (Arjun Patra — canonical roster).
const SELF = ONBOARDED[0];
const PAYSLIP_INDEX: Result[] = ["May 2026", "Apr 2026", "Mar 2026", "Feb 2026"].map((m, i) => ({
  key: `payslip-${i}`,
  type: "Payslip",
  title: `Payslip — ${m}`,
  subtitle: `${SELF.name} · ${SELF.role} · net salary credited`,
  href: "/payslips",
  keywords: `payslip salary slip pay ${m} form 16 net gross`,
  meta: `${SELF.id} · ${m}`,
  badge: i === 0 ? "Processing" : "Available",
}));

const ALL_RESULTS: Result[] = [...PAGE_INDEX, ...PEOPLE_INDEX, ...PAYSLIP_INDEX, ...POLICY_INDEX];

const QUICK_LINKS = [
  { label: "My Profile",     href: "/profile",       icon: User },
  { label: "Payslips",       href: "/payslips",      icon: FileText },
  { label: "Raise Ticket",   href: "/helpdesk/new",  icon: LifeBuoy },
  { label: "Apply Leave",    href: "/leave/new",     icon: Clock },
  { label: "Browse Courses", href: "/learning",      icon: GraduationCap },
  { label: "Org Chart",      href: "/org-chart",     icon: Users },
  { label: "Performance",    href: "/performance",   icon: TrendingUp },
  { label: "AI Workspace",   href: "/ai-workspace",  icon: Sparkles },
];

const SUGGESTIONS = ["payslip", "leave", "policy", "arjun", "courses", "org chart"];

function match(r: Result, q: string) {
  const hay = `${r.title} ${r.subtitle} ${r.keywords} ${r.meta ?? ""}`.toLowerCase();
  return hay.includes(q);
}

export default function SearchResults() {
  const searchStr = useSearch();
  const initialQ = new URLSearchParams(searchStr).get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState("All");
  const [, navigate] = useLocation();

  const query = q.trim().toLowerCase();

  const filtered = useMemo(() => ALL_RESULTS.filter(r =>
    (type === "All" || r.type === type) && (!query || match(r, query))
  ), [query, type]);

  const grouped = Object.keys(TYPE_CONFIG)
    .map(t => ({ type: t, cfg: TYPE_CONFIG[t], items: filtered.filter(r => r.type === t) }))
    .filter(g => g.items.length > 0);

  const TYPES = ["All", ...Object.keys(TYPE_CONFIG)];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
  };

  const badgeColor = (badge?: string) => {
    if (!badge) return { bg: "#f1f5f9", text: "#64748b" };
    if (badge === "Processing") return { bg: "#FEF3C7", text: "#D97706" };
    if (badge === "Active" || badge === "Available") return { bg: "#D1FAE5", text: "#059669" };
    if (badge === "On Leave") return { bg: "#E0E7FF", text: "#4F46E5" };
    if (badge === "Notice") return { bg: "#FEE2E2", text: "#DC2626" };
    return { bg: "#f1f5f9", text: "#64748b" };
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Search"
        subtitle="Find pages, payslips, policies, colleagues and documents across your Rudlyn workspace"
        image={IMGS.dashboard}
        badge={{ label: `${ALL_RESULTS.length} items indexed` }}
        variant="executive"
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Indexed" value={String(ALL_RESULTS.length)}                       icon={Search}   color={B.primary} sub="Pages & records" />
          <StatCard label="Pages & Tools" value={String(PAGE_INDEX.length)}                         icon={Layers}   color={B.emerald} sub="Navigation" />
          <StatCard label="Policies"      value={String(POLICY_INDEX.length)}                       icon={ShieldCheck} color="#059669" sub="Company guidelines" />
          <StatCard label="Results Found" value={query ? String(filtered.length) : "—"}            icon={Filter}   color={B.gold}    sub={query ? `for "${q.trim()}"` : "Awaiting query"} />
        </div>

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
                    placeholder="Search pages, payslips, policies, documents…"
                    className="w-full pl-12 pr-24 py-3.5 rounded-xl border border-slate-200 text-[14px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0a579f] focus:ring-2 focus:ring-[#0a579f]/10 transition-all bg-slate-50 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-[12px] font-bold text-white transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.md})` }}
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
                        ? { backgroundColor: cfg?.color ?? B.primary, color: "white", borderColor: cfg?.color ?? B.primary }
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
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: B.primary + "12" }}>
                  <Search className="w-8 h-8" style={{ color: B.primary }} />
                </div>
                <p className="text-[15px] font-black text-slate-800 mb-2">No results {q.trim() && <>for <span className="text-[#0a579f]">"{q.trim()}"</span></>}</p>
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
                                  <p className="text-[13.5px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{r.title}</p>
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
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0a579f] transition-colors shrink-0 mt-0.5" />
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
                <Command className="w-4 h-4" style={{ color: B.primary }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Quick Navigate</h3>
              </div>
              <div className="space-y-1">
                {QUICK_LINKS.map(l => (
                  <Link key={l.href} href={l.href}>
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "10" }}>
                        <l.icon className="w-3.5 h-3.5" style={{ color: B.primary }} />
                      </div>
                      <span className="text-[12.5px] font-semibold text-slate-700 group-hover:text-[#0a579f] transition-colors flex-1">{l.label}</span>
                      <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#0a579f] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.md} 100%)` }}>
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/50 mb-2 flex items-center gap-1.5"><Zap className="w-3 h-3" /> Search Tips</div>
              <div className="space-y-2">
                {[
                  "Type a colleague's name to open their profile",
                  "Search 'payslip' to jump to your salary slips",
                  "Search a policy keyword (e.g. 'leave') to open guidelines",
                  "Type a page name (e.g. 'timesheet') to navigate fast",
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
