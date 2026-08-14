import { useState } from "react";
import { Link } from "wouter";
import {
  Star, TrendingUp, ArrowRight, MessageSquare, Award,
  CalendarCheck, ChevronRight, BarChart3, Shield, Bell,
  CheckCircle2, User, Clock,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";

// ── Arjun's rating history from Horizon Foods ─────────────────────────────────
const CATEGORIES = [
  { key: "quality",   label: "Work Quality & Output",          color: B.primary },
  { key: "comms",     label: "Communication & Responsiveness", color: "#7C3AED" },
  { key: "delivery",  label: "Timeliness & Delivery",          color: "#059669" },
  { key: "expertise", label: "Technical / Domain Expertise",   color: "#D97706" },
  { key: "collab",    label: "Collaboration & Teamwork",        color: "#0891B2" },
];

type RatingRecord = {
  quarter: string; overall: number; new: boolean;
  scores: Record<string, number>;
  notification: string;
};

const MY_RATINGS: RatingRecord[] = [
  {
    quarter: "Q4 FY26", overall: 4.8, new: true,
    scores: { quality: 5, comms: 5, delivery: 4, expertise: 5, collab: 5 },
    notification: "Sarah Mitchell (Horizon Foods) submitted your Q4 FY26 performance rating. Your score: 4.8/5.",
  },
  {
    quarter: "Q3 FY26", overall: 4.6, new: false,
    scores: { quality: 5, comms: 4, delivery: 5, expertise: 5, collab: 4 },
    notification: "Horizon Foods submitted Q3 FY26 rating. Score: 4.6/5.",
  },
  {
    quarter: "Q2 FY26", overall: 4.5, new: false,
    scores: { quality: 4, comms: 5, delivery: 5, expertise: 4, collab: 5 },
    notification: "Horizon Foods submitted Q2 FY26 rating. Score: 4.5/5.",
  },
  {
    quarter: "Q1 FY26", overall: 4.3, new: false,
    scores: { quality: 4, comms: 4, delivery: 4, expertise: 5, collab: 4 },
    notification: "Horizon Foods submitted Q1 FY26 rating. Score: 4.3/5.",
  },
  {
    quarter: "Q4 FY25", overall: 4.1, new: false,
    scores: { quality: 4, comms: 4, delivery: 4, expertise: 4, collab: 4 },
    notification: "Q4 FY25 client rating submitted.",
  },
];

function ratingLabel(r: number) {
  if (r >= 4.5) return { label: "Outstanding",           color: "#059669", bg: "#D1FAE5" };
  if (r >= 3.5) return { label: "Exceeds Expectations",  color: B.primary, bg: "#DBEAFE" };
  if (r >= 2.5) return { label: "Meets Expectations",    color: "#D97706", bg: "#FEF3C7" };
  return               { label: "Needs Improvement",     color: "#DC2626", bg: "#FEE2E2" };
}

function MiniTrend({ data }: { data: number[] }) {
  const min = Math.min(...data) - 0.3;
  const max = Math.max(...data) + 0.2;
  const W = 120; const H = 40;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / (max - min)) * H;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <polyline points={pts} fill="none" stroke={B.cyan} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * W;
        const y = H - ((v - min) / (max - min)) * H;
        return <circle key={i} cx={x} cy={y} r="3" fill={B.primary} />;
      })}
    </svg>
  );
}

export default function EmployeeRatings() {
  const [selected, setSelected] = useState(0); // index into MY_RATINGS
  const latest = MY_RATINGS[0];
  const trend = MY_RATINGS.map(r => r.overall).reverse();
  const trendUp = latest.overall > MY_RATINGS[1].overall;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Client Ratings"
        subtitle="Quarterly performance ratings from Horizon Foods · Stored in your talent file"
        image={IMGS.performance}
        badge={{ label: "Growth & Talent" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Latest Rating"    value={`★ ${latest.overall.toFixed(1)}`}       icon={Star}         color="#059669"   sub={`${latest.quarter} · Outstanding`} />
          <StatCard label="Trend"            value={trendUp ? "↑ Improving" : "→ Stable"}   icon={TrendingUp}   color={B.primary} sub="vs previous quarter" />
          <StatCard label="Quarters Rated"   value={String(MY_RATINGS.length)}               icon={CalendarCheck}color={B.gold}    sub="Horizon Foods · FY25–26" />
          <StatCard label="Best Category"    value="4.9 avg"                                  icon={Award}        color="#7C3AED"   sub="Work Quality & Expertise" />
        </div>

        {/* New rating notification */}
        {latest.new && (
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="text-[12.5px] font-black text-emerald-800">New rating received</p>
              <p className="text-[11.5px] text-emerald-600 mt-0.5">{latest.notification}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-200 text-emerald-800">New</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Quarter selector */}
            <div className="flex gap-2 flex-wrap">
              {MY_RATINGS.map((r, i) => (
                <button key={r.quarter} onClick={() => setSelected(i)}
                  className="text-[12px] font-bold px-3 py-1.5 rounded-xl border-2 transition-all flex items-center gap-1.5"
                  style={selected === i
                    ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                    : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
                  {r.quarter}
                  {r.new && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                </button>
              ))}
            </div>

            {/* Selected quarter detail */}
            {(() => {
              const r = MY_RATINGS[selected];
              const rl = ratingLabel(r.overall);
              return (
                <FormCard title={`${r.quarter} — Rating from Horizon Foods`}>
                  {/* Overall score hero */}
                  <div className="flex items-center gap-6 p-5 rounded-xl mb-5" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
                    <div className="text-center">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Overall Score</p>
                      <p className="text-[42px] font-black text-white leading-none mt-1">{r.overall.toFixed(1)}</p>
                      <p className="text-[11px] text-white/60 mt-0.5">/ 5.0</p>
                    </div>
                    <div className="flex-1">
                      <span className="inline-block text-[11px] font-black px-3 py-1 rounded-full mb-2" style={{ backgroundColor: rl.color, color: "white" }}>
                        {rl.label}
                      </span>
                      <div className="flex items-center gap-1.5 mb-3">
                        {[1, 2, 3, 4, 5].map(n => (
                          <Star key={n} className="w-5 h-5"
                            fill={r.overall >= n ? B.gold : "transparent"}
                            style={{ color: r.overall >= n ? B.gold : "rgba(255,255,255,0.2)" }} />
                        ))}
                      </div>
                      <p className="text-[11px] text-white/60">Rated by <span className="text-white font-bold">Sarah Mitchell</span> · Horizon Foods, UK</p>
                      <p className="text-[11px] text-white/50">Quarter: {r.quarter} · Weighted across 5 categories</p>
                    </div>
                  </div>

                  {/* Category breakdown */}
                  <div className="space-y-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500">Category Breakdown</p>
                    {CATEGORIES.map(cat => {
                      const score = r.scores[cat.key];
                      return (
                        <div key={cat.key} className="flex items-center gap-3">
                          <p className="text-[12.5px] font-semibold text-slate-700 w-52 shrink-0">{cat.label}</p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(n => (
                              <Star key={n} className="w-4 h-4"
                                fill={score >= n ? B.gold : "transparent"}
                                style={{ color: score >= n ? B.gold : "#e2e8f0" }} />
                            ))}
                          </div>
                          <span className="text-[13px] font-black w-8 text-right" style={{ color: cat.color }}>{score}.0</span>
                          <div className="flex-1 hidden md:block">
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${(score / 5) * 100}%`, backgroundColor: cat.color }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Notification received */}
                  <div className="mt-5 pt-5 border-t border-slate-100 flex items-start gap-3 rounded-xl bg-blue-50 border border-blue-100 p-3">
                    <Bell className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12px] font-bold text-blue-800">You were notified</p>
                      <p className="text-[11.5px] text-blue-600">{r.notification}</p>
                    </div>
                  </div>
                </FormCard>
              );
            })()}

            {/* Rating history table */}
            <FormCard title="Rating History — All Quarters">
              <div className="overflow-x-auto">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-3 px-2 text-[10px] font-black uppercase tracking-wider text-slate-400">Quarter</th>
                      {CATEGORIES.map(c => (
                        <th key={c.key} className="text-center py-3 px-2 text-[10px] font-black uppercase tracking-wider text-slate-400 hidden md:table-cell">
                          {c.label.split(" ")[0]}
                        </th>
                      ))}
                      <th className="text-center py-3 px-2 text-[10px] font-black uppercase tracking-wider text-slate-400">Overall</th>
                      <th className="text-center py-3 px-2 text-[10px] font-black uppercase tracking-wider text-slate-400">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {MY_RATINGS.map((r, i) => {
                      const rl = ratingLabel(r.overall);
                      const vsLast = i < MY_RATINGS.length - 1 ? r.overall - MY_RATINGS[i + 1].overall : 0;
                      return (
                        <tr key={r.quarter}
                          className={`hover:bg-slate-50/50 transition-colors cursor-pointer ${selected === i ? "bg-blue-50" : ""}`}
                          onClick={() => setSelected(i)}>
                          <td className="py-3 px-2 font-bold text-slate-800">
                            {r.quarter}
                            {r.new && <span className="ml-1.5 text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">New</span>}
                          </td>
                          {CATEGORIES.map(c => (
                            <td key={c.key} className="py-3 px-2 text-center hidden md:table-cell">
                              <span className="font-black" style={{ color: c.color }}>{r.scores[c.key]}.0</span>
                            </td>
                          ))}
                          <td className="py-3 px-2 text-center">
                            <span className="text-[15px] font-black" style={{ color: rl.color }}>{r.overall.toFixed(1)}</span>
                            {vsLast !== 0 && (
                              <span className={`ml-1 text-[9.5px] font-bold ${vsLast > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                                {vsLast > 0 ? "▲" : "▼"}{Math.abs(vsLast).toFixed(1)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: rl.bg, color: rl.color }}>
                              {rl.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </FormCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Trend chart */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4" style={{ color: B.primary }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Rating Trend</h3>
              </div>
              <div className="flex items-end gap-4">
                <MiniTrend data={trend} />
                <div>
                  <p className="text-[10px] text-slate-400">FY25 → FY26</p>
                  <p className="text-[14px] font-black mt-0.5" style={{ color: "#059669" }}>+0.7 pts</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">Consistently improving</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {MY_RATINGS.slice(0, 4).map((r, i) => {
                  const rl = ratingLabel(r.overall);
                  return (
                    <div key={r.quarter} className="flex justify-between items-center text-[11.5px]">
                      <span className="text-slate-500 font-semibold">{r.quarter}</span>
                      <span className="font-black" style={{ color: rl.color }}>★ {r.overall.toFixed(1)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Impact on career */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-4 h-4" style={{ color: B.gold }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Career Impact</h3>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Promotion eligibility",  value: "Eligible",        color: "#059669", done: true  },
                  { label: "Learning assignments",    value: "Advanced track",  color: B.primary, done: true  },
                  { label: "Talent Council review",  value: "In review",       color: "#D97706", done: false },
                  { label: "Client retention bonus", value: "Qualified",       color: "#059669", done: true  },
                ].map(c => (
                  <div key={c.label} className="flex items-center justify-between">
                    <p className="text-[12px] text-slate-600">{c.label}</p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: c.color + "15", color: c.color }}>
                      {c.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3">Related</p>
              {[
                { label: "Performance & Goals",    href: "/performance" },
                { label: "Recognition received",   href: "/recognition" },
                { label: "My Reviews",             href: "/reviews" },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2 py-2 hover:bg-white/10 rounded-lg px-1 -mx-1 transition-colors cursor-pointer group">
                    <span className="text-[12px] text-white/75 group-hover:text-white transition-colors flex-1">{l.label}</span>
                    <ArrowRight className="w-3 h-3 text-white/30 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
