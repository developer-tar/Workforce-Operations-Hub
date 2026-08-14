import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Star, Send, Award, CalendarCheck, CheckCircle2, BarChart3,
  ChevronDown, ChevronUp, Bell, FileText, TrendingUp, Users,
  MessageSquare, Info, History, Clock, AlertCircle,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { ONBOARDED } from "@/lib/clientData";

// ── Rating categories (5 dimensions) ──────────────────────────────────────────
const CATEGORIES = [
  { key: "quality",    label: "Work Quality & Output",             weight: 25 },
  { key: "comms",      label: "Communication & Responsiveness",    weight: 20 },
  { key: "delivery",   label: "Timeliness & Delivery",             weight: 20 },
  { key: "expertise",  label: "Technical / Domain Expertise",      weight: 20 },
  { key: "collab",     label: "Collaboration & Teamwork",          weight: 15 },
];

const QUARTERS = ["Q1 FY27", "Q2 FY27", "Q3 FY27", "Q4 FY27"];
const CURRENT_Q = "Q1 FY27";

// ── Seed: previously submitted ratings ───────────────────────────────────────
type CategoryScores = Record<string, number>;
type SubmittedRating = {
  empId: string; empName: string; quarter: string;
  scores: CategoryScores; overall: number; comment: string; submittedAt: string;
};

const SEED_SUBMITTED: SubmittedRating[] = [
  {
    empId: "RUD-2023-0512", empName: "Priya Sharma", quarter: "Q4 FY26",
    scores: { quality: 5, comms: 5, delivery: 5, expertise: 5, collab: 4 },
    overall: 4.9, comment: "Priya consistently delivers exceptional ROAS results. Her media strategy is data-driven and proactive. A real asset to the Horizon Foods team.",
    submittedAt: "15 Apr 2026",
  },
  {
    empId: "RUD-2024-0847", empName: "Arjun Patra", quarter: "Q4 FY26",
    scores: { quality: 5, comms: 5, delivery: 4, expertise: 5, collab: 5 },
    overall: 4.8, comment: "Arjun's brand strategy work on the Q4 campaign was outstanding. Excellent communicator and always goes the extra mile. Looking forward to seeing him in the lead role.",
    submittedAt: "15 Apr 2026",
  },
  {
    empId: "RUD-2024-1102", empName: "Karan Mehta", quarter: "Q4 FY26",
    scores: { quality: 5, comms: 4, delivery: 4, expertise: 5, collab: 4 },
    overall: 4.6, comment: "Karan's design work speaks for itself. Creative output quality is exceptional. Minor improvement needed on stakeholder communication turnaround.",
    submittedAt: "15 Apr 2026",
  },
];

function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => {
        const filled = (hover || value) >= n;
        return (
          <button key={n} type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="transition-all hover:scale-125 active:scale-95">
            <Star className="w-5 h-5 transition-all"
              fill={filled ? B.gold : "transparent"}
              style={{ color: filled ? B.gold : "#cbd5e1", filter: filled ? `drop-shadow(0 0 3px ${B.gold}60)` : "none" }} />
          </button>
        );
      })}
      <span className="ml-1.5 text-[12px] font-black text-slate-600 min-w-[28px]">
        {(hover || value) > 0 ? `${hover || value}.0` : "—"}
      </span>
    </div>
  );
}

function overallScore(scores: CategoryScores): number {
  if (Object.keys(scores).length < CATEGORIES.length) return 0;
  const total = CATEGORIES.reduce((s, c) => s + (scores[c.key] || 0) * c.weight, 0);
  return Math.round((total / 100) * 10) / 10;
}

function ratingLabel(r: number) {
  if (r >= 4.5) return { label: "Outstanding", color: "#059669" };
  if (r >= 3.5) return { label: "Exceeds Expectations", color: B.primary };
  if (r >= 2.5) return { label: "Meets Expectations", color: "#D97706" };
  return { label: "Needs Improvement", color: "#DC2626" };
}

export default function ClientRatings() {
  const { toast } = useToast();
  const [quarter, setQuarter] = useState(CURRENT_Q);
  const [tab, setTab] = useState<"rate" | "history">("rate");
  const [expanded, setExpanded] = useState<string | null>("RUD-2024-0847"); // Arjun expanded by default
  const [scores, setScores]     = useState<Record<string, CategoryScores>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>(
    // pre-mark Q4 employees as submitted so Q1 starts fresh
    {}
  );
  const [history, setHistory] = useState<SubmittedRating[]>(SEED_SUBMITTED);

  const setScore = (empId: string, cat: string, val: number) =>
    setScores(s => ({ ...s, [empId]: { ...(s[empId] || {}), [cat]: val } }));

  const canSubmit = (empId: string) => {
    const s = scores[empId] || {};
    return CATEGORIES.every(c => (s[c.key] || 0) > 0);
  };

  const submitRating = (emp: (typeof ONBOARDED)[0]) => {
    if (!canSubmit(emp.id)) { toast({ title: "Rate all 5 categories before submitting" }); return; }
    const empScores = scores[emp.id];
    const overall = overallScore(empScores);
    const newRating: SubmittedRating = {
      empId: emp.id, empName: emp.name, quarter,
      scores: empScores, overall,
      comment: comments[emp.id] || "",
      submittedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    };
    setSubmitted(s => ({ ...s, [`${emp.id}|${quarter}`]: true }));
    setHistory(h => [newRating, ...h.filter(x => !(x.empId === emp.id && x.quarter === quarter))]);
    setExpanded(null);
    toast({
      title: `Rating submitted for ${emp.name}`,
      description: `${quarter} · ${overall}/5.0 · HR and employee notified`,
    });
  };

  const isSubmitted = (empId: string) => submitted[`${empId}|${quarter}`];

  const submittedCount = ONBOARDED.filter(e => isSubmitted(e.id)).length;
  const avgRating = history.filter(h => h.quarter === CURRENT_Q).reduce((s, h, _, a) => s + h.overall / a.length, 0);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Employee Ratings"
        subtitle="Quarterly client performance ratings · Notifies HR & employee · Stored in talent file"
        image={IMGS.reviews}
        badge={{ label: "Talent Management" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Avg Team Rating"   value={avgRating > 0 ? `★ ${avgRating.toFixed(1)}` : "Pending"}  icon={Star}          color={B.magenta} sub={`${CURRENT_Q} · all categories`} />
          <StatCard label="Rated This Quarter" value={`${submittedCount}/${ONBOARDED.length}`}                    icon={CheckCircle2}  color="#059669"   sub={submittedCount === ONBOARDED.length ? "All done ✓" : "Pending submissions"} />
          <StatCard label="Rating Cycle"      value="Quarterly"                                                    icon={CalendarCheck} color={B.primary} sub="Next due: 30 Jun 2026" />
          <StatCard label="Categories Rated"  value={`${CATEGORIES.length}`}                                       icon={BarChart3}     color={B.gold}    sub="Quality · Comms · Delivery · Tech · Collab" />
        </div>

        {/* Quarter selector + tabs */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-2">
            {QUARTERS.map(q => (
              <button key={q} onClick={() => setQuarter(q)}
                className="text-[12px] font-bold px-3 py-1.5 rounded-xl border-2 transition-all"
                style={quarter === q
                  ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                  : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
                {q}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            {([["rate", "Rate Employees"], ["history", "Rating History"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)}
                className="text-[12px] font-bold px-4 py-1.5 rounded-xl border-2 transition-all"
                style={tab === k
                  ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                  : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* How it works banner */}
        {tab === "rate" && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[12.5px] font-bold text-blue-800">How ratings work</p>
              <p className="text-[11.5px] text-blue-600 mt-0.5 leading-relaxed">
                Rate each employee across <strong>5 categories</strong>. Once submitted, both <strong>HR (Neha Agarwal)</strong> and the <strong>employee</strong> are notified.
                Ratings are stored in the employee's talent file and influence promotion eligibility, growth assignments, and retention planning.
                Comments are <em>not</em> directly visible to employees — they go only to HR.
              </p>
            </div>
          </div>
        )}

        {/* ── Rate Employees tab ── */}
        {tab === "rate" && (
          <div className="space-y-4">
            {ONBOARDED.map(emp => {
              const done = isSubmitted(emp.id);
              const empScores = scores[emp.id] || {};
              const overall = overallScore(empScores);
              const allRated = canSubmit(emp.id);
              const isOpen = expanded === emp.id;
              const rl = ratingLabel(emp.rating);

              return (
                <div key={emp.id} className={`bg-white rounded-2xl border-2 shadow-sm transition-all ${done ? "border-emerald-200" : isOpen ? "border-[#0a579f]" : "border-slate-200"}`}>
                  {/* Employee header row */}
                  <div
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer select-none"
                    onClick={() => setExpanded(isOpen ? null : emp.id)}>
                    {/* Avatar */}
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[12.5px] font-bold text-white shrink-0 shadow-sm"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                      {emp.initials}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[14px] font-black text-slate-800">{emp.name}</p>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">{emp.id}</span>
                        {done && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Rated · {quarter} ✓</span>}
                      </div>
                      <p className="text-[12px] text-slate-500">{emp.role} · {emp.team} · {emp.location}</p>
                    </div>
                    {/* Previous rating */}
                    <div className="text-center shrink-0 hidden md:block">
                      <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Last rating</p>
                      <p className="text-[16px] font-black mt-0.5" style={{ color: rl.color }}>{emp.rating.toFixed(1)}</p>
                      <p className="text-[9.5px] font-semibold" style={{ color: rl.color }}>{rl.label}</p>
                    </div>
                    {/* Current score preview */}
                    {overall > 0 && !done && (
                      <div className="text-center shrink-0 hidden md:block">
                        <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Draft score</p>
                        <p className="text-[16px] font-black mt-0.5" style={{ color: B.primary }}>{overall.toFixed(1)}</p>
                        <p className="text-[9.5px] text-slate-400">{allRated ? "Ready to submit" : "Incomplete"}</p>
                      </div>
                    )}
                    <div className="ml-auto shrink-0">
                      {isOpen
                        ? <ChevronUp className="w-4 h-4 text-slate-400" />
                        : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>

                  {/* Expanded rating form */}
                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-5">
                      {done ? (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          <div>
                            <p className="text-[13px] font-black text-emerald-800">Rating submitted for {quarter}</p>
                            <p className="text-[11.5px] text-emerald-600 mt-0.5">
                              Score: {(scores[emp.id] ? overallScore(scores[emp.id]) : emp.rating).toFixed(1)}/5.0 ·
                              HR (Neha Agarwal) and {emp.name} have been notified.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Category ratings */}
                          <div>
                            <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-3">Rate across 5 categories</p>
                            <div className="space-y-3">
                              {CATEGORIES.map(cat => (
                                <div key={cat.key} className="flex items-center gap-4">
                                  <div className="w-52 shrink-0">
                                    <p className="text-[12.5px] font-semibold text-slate-700">{cat.label}</p>
                                    <p className="text-[10px] text-slate-400">Weight: {cat.weight}%</p>
                                  </div>
                                  <StarInput
                                    value={empScores[cat.key] || 0}
                                    onChange={v => setScore(emp.id, cat.key, v)} />
                                  {/* Progress bar */}
                                  <div className="flex-1 hidden md:block">
                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                      <div className="h-full rounded-full transition-all duration-500"
                                        style={{ width: `${((empScores[cat.key] || 0) / 5) * 100}%`, background: `linear-gradient(90deg, ${B.gold}, ${B.emerald})` }} />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Weighted score preview */}
                          {overall > 0 && (
                            <div className="flex items-center gap-4 p-3 rounded-xl" style={{ backgroundColor: B.primary + "0A" }}>
                              <div className="text-center">
                                <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Weighted Score</p>
                                <p className="text-[22px] font-black" style={{ color: B.primary }}>{overall.toFixed(1)}</p>
                                <p className="text-[9.5px] font-bold" style={{ color: ratingLabel(overall).color }}>{ratingLabel(overall).label}</p>
                              </div>
                              <div className="flex-1">
                                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full transition-all duration-700"
                                    style={{ width: `${(overall / 5) * 100}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                                </div>
                                <p className="text-[10.5px] text-slate-500 mt-1.5">
                                  {allRated ? "All categories rated — ready to submit" : `${CATEGORIES.filter(c => !empScores[c.key]).length} categories remaining`}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Comment */}
                          <div>
                            <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-1.5 block">
                              Feedback for HR only <span className="font-normal text-slate-400">(confidential — not shared directly with employee)</span>
                            </label>
                            <textarea
                              value={comments[emp.id] || ""}
                              onChange={e => setComments(c => ({ ...c, [emp.id]: e.target.value }))}
                              rows={3}
                              placeholder={`Share honest feedback about ${emp.name.split(" ")[0]}'s performance this quarter. This is reviewed by HR and the Talent Council — it stays confidential.`}
                              className="w-full px-3 py-2.5 text-[12.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors" />
                          </div>

                          {/* Notification info */}
                          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11.5px] text-slate-500">
                            <Bell className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>
                              On submit: <strong>Neha Agarwal (HR)</strong> is notified with full score & comment.
                              <strong> {emp.name}</strong> receives an in-app notification with their score only — comment is kept HR-confidential.
                            </span>
                          </div>

                          {/* Submit button */}
                          <div className="flex gap-3 justify-end pt-1 border-t border-slate-100">
                            <button onClick={() => setExpanded(null)}
                              className="text-[12px] font-bold px-4 py-2 rounded-xl border-2 border-slate-200 text-slate-500 hover:border-slate-300 transition-all">
                              Cancel
                            </button>
                            <button
                              onClick={() => submitRating(emp)}
                              disabled={!allRated}
                              className="flex items-center gap-1.5 text-[12px] font-bold px-5 py-2 rounded-xl text-white transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                              style={{ backgroundColor: B.primary }}>
                              <Send className="w-3.5 h-3.5" />
                              Submit Rating — {quarter}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── Rating History tab ── */}
        {tab === "history" && (
          <div className="space-y-5">
            {/* Summary stats per employee */}
            <FormCard title="Submitted Ratings — All Quarters">
              {history.length === 0 ? (
                <p className="text-[12.5px] text-slate-400 text-center py-10">No ratings submitted yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[12.5px]">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="text-left py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Employee</th>
                        <th className="text-left py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Quarter</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Quality</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Comms</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Delivery</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Expertise</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Collab</th>
                        <th className="text-center py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Overall</th>
                        <th className="text-left py-3 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {history.map((r, i) => {
                        const rl = ratingLabel(r.overall);
                        return (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                                  {r.empName.split(" ").map(n => n[0]).join("")}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800">{r.empName}</p>
                                  <p className="text-[10px] text-slate-400">{r.empId}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0a579f]">{r.quarter}</span>
                            </td>
                            {["quality", "comms", "delivery", "expertise", "collab"].map(k => (
                              <td key={k} className="py-3.5 px-3 text-center">
                                <span className="font-black" style={{ color: r.scores[k] >= 4.5 ? "#059669" : r.scores[k] >= 3.5 ? B.primary : "#D97706" }}>
                                  {r.scores[k]?.toFixed(0) ?? "—"}/5
                                </span>
                              </td>
                            ))}
                            <td className="py-3.5 px-3 text-center">
                              <span className="text-[14px] font-black" style={{ color: rl.color }}>{r.overall.toFixed(1)}</span>
                              <p className="text-[9px] font-bold" style={{ color: rl.color }}>{rl.label}</p>
                            </td>
                            <td className="py-3.5 px-3 text-[11px] text-slate-500">{r.submittedAt}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </FormCard>

            {/* Comments (HR view) */}
            <FormCard title="Confidential Feedback — HR View">
              <div className="space-y-4">
                {history.filter(r => r.comment).map((r, i) => {
                  const rl = ratingLabel(r.overall);
                  return (
                    <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                          {r.empName.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="text-[12.5px] font-black text-slate-800">{r.empName}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-[#0a579f]">{r.quarter}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-auto" style={{ backgroundColor: rl.color + "15", color: rl.color }}>{r.overall}/5 · {rl.label}</span>
                      </div>
                      <p className="text-[12px] text-slate-600 italic leading-relaxed">"{r.comment}"</p>
                      <p className="text-[10px] text-slate-400 mt-2">Submitted by Sarah Mitchell · Horizon Foods · {r.submittedAt}</p>
                    </div>
                  );
                })}
              </div>
            </FormCard>
          </div>
        )}

        {/* Footer policy note */}
        <div className="rounded-xl p-4 bg-white border border-slate-200 text-[11.5px] text-slate-600 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#0a579f]" />
          <span>
            Ratings are shared with the <strong>Rudlyn Talent Council</strong> and stored in each employee's growth file.
            Quarterly scores directly influence <strong>promotion eligibility, learning assignments, and retention planning</strong>.
            The employee sees only their overall score — category details and your comments remain HR-confidential.
          </span>
        </div>
      </div>
    </div>
  );
}
