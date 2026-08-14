import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, ArrowUp, Users, UserPlus, Sparkles, Globe2, Target } from "lucide-react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { ONBOARDED, MONTHLY_KPIS } from "@/lib/clientData";

const PERF_LIFT = 18;
const HEADCOUNT_ADDED = 6;

type TPayload = { value?: number | string | (string | number)[] };
function PerfTooltip({ active, payload, label }: { active?: boolean; payload?: TPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-4 py-3 pointer-events-none">
      <div className="text-[9.5px] font-black uppercase tracking-widest text-slate-400 mb-0.5">{label}</div>
      <div className="text-[17px] font-black" style={{ color: B.violet }}>{Number(payload[0].value)} pts</div>
    </div>
  );
}

export default function ClientGrowth() {
  const eligible = ONBOARDED.filter(e => e.promotionEligible);
  const top = [...ONBOARDED].sort((a, b) => b.performance - a.performance).slice(0, 5);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="GCC Growth & Trends"
        subtitle="Expand your Virtual GCC · Talent growth velocity · Performance trajectories"
        image={IMGS.performance}
        badge={{ label: "FY27 view" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Promotion-Ready"  value={String(eligible.length)}                                                                                         icon={ArrowUp}   color={B.gold}    sub={`of ${ONBOARDED.length} on roster`} />
          <StatCard label="Performance Lift" value={`+${PERF_LIFT}`}        icon={TrendingUp} color={B.emerald} sub="pts over 12 months" />
          <StatCard label="Headcount Growth" value={`+${HEADCOUNT_ADDED}`} icon={UserPlus}  color={B.primary} sub="New FTEs added FY27" />
          <StatCard label="Talent Density"   value="L4+ 75%"                                                                                                         icon={Users}     color={B.violet}  sub="L4 and above" />
        </div>

        {/* GCC expansion CTA card */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Expand Your Virtual GCC</div>
              <div className="text-[18px] font-black mt-0.5">Your GCC is built to grow with you</div>
              <p className="text-[12px] text-white/80 mt-1.5 max-w-3xl leading-relaxed">
                Add new capability pillars, grow existing teams, open new practice areas — all within the same Rudlyn partnership.
                No new contracts, no new vendor negotiations. Just raise a role and we handle the rest.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Link href="/client/talent-requests">
                  <span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-white text-slate-900 cursor-pointer hover:bg-white/90 inline-flex items-center gap-1">
                    <UserPlus className="w-3 h-3" /> Raise a new role
                  </span>
                </Link>
                <Link href="/client/support">
                  <span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-white/10 text-white cursor-pointer hover:bg-white/20 inline-flex items-center gap-1">
                    <Target className="w-3 h-3" /> Plan with your PSM
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <SectionCard title="Top performers · last quarter">
          <div className="space-y-2.5">
            {top.map((e, i) => (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:shadow-sm transition-all">
                <div className="text-[13px] font-black w-6 text-center" style={{ color: i < 3 ? B.gold : B.primary }}>#{i + 1}</div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{e.initials}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-slate-900">{e.name}</div>
                  <div className="text-[11px] text-slate-500">{e.role} · {e.team}</div>
                </div>
                <div className="hidden md:block text-right">
                  <div className="text-[9.5px] uppercase font-bold text-slate-500">Performance</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${e.performance}%`, background: `linear-gradient(90deg, ${B.emerald}, ${B.primary})` }} />
                    </div>
                    <span className="text-[12px] font-black" style={{ color: B.emerald }}>{e.performance}</span>
                  </div>
                </div>
                <div className="hidden md:block text-right">
                  <div className="text-[9.5px] uppercase font-bold text-slate-500">Rating</div>
                  <div className="text-[13px] font-black mt-0.5" style={{ color: B.magenta }}>★ {e.rating}</div>
                </div>
                {e.promotionEligible && (
                  <span className="text-[9.5px] font-bold uppercase flex items-center gap-1 px-2 py-1 rounded-md ml-auto" style={{ backgroundColor: B.gold + "22", color: "#92400e" }}>
                    <Sparkles className="w-2.5 h-2.5" /> Eligible
                  </span>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Performance trajectory · 12-month index">
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={MONTHLY_KPIS} margin={{ top: 10, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="perfAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={B.violet} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={B.violet} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tickFormatter={(m: string) => m.split(" ")[0].slice(0, 3)} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[60, 100]} tickCount={5} />
              <Tooltip content={<PerfTooltip />} />
              <Area type="monotone" dataKey="performance" stroke={B.violet} strokeWidth={2.5} fill="url(#perfAreaGrad)" dot={false} activeDot={{ r: 4, fill: B.violet, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
    </div>
  );
}
