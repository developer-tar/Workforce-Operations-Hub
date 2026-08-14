import { useState, useEffect, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Award, ArrowUp, CheckCircle2, Clock, Send, ChevronDown,
  Bell, Users, TrendingUp, Star, Info, AlertCircle,
  Briefcase, Calendar, IndianRupee, ListChecks, FileText,
  ChevronRight,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { ONBOARDED, fmtUSD } from "@/lib/clientData";
import { getPromos, addPromo, FullPromotion, PromoStatus, PROMO_EVENT } from "@/lib/promotionData";

const LEVELS = ["L1","L2","L3","L4","L5","L6","L7 · VP","L8 · SVP"];

function statusChip(status: PromoStatus) {
  const map: Record<PromoStatus, { label: string; color: string; bg: string; icon: React.ComponentType<{ className?: string }> }> = {
    pending_hr: { label: "Pending HR Review", color: "#D97706", bg: "#FEF3C7", icon: Clock },
    hr_review:  { label: "HR In Review",      color: B.primary, bg: "#DBEAFE", icon: TrendingUp },
    approved:   { label: "HR Approved",        color: "#059669", bg: "#D1FAE5", icon: CheckCircle2 },
    rejected:   { label: "Not Approved",       color: "#DC2626", bg: "#FEE2E2", icon: AlertCircle },
  };
  const m = map[status];
  const Icon = m.icon;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full"
      style={{ backgroundColor: m.bg, color: m.color }}>
      <Icon className="w-3 h-3" />{m.label}
    </span>
  );
}

function FlowStep({ n, label, active, done }: { n: number; label: string; active?: boolean; done?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black border-2 transition-all ${
        done  ? "border-emerald-500 bg-emerald-500 text-white" :
        active ? "border-[#0a579f] bg-[#0a579f] text-white" :
                 "border-slate-200 bg-white text-slate-400"
      }`}>
        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : n}
      </div>
      <span className={`text-[11.5px] font-bold ${done ? "text-emerald-600" : active ? "text-[#0a579f]" : "text-slate-400"}`}>{label}</span>
    </div>
  );
}

export default function ClientPromotions() {
  const { toast } = useToast();
  const [tab, setTab]               = useState<"new" | "track">("new");
  const [items, setItems]           = useState<FullPromotion[]>(() => getPromos());
  const [empId, setEmpId]           = useState("");
  const [propRole, setPropRole]     = useState("");
  const [propLevel, setPropLevel]   = useState("");
  const [propCTC, setPropCTC]       = useState("");
  const [effDate, setEffDate]       = useState("");
  const [respons, setRespons]       = useState("");
  const [justification, setJust]    = useState("");

  useEffect(() => {
    const sync = () => setItems(getPromos());
    window.addEventListener(PROMO_EVENT, sync);
    return () => window.removeEventListener(PROMO_EVENT, sync);
  }, []);

  const selectedEmp = ONBOARDED.find(e => e.id === empId);
  const hikeAuto = selectedEmp && propCTC
    ? Math.round(((Number(propCTC) - selectedEmp.ctcAnnual) / selectedEmp.ctcAnnual) * 100)
    : null;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEmp || !propRole.trim() || !propLevel || !propCTC || !effDate || !justification.trim()) {
      toast({ title: "Please fill in all required fields" }); return;
    }
    const newCTC = Number(propCTC);
    const p: FullPromotion = {
      id: `PR-2026-${String(items.length + 10).padStart(3, "0")}`,
      empId: selectedEmp.id, empName: selectedEmp.name, empInitials: selectedEmp.initials,
      empEmail: selectedEmp.email, empLocation: selectedEmp.location,
      currentRole: selectedEmp.role, currentLevel: selectedEmp.level, currentCTC: selectedEmp.ctcAnnual,
      proposedRole: propRole.trim(), proposedLevel: propLevel, proposedCTC: newCTC,
      hikePercent: Math.round(((newCTC - selectedEmp.ctcAnnual) / selectedEmp.ctcAnnual) * 100),
      effectiveDate: effDate,
      responsibilities: respons.trim().split("\n").filter(Boolean),
      justification: justification.trim(),
      performanceScore: selectedEmp.performance,
      clientRating: selectedEmp.rating,
      raisedBy: "Sarah Mitchell", raisedByRole: "Client Manager · Horizon Foods, UK",
      raisedOn: new Date().toISOString().slice(0, 10),
      status: "pending_hr",
      hrReviewer: "Neha Agarwal", hrComment: "", hrDecidedOn: "",
      employeeAccepted: false,
    };
    addPromo(p);
    setItems(getPromos());
    setEmpId(""); setPropRole(""); setPropLevel(""); setPropCTC(""); setEffDate(""); setRespons(""); setJust("");
    toast({
      title: `Promotion request submitted — ${p.id}`,
      description: `${selectedEmp.name} · Pending review by Neha Agarwal (HR)`,
    });
    setTab("track");
  };

  const pending  = items.filter(p => p.status === "pending_hr" || p.status === "hr_review").length;
  const approved = items.filter(p => p.status === "approved").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Promotion Requests"
        subtitle="Nominate your Rudlyn talent for promotion · Reviewed and approved by Rudlyn HR"
        image={IMGS.certs}
        badge={{ label: "Talent Management" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Pending HR"    value={String(pending)}  icon={Clock}        color="#D97706"   sub="Awaiting review" />
          <StatCard label="HR Approved"   value={String(approved)} icon={CheckCircle2} color="#059669"   sub="This cycle" />
          <StatCard label="Eligible FTEs" value={String(ONBOARDED.filter(e => e.promotionEligible).length)} icon={ArrowUp} color={B.primary} sub="On your roster" />
          <StatCard label="Avg Decision"  value="14 days"          icon={Award}        color={B.gold}    sub="Submission to letter" />
        </div>

        {/* How the flow works */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-4">Promotion approval flow</p>
          <div className="flex items-center gap-3 flex-wrap">
            <FlowStep n={1} label="Client Request" done />
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <FlowStep n={2} label="HR Review (Neha Agarwal)" active />
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <FlowStep n={3} label="HR Decision" />
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <FlowStep n={4} label="Employee Notified + Letter" />
          </div>
          <p className="text-[11.5px] text-slate-400 mt-3">
            Once you submit, the request goes directly to <strong className="text-slate-600">Neha Agarwal (HR Partner)</strong> for review.
            After HR approval, the employee receives an in-app notification with their new role, hike, and responsibilities.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {([["new","New Request"],["track","Track Requests"]] as const).map(([k,l]) => (
            <button key={k} onClick={() => setTab(k)}
              className="text-[12.5px] font-bold px-4 py-2 rounded-xl border-2 transition-all"
              style={tab===k ? {borderColor:B.primary,backgroundColor:B.primary,color:"white"} : {borderColor:"#e2e8f0",color:"#64748b",backgroundColor:"white"}}>
              {l}
              {k === "track" && pending > 0 && (
                <span className="ml-1.5 text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-500 text-white">{pending}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── New Request tab ── */}
        {tab === "new" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <FormCard title="Recommend a promotion">
                <form onSubmit={onSubmit} className="p-5 space-y-5">

                  {/* Employee selector */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                        Employee <span className="text-rose-400">*</span>
                      </label>
                      <div className="relative">
                        <select value={empId} onChange={e => setEmpId(e.target.value)} required
                          className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] appearance-none pr-9 cursor-pointer transition-colors">
                          <option value="">Select employee…</option>
                          {ONBOARDED.map(e => (
                            <option key={e.id} value={e.id}>{e.name} · {e.level} · {e.role}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                        Proposed new level <span className="text-rose-400">*</span>
                      </label>
                      <div className="relative">
                        <select value={propLevel} onChange={e => setPropLevel(e.target.value)} required
                          className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] appearance-none pr-9 cursor-pointer transition-colors">
                          <option value="">Select level…</option>
                          {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Employee preview card */}
                  {selectedEmp && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center gap-2.5 col-span-2 md:col-span-1">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{selectedEmp.initials}</div>
                        <div>
                          <p className="text-[12.5px] font-black text-slate-800">{selectedEmp.name}</p>
                          <p className="text-[10.5px] text-slate-500">{selectedEmp.level} · {selectedEmp.location}</p>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-[9.5px] font-bold text-slate-400 uppercase">Current CTC</p>
                        <p className="text-[13px] font-black text-slate-700">{fmtUSD(selectedEmp.ctcAnnual)}/yr</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9.5px] font-bold text-slate-400 uppercase">Performance</p>
                        <p className="text-[13px] font-black" style={{ color: "#059669" }}>{selectedEmp.performance}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9.5px] font-bold text-slate-400 uppercase">Client Rating</p>
                        <p className="text-[13px] font-black" style={{ color: B.gold }}>★ {selectedEmp.rating.toFixed(1)}</p>
                        {selectedEmp.promotionEligible && (
                          <p className="text-[9px] font-bold text-emerald-600">Eligible</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Proposed role + CTC */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                        Proposed new role/title <span className="text-rose-400">*</span>
                      </label>
                      <input value={propRole} onChange={e => setPropRole(e.target.value)} required
                        placeholder="e.g. Associate Director — Marketing"
                        className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                        Proposed annual CTC (₹) <span className="text-rose-400">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                        <input type="number" value={propCTC} onChange={e => setPropCTC(e.target.value)} required min={0}
                          placeholder="2650000"
                          className="w-full pl-7 pr-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] transition-colors" />
                        {hikeAuto !== null && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-black"
                            style={{ color: hikeAuto > 0 ? "#059669" : "#DC2626" }}>
                            {hikeAuto > 0 ? "+" : ""}{hikeAuto}% hike
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Effective date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                        Proposed effective date <span className="text-rose-400">*</span>
                      </label>
                      <input type="date" value={effDate} onChange={e => setEffDate(e.target.value)} required
                        className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] transition-colors" />
                    </div>
                  </div>

                  {/* New responsibilities */}
                  <div>
                    <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                      New responsibilities <span className="text-slate-400 font-normal">(one per line)</span>
                    </label>
                    <textarea value={respons} onChange={e => setRespons(e.target.value)} rows={5}
                      placeholder={`Own the end-to-end marketing strategy…\nLead and mentor a team of 5…\nDrive quarterly OKR planning…`}
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors font-mono" />
                    <p className="text-[10.5px] text-slate-400 mt-1">Each line will appear as a bullet point in the employee's promotion letter.</p>
                  </div>

                  {/* Justification */}
                  <div>
                    <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                      Justification & business impact <span className="text-rose-400">*</span>
                    </label>
                    <textarea value={justification} onChange={e => setJust(e.target.value)} rows={5} required
                      placeholder="Describe specific achievements, outcomes delivered, leadership behaviours, and why this promotion is warranted now. HR will use this as the primary basis for their decision."
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors" />
                    <p className="text-[10.5px] text-slate-400 mt-1 text-right">{justification.length} characters</p>
                  </div>

                  {/* Notification note */}
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-100">
                    <Bell className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-[11.5px] text-blue-600">
                      On submission, <strong>Neha Agarwal (HR Partner)</strong> is notified immediately.
                      Once HR approves, the employee receives a full promotion letter with role details, new CTC, and responsibilities.
                    </p>
                  </div>

                  {/* Submit */}
                  <button type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-[14px] font-black text-white transition-all hover:opacity-90 active:scale-[0.98]"
                    style={{ background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }}>
                    <Send className="w-4 h-4" /> Submit Promotion Request
                  </button>
                </form>
              </FormCard>
            </div>

            {/* Eligible employees sidebar */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <ArrowUp className="w-4 h-4" style={{ color: B.primary }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Eligible employees</h3>
                </div>
                <div className="space-y-3">
                  {ONBOARDED.filter(e => e.promotionEligible).map(e => (
                    <button key={e.id} type="button" onClick={() => setEmpId(e.id)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-[#0a579f]/30 hover:bg-blue-50 transition-all text-left group">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{e.initials}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-black text-slate-800 group-hover:text-[#0a579f] transition-colors">{e.name}</p>
                        <p className="text-[10.5px] text-slate-400">{e.level} · {e.role}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] font-black" style={{ color: B.gold }}>★ {e.rating}</p>
                        <p className="text-[9.5px] text-slate-400">{e.performance}%</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-4" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
                <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-2">Promotion criteria</p>
                {["Minimum 12 months in role", "Performance ≥ 85%", "Client rating ≥ 4.0", "No active PIPs", "Manager endorsement"].map(c => (
                  <div key={c} className="flex items-center gap-2 py-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    <p className="text-[11.5px] text-white/70">{c}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Track Requests tab ── */}
        {tab === "track" && (
          <div className="space-y-4">
            {items.map(p => {
              const step = p.status === "pending_hr" ? 1 : p.status === "hr_review" ? 2 : p.status === "approved" ? 4 : 4;
              return (
                <div key={p.id} className="bg-white rounded-2xl border-2 shadow-sm overflow-hidden"
                  style={{ borderColor: p.status === "approved" ? "#6ee7b7" : p.status === "rejected" ? "#fca5a5" : "#e2e8f0" }}>
                  {/* Header */}
                  <div className="px-6 py-5 flex items-start gap-4 flex-wrap border-b border-slate-100">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{p.empInitials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-[14px] font-black text-slate-800">{p.empName}</p>
                        <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                        {statusChip(p.status)}
                      </div>
                      <p className="text-[12px] text-slate-500 flex items-center gap-2">
                        <span>{p.currentRole}</span>
                        <ArrowUp className="w-3 h-3" style={{ color: B.gold }} />
                        <span className="font-black text-slate-700">{p.proposedRole}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Raised {p.raisedOn} · HR reviewer: {p.hrReviewer}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9.5px] text-slate-400 uppercase font-bold">CTC change</p>
                      <p className="text-[11.5px] text-slate-400 line-through">{fmtUSD(p.currentCTC)}</p>
                      <p className="text-[17px] font-black" style={{ color: "#059669" }}>{fmtUSD(p.proposedCTC)}</p>
                      <p className="text-[11px] font-black" style={{ color: "#059669" }}>+{p.hikePercent}% hike</p>
                    </div>
                  </div>

                  {/* Approval timeline strip */}
                  <div className="px-6 py-4 bg-slate-50/50 flex items-center gap-3 flex-wrap border-b border-slate-100">
                    {[
                      { label: "Client Request", done: true  },
                      { label: "HR Review",      done: step >= 2 },
                      { label: "HR Decision",    done: step >= 4 },
                      { label: "Employee Notified", done: p.status === "approved" && Boolean(p.hrDecidedOn) },
                    ].map((s, i, arr) => (
                      <span key={i} className="flex items-center gap-2">
                        <span className={`flex items-center gap-1 text-[11px] font-bold ${s.done ? "text-emerald-600" : "text-slate-400"}`}>
                          {s.done
                            ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            : <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300" />}
                          {s.label}
                        </span>
                        {i < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-300" />}
                      </span>
                    ))}
                  </div>

                  {/* HR comment (if approved/rejected) */}
                  {p.hrComment && (
                    <div className="px-6 py-4 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, #7C3AED, #0a579f)` }}>NA</div>
                      <div className="flex-1">
                        <p className="text-[11.5px] font-black text-slate-700 mb-0.5">
                          Neha Agarwal · HR Partner
                          <span className="font-normal text-slate-400 ml-1.5">· {p.hrDecidedOn}</span>
                        </p>
                        <p className="text-[12.5px] text-slate-600 italic">"{p.hrComment}"</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
