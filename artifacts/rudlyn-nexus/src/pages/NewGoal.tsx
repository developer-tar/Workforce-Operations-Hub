import { useState, useMemo } from "react";
import { useLocation, Link } from "wouter";
import {
  Target, Plus, TrendingUp, Users, Lightbulb, Settings2,
  Briefcase, CheckCircle2, ArrowRight, AlertTriangle, Zap, Award,
} from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addGoal, getGoals } from "@/lib/goalStore";

const CATEGORIES = [
  { id: "Business",              label: "Business",             icon: TrendingUp, color: B.primary,  sub: "Revenue, market share, growth" },
  { id: "Customer",              label: "Customer",             icon: Users,      color: "#0891B2",  sub: "NPS, CSAT, client outcomes" },
  { id: "People & Leadership",   label: "People & Leadership",  icon: Award,      color: "#7C3AED",  sub: "Team growth, mentoring, culture" },
  { id: "Innovation",            label: "Innovation",           icon: Lightbulb,  color: "#D97706",  sub: "New ideas, experiments, tech" },
  { id: "Operational Excellence",label: "Ops Excellence",       icon: Settings2,  color: "#059669",  sub: "Process, efficiency, quality" },
];

const CYCLES = [
  { id: "FY27 H1", label: "FY27 H1", sub: "Apr – Sep 2026" },
  { id: "FY27 H2", label: "FY27 H2", sub: "Oct 2026 – Mar 2027" },
  { id: "FY27 Annual", label: "FY27 Annual", sub: "Apr 2026 – Mar 2027" },
];

const EXISTING_GOALS = [
  { title: "Increase Horizon Foods campaign conversion by 18%", weight: 30, cat: "Business", status: "On Track" },
  { title: "Earn AWS Cloud Practitioner certification",          weight: 20, cat: "Innovation", status: "At Risk" },
  { title: "Mentor 2 junior associates in MarTech stack",       weight: 15, cat: "People & Leadership", status: "On Track" },
];

const TEAM_OKRS = [
  { okr: "Brand performance revenue contribution", target: "₹4.2 Cr", owner: "Priya Menon" },
  { okr: "Client NPS score",                       target: "68+",     owner: "Sarah Mitchell" },
  { okr: "MarTech stack adoption across brands",   target: "85%",     owner: "Rohit Kumar" },
];

function SmartCheck({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li className="flex items-start gap-2 text-[12px]">
      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 transition-colors ${ok ? "text-emerald-500" : "text-slate-200"}`} />
      <span className={ok ? "text-slate-700 font-semibold" : "text-slate-400"}>{label}</span>
    </li>
  );
}

export default function NewGoal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", description: "", category: "Business",
    measure: "", targetValue: "", baseline: "", weight: "20",
    cycle: "FY27 H1", deadline: "", manager: "Priya Menon",
  });

  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const usedWeight = EXISTING_GOALS.reduce((s, g) => s + g.weight, 0);
  const thisWeight = parseInt(form.weight) || 0;
  const remaining  = 100 - usedWeight - thisWeight;

  const smartChecks = useMemo(() => [
    { ok: form.title.trim().length > 10,                      label: "Specific — clear and unambiguous goal title" },
    { ok: !!form.measure.trim() && !!form.targetValue.trim(), label: "Measurable — metric with a target value" },
    { ok: parseInt(form.weight) >= 5 && parseInt(form.weight) <= 40, label: "Achievable — weight 5–40% per goal" },
    { ok: !!form.category,                                    label: "Relevant — linked to a business pillar" },
    { ok: !!form.deadline,                                    label: "Time-bound — clear completion deadline" },
  ], [form]);

  const smartScore = smartChecks.filter(c => c.ok).length;

  const submit = () => {
    if (!form.title || !form.measure) {
      toast({ title: "Missing fields", description: "Add a goal title and a measurable outcome" });
      return;
    }
    if (remaining < 0) {
      toast({ title: "Weight exceeds 100%", description: "Reduce the weight — your goals should total 100%" });
      return;
    }
    const seq = String(Math.floor(6 + Math.random() * 90)).padStart(3, "0");
    addGoal({
      id: `GOAL-2026-${seq}`,
      empId: "RUD-2024-0847",
      title: form.title,
      description: form.description,
      category: form.category,
      measure: form.measure,
      targetValue: form.targetValue,
      baseline: form.baseline,
      weight: thisWeight,
      cycle: form.cycle,
      deadline: form.deadline,
      manager: form.manager,
      status: "Pending Review",
      completionPercent: 0,
      submittedOn: new Date().toISOString().slice(0, 10),
    });
    toast({ title: "Goal submitted for approval", description: `Priya Menon will review "${form.title}" within 5 working days` });
    setLocation("/performance");
  };

  const selCat = CATEGORIES.find(c => c.id === form.category)!;

  return (
    <DetailScaffold
      title="New Performance Goal"
      subtitle="Set a SMART goal aligned to your role, team OKRs, and Rudlyn's business pillars"
      image={IMGS.performance}
      badge={{ label: "Performance" }}
      backHref="/performance"
      backLabel="Back to performance"
    >
      {/* Weight budget strip */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Goal Weight Budget — FY27 H1</p>
          <p className="text-[11px] font-bold" style={{ color: remaining < 0 ? "#DC2626" : remaining < 10 ? "#D97706" : "#059669" }}>
            {remaining < 0 ? `${Math.abs(remaining)}% over budget` : `${remaining}% remaining`}
          </p>
        </div>
        <div className="h-3 rounded-full bg-slate-100 overflow-hidden flex">
          {EXISTING_GOALS.map((g, i) => (
            <div key={i} className="h-full transition-all" style={{ width: `${g.weight}%`, backgroundColor: [B.primary, "#7C3AED", "#059669"][i] }} />
          ))}
          {thisWeight > 0 && (
            <div className="h-full transition-all" style={{ width: `${Math.min(thisWeight, remaining + thisWeight)}%`, backgroundColor: selCat.color + "99" }} />
          )}
        </div>
        <div className="flex gap-4 mt-2 flex-wrap">
          {EXISTING_GOALS.map((g, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: [B.primary, "#7C3AED", "#059669"][i] }} />
              <p className="text-[10.5px] text-slate-500 truncate max-w-[140px]">{g.title.split(" ").slice(0, 4).join(" ")}… ({g.weight}%)</p>
            </div>
          ))}
          {thisWeight > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selCat.color }} />
              <p className="text-[10.5px] font-semibold" style={{ color: selCat.color }}>This goal ({thisWeight}%)</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">

          {/* Category */}
          <FormCard title="Business Pillar">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={() => update("category", c.id)}
                  className="text-left p-3 rounded-xl border-2 transition-all"
                  style={form.category === c.id
                    ? { borderColor: c.color, backgroundColor: c.color + "0D" }
                    : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2"
                    style={{ backgroundColor: form.category === c.id ? c.color + "18" : "#f1f5f9" }}>
                    <c.icon className="w-3.5 h-3.5" style={{ color: form.category === c.id ? c.color : "#94a3b8" }} />
                  </div>
                  <p className="text-[12.5px] font-bold text-slate-800 leading-snug">{c.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{c.sub}</p>
                </button>
              ))}
            </div>
          </FormCard>

          {/* Goal details */}
          <FormCard title="Goal Details">
            <div className="space-y-4">
              <Field label="Goal title" required>
                <input value={form.title} onChange={e => update("title", e.target.value)}
                  placeholder="e.g. Improve Horizon Foods campaign conversion rate by 18% in H1"
                  className={inputCls} autoFocus />
              </Field>
              <Field label="Why this goal matters">
                <textarea value={form.description} onChange={e => update("description", e.target.value)}
                  rows={3} className={inputCls}
                  placeholder="Link to team OKR or business context — help your manager understand the impact." />
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Metric / KPI" required hint="What data point will judge success?">
                  <input value={form.measure} onChange={e => update("measure", e.target.value)}
                    placeholder="e.g. campaign CVR %, ROAS, NPS score" className={inputCls} />
                </Field>
                <Field label="Target value">
                  <input value={form.targetValue} onChange={e => update("targetValue", e.target.value)}
                    placeholder="e.g. 4.2%, ₹4.2 Cr, 68 NPS" className={inputCls} />
                </Field>
                <Field label="Current baseline">
                  <input value={form.baseline} onChange={e => update("baseline", e.target.value)}
                    placeholder="e.g. 3.5%, ₹3.1 Cr" className={inputCls} />
                </Field>
                <Field label="Weight (%)" hint="Goals across cycle should sum to 100%">
                  <input type="number" min="5" max="50" value={form.weight}
                    onChange={e => update("weight", e.target.value)} className={inputCls} />
                </Field>
              </div>
            </div>
          </FormCard>

          {/* Schedule */}
          <FormCard title="Review Cycle & Timeline">
            <div className="grid grid-cols-3 gap-3 mb-4">
              {CYCLES.map(c => (
                <button key={c.id} onClick={() => update("cycle", c.id)}
                  className="text-left p-3 rounded-xl border-2 transition-all"
                  style={form.cycle === c.id
                    ? { borderColor: B.primary, backgroundColor: B.primary + "0D" }
                    : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                  <p className="text-[12px] font-black text-slate-800">{c.label}</p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">{c.sub}</p>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Target deadline">
                <input type="date" value={form.deadline} onChange={e => update("deadline", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Reviewing manager">
                <input value={form.manager} onChange={e => update("manager", e.target.value)} className={inputCls} />
              </Field>
            </div>
          </FormCard>

          <div className="flex gap-3 justify-end">
            <SecondaryBtn onClick={() => setLocation("/performance")}>Cancel</SecondaryBtn>
            <PrimarySubmitBtn onClick={submit}>
              <span className="inline-flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Send for Approval
              </span>
            </PrimarySubmitBtn>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">

          {/* SMART score */}
          <FormCard title="SMART Checklist">
            <div className="flex items-center gap-3 mb-3 p-3 rounded-xl" style={{ backgroundColor: smartScore >= 4 ? "#D1FAE5" : smartScore >= 2 ? "#FEF3C7" : "#FEE2E2" }}>
              <div className="text-[24px] font-black leading-none" style={{ color: smartScore >= 4 ? "#059669" : smartScore >= 2 ? "#D97706" : "#DC2626" }}>
                {smartScore}/5
              </div>
              <div>
                <p className="text-[12px] font-black" style={{ color: smartScore >= 4 ? "#059669" : smartScore >= 2 ? "#D97706" : "#DC2626" }}>
                  {smartScore >= 5 ? "SMART complete" : smartScore >= 3 ? "Getting there" : "Needs work"}
                </p>
                <p className="text-[10.5px] text-slate-500">Fill in more fields to score higher</p>
              </div>
            </div>
            <ul className="space-y-2">
              {smartChecks.map(c => <SmartCheck key={c.label} {...c} />)}
            </ul>
          </FormCard>

          {/* Team OKRs */}
          <FormCard title="Team OKRs to Align With">
            <div className="space-y-3">
              {TEAM_OKRS.map(o => (
                <div key={o.okr} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[12px] font-semibold text-slate-700 leading-snug">{o.okr}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Target className="w-3 h-3 text-slate-400" />
                    <span className="text-[10.5px] text-slate-500">{o.target}</span>
                    <span className="text-[10px] text-slate-400">· {o.owner}</span>
                  </div>
                </div>
              ))}
            </div>
          </FormCard>

          {/* What happens */}
          <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
            <div className="flex items-center gap-2 mb-2.5">
              <Briefcase className="w-4 h-4" style={{ color: B.gold }} />
              <p className="text-[10.5px] font-black uppercase tracking-wider text-white/70">What happens next</p>
            </div>
            <div className="space-y-2">
              {[
                "Goal submitted to Priya Menon for review",
                "She has 5 working days to approve or request changes",
                "You'll be notified and can track progress in Performance",
                "Mid-cycle check-in scheduled automatically",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5 text-[#061a3c]" style={{ backgroundColor: B.gold }}>
                    {i + 1}
                  </div>
                  <p className="text-[11.5px] text-white/80 leading-snug">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {remaining < 0 && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-red-700 leading-snug font-semibold">
                Goal weight exceeds 100%. Reduce the weight of this goal or adjust existing goals before submitting.
              </p>
            </div>
          )}
        </div>
      </div>
    </DetailScaffold>
  );
}
