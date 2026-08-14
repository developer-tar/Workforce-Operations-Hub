import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  UserPlus, Clock, Target, ArrowRight, Search, CheckCircle2,
  Filter, Plus, X, Send, Inbox
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { fmtUSDK } from "@/lib/clientData";
import {
  RECRUIT_EVENT, getRequisitionsForClient, addRequisition,
  type Requisition, type TalentStage,
} from "@/lib/recruitmentStore";

const CLIENT_NAME = "Horizon Foods";

const STAGE_ORDER: TalentStage[] = ["intake", "sourcing", "screening", "shortlist", "interview", "offer", "onboarding"];
const STAGE_LABEL: Record<TalentStage, string> = {
  intake: "Intake", sourcing: "Sourcing", screening: "Screening",
  shortlist: "Shortlist", interview: "Interview", offer: "Offer", onboarding: "Onboarding",
};
const STAGE_COLOR: Record<TalentStage, string> = {
  intake: "#94a3b8", sourcing: B.violet, screening: B.cyan,
  shortlist: B.gold, interview: B.primary, offer: B.emerald, onboarding: B.magenta,
};

const PRIORITY_COLOR = {
  high:   { bg: "#fee2e2", fg: "#b91c1c" },
  medium: { bg: "#fef3c7", fg: "#a16207" },
  low:    { bg: "#dbeafe", fg: "#1d4ed8" },
};

type DraftRole = { role: string; level: string; team: string; budget: string; start: string; notes: string };
const EMPTY_DRAFT: DraftRole = { role: "", level: "", team: "", budget: "", start: "", notes: "" };

// A requisition viewed through the client's TalentRequest lens — `stage`
// resolves to the client-facing talentStage the pipeline UI keys on.
type TalentView = Omit<Requisition, "stage"> & { stage: TalentStage };
function toTalentView(r: Requisition): TalentView {
  return { ...r, stage: r.talentStage };
}

export default function ClientTalentRequests() {
  const [filter, setFilter] = useState<"all" | "active" | "offer">("all");
  const [showNew, setShowNew] = useState(false);
  const [draft, setDraft] = useState<DraftRole>(EMPTY_DRAFT);
  const [confirm, setConfirm] = useState<string | null>(null);

  // Requisitions for this client come from the shared recruitmentStore so an
  // admin-created requisition for Horizon Foods appears here after reload.
  const [reqs, setReqs] = useState<TalentView[]>(() => getRequisitionsForClient(CLIENT_NAME).map(toTalentView));

  useEffect(() => {
    const sync = () => setReqs(getRequisitionsForClient(CLIENT_NAME).map(toTalentView));
    window.addEventListener(RECRUIT_EVENT, sync);
    return () => window.removeEventListener(RECRUIT_EVENT, sync);
  }, []);

  // Client-submitted roles are also requisitions in the store, so they persist
  // across reload and surface to the admin recruitment pipeline. They stay in
  // the "recent submissions" list until a PSM/admin picks them up (recruiter set).
  const submitted = reqs.filter(r => r.team === "Client Intake" && r.recruiter === "Pending PSM");

  const submit = () => {
    if (!draft.role.trim()) return;
    const id = `RUD-${Date.now().toString().slice(-5)}`;
    const slaDays = 21;
    const monthlyBudget = parseInt(draft.budget.replace(/[^\d]/g, ""), 10) || 0;
    addRequisition({
      id, client: CLIENT_NAME, role: draft.role, level: draft.level || "TBD",
      stage: "Sourcing", candidates: 0, open: "0 days", sla: `${slaDays} days`,
      recruiter: "Pending PSM", budget: draft.budget || "TBD", status: "open",
      team: "Client Intake", raisedOn: new Date().toISOString().slice(0, 10),
      targetStart: draft.start || "TBD", monthlyBudget, talentStage: "sourcing",
      candidatesSourced: 0, shortlisted: 0, finalists: 0, daysOpen: 0, slaDays,
      priority: "medium",
    });
    setReqs(getRequisitionsForClient(CLIENT_NAME).map(toTalentView));
    setShowNew(false);
    setDraft(EMPTY_DRAFT);
    setConfirm(`Request ${id} sent to your PSM. Expect a response within 24 hours.`);
    setTimeout(() => setConfirm(null), 5000);
  };

  const visible = filter === "all" ? reqs
    : filter === "offer" ? reqs.filter(r => r.stage === "offer" || r.stage === "onboarding")
    : reqs.filter(r => r.stage !== "offer" && r.stage !== "onboarding");

  const totalSourced = reqs.reduce((s, r) => s + r.candidatesSourced, 0);
  const totalShortlist = reqs.reduce((s, r) => s + r.shortlisted, 0);
  const avgDays = reqs.length ? Math.round(reqs.reduce((s, r) => s + r.daysOpen, 0) / reqs.length) : 0;
  const offers = reqs.filter(r => r.stage === "offer").length;
  const onboardingCount = reqs.filter(r => r.stage === "onboarding").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Talent Sourcing"
        subtitle="Open requisitions handled by Rudlyn's talent network · 50,000+ MarTech professionals across India"
        image={IMGS.orgchart}
        badge={{ label: `${reqs.length} open roles` }}
        actions={
          <button onClick={() => setShowNew(true)}
            className="px-3.5 py-2 rounded-lg text-[12px] font-bold flex items-center gap-1.5 bg-white text-slate-900 hover:bg-white/90 transition-all">
            <Plus className="w-3.5 h-3.5" /> Raise a new role
          </button>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {confirm && (
          <div className="rounded-xl px-4 py-3 flex items-center gap-3 border" style={{ backgroundColor: "#ecfdf5", borderColor: "#a7f3d0" }}>
            <CheckCircle2 className="w-4 h-4" style={{ color: B.emerald }} />
            <div className="text-[12px] font-semibold" style={{ color: "#065f46" }}>{confirm}</div>
          </div>
        )}

        {submitted.length > 0 && (
          <SectionCard
            title="Your recent submissions"
            action={<span className="text-[11px] font-bold text-slate-500">{submitted.length} pending PSM intake</span>}
          >
            <div className="space-y-2">
              {submitted.map(s => (
                <div key={s.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: B.gold + "22" }}>
                    <Inbox className="w-4 h-4" style={{ color: "#92400e" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-black text-slate-900 truncate">{s.role || "Untitled role"}</div>
                    <div className="text-[10.5px] text-slate-500">{s.id} · submitted {s.raisedOn} · {s.level || "level TBD"} · {s.team || "team TBD"}</div>
                  </div>
                  <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded" style={{ backgroundColor: "#fef3c7", color: "#92400e" }}>Awaiting PSM</span>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Open Requisitions" value={String(reqs.length)} icon={UserPlus}    color={B.primary} sub={`${offers} in offer stage`} />
          <StatCard label="Candidates Sourced" value={totalSourced.toLocaleString("en-US")} icon={Search} color={B.violet}  sub="Across all open roles" />
          <StatCard label="Shortlisted"        value={String(totalShortlist)}                 icon={Target} color={B.gold}    sub="Partner-ready profiles" />
          <StatCard label="Avg Days Open"      value={String(avgDays)}                        icon={Clock}  color={B.emerald} sub="SLA varies by role · L4 21d / L6 35d" />
        </div>

        {/* Rudlyn promise card */}
        <div className="rounded-2xl p-4 border border-slate-200 bg-white flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.emerald + "18" }}>
            <CheckCircle2 className="w-5 h-5" style={{ color: B.emerald }} />
          </div>
          <div className="flex-1">
            <div className="text-[13px] font-black text-slate-900">Rudlyn handles every step — you only see the finalists.</div>
            <div className="text-[11.5px] text-slate-600 mt-0.5">
              Sourcing, screening, technical evaluation, reference checks, offer rollout, BGV, onboarding & global team setup are run by Rudlyn.
              You meet 2–3 calibrated finalists per role.
            </div>
          </div>
          <Link href="/client/support">
            <span className="text-[11.5px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: B.primary + "12", color: B.primary }}>
              Talk to your PSM <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2">
          {[
            { k: "all", label: `All (${reqs.length})` },
            { k: "active", label: `In pipeline (${reqs.length - offers - onboardingCount})` },
            { k: "offer", label: `Offer / Onboarding (${offers + onboardingCount})` },
          ].map(f => (
            <button key={f.k} onClick={() => setFilter(f.k as typeof filter)}
              className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition-all ${
                filter === f.k ? "text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              style={filter === f.k ? { backgroundColor: B.primary } : {}}>
              <Filter className="w-3 h-3 inline mr-1" />{f.label}
            </button>
          ))}
        </div>

        {/* Requisition cards */}
        <SectionCard title="Open requisitions">
          <div className="space-y-3">
            {visible.map(r => {
              const stageIdx = STAGE_ORDER.indexOf(r.stage);
              const slaPct = Math.min(100, Math.round(r.daysOpen / r.slaDays * 100));
              const slaBreach = r.daysOpen > r.slaDays;
              const prio = PRIORITY_COLOR[r.priority];
              return (
                <div key={r.id} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-white">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[14px] font-black text-slate-900">{r.role}</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: B.gold + "22", color: "#92400e" }}>{r.level}</span>
                        <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded" style={{ backgroundColor: prio.bg, color: prio.fg }}>{r.priority}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {r.id} · {r.team} · raised {r.raisedOn} · target start <span className="font-semibold text-slate-700">{r.targetStart}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[9.5px] uppercase font-bold text-slate-500">Monthly seat budget</div>
                      <div className="text-[14px] font-black" style={{ color: B.primary }}>{fmtUSDK(r.monthlyBudget)}</div>
                    </div>
                  </div>

                  {/* Stage tracker */}
                  <div className="flex items-center gap-1 mb-3">
                    {STAGE_ORDER.map((st, i) => {
                      const reached = i <= stageIdx;
                      return (
                        <div key={st} className="flex-1 flex flex-col items-center">
                          <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: reached ? STAGE_COLOR[r.stage] : "#e2e8f0" }} />
                          <div className={`text-[9px] font-bold mt-1 truncate ${reached ? "" : "text-slate-400"}`}
                            style={reached ? { color: STAGE_COLOR[r.stage] } : {}}>
                            {STAGE_LABEL[st]}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
                    <PipelineStat label="Sourced" value={r.candidatesSourced} color={B.violet} />
                    <PipelineStat label="Shortlist" value={r.shortlisted} color={B.gold} />
                    <PipelineStat label="Finalists" value={r.finalists} color={B.emerald} />
                    <PipelineStat label="Days open" value={r.daysOpen} color={slaBreach ? "#dc2626" : B.primary} />
                    <PipelineStat label="SLA" value={`${r.slaDays}d`} color="#64748b" />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="text-[10.5px] text-slate-500">Recruiter</div>
                      <div className="text-[11.5px] font-bold text-slate-800">{r.recruiter}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-[10.5px] text-slate-500">SLA</div>
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${slaPct}%`, backgroundColor: slaBreach ? "#dc2626" : B.emerald }} />
                      </div>
                      <span className="text-[11px] font-bold" style={{ color: slaBreach ? "#dc2626" : B.emerald }}>{slaPct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* New role drawer */}
      {showNew && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">New requisition</div>
                <div className="text-[18px] font-black text-slate-900 mt-0.5">Raise a role to Rudlyn</div>
              </div>
              <button onClick={() => setShowNew(false)} className="text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-[12px] text-slate-600 mb-4">Your PSM will reach out within 24 hours to align JD, level, budget and target start.</p>
            <div className="space-y-3">
              <Field label="Role title" placeholder="e.g. Sr. CRM Architect — Salesforce Marketing Cloud"
                value={draft.role} onChange={v => setDraft({ ...draft, role: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Level" placeholder="L4 / L5 / L6"
                  value={draft.level} onChange={v => setDraft({ ...draft, level: v })} />
                <Field label="Team" placeholder="MarTech & Automation"
                  value={draft.team} onChange={v => setDraft({ ...draft, team: v })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Monthly budget (USD)" placeholder="$2,156/mo"
                  value={draft.budget} onChange={v => setDraft({ ...draft, budget: v })} />
                <Field label="Target start" placeholder="2026-07-01"
                  value={draft.start} onChange={v => setDraft({ ...draft, start: v })} />
              </div>
              <Field label="Notes / must-haves" placeholder="Platform certs, domain experience, etc."
                value={draft.notes} onChange={v => setDraft({ ...draft, notes: v })} textarea />
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button onClick={() => { setShowNew(false); setDraft(EMPTY_DRAFT); }} className="px-3.5 py-2 rounded-lg text-[12px] font-bold text-slate-600 hover:bg-slate-100">Cancel</button>
              <button onClick={submit} disabled={!draft.role.trim()}
                className="px-3.5 py-2 rounded-lg text-[12px] font-bold text-white flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                <Send className="w-3.5 h-3.5" /> Send to PSM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PipelineStat({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className="p-2 rounded-lg bg-slate-50 text-center">
      <div className="text-[9px] uppercase font-bold text-slate-500">{label}</div>
      <div className="text-[14px] font-black mt-0.5" style={{ color }}>{value}</div>
    </div>
  );
}

function Field({ label, placeholder, textarea, value, onChange }: {
  label: string; placeholder: string; textarea?: boolean;
  value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500">{label}</label>
      {textarea ? (
        <textarea className="w-full mt-1 px-3 py-2 text-[12.5px] border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
          placeholder={placeholder} rows={3} value={value} onChange={e => onChange(e.target.value)} />
      ) : (
        <input className="w-full mt-1 px-3 py-2 text-[12.5px] border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
          placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
      )}
    </div>
  );
}

