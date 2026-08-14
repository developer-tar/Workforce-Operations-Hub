import { useState, useEffect } from "react";
import { UserPlus, Plus, Filter, Users, TrendingUp, Calendar, IndianRupee, MoreHorizontal, X, ChevronDown } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import {
  RECRUIT_EVENT, getRequisitions, getCandidates, addRequisition,
  advanceRequisitionStage, addCandidateToRequisition, removeRequisition,
  moveCandidateStage, removeCandidate, RECRUIT_STAGES,
  type Stage, type Requisition as Req, type Candidate as Cand,
} from "@/lib/recruitmentStore";

const STAGE_COLOR: Record<Stage, "amber" | "violet" | "indigo" | "emerald" | "cyan"> = {
  "Sourcing": "amber", "Rudlyn Screen": "violet", "Client Interview": "indigo", "Offer": "emerald", "Joined": "cyan",
};

const STAGES: Stage[] = RECRUIT_STAGES;
const CLIENTS = ["HDFC Bank", "Maruti Suzuki", "Zomato", "Tanishq", "Swiggy", "Tata 1mg", "Horizon Foods", "Flipkart"];
const RECRUITERS = ["Neha G.", "Aman P.", "Rohit S."];
const LEVELS = ["L3", "L4", "L5", "L6"];

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminRecruitment() {
  const { toast } = useToast();
  const [view, setView] = useState<"reqs" | "candidates" | "kanban">("reqs");
  const [reqs, setReqs] = useState<Req[]>(() => getRequisitions());
  const [candidates, setCandidates] = useState<Cand[]>(() => getCandidates());
  const [clientFilter, setClientFilter] = useState<string>("All");

  useEffect(() => {
    const sync = () => { setReqs(getRequisitions()); setCandidates(getCandidates()); };
    window.addEventListener(RECRUIT_EVENT, sync);
    return () => window.removeEventListener(RECRUIT_EVENT, sync);
  }, []);
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedReq, setSelectedReq] = useState<Req | null>(null);
  const [selectedCand, setSelectedCand] = useState<Cand | null>(null);
  const [form, setForm] = useState({
    client: "", role: "", level: "L4", sla: "21 days", recruiter: "Neha G.", budget: "",
  });

  const uniqueClients = ["All", ...Array.from(new Set(reqs.map(r => r.client)))];
  const filteredReqs = clientFilter === "All" ? reqs : reqs.filter(r => r.client === clientFilter);
  const inClientReview = reqs.filter(r => r.stage === "Client Interview").length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client || !form.role) {
      toast({
        title: "Missing required fields",
        description: !form.client ? "Please select a client before opening the requisition." : "Please enter a role / position.",
        variant: "destructive",
      });
      return;
    }
    const newId = `REQ-2026-${String(146 + reqs.length).padStart(4, "0")}`;
    const slaDays = parseInt(form.sla, 10) || 21;
    addRequisition({
      id: newId, client: form.client, role: form.role, level: form.level,
      stage: "Sourcing", candidates: 0, open: "0 days",
      sla: form.sla, recruiter: form.recruiter, budget: form.budget || "TBD",
      status: "open",
      team: "New", raisedOn: new Date().toISOString().slice(0, 10), targetStart: "TBD",
      monthlyBudget: 0, talentStage: "sourcing", candidatesSourced: 0, shortlisted: 0,
      finalists: 0, daysOpen: 0, slaDays, priority: "medium",
    });
    setReqs(getRequisitions());
    setForm({ client: "", role: "", level: "L4", sla: "21 days", recruiter: "Neha G.", budget: "" });
    setShowForm(false);
    toast({ title: "Requisition created", description: `${newId} — ${form.role} for ${form.client} is now live. Assigned to ${form.recruiter}.` });
  };

  const advanceCandStage = (name: string) => {
    const idx = STAGES.indexOf(candidates.find(c => c.name === name)!.stage);
    if (idx < STAGES.length - 1) {
      moveCandidateStage(name);
      setCandidates(getCandidates());
      toast({ title: "Stage advanced", description: `${name} moved to ${STAGES[idx + 1]}.` });
    }
    setSelectedCand(null);
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Recruitment" }]}
        eyebrow="Talent Acquisition"
        title="Recruitment Pipeline"
        subtitle="Open requisitions, candidate funnel and time-to-hire across all client engagements."
        actions={
          <>
            <button onClick={() => setShowFilters(f => !f)}
              className={`px-3 py-2 text-[12px] font-semibold rounded-lg border flex items-center gap-1.5 transition-colors ${showFilters ? "border-violet-400 bg-violet-50 text-violet-700" : "bg-white border-slate-200 hover:border-slate-400 text-slate-700"}`}>
              <Filter className="w-3.5 h-3.5" /> Filters {clientFilter !== "All" && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              <Plus className="w-3.5 h-3.5" /> New requisition
            </button>
          </>
        }
      />

      {/* Filters bar */}
      {showFilters && (
        <div className="px-6 pb-2 max-w-[1400px] mx-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">Filter by Client</p>
            <div className="flex flex-wrap gap-1.5">
              {uniqueClients.map(c => (
                <button key={c} onClick={() => setClientFilter(c)}
                  className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold transition-colors ${clientFilter === c ? "text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                  style={clientFilter === c ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Section>
        <KpiStrip items={[
          { label: "Open Requisitions", value: String(reqs.length), delta: `${inClientReview} in client review`, deltaTone: "flat", icon: UserPlus,    accent: VIOLET },
          { label: "Active Candidates", value: String(candidates.length * 47), delta: "+38 this week", deltaTone: "up", icon: Users,       accent: EMERALD },
          { label: "Avg Time-to-Hire",  value: "18 days", delta: "−2 days vs Q4",   deltaTone: "up",   icon: Calendar,    accent: GOLD },
          { label: "Avg Offer CTC",     value: "₹31.6L",  delta: "+8.4% YoY",       deltaTone: "up",   icon: IndianRupee, accent: NAVY },
        ]} />

        <Card>
          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100">
            {(["reqs", "candidates", "kanban"] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold transition-colors ${
                  view === v ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}>
                {v === "reqs" ? `Open requisitions (${filteredReqs.length})` : v === "candidates" ? `Candidate funnel (${candidates.length})` : "Kanban view"}
              </button>
            ))}
          </div>

          {view === "reqs" && (
            <table className="w-full text-[12.5px]">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Requisition</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Client / Role</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Stage</th>
                  <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Candidates</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Open</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">SLA</th>
                  <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Budget</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Recruiter</th>
                  <th className="px-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReqs.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">{r.id}</td>
                    <td className="px-3 py-3">
                      <div className="font-bold text-slate-900">{r.role} · {r.level}</div>
                      <div className="text-[11px] text-slate-500">{r.client}</div>
                    </td>
                    <td className="px-3 py-3"><Pill color={STAGE_COLOR[r.stage]}>{r.stage}</Pill></td>
                    <td className="px-3 py-3 text-right font-bold text-slate-900">{r.candidates}</td>
                    <td className="px-3 py-3 text-slate-700">{r.open}</td>
                    <td className="px-3 py-3 text-slate-600">{r.sla}</td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">{r.budget}</td>
                    <td className="px-3 py-3 text-slate-700">{r.recruiter}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => setSelectedReq(r)}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {view === "candidates" && (
            <table className="w-full text-[12.5px]">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Candidate</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">For</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Stage</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">CTC</th>
                  <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Next ETA</th>
                  <th className="px-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map(c => (
                  <tr key={c.name} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar initials={c.initials} />
                        <span className="font-bold text-slate-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-900">{c.role}</div>
                      <div className="text-[11px] text-slate-500">{c.client}</div>
                    </td>
                    <td className="px-3 py-3"><Pill color={STAGE_COLOR[c.stage]}>{c.stage}</Pill></td>
                    <td className="px-3 py-3 text-slate-700 font-mono text-[11.5px]">{c.ctc}</td>
                    <td className="px-3 py-3 text-slate-700 font-medium">{c.eta}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => setSelectedCand(c)}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {view === "kanban" && (
            <div className="grid grid-cols-5 gap-3 p-5">
              {STAGES.map(s => {
                const items = candidates.filter(c => c.stage === s);
                return (
                  <div key={s} className="rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                    <div className="px-3 py-2.5 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">{s}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">{items.length}</span>
                    </div>
                    <div className="p-2 space-y-2 min-h-[200px]">
                      {items.map(c => (
                        <div key={c.name} onClick={() => setSelectedCand(c)}
                          className="bg-white border border-slate-200 rounded-lg p-2.5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                          <div className="flex items-center gap-2 mb-1.5">
                            <Avatar initials={c.initials} size={24} />
                            <span className="text-[11.5px] font-bold text-slate-900 truncate">{c.name}</span>
                          </div>
                          <div className="text-[10.5px] text-slate-600 leading-snug">{c.role}</div>
                          <div className="text-[10px] text-slate-400 mt-1">ETA: {c.eta}</div>
                        </div>
                      ))}
                      {items.length === 0 && <div className="text-[10.5px] text-center text-slate-400 py-6">Empty</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </Section>

      {/* ── New Requisition slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">New Requisition</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Open a new hiring requisition</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Client *</Label>
                <select value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  <option value="">Select client…</option>
                  {CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Role / Position *</Label>
                <input type="text" placeholder="e.g. Sr. Performance Marketer" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Level</Label>
                  <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))} className={inputCls}>
                    {LEVELS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <Label>SLA</Label>
                  <select value={form.sla} onChange={e => setForm(f => ({ ...f, sla: e.target.value }))} className={inputCls}>
                    {["14 days", "21 days", "30 days", "45 days"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Recruiter</Label>
                  <select value={form.recruiter} onChange={e => setForm(f => ({ ...f, recruiter: e.target.value }))} className={inputCls}>
                    {RECRUITERS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Budget</Label>
                  <input type="text" placeholder="e.g. ₹28L" value={form.budget}
                    onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                  Open Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Req detail panel ── */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedReq(null); }}>
          <div className="w-full max-w-[400px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0"
              style={{ background: `linear-gradient(135deg, ${VIOLET}18, white)` }}>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{selectedReq.id}</p>
                <h3 className="text-[14px] font-black text-slate-900 mt-0.5">{selectedReq.role} · {selectedReq.level}</h3>
                <p className="text-[12px] text-slate-500">{selectedReq.client}</p>
              </div>
              <button onClick={() => setSelectedReq(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-[12.5px]">
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Stage</p><Pill color={STAGE_COLOR[selectedReq.stage]}>{selectedReq.stage}</Pill></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Candidates</p><p className="font-black text-slate-900">{selectedReq.candidates}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Open Since</p><p className="font-bold text-slate-700">{selectedReq.open}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">SLA</p><p className="font-bold text-slate-700">{selectedReq.sla}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Recruiter</p><p className="font-bold text-slate-700">{selectedReq.recruiter}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Budget</p><p className="font-bold text-slate-700">{selectedReq.budget}</p></div>
              </div>
              <div className="space-y-2">
                {selectedReq.stage !== "Joined" && (
                  <button
                    onClick={() => {
                      const idx = STAGES.indexOf(selectedReq.stage);
                      const nextStage = STAGES[Math.min(idx + 1, STAGES.length - 1)];
                      advanceRequisitionStage(selectedReq.id);
                      setReqs(getRequisitions());
                      toast({ title: "Stage advanced", description: `${selectedReq.id} moved to ${nextStage}.` });
                      setSelectedReq(null);
                    }}
                    className="w-full py-2.5 text-[12.5px] font-bold rounded-xl text-white"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                    Advance to Next Stage
                  </button>
                )}
                <button
                  onClick={() => {
                    addCandidateToRequisition(selectedReq.id);
                    setReqs(getRequisitions());
                    toast({ title: "Candidate added", description: `1 candidate added to ${selectedReq.id}.` });
                    setSelectedReq(null);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Add Candidate
                </button>
                <button
                  onClick={() => {
                    removeRequisition(selectedReq.id);
                    setReqs(getRequisitions());
                    toast({ title: "Requisition closed", description: `${selectedReq.id} has been closed.` });
                    setSelectedReq(null);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50">
                  Close Requisition
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Candidate detail panel ── */}
      {selectedCand && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedCand(null); }}>
          <div className="w-full max-w-[400px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[12px] text-white"
                  style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                  {selectedCand.initials}
                </div>
                <div>
                  <h3 className="text-[14px] font-black text-slate-900">{selectedCand.name}</h3>
                  <p className="text-[11px] text-slate-500">{selectedCand.role}</p>
                </div>
              </div>
              <button onClick={() => setSelectedCand(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-[12.5px]">
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Client</p><p className="font-bold text-slate-700">{selectedCand.client}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Stage</p><Pill color={STAGE_COLOR[selectedCand.stage]}>{selectedCand.stage}</Pill></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">CTC</p><p className="font-bold text-slate-700 font-mono">{selectedCand.ctc}</p></div>
                <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Next ETA</p><p className="font-bold text-slate-700">{selectedCand.eta}</p></div>
              </div>
              <div className="space-y-2">
                {selectedCand.stage !== "Joined" && (
                  <button onClick={() => advanceCandStage(selectedCand.name)}
                    className="w-full py-2.5 text-[12.5px] font-bold rounded-xl text-white"
                    style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                    Advance to Next Stage
                  </button>
                )}
                <button
                  onClick={() => {
                    toast({ title: "Interview scheduled", description: `Interview slot sent to ${selectedCand.name}. Calendar invite dispatched.` });
                    setSelectedCand(null);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Schedule Interview
                </button>
                <button
                  onClick={() => {
                    toast({ title: "Offer letter queued", description: `Offer letter for ${selectedCand.name} has been queued for approval.` });
                    setSelectedCand(null);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-violet-200 text-violet-700 hover:bg-violet-50">
                  Generate Offer Letter
                </button>
                <button
                  onClick={() => {
                    removeCandidate(selectedCand.name);
                    setCandidates(getCandidates());
                    toast({ title: "Candidate rejected", description: `${selectedCand.name} has been removed from the pipeline.` });
                    setSelectedCand(null);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50">
                  Reject Candidate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
