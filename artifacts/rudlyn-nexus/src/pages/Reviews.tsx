import { TrendingUp, User, Users, CheckCircle2, Star, Award, MessageSquare, Calendar, Clock, ArrowUp, Zap, Target } from "lucide-react";
import PageBanner, { SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";

function StarRating({ rating }: { rating: number | null | undefined }) {
  if (rating == null) return <span className="text-[12px] text-slate-400 italic">Pending</span>;
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
      ))}
      <span className="text-[12px] font-black ml-1" style={{ color: B.primary }}>{rating.toFixed(1)}</span>
    </div>
  );
}

const REVIEW_CYCLE_STEPS = [
  { step: "Goal Setting",       date: "Apr 01",  done: true  },
  { step: "Mid-Year Check-In",  date: "Jul 01",  done: false },
  { step: "Self Assessment",    date: "Sep 15",  done: false },
  { step: "Manager Review",     date: "Oct 01",  done: false },
  { step: "Calibration",        date: "Oct 15",  done: false },
  { step: "Final Rating",       date: "Nov 01",  done: false },
];

const COMPARISON = [
  { aspect: "Technical Skills",  self: 4.5, manager: 4.2, team: 4.0 },
  { aspect: "Communication",     self: 4.0, manager: 3.8, team: 4.1 },
  { aspect: "Leadership",        self: 3.8, manager: 4.0, team: 3.9 },
  { aspect: "Innovation",        self: 4.2, manager: 4.5, team: 4.0 },
  { aspect: "Teamwork",          self: 4.5, manager: 4.5, team: 4.3 },
  { aspect: "Delivery",          self: 4.3, manager: 4.4, team: 4.2 },
];

const COMMENT_THEMES = [
  { theme: "Technical Excellence", mentions: 8, color: B.primary },
  { theme: "Delivery Reliability",  mentions: 6, color: "#059669" },
  { theme: "Team Collaboration",    mentions: 5, color: "#7C3AED" },
  { theme: "Client Communication",  mentions: 4, color: "#D97706" },
  { theme: "Area: Leadership",      mentions: 3, color: "#0891B2" },
];

const HIST = [
  { cycle: "H2 FY23", overall: 3.8, band: "Exceeds" },
  { cycle: "H1 FY24", overall: 4.0, band: "Exceeds" },
  { cycle: "H2 FY24", overall: 4.2, band: "Exceeds+" },
  { cycle: "H1 FY25", overall: 4.5, band: "Outstanding" },
];

const LOCAL_REVIEWS_DATA = [
  {
    id: 1,
    reviewCycle: "H1 FY25",
    period: "H1 FY25",
    status: "Completed",
    calibrationStatus: "Calibrated",
    selfRating: 4.3,
    managerRating: 4.4,
    promotionReadiness: "Ready for marketing-leadership track (Associate Director, Marketing) — recommend next cycle",
    promotionRecommended: true,
  },
];

export default function Reviews() {
  const reviews = LOCAL_REVIEWS_DATA;
  const isLoading = false;
  const latest = reviews[0];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Performance Reviews" subtitle="Current cycle · 360 comparison · Review history · Feedback themes · Timeline"
        image={IMGS.reviews} badge={{ label: "Talent & Growth" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Review cycle timeline */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-4 h-4" style={{ color: B.primary }} />
            <span className="text-[13px] font-bold" style={{ color: B.primary }}>FY25 Review Cycle — H1 (Apr–Sep)</span>
          </div>
          <div className="relative flex items-center">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200" />
            {REVIEW_CYCLE_STEPS.map((step, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step.done ? "text-white" : "bg-white text-slate-300"}`}
                  style={step.done ? { backgroundColor: B.primary, borderColor: B.primary } : { borderColor: "#E2E8F0" }}>
                  {step.done ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-[11px] font-black">{i + 1}</span>}
                </div>
                <p className="text-[10px] font-bold text-center leading-tight"
                  style={{ color: step.done ? B.primary : "#94a3b8" }}>{step.step}</p>
                <p className="text-[9px] text-slate-400">{step.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Self Rating",    value: latest?.selfRating?.toFixed(1) ?? "4.3", icon: User,    color: B.primary },
            { label: "Manager Rating", value: latest?.managerRating?.toFixed(1) ?? "4.4", icon: Award, color: "#7C3AED" },
            { label: "Team Avg",       value: "4.1", icon: Users,  color: "#059669" },
            { label: "Final / Band",   value: latest?.managerRating?.toFixed(1) ?? "4.5", icon: Star, color: B.gold },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                <p className="text-[24px] font-black" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Current review card */}
            {isLoading ? (
              <div className="h-64 bg-white rounded-2xl animate-pulse" />
            ) : latest ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 flex items-start gap-4 border-b border-slate-100">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{ backgroundColor: B.primary + "12", color: B.primary, borderColor: B.primary + "30" }}>{latest.reviewCycle}</span>
                      <StatusPill status={latest.status} />
                    </div>
                    <h3 className="text-[16px] font-black text-slate-800">{latest.period} Review</h3>
                    <p className="text-[12px] text-slate-400">Calibration: {latest.calibrationStatus}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 divide-x divide-slate-100">
                  {[
                    { label: "Self Assessment",   rating: latest.selfRating,    by: "By You" },
                    { label: "Manager Review",    rating: latest.managerRating, by: "Reporting Manager" },
                    { label: "Final Calibrated",  rating: latest.managerRating, by: latest.calibrationStatus },
                  ].map(r => (
                    <div key={r.label} className="p-5 text-center">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{r.label}</p>
                      <StarRating rating={r.rating} />
                      <p className="text-[10px] text-slate-400 mt-1">{r.by}</p>
                    </div>
                  ))}
                </div>
                {latest.promotionReadiness && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Promotion Readiness</p>
                    <p className="text-[13px] text-slate-700 leading-relaxed italic">{latest.promotionReadiness}</p>
                  </div>
                )}
              </div>
            ) : null}

            {/* Self vs Manager comparison */}
            <SectionCard title="Self vs Manager Assessment" icon={TrendingUp}>
              <div className="p-5 space-y-3">
                {COMPARISON.map(c => (
                  <div key={c.aspect} className="flex items-center gap-4">
                    <div className="w-32 text-[12px] font-semibold text-slate-600 shrink-0">{c.aspect}</div>
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(c.self / 5) * 100}%`, backgroundColor: B.primary }} />
                      </div>
                      <span className="text-[10px] font-bold w-8 text-right" style={{ color: B.primary }}>Self {c.self}</span>
                    </div>
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(c.manager / 5) * 100}%`, backgroundColor: "#7C3AED" }} />
                      </div>
                      <span className="text-[10px] font-bold w-8 text-right" style={{ color: "#7C3AED" }}>Mgr {c.manager}</span>
                    </div>
                  </div>
                ))}
                <div className="flex gap-4 pt-2 text-[11px]">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: B.primary }} /><span className="text-slate-400">Self</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: "#7C3AED" }} /><span className="text-slate-400">Manager</span></div>
                </div>
              </div>
            </SectionCard>

            {/* All reviews */}
            {reviews && reviews.length > 1 && (
              <SectionCard title="All Review Cycles" icon={Award}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/60">
                        {["Cycle","Period","Calibration","Self","Manager","Promotion","Status"].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {reviews.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3 text-[12px] font-bold" style={{ color: B.primary }}>{r.reviewCycle}</td>
                          <td className="px-5 py-3 text-[12px] text-slate-600">{r.period}</td>
                          <td className="px-5 py-3 text-[12px] text-slate-500">{r.calibrationStatus}</td>
                          <td className="px-5 py-3"><StarRating rating={r.selfRating} /></td>
                          <td className="px-5 py-3"><StarRating rating={r.managerRating} /></td>
                          <td className="px-5 py-3 text-[12px] font-bold" style={{ color: B.gold }}>{r.promotionReadiness ?? "—"}</td>
                          <td className="px-5 py-3"><StatusPill status={r.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            )}
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Rating history bars */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Rating History</span>
              </div>
              <div className="flex items-end gap-3 h-24 mb-2">
                {HIST.map(h => (
                  <div key={h.cycle} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-black" style={{ color: B.primary }}>{h.overall}</span>
                    <div className="w-full rounded-t-xl" style={{ height: `${(h.overall / 5) * 72}px`, background: `linear-gradient(to top, ${B.primary}, ${B.cyan})` }} />
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                {HIST.map(h => (
                  <div key={h.cycle} className="flex-1 text-center">
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{h.cycle}</p>
                    <p className="text-[9px] font-bold" style={{ color: "#059669" }}>{h.band}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Feedback themes */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Feedback Themes</span>
              </div>
              <div className="space-y-2.5">
                {COMMENT_THEMES.map(ct => (
                  <div key={ct.theme} className="flex items-center gap-3">
                    <div className="flex-1 text-[12px] font-semibold text-slate-700">{ct.theme}</div>
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(ct.mentions / 8) * 100}%`, backgroundColor: ct.color }} />
                    </div>
                    <span className="text-[11px] font-bold w-6" style={{ color: ct.color }}>{ct.mentions}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trajectory card */}
            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <ArrowUp className="w-5 h-5 mb-3" style={{ color: B.gold }} />
                <p className="text-[12px] font-black text-white mb-1">Upward Trajectory</p>
                <p className="text-[11px] text-white/60 leading-relaxed">Your rating has improved <span className="text-white font-bold">+0.7 pts</span> over the last 4 cycles. You're in the <span className="text-white font-bold">top 10%</span> of your band.</p>
                <div className="mt-3 p-3 rounded-xl bg-white/10">
                  <p className="text-[10px] font-bold text-white/50 mb-1">Predicted Next Rating</p>
                  <p className="text-[22px] font-black" style={{ color: B.gold }}>4.6 – 4.8</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
