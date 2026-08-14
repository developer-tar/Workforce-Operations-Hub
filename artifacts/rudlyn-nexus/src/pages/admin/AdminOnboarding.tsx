import { useState } from "react";
import { ClipboardCheck, UserPlus, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, Plus, Filter, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";

type Stage = "Pre-Joining" | "Week-1 Induction" | "30-Day Check" | "Completed";
type Joiner = {
  id: string; name: string; initials: string; client: string; role: string;
  startDate: string; stage: Stage; checklistPct: number; buddy: string; hrOwner: string; bgv: "Clear" | "Pending" | "Flagged";
};

const JOINERS_INIT: Joiner[] = [
  { id: "ONB-001", name: "Priya Krishnan",   initials: "PK", client: "HDFC Bank",     role: "Performance Marketer L4",  startDate: "2026-05-26", stage: "Pre-Joining",      checklistPct: 60,  buddy: "Arjun Patra",  hrOwner: "Neha Agarwal", bgv: "Clear"   },
  { id: "ONB-002", name: "Rahul Nair",       initials: "RN", client: "Maruti Suzuki", role: "MarTech Engineer L5",       startDate: "2026-05-19", stage: "Week-1 Induction", checklistPct: 80,  buddy: "Priya Sharma", hrOwner: "Sunita Reddy", bgv: "Clear"   },
  { id: "ONB-003", name: "Sneha Menon",      initials: "SM", client: "Zomato",        role: "CRM Lead L4",               startDate: "2026-05-12", stage: "30-Day Check",     checklistPct: 100, buddy: "Karan Mehta",  hrOwner: "Neha Agarwal", bgv: "Clear"   },
  { id: "ONB-004", name: "Vikrant Joshi",    initials: "VJ", client: "Swiggy",        role: "Lifecycle PM L5",           startDate: "2026-04-28", stage: "Completed",        checklistPct: 100, buddy: "Vikram Singh",  hrOwner: "Sunita Reddy", bgv: "Clear"   },
  { id: "ONB-005", name: "Divya Agarwal",    initials: "DA", client: "Tanishq",       role: "Brand Strategist L4",       startDate: "2026-05-29", stage: "Pre-Joining",      checklistPct: 30,  buddy: "Priya Sharma", hrOwner: "Neha Agarwal", bgv: "Pending" },
  { id: "ONB-006", name: "Sai Reddy",        initials: "SR", client: "Tata 1mg",      role: "Sr. Data Analyst L4",       startDate: "2026-05-19", stage: "Week-1 Induction", checklistPct: 65,  buddy: "Arjun Patra",  hrOwner: "Sunita Reddy", bgv: "Flagged" },
  { id: "ONB-007", name: "Ananya Bose",      initials: "AB", client: "HDFC Bank",     role: "Marketing Analyst L3",      startDate: "2026-05-05", stage: "30-Day Check",     checklistPct: 95,  buddy: "Karan Mehta",  hrOwner: "Neha Agarwal", bgv: "Clear"   },
  { id: "ONB-008", name: "Rohan Mehta",      initials: "RM", client: "Zomato",        role: "Growth Analyst L3",         startDate: "2026-04-14", stage: "Completed",        checklistPct: 100, buddy: "Vikram Singh",  hrOwner: "Sunita Reddy", bgv: "Clear"   },
];

const STAGE_COLOR: Record<Stage, "amber" | "violet" | "cyan" | "emerald"> = {
  "Pre-Joining":      "amber",
  "Week-1 Induction": "violet",
  "30-Day Check":     "cyan",
  "Completed":        "emerald",
};

const CHECKLIST_ITEMS = [
  "Offer letter signed", "BGV initiated", "Laptop / equipment assigned", "HRMS access provisioned",
  "IT onboarding email sent", "Day-1 induction scheduled", "Buddy assigned", "Manager intro done",
  "First client project briefed", "30-day milestone review set",
];

const CLIENTS = ["HDFC Bank", "Maruti Suzuki", "Zomato", "Tanishq", "Swiggy", "Tata 1mg", "Horizon Foods", "Flipkart"];
const BUDDIES = ["Arjun Patra", "Priya Sharma", "Karan Mehta", "Vikram Singh", "Anita Rao"];
const HR_OWNERS = ["Neha Agarwal", "Sunita Reddy"];

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminOnboarding() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<Stage | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [joiners, setJoiners] = useState<Joiner[]>(JOINERS_INIT);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "", role: "", client: "", startDate: "", buddy: "", hrOwner: "Neha Agarwal",
  });

  const visible = filter === "All" ? joiners : joiners.filter(j => j.stage === filter);
  const preJoining = joiners.filter(j => j.stage === "Pre-Joining").length;
  const inProgress = joiners.filter(j => j.stage === "Week-1 Induction" || j.stage === "30-Day Check").length;
  const completed  = joiners.filter(j => j.stage === "Completed").length;
  const slaBreaches = joiners.filter(j => j.bgv === "Flagged" || j.bgv === "Pending").length;

  const handleUpdateChecklist = (id: string, name: string) => {
    setJoiners(prev => prev.map(j => {
      if (j.id !== id) return j;
      const next = Math.min(j.checklistPct + 10, 100);
      return { ...j, checklistPct: next };
    }));
    toast({ title: "Checklist updated", description: `${name}'s checklist advanced. Items marked as complete.` });
  };

  const handleSendReminder = (name: string, hrOwner: string) => {
    toast({ title: "Reminder sent", description: `Reminder dispatched to ${name} via ${hrOwner}. They will receive an email shortly.` });
  };

  const handleResolveBGV = (id: string, name: string) => {
    setJoiners(prev => prev.map(j => j.id === id ? { ...j, bgv: "Clear" as const } : j));
    toast({ title: "BGV resolved", description: `${name}'s background verification has been marked Clear.` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.role || !form.client || !form.startDate) {
      toast({ title: "Fill in all required fields" }); return;
    }
    const newId = `ONB-${String(joiners.length + 1).padStart(3, "0")}`;
    const initials = form.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    setJoiners(prev => [{
      id: newId, name: form.name, initials, client: form.client, role: form.role,
      startDate: form.startDate, stage: "Pre-Joining" as Stage, checklistPct: 0,
      buddy: form.buddy || "TBD", hrOwner: form.hrOwner, bgv: "Pending" as const,
    }, ...prev]);
    setForm({ name: "", role: "", client: "", startDate: "", buddy: "", hrOwner: "Neha Agarwal" });
    setShowForm(false);
    toast({ title: "New joiner added", description: `${form.name} onboarding initiated. BGV and IT provisioning workflows started.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Onboarding" }]}
        eyebrow="Workforce"
        title="Onboarding Pipeline"
        subtitle="Track every new joiner from offer accepted through Day-30. Documents, IT provisioning, induction & first project."
        actions={
          <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
            <Plus className="w-3.5 h-3.5" /> Add Joiner
          </button>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Pre-Joining",  value: String(preJoining), icon: UserPlus,      accent: GOLD,    delta: "Joining within 14 days" },
          { label: "In Progress",  value: String(inProgress), icon: ClipboardCheck,accent: VIOLET,  delta: "Induction + 30-day" },
          { label: "Completed",    value: String(completed),  icon: CheckCircle2,  accent: EMERALD, delta: "Fully onboarded" },
          { label: "BGV Alerts",   value: String(slaBreaches),icon: AlertTriangle, accent: "#dc2626", delta: slaBreaches > 0 ? "Action required" : "All clear" },
        ]} />

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(["All", "Pre-Joining", "Week-1 Induction", "30-Day Check", "Completed"] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === s ? "bg-violet-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {s}
            </button>
          ))}
        </div>

        <Card title={`New Joiners (${visible.length})`}
          action={<span className="text-[11px] text-slate-400 font-semibold">FY 2026 · Active cohort</span>}>
          <div className="divide-y divide-slate-100">
            {visible.map(j => {
              const isOpen = expanded === j.id;
              return (
                <div key={j.id} className="hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <Avatar initials={j.initials} accent={VIOLET} size={38} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[13px] font-black text-slate-900">{j.name}</span>
                        <span className="text-[9px] font-mono font-bold text-slate-400">{j.id}</span>
                        {j.bgv === "Flagged" && <Pill color="rose">BGV Flagged</Pill>}
                        {j.bgv === "Pending" && <Pill color="amber">BGV Pending</Pill>}
                      </div>
                      <p className="text-[12px] text-slate-500">{j.role} · {j.client} · Start: {j.startDate}</p>
                    </div>
                    <Pill color={STAGE_COLOR[j.stage]}>{j.stage}</Pill>
                    <div className="w-28 shrink-0">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-slate-400 font-semibold">Checklist</span>
                        <span className="font-black text-slate-700">{j.checklistPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all"
                          style={{ width: `${j.checklistPct}%`, backgroundColor: j.checklistPct === 100 ? EMERALD : VIOLET }} />
                      </div>
                    </div>
                    <button onClick={() => setExpanded(isOpen ? null : j.id)}
                      aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-0">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-3 gap-3 text-[12px]">
                          <div><span className="text-slate-400">Buddy</span><p className="font-bold text-slate-800 mt-0.5">{j.buddy}</p></div>
                          <div><span className="text-slate-400">HR Owner</span><p className="font-bold text-slate-800 mt-0.5">{j.hrOwner}</p></div>
                          <div><span className="text-slate-400">BGV Status</span>
                            <p className="font-bold mt-0.5" style={{ color: j.bgv === "Clear" ? EMERALD : j.bgv === "Flagged" ? "#dc2626" : "#d97706" }}>{j.bgv}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Onboarding Checklist</p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {CHECKLIST_ITEMS.map((item, idx) => {
                              const done = idx < Math.round(CHECKLIST_ITEMS.length * j.checklistPct / 100);
                              return (
                                <div key={item} className="flex items-center gap-2 text-[11px]">
                                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-emerald-500" : "bg-slate-200"}`}>
                                    {done && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                                  </div>
                                  <span className={done ? "text-slate-700" : "text-slate-400"}>{item}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button onClick={() => handleUpdateChecklist(j.id, j.name)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white" style={{ backgroundColor: VIOLET }}>
                            Update Checklist
                          </button>
                          <button onClick={() => handleSendReminder(j.name, j.hrOwner)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                            Send Reminder
                          </button>
                          {j.bgv !== "Clear" && (
                            <button onClick={() => handleResolveBGV(j.id, j.name)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50">
                              Resolve BGV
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

      {/* ── Add Joiner slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">Add New Joiner</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Start a new onboarding journey</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Full Name *</Label>
                <input type="text" required placeholder="e.g. Ravi Sharma" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Role / Designation *</Label>
                <input type="text" required placeholder="e.g. Performance Marketer L4" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Client *</Label>
                <select required value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  <option value="">Select client…</option>
                  {CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Start Date *</Label>
                <input type="date" required value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Buddy</Label>
                <select value={form.buddy} onChange={e => setForm(f => ({ ...f, buddy: e.target.value }))} className={inputCls}>
                  <option value="">Assign later…</option>
                  {BUDDIES.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <Label>HR Owner</Label>
                <select value={form.hrOwner} onChange={e => setForm(f => ({ ...f, hrOwner: e.target.value }))} className={inputCls}>
                  {HR_OWNERS.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                  Add Joiner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
