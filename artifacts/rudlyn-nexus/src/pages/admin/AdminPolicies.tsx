import { useState } from "react";
import { BookOpen, ShieldCheck, ClipboardCheck, AlertCircle, Plus, Download, Search, ChevronDown, ChevronUp, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";

type PolicyCat = "HR" | "IT & Security" | "Finance" | "Compliance" | "Conduct" | "Health & Safety";
type PolicyStatus = "Active" | "Under Review" | "Archived";

type Policy = {
  id: string; title: string; category: PolicyCat; version: string; lastUpdated: string;
  status: PolicyStatus; ackRate: number; pendingFTEs: number; owner: string; scope: string;
};

const POLICIES_INIT: Policy[] = [
  { id: "POL-HR-001",  title: "Leave & Attendance Policy",          category: "HR",            version: "v3.2", lastUpdated: "Jan 2026", status: "Active",       ackRate: 99, pendingFTEs: 2,  owner: "Neha Agarwal",  scope: "All FTEs" },
  { id: "POL-HR-002",  title: "Work From Home & Hybrid Policy",     category: "HR",            version: "v2.0", lastUpdated: "Mar 2026", status: "Active",       ackRate: 97, pendingFTEs: 7,  owner: "Sunita Reddy",  scope: "All FTEs" },
  { id: "POL-HR-003",  title: "Performance Review Framework",       category: "HR",            version: "v4.1", lastUpdated: "Oct 2025", status: "Active",       ackRate: 100,pendingFTEs: 0,  owner: "Neha Agarwal",  scope: "All FTEs" },
  { id: "POL-HR-004",  title: "Prevention of Sexual Harassment",    category: "Conduct",       version: "v2.3", lastUpdated: "Dec 2025", status: "Active",       ackRate: 100,pendingFTEs: 0,  owner: "HR Committee",  scope: "All FTEs + Vendors" },
  { id: "POL-IT-001",  title: "Acceptable Use Policy",              category: "IT & Security", version: "v5.0", lastUpdated: "Feb 2026", status: "Active",       ackRate: 96, pendingFTEs: 10, owner: "IT Head",        scope: "All FTEs" },
  { id: "POL-IT-002",  title: "Data Classification & Handling",     category: "IT & Security", version: "v3.1", lastUpdated: "Nov 2025", status: "Under Review", ackRate: 88, pendingFTEs: 29, owner: "CISO",           scope: "All FTEs" },
  { id: "POL-IT-003",  title: "Device & BYOD Policy",               category: "IT & Security", version: "v2.0", lastUpdated: "Jan 2026", status: "Active",       ackRate: 94, pendingFTEs: 15, owner: "IT Head",        scope: "All FTEs" },
  { id: "POL-FIN-001", title: "Expense Reimbursement Policy",       category: "Finance",       version: "v3.0", lastUpdated: "Apr 2026", status: "Active",       ackRate: 98, pendingFTEs: 5,  owner: "Rashmi Gupta",  scope: "All FTEs" },
  { id: "POL-FIN-002", title: "Travel & Entertainment Policy",      category: "Finance",       version: "v2.2", lastUpdated: "Sep 2025", status: "Active",       ackRate: 95, pendingFTEs: 12, owner: "Rashmi Gupta",  scope: "L4 and above" },
  { id: "POL-COM-001", title: "DPDP Act 2023 — Data Privacy",      category: "Compliance",    version: "v1.2", lastUpdated: "May 2026", status: "Under Review", ackRate: 91, pendingFTEs: 22, owner: "DPO",            scope: "All FTEs + Partners" },
  { id: "POL-COM-002", title: "Anti-Bribery & Anti-Corruption",    category: "Compliance",    version: "v2.0", lastUpdated: "Mar 2025", status: "Active",       ackRate: 100,pendingFTEs: 0,  owner: "Legal",          scope: "All FTEs" },
  { id: "POL-HS-001",  title: "Health, Safety & Wellbeing",         category: "Health & Safety",version:"v1.5",lastUpdated: "Jun 2025", status: "Active",       ackRate: 93, pendingFTEs: 17, owner: "HR + Facilities",scope: "All FTEs" },
];

const CAT_COLOR: Record<PolicyCat, "violet" | "cyan" | "emerald" | "amber" | "indigo" | "rose"> = {
  "HR": "violet", "IT & Security": "cyan", "Finance": "emerald",
  "Compliance": "amber", "Conduct": "indigo", "Health & Safety": "rose",
};

const STATUS_COLOR: Record<PolicyStatus, "emerald" | "amber" | "slate"> = {
  "Active": "emerald", "Under Review": "amber", "Archived": "slate",
};

const CATEGORIES: PolicyCat[] = ["HR", "IT & Security", "Finance", "Compliance", "Conduct", "Health & Safety"];
const SCOPES = ["All FTEs", "L4 and above", "L5 and above", "All FTEs + Vendors", "All FTEs + Partners"];
const OWNERS = ["Neha Agarwal", "Sunita Reddy", "Rashmi Gupta", "IT Head", "CISO", "Legal", "DPO", "HR Committee", "HR + Facilities"];

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminPolicies() {
  const { toast } = useToast();
  const [catFilter, setCatFilter] = useState<PolicyCat | "All">("All");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [policies, setPolicies] = useState<Policy[]>(POLICIES_INIT);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "", category: "HR" as PolicyCat, owner: "Neha Agarwal", scope: "All FTEs", version: "v1.0",
  });

  const filtered = policies
    .filter(p => catFilter === "All" || p.category === catFilter)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()));

  const active      = policies.filter(p => p.status === "Active").length;
  const underReview = policies.filter(p => p.status === "Under Review").length;
  const overallAck  = Math.round(policies.reduce((a, p) => a + p.ackRate, 0) / policies.length);
  const totalPending= policies.reduce((a, p) => a + p.pendingFTEs, 0);

  const handleExportAll = () => {
    toast({ title: "Policies exported", description: `${policies.length} policies exported as a PDF bundle. Check your downloads.` });
  };

  const handleViewPolicy = (title: string, version: string) => {
    toast({ title: `${title}`, description: `${version} — Full policy document opened in viewer.` });
  };

  const handleEditVersion = (id: string, title: string) => {
    setPolicies(prev => prev.map(p => {
      if (p.id !== id) return p;
      const [major, minor] = p.version.replace("v", "").split(".").map(Number);
      return { ...p, version: `v${major}.${minor + 1}`, status: "Under Review" as PolicyStatus };
    }));
    toast({ title: "New version drafted", description: `${title} moved to Under Review. Version number incremented.` });
    setExpanded(null);
  };

  const handleDownload = (id: string, title: string) => {
    toast({ title: "Downloading policy", description: `${title} (${id}) downloaded as PDF.` });
  };

  const handleSendReminder = (title: string, pending: number) => {
    toast({ title: "Reminder sent", description: `Acknowledgement reminder dispatched to ${pending} FTEs for "${title}".` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) { toast({ title: "Policy title is required" }); return; }
    const catPrefix: Record<PolicyCat, string> = {
      "HR": "POL-HR", "IT & Security": "POL-IT", "Finance": "POL-FIN",
      "Compliance": "POL-COM", "Conduct": "POL-CON", "Health & Safety": "POL-HS",
    };
    const prefix = catPrefix[form.category];
    const existing = policies.filter(p => p.id.startsWith(prefix)).length + 1;
    const newId = `${prefix}-${String(existing).padStart(3, "0")}`;
    setPolicies(prev => [{
      id: newId, title: form.title, category: form.category, version: form.version,
      lastUpdated: "May 2026", status: "Under Review" as PolicyStatus,
      ackRate: 0, pendingFTEs: 0, owner: form.owner, scope: form.scope,
    }, ...prev]);
    setForm({ title: "", category: "HR", owner: "Neha Agarwal", scope: "All FTEs", version: "v1.0" });
    setShowForm(false);
    toast({ title: "Policy created", description: `${form.title} added to policy library as ${newId}. Status: Under Review.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Policies" }]}
        eyebrow="Governance"
        title="Workplace Policies"
        subtitle="All Rudlyn HR, IT, conduct and compliance policies in one canonical store. Versioned, acknowledged and auditable."
        actions={
          <>
            <button onClick={handleExportAll} className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export All
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #b45309)` }}>
              <Plus className="w-3.5 h-3.5" /> Add Policy
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Active Policies",   value: String(active),       icon: BookOpen,      accent: EMERALD, delta: "In force across org" },
          { label: "Under Review",      value: String(underReview),  icon: ClipboardCheck,accent: GOLD,    delta: "Pending ratification" },
          { label: "Avg ACK Rate",      value: `${overallAck}%`,     icon: ShieldCheck,   accent: VIOLET,  delta: "FTE acknowledgement" },
          { label: "Pending ACKs",      value: String(totalPending), icon: AlertCircle,   accent: "#dc2626",delta: "FTEs yet to acknowledge" },
        ]} />

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search policies…"
              className="pl-8 pr-3 py-2 text-[12px] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-200 bg-white w-56"
            />
          </div>
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-sm flex-wrap">
            <button onClick={() => setCatFilter("All")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${catFilter === "All" ? "bg-amber-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              All
            </button>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${catFilter === c ? "bg-amber-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <Card title={`Policy Library (${filtered.length})`}>
          <div className="divide-y divide-slate-100">
            {filtered.map(p => {
              const isOpen = expanded === p.id;
              return (
                <div key={p.id} className="hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: GOLD + "20" }}>
                      <BookOpen className="w-5 h-5" style={{ color: GOLD }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13px] font-black text-slate-900">{p.title}</span>
                        <Pill color={CAT_COLOR[p.category]}>{p.category}</Pill>
                        <Pill color={STATUS_COLOR[p.status]}>{p.status}</Pill>
                      </div>
                      <p className="text-[12px] text-slate-500">{p.id} · {p.version} · Updated: {p.lastUpdated} · {p.scope}</p>
                    </div>
                    <div className="shrink-0 w-32">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-slate-400">ACK Rate</span>
                        <span className="font-black" style={{ color: p.ackRate >= 95 ? EMERALD : p.ackRate >= 85 ? GOLD : p.ackRate === 0 ? "#94a3b8" : "#dc2626" }}>
                          {p.ackRate === 0 ? "—" : `${p.ackRate}%`}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${p.ackRate}%`,
                          backgroundColor: p.ackRate >= 95 ? EMERALD : p.ackRate >= 85 ? GOLD : "#dc2626"
                        }} />
                      </div>
                      {p.pendingFTEs > 0 && (
                        <p className="text-[9px] text-rose-500 font-bold mt-0.5">{p.pendingFTEs} FTEs pending</p>
                      )}
                    </div>
                    <button onClick={() => setExpanded(isOpen ? null : p.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-0">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-3 gap-3 text-[12px]">
                          <div><span className="text-slate-400">Owner</span><p className="font-bold text-slate-800 mt-0.5">{p.owner}</p></div>
                          <div><span className="text-slate-400">Version</span><p className="font-bold text-slate-800 mt-0.5">{p.version}</p></div>
                          <div><span className="text-slate-400">Scope</span><p className="font-bold text-slate-800 mt-0.5">{p.scope}</p></div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <button onClick={() => handleViewPolicy(p.title, p.version)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white" style={{ backgroundColor: GOLD }}>
                            View Policy
                          </button>
                          <button onClick={() => handleEditVersion(p.id, p.title)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                            Edit & Version
                          </button>
                          <button onClick={() => handleDownload(p.id, p.title)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1">
                            <Download className="w-3 h-3" /> Download
                          </button>
                          {p.pendingFTEs > 0 && (
                            <button onClick={() => handleSendReminder(p.title, p.pendingFTEs)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50">
                              Send Reminder ({p.pendingFTEs} pending)
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </Section>

      {/* ── Add Policy slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">Add Policy</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Create a new workplace policy</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Policy Title *</Label>
                <input type="text" required placeholder="e.g. Remote Work Equipment Policy" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Category *</Label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as PolicyCat }))} className={inputCls}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Policy Owner</Label>
                <select value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} className={inputCls}>
                  {OWNERS.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <Label>Scope</Label>
                <select value={form.scope} onChange={e => setForm(f => ({ ...f, scope: e.target.value }))} className={inputCls}>
                  {SCOPES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <Label>Initial Version</Label>
                <input type="text" placeholder="e.g. v1.0" value={form.version}
                  onChange={e => setForm(f => ({ ...f, version: e.target.value }))} className={inputCls} />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-[11.5px] text-amber-700">
                New policies are created with status <strong>Under Review</strong>. Publish them after legal sign-off.
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${GOLD}, #b45309)` }}>
                  Create Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
