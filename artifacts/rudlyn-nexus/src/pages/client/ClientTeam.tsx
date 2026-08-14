import { useState } from "react";
import { Users, UserCheck, Star, TrendingUp, Filter, Mail, MapPin, Award, ArrowUp, Globe2, ShieldCheck } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { ONBOARDED, TEAMS, fmtUSD, fmtUSDK } from "@/lib/clientData";

export default function ClientTeam() {
  const [team, setTeam] = useState<string>("All");
  const filtered = team === "All" ? ONBOARDED : ONBOARDED.filter(e => e.team === team);
  const totalMonthly = ONBOARDED.reduce((s, e) => s + e.monthlyBill, 0);
  const avgUtil = Math.round(ONBOARDED.reduce((s, e) => s + e.utilization, 0) / ONBOARDED.length);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Your GCC Team · India"
        subtitle="Virtual Global Capability Centre · Rudlyn-employed, brand-embedded, India-delivered"
        image={IMGS.orgchart}
        badge={{ label: `${ONBOARDED.length} on roster` }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active GCC Talent"  value={String(ONBOARDED.filter(e => e.status === "active").length)} icon={UserCheck} color={B.emerald} sub={`${ONBOARDED.filter(e => e.status === "on-leave").length} on leave`} />
          <StatCard label="Avg Utilization"    value={`${avgUtil}%`}       icon={TrendingUp} color={B.primary} sub="Across all FTEs" />
          <StatCard label="Monthly GCC Spend"  value={fmtUSDK(totalMonthly)} icon={Users}    color={B.gold}    sub="Monthly cost · USD" />
          <StatCard label="Avg Rating"         value={`★ ${(ONBOARDED.reduce((s, e) => s + e.rating, 0) / ONBOARDED.length).toFixed(1)}`} icon={Star} color={B.magenta} sub="Last quarter" />
        </div>

        {/* Virtual GCC identity strip */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Your Virtual GCC · Powered by Rudlyn</div>
              <div className="text-[18px] font-black mt-0.5">This is your team. Rudlyn is their employer.</div>
              <p className="text-[12px] text-white/80 mt-1.5 max-w-3xl leading-relaxed">
                Every person on this roster works exclusively for your brand — delivering technical excellence, building your capability and driving outcomes.
                Rudlyn handles payroll, global compliance, career growth and retention so you never have to. <span className="text-white font-bold">No Indian entity. No HR overhead. Full control.</span>
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  { icon: ShieldCheck, text: "Global Employer Partner" },
                  { icon: Users,       text: "100% brand-exclusive" },
                  { icon: TrendingUp,  text: "Rudlyn handles growth" },
                  { icon: Star,        text: "Retention by design" },
                ].map(p => (
                  <span key={p.text} className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white">
                    <p.icon className="w-3 h-3" />{p.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Team filter chips */}
        <SectionCard title="Your GCC teams · India">
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => setTeam("All")}
              className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition-all ${team === "All" ? "text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              style={team === "All" ? { backgroundColor: B.primary } : {}}>
              <Filter className="w-3 h-3 inline mr-1" />All ({ONBOARDED.length})
            </button>
            {TEAMS.map(t => (
              <button key={t.name} onClick={() => setTeam(t.name)}
                className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition-all ${team === t.name ? "text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                style={team === t.name ? { backgroundColor: t.color } : {}}>
                {t.name} ({t.count})
              </button>
            ))}
          </div>

          {/* Roster grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(e => (
              <div key={e.id} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-white">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[14px] font-bold text-white shrink-0 shadow-md"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{e.initials}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-black text-slate-900 truncate">{e.name}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: B.gold + "22", color: "#92400e" }}>{e.level}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{e.role}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">{e.id}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: e.status === "active" ? "#d1fae5" : e.status === "on-leave" ? "#fef3c7" : "#fee2e2",
                               color: e.status === "active" ? "#065f46" : e.status === "on-leave" ? "#92400e" : "#991b1b" }}>
                      {e.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center mb-3">
                  <div className="p-2 rounded-lg bg-slate-50">
                    <div className="text-[9px] uppercase font-bold text-slate-500">Util</div>
                    <div className="text-[12.5px] font-black mt-0.5" style={{ color: B.primary }}>{e.utilization}%</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50">
                    <div className="text-[9px] uppercase font-bold text-slate-500">Perf</div>
                    <div className="text-[12.5px] font-black mt-0.5" style={{ color: B.emerald }}>{e.performance}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50">
                    <div className="text-[9px] uppercase font-bold text-slate-500">Rating</div>
                    <div className="text-[12.5px] font-black mt-0.5" style={{ color: B.magenta }}>★ {e.rating}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10.5px] text-slate-500 mb-2">
                  <MapPin className="w-3 h-3" />{e.location} · <span className="font-semibold text-slate-700">{e.tenureMonths}m tenure</span>
                </div>
                <div className="flex items-center gap-2 text-[10.5px] text-slate-500 mb-3">
                  <Mail className="w-3 h-3" />{e.email}
                </div>

                {/* Platform certifications */}
                <div className="mb-3">
                  <div className="text-[9px] uppercase font-bold text-slate-500 mb-1.5 flex items-center gap-1">
                    <Award className="w-2.5 h-2.5" />Platform certifications
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {e.certs.slice(0, 4).map(c => (
                      <span key={c} className="text-[9.5px] font-bold px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: B.primary + "10", color: B.primary }}>{c}</span>
                    ))}
                    {e.certs.length > 4 && (
                      <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded text-slate-500 bg-slate-100">
                        +{e.certs.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                {/* Compliance status pill */}
                <div className="flex items-center gap-1.5 text-[10px] mb-2">
                  <span className="font-bold uppercase text-slate-500">Status:</span>
                  <span className="font-bold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: e.eorStatus === "compliant" ? "#d1fae5" : e.eorStatus === "renewal-due" ? "#fef3c7" : "#fee2e2",
                      color:           e.eorStatus === "compliant" ? "#065f46" : e.eorStatus === "renewal-due" ? "#92400e" : "#991b1b",
                    }}>
                    {e.eorStatus === "compliant" ? "Active · Compliant" : e.eorStatus === "renewal-due" ? "Renewal due" : "Action needed"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-[9.5px] uppercase font-bold text-slate-500">Monthly seat cost</div>
                    <div className="text-[13px] font-black text-slate-900">{fmtUSD(e.monthlyBill)}</div>
                  </div>
                  {e.promotionEligible && (
                    <span className="text-[9.5px] font-bold uppercase flex items-center gap-1 px-2 py-1 rounded-md" style={{ backgroundColor: B.gold + "22", color: "#92400e" }}>
                      <ArrowUp className="w-2.5 h-2.5" /> Promo eligible
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
