import { useState } from "react";
import { Link } from "wouter";
import { getGoals } from "@/lib/goalStore";
import { fmtDate } from "@/lib/dateUtils";
import { useToast } from "@/hooks/use-toast";
import { Target, Plus, TrendingUp, Star, Award, Calendar, CheckCircle2, Clock, MessageSquare, ThumbsUp, Zap, Users, BarChart3 } from "lucide-react";
import PageBanner, { StatCard, SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";

const RADAR_DATA = [
  { label: "Delivery",    value: 85 },
  { label: "Innovation",  value: 72 },
  { label: "Leadership",  value: 68 },
  { label: "Teamwork",    value: 90 },
  { label: "Learning",    value: 78 },
  { label: "Client Mgmt", value: 74 },
];

function SkillRadar({ data }: { data: typeof RADAR_DATA }) {
  const cx = 100; const cy = 100; const r = 75;
  const n = data.length;
  const pts = data.map((d, i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    const rv = (d.value / 100) * r;
    return { x: cx + rv * Math.cos(angle), y: cy + rv * Math.sin(angle) };
  });
  const ptsStr = pts.map(p => `${p.x},${p.y}`).join(" ");
  const gridPts = (scale: number) => data.map((_, i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    const rv = scale * r;
    return `${cx + rv * Math.cos(angle)},${cy + rv * Math.sin(angle)}`;
  }).join(" ");

  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {[0.25,0.5,0.75,1].map(s => (
        <polygon key={s} points={gridPts(s)} fill="none" stroke="#E2E8F0" strokeWidth="1" />
      ))}
      {data.map((_, i) => {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        return <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(angle)} y2={cy + r * Math.sin(angle)} stroke="#E2E8F0" strokeWidth="1" />;
      })}
      <polygon points={ptsStr} fill={B.primary + "30"} stroke={B.primary} strokeWidth="2" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3" fill={B.primary} />)}
      {data.map((d, i) => {
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
        const lx = cx + (r + 18) * Math.cos(angle);
        const ly = cy + (r + 18) * Math.sin(angle);
        return (
          <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="#64748B" fontWeight="600">
            {d.label}
          </text>
        );
      })}
    </svg>
  );
}

const FEEDBACK_360 = [
  { from: "Priya Menon",   role: "Peer",      msg: "Arjun consistently goes above and beyond during sprint crunches. Reliable and sharp technically.", rating: 5 },
  { from: "Marcus Torres", role: "Manager",   msg: "Strong technical acumen. Work on executive communication — this will accelerate your path to Staff Engineer.", rating: 4 },
  { from: "Elena R",       role: "Peer",      msg: "Great collaborator. Always willing to review code and mentor juniors. Valuable team member.", rating: 5 },
  { from: "Client POC",    role: "Client",    msg: "Professional, responsive, and solution-oriented. A pleasure to work with on the platform migration.", rating: 5 },
];

const PROMOTION_CRITERIA = [
  { label: "Technical Mastery",    done: true  },
  { label: "Leadership Behaviors", done: true  },
  { label: "Client Impact",        done: true  },
  { label: "Certification Path",   done: false },
  { label: "Tenure (24 months)",   done: true  },
  { label: "Manager Nomination",   done: false },
];

const HISTORY_RATINGS = [
  { cycle: "H2 FY23", rating: 3.8 },
  { cycle: "H1 FY24", rating: 4.0 },
  { cycle: "H2 FY24", rating: 4.2 },
  { cycle: "H1 FY25", rating: 4.5 },
];

export default function Performance() {
  const [goals] = useState(() => getGoals("RUD-2024-0847"));
  const { toast } = useToast();

  const completed = goals.filter(g => g.completionPercent === 100).length;
  const onTrack = goals.filter(g => g.status === "On Track").length;
  const atRisk = goals.filter(g => g.status !== "On Track" && g.completionPercent < 100).length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Performance & Goals"
        subtitle="Objectives · 360 Feedback · Skill Radar · Promotion tracker · Career growth"
        image={IMGS.performance}
        badge={{ label: "Growth & Talent" }}
        actions={<Link href="/performance/goals/new"><PrimaryBtn icon={Plus}>New Goal</PrimaryBtn></Link>}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Hero review banner */}
        <div className="rounded-2xl p-6 text-white relative overflow-hidden shadow-xl"
          style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full border-[28px] border-white/5" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1">Current Cycle</p>
              <h2 className="text-[20px] font-black text-white mb-1">H1 FY27 — Calibration Active</h2>
              <p className="text-[13px] text-white/55">Next formal review: <span className="text-white font-semibold">September 30, 2026</span></p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Goals Completed</p>
              <p className="text-[32px] font-black text-white">{completed}<span className="text-[18px] text-white/40"> / {goals.length}</span></p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Promotion Status</p>
              <p className="text-[15px] font-black px-3 py-1 rounded-xl inline-block" style={{ background: B.gold + "30", color: B.gold }}>
                Eligible FY27
              </p>
              <p className="text-[10px] text-white/40 mt-1">4/6 criteria met</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Goals Completed" value={completed} icon={CheckCircle2} color="#059669" />
          <StatCard label="On Track" value={onTrack} icon={TrendingUp} color={B.primary} />
          <StatCard label="Needs Attention" value={atRisk} icon={Clock} color="#D97706" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Goals */}
            <SectionCard title="FY27 Objectives & Key Results" icon={Target}>
              <div className="divide-y divide-slate-50">
                {goals.map((goal, i) => {
                  const catColors = [B.primary, "#7C3AED", "#059669", "#0891B2", "#D97706"];
                  const col = catColors[i % catColors.length];
                  return (
                    <div key={goal.id} className="px-5 py-5 hover:bg-slate-50/60 transition-colors group">
                      <div className="flex items-start gap-4">
                        <div className="relative w-12 h-12 shrink-0">
                          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                            <circle cx="22" cy="22" r="18" fill="none" stroke={col} strokeWidth="4"
                              strokeDasharray={`${(goal.completionPercent / 100) * 113} 113`} strokeLinecap="round" />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black" style={{ color: col }}>{goal.completionPercent}%</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-1">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                                  style={{ backgroundColor: col + "12", color: col, borderColor: col + "30" }}>{goal.category}</span>
                                {goal.weight > 0 && <span className="text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full">Weight: {goal.weight}%</span>}
                              </div>
                              <h3 className="text-[14px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{goal.title}</h3>
                            </div>
                            <StatusPill status={goal.status} />
                          </div>
                          <p className="text-[12px] text-slate-500 line-clamp-2 mb-2">{goal.description}</p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> Deadline: {fmtDate(goal.deadline, "MMM yyyy")}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            {/* 360 Feedback */}
            <SectionCard title="360° Feedback" icon={MessageSquare} iconColor="#7C3AED">
              <div className="p-5 space-y-3">
                {FEEDBACK_360.map(fb => (
                  <div key={fb.from} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-[#7C3AED]/20 hover:bg-purple-50/30 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                          {fb.from[0]}
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-slate-800">{fb.from}</p>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-600">{fb.role}</span>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < fb.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-[12px] text-slate-600 leading-relaxed italic">"{fb.msg}"</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Rating history */}
            <SectionCard title="Rating History" icon={BarChart3}>
              <div className="p-5">
                <div className="flex items-end gap-4 h-24 mb-3">
                  {HISTORY_RATINGS.map(h => (
                    <div key={h.cycle} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-[11px] font-black" style={{ color: B.primary }}>{h.rating}</span>
                      <div className="w-full rounded-t-xl" style={{ height: `${(h.rating / 5) * 72}px`, background: `linear-gradient(to top, ${B.primary}, ${B.cyan})`, borderRadius: "8px 8px 0 0" }} />
                    </div>
                  ))}
                </div>
                <div className="flex gap-4">
                  {HISTORY_RATINGS.map(h => (
                    <div key={h.cycle} className="flex-1 text-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">{h.cycle}</p>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Skill radar */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Skill Profile</span>
              </div>
              <div className="flex justify-center mb-3">
                <SkillRadar data={RADAR_DATA} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {RADAR_DATA.map(d => (
                  <div key={d.label} className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${d.value}%`, backgroundColor: B.primary }} />
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 w-16 text-right">{d.label} {d.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Promotion tracker */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Promotion Readiness</span>
              </div>
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-24 h-24">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
                    <circle cx="44" cy="44" r="36" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                    <circle cx="44" cy="44" r="36" fill="none" stroke={B.gold} strokeWidth="8"
                      strokeDasharray={`${(4/6) * 226} 226`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[20px] font-black" style={{ color: B.gold }}>4/6</span>
                    <span className="text-[9px] font-bold text-slate-400">criteria</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {PROMOTION_CRITERIA.map(c => (
                  <div key={c.label} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${c.done ? "bg-emerald-500" : "bg-slate-200"}`}>
                      {c.done && <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>}
                    </div>
                    <span className={`text-[12px] font-semibold ${c.done ? "text-emerald-700" : "text-slate-400 line-through"}`}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recognition received */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <ThumbsUp className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Recognition</span>
              </div>
              <div className="space-y-3">
                {[
                  { badge: "🏆 Delivery Hero",   from: "Marcus Torres",   month: "April 2025" },
                  { badge: "⭐ 100 NPS Champion", from: "Client: Horizon Foods", month: "March 2025" },
                  { badge: "🚀 Innovation Star",  from: "Priya Menon",     month: "Feb 2025" },
                ].map(r => (
                  <div key={r.badge} className="flex items-center gap-3 p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                    <span className="text-[20px]">{r.badge.split(" ")[0]}</span>
                    <div>
                      <p className="text-[12px] font-bold text-slate-800">{r.badge.split(" ").slice(1).join(" ")}</p>
                      <p className="text-[10px] text-slate-400">{r.from} · {r.month}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
