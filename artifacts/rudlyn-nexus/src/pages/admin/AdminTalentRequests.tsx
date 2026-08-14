import { useState } from "react";
import { Megaphone, Plus, Filter, UserPlus, Clock, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, ArrowRight, X, FileText } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";

type ReqStatus = "New" | "Triaged" | "In Pipeline" | "Offer Stage" | "Filled" | "On Hold";
type Priority = "High" | "Medium" | "Normal";
type TalentReq = {
  id: string; client: string; clientInitials: string; role: string; level: string;
  domain: string; raised: string; sla: string; status: ReqStatus; priority: Priority;
  budget: string; recruiter: string | null; candidates: number; notes: string;
};

const REQUESTS: TalentReq[] = [
  { id: "TR-2026-0041", client: "HDFC Bank",     clientInitials: "HB", role: "Head of Performance Marketing",  level: "L6", domain: "Performance", raised: "May 12", sla: "30 days", status: "In Pipeline",  priority: "High",   budget: "₹52–60L", recruiter: "Neha G.",  candidates: 4, notes: "Client wants 8+ yrs Fintech exp. Shortlist by May 25." },
  { id: "TR-2026-0042", client: "Maruti Suzuki", clientInitials: "MS", role: "MarTech Engineer",               level: "L5", domain: "MarTech",     raised: "May 14", sla: "21 days", status: "Triaged",      priority: "High",   budget: "₹38–45L", recruiter: "Aman P.", candidates: 2, notes: "CDP + Segment experience mandatory." },
  { id: "TR-2026-0043", client: "Zomato",        clientInitials: "ZO", role: "CRM Lead",                      level: "L4", domain: "CRM",         raised: "May 15", sla: "21 days", status: "Offer Stage",  priority: "High",   budget: "₹28–34L", recruiter: "Neha G.",  candidates: 1, notes: "Offer sent. Awaiting acceptance." },
  { id: "TR-2026-0044", client: "Tanishq",       clientInitials: "TQ", role: "Brand Strategist",              level: "L4", domain: "Brand",       raised: "May 16", sla: "21 days", status: "New",          priority: "Normal", budget: "₹24–30L", recruiter: null,        candidates: 0, notes: "JD under review. Assign recruiter." },
  { id: "TR-2026-0045", client: "Swiggy",        clientInitials: "SW", role: "Lifecycle Marketing PM",        level: "L5", domain: "Lifecycle",   raised: "May 10", sla: "30 days", status: "In Pipeline",  priority: "Medium", budget: "₹36–42L", recruiter: "Aman P.", candidates: 5, notes: "Screening ongoing. 3 cleared Rudlyn round." },
  { id: "TR-2026-0046", client: "Flipkart",      clientInitials: "FK", role: "Data Analyst — Growth",         level: "L3", domain: "Data",        raised: "May 08", sla: "14 days", status: "Filled",       priority: "Normal", budget: "₹18–22L", recruiter: "Neha G.",  candidates: 1, notes: "Devika Krishnan offered & accepted. Joins Jun 2." },
  { id: "TR-2026-0047", client: "HDFC Bank",     clientInitials: "HB", role: "SEO & Content Lead",            level: "L4", domain: "Content",     raised: "May 13", sla: "21 days", status: "Triaged",      priority: "Medium", budget: "₹24–30L", recruiter: "Aman P.", candidates: 3, notes: "JD finalised. Sourcing starts May 18." },
  { id: "TR-2026-0048", client: "Meesho",        clientInitials: "ME", role: "Growth Product Manager",        level: "L5", domain: "Product",     raised: "May 17", sla: "30 days", status: "New",          priority: "High",   budget: "₹40–48L", recruiter: null,        candidates: 0, notes: "Urgent. CEO-sponsored hire. Assign immediately." },
  { id: "TR-2026-0049", client: "Horizon Foods",  clientInitials: "HF", role: "Email & Automation Specialist", level: "L3", domain: "CRM",         raised: "May 18", sla: "14 days", status: "New",          priority: "Normal", budget: "₹16–20L", recruiter: null,        candidates: 0, notes: "Backfill for May exit. JD approved." },
  { id: "TR-2026-0050", client: "Zomato",        clientInitials: "ZO", role: "Paid Social Manager",           level: "L4", domain: "Performance", raised: "May 01", sla: "21 days", status: "On Hold",      priority: "Normal", budget: "₹26–32L", recruiter: "Neha G.",  candidates: 0, notes: "Client HC freeze until budget reapproval." },
];

const STATUS_COLOR: Record<ReqStatus, "slate" | "amber" | "violet" | "indigo" | "emerald" | "rose"> = {
  "New": "amber", "Triaged": "violet", "In Pipeline": "indigo", "Offer Stage": "emerald", "Filled": "emerald", "On Hold": "slate",
};
const PRIORITY_COLOR: Record<Priority, string> = { High: "#dc2626", Medium: "#d97706", Normal: "#64748b" };
const RECRUITERS = ["Neha G.", "Aman P."];
const CLIENTS = ["HDFC Bank", "Maruti Suzuki", "Zomato", "Tanishq", "Swiggy", "Flipkart", "Meesho", "Horizon Foods", "Tata 1mg"];
const DOMAINS = ["Performance", "MarTech", "CRM", "Brand", "Data", "Content", "Product", "Lifecycle", "SEO"];
const LEVELS = ["L3", "L4", "L5", "L6"];

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100";

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

type JDModal = { role: string; client: string; level: string; domain: string; budget: string; notes: string } | null;

export default function AdminTalentRequests() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<ReqStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reqs, setReqs] = useState(REQUESTS);
  const [showForm, setShowForm] = useState(false);
  const [jdModal, setJdModal] = useState<JDModal>(null);
  const [form, setForm] = useState({
    client: "", role: "", level: "L4", domain: "", budget: "", priority: "Normal" as Priority, sla: "21 days", notes: "",
  });

  const visible   = filter === "all" ? reqs : reqs.filter(r => r.status === filter);
  const newCount  = reqs.filter(r => r.status === "New").length;
  const pipeline  = reqs.filter(r => r.status === "In Pipeline" || r.status === "Triaged").length;
  const filled    = reqs.filter(r => r.status === "Filled").length;

  const triage = (id: string) => {
    setReqs(prev => prev.map(r => r.id === id ? { ...r, status: "Triaged" as ReqStatus } : r));
    toast({ title: "Request triaged", description: `TR ${id} moved to Triaged — assign a recruiter to proceed.` });
    setExpanded(null);
  };

  const assign = (id: string, recruiter: string) => {
    setReqs(prev => prev.map(r => r.id === id ? { ...r, recruiter, status: "In Pipeline" as ReqStatus } : r));
    toast({ title: "Recruiter assigned", description: `${recruiter} assigned. Sourcing for ${id} begins.` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client || !form.role || !form.domain) {
      toast({ title: "Fill in all required fields" }); return;
    }
    const newId = `TR-2026-${String(51 + reqs.length).padStart(4, "0")}`;
    const initials = form.client.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    setReqs(prev => [{
      id: newId, client: form.client, clientInitials: initials, role: form.role, level: form.level,
      domain: form.domain, raised: "May 22", sla: form.sla, status: "New" as ReqStatus,
      priority: form.priority, budget: form.budget || "TBD", recruiter: null, candidates: 0, notes: form.notes,
    }, ...prev]);
    setForm({ client: "", role: "", level: "L4", domain: "", budget: "", priority: "Normal", sla: "21 days", notes: "" });
    setShowForm(false);
    toast({ title: "Talent request raised", description: `${newId} — ${form.role} for ${form.client} is now in the pipeline.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Talent Requests" }]}
        eyebrow="Clients"
        title="Client Talent Requests"
        subtitle="Inbound requisitions from your client portfolio — triage, assign recruiters and track fulfilment to closure."
        actions={
          <button onClick={() => setShowForm(true)}
            className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
            <Plus className="w-3.5 h-3.5" /> New request
          </button>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "New Requests",  value: String(newCount), icon: Megaphone,    accent: GOLD,    delta: "Awaiting triage" },
          { label: "In Pipeline",   value: String(pipeline), icon: UserPlus,     accent: VIOLET,  delta: "Sourcing active" },
          { label: "Filled (MTD)",  value: String(filled),   icon: CheckCircle2, accent: EMERALD, delta: "Hired this month" },
          { label: "Avg. SLA",      value: "23d",            icon: Clock,        accent: NAVY,    delta: "Time-to-offer" },
        ]} />

        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(["all", "New", "Triaged", "In Pipeline", "Offer Stage", "Filled", "On Hold"] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === s ? "text-white shadow-sm" : "text-slate-500"}`}
              style={filter === s ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>

        <Card title={`Talent Requests — ${visible.length} shown`}>
          <div className="divide-y divide-slate-100">
            {visible.map(r => {
              const isOpen = expanded === r.id;
              return (
                <div key={r.id} className="hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-black text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                      {r.clientInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13.5px] font-bold text-slate-900">{r.role}</span>
                        <span className="text-[9px] font-mono text-slate-400">{r.id}</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: PRIORITY_COLOR[r.priority] + "18", color: PRIORITY_COLOR[r.priority] }}>
                          {r.priority}
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-500">
                        {r.client} · {r.level} · {r.domain} · {r.budget} · Raised {r.raised}
                        {r.recruiter && <> · <b className="text-slate-700">{r.recruiter}</b></>}
                      </p>
                    </div>
                    <div className="text-[11px] text-slate-500 shrink-0">
                      <span className="font-bold text-slate-700">{r.candidates}</span> candidates
                    </div>
                    <Pill color={STATUS_COLOR[r.status]}>{r.status}</Pill>
                    <button onClick={() => setExpanded(isOpen ? null : r.id)}
                      aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="px-5 pb-5">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-4 gap-4 text-[12px] text-slate-600">
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">SLA</span>{r.sla} from raise date</div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Budget</span>{r.budget}</div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Domain</span>{r.domain}</div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Candidates</span>{r.candidates} in pipeline</div>
                        </div>
                        <div className="text-[12px] text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
                          <span className="font-bold text-slate-800">Notes: </span>{r.notes}
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-slate-200 flex-wrap">
                          {r.status === "New" && (
                            <button onClick={() => triage(r.id)}
                              className="px-4 py-2 rounded-lg text-[12px] font-bold text-white flex items-center gap-1.5"
                              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Triage request
                            </button>
                          )}
                          {(r.status === "Triaged" || r.status === "New") && !r.recruiter && (
                            <>
                              {RECRUITERS.map(rec => (
                                <button key={rec} onClick={() => assign(r.id, rec)}
                                  className="px-4 py-2 rounded-lg text-[12px] font-bold text-white flex items-center gap-1.5"
                                  style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                                  <UserPlus className="w-3.5 h-3.5" /> Assign to {rec}
                                </button>
                              ))}
                            </>
                          )}
                          <button
                            onClick={() => setJdModal({ role: r.role, client: r.client, level: r.level, domain: r.domain, budget: r.budget, notes: r.notes })}
                            className="px-4 py-2 rounded-lg text-[12px] font-semibold border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> View JD
                          </button>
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

      {/* ── New Request slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">New Talent Request</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Raise a new client requisition</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Client *</Label>
                <select required value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  <option value="">Select client…</option>
                  {CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Role / Position *</Label>
                <input type="text" required placeholder="e.g. Head of Performance Marketing" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Level *</Label>
                  <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))} className={inputCls}>
                    {LEVELS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Domain *</Label>
                  <select required value={form.domain} onChange={e => setForm(f => ({ ...f, domain: e.target.value }))} className={inputCls}>
                    <option value="">Select…</option>
                    {DOMAINS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Budget Range</Label>
                  <input type="text" placeholder="e.g. ₹28–34L" value={form.budget}
                    onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <Label>SLA</Label>
                  <select value={form.sla} onChange={e => setForm(f => ({ ...f, sla: e.target.value }))} className={inputCls}>
                    {["14 days", "21 days", "30 days", "45 days"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <Label>Priority</Label>
                <div className="flex gap-2">
                  {(["High", "Medium", "Normal"] as Priority[]).map(p => (
                    <button key={p} type="button" onClick={() => setForm(f => ({ ...f, priority: p }))}
                      className="flex-1 py-2 rounded-xl border-2 text-[12px] font-bold transition-all"
                      style={form.priority === p
                        ? { borderColor: PRIORITY_COLOR[p], backgroundColor: PRIORITY_COLOR[p] + "14", color: PRIORITY_COLOR[p] }
                        : { borderColor: "#e2e8f0", color: "#64748b" }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Notes / Special Requirements</Label>
                <textarea rows={3} placeholder="Experience requirements, mandatory skills, client preferences…" value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  className={inputCls + " resize-none"} />
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                  Raise Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── JD modal ── */}
      {jdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(15,23,42,0.5)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setJdModal(null); }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between"
              style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
              <div>
                <h3 className="text-[14px] font-black text-white">{jdModal.role}</h3>
                <p className="text-[11px] text-white/70 mt-0.5">{jdModal.client} · {jdModal.level} · {jdModal.domain}</p>
              </div>
              <button onClick={() => setJdModal(null)} className="p-1.5 rounded-lg hover:bg-white/20">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[12.5px] text-slate-700">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">Role Overview</p>
                <p>We are looking for a senior <strong>{jdModal.role}</strong> to join the <strong>{jdModal.client}</strong> engagement. The role is budgeted at <strong>{jdModal.budget}</strong> and is at <strong>{jdModal.level}</strong> seniority.</p>
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">Key Responsibilities</p>
                <ul className="space-y-1.5 list-disc list-inside text-slate-600">
                  <li>Drive {jdModal.domain} strategy and execution for {jdModal.client}</li>
                  <li>Manage cross-functional stakeholders including client leadership</li>
                  <li>Deliver measurable business outcomes aligned with client KPIs</li>
                  <li>Own reporting, analytics and continuous optimisation</li>
                </ul>
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">Requirements</p>
                <ul className="space-y-1.5 list-disc list-inside text-slate-600">
                  <li>5–8 years experience in {jdModal.domain}</li>
                  <li>Strong client-facing and communication skills</li>
                  <li>Experience in a MarTech / agency environment preferred</li>
                </ul>
              </div>
              {jdModal.notes && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-amber-600 mb-1">Client Notes</p>
                  <p className="text-slate-700">{jdModal.notes}</p>
                </div>
              )}
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setJdModal(null)} className="w-full py-2.5 text-[12.5px] font-bold rounded-xl text-white"
                style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                Close JD
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
