import { useMemo, useState } from "react";
import {
  GraduationCap, Award, Clock, DollarSign, CheckCircle2, PlayCircle,
  CalendarClock, Sparkles, Filter
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { DEVELOPMENT_PROGRAMS, ONBOARDED, fmtUSD, fmtUSDK } from "@/lib/clientData";
import type { DevStatus } from "@/lib/clientData";

const STATUS_META: Record<DevStatus, { label: string; bg: string; fg: string; icon: typeof CheckCircle2 }> = {
  "in-progress": { label: "In progress", bg: "#dbeafe", fg: "#1d4ed8", icon: PlayCircle },
  scheduled:     { label: "Scheduled",   bg: "#fef3c7", fg: "#a16207", icon: CalendarClock },
  completed:     { label: "Completed",   bg: "#d1fae5", fg: "#065f46", icon: CheckCircle2 },
};

const CAT_COLOR: Record<string, string> = {
  "Platform Cert": B.primary,
  "AI/ML":         B.violet,
  Leadership:      B.gold,
  Domain:          B.magenta,
};

export default function ClientDevelopment() {
  const [filter, setFilter] = useState<"all" | DevStatus>("all");
  const visible = filter === "all" ? DEVELOPMENT_PROGRAMS : DEVELOPMENT_PROGRAMS.filter(d => d.status === filter);

  const totalHours     = DEVELOPMENT_PROGRAMS.reduce((s, d) => s + d.hours, 0);
  const completedHours = DEVELOPMENT_PROGRAMS.filter(d => d.status === "completed").reduce((s, d) => s + d.hours, 0);
  const totalSpend     = DEVELOPMENT_PROGRAMS.reduce((s, d) => s + d.cost, 0);
  const inProgress     = DEVELOPMENT_PROGRAMS.filter(d => d.status === "in-progress").length;
  const certCount      = ONBOARDED.reduce((s, e) => s + e.certs.length, 0);

  const perEmp = useMemo(() => {
    const m = new Map<string, { name: string; initials: string; hours: number; programs: number }>();
    DEVELOPMENT_PROGRAMS.forEach(d => {
      const cur = m.get(d.empId) ?? { name: d.empName, initials: d.empInitials, hours: 0, programs: 0 };
      cur.hours += d.hours;
      cur.programs += 1;
      m.set(d.empId, cur);
    });
    return Array.from(m.values()).sort((a, b) => b.hours - a.hours);
  }, []);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Continuous Talent Development"
        subtitle="Platform certifications · AI fluency · Leadership tracks · 40 L&D hrs per FTE per quarter"
        image={IMGS.learning}
        badge={{ label: `${inProgress} programs in progress` }}
        variant="intelligence"
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Programs Live"        value={String(DEVELOPMENT_PROGRAMS.length)} icon={GraduationCap} color={B.primary} sub={`${inProgress} in progress`} />
          <StatCard label="L&D Hours · YTD"      value={`${totalHours} hrs`}                 icon={Clock}         color={B.violet}  sub={`${completedHours} hrs already delivered`} />
          <StatCard label="Active Certifications" value={String(certCount)}                   icon={Award}         color={B.gold}    sub="Across your 8-FTE team" />
          <StatCard label="Investment · YTD"     value={fmtUSDK(totalSpend)}                  icon={DollarSign}    color={B.emerald} sub="Funded by Rudlyn L&D pool" />
        </div>

        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.charcoal} 0%, ${B.dk} 40%, ${B.violet} 100%)` }}>
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/65">Rudlyn philosophy</div>
              <div className="text-[16px] font-black mt-0.5">Your team gets sharper every quarter.</div>
              <p className="text-[12px] text-white/80 mt-1.5 max-w-3xl leading-relaxed">
                The MarTech landscape shifts every quarter. Rudlyn proactively upskills your team on the latest platforms,
                AI integrations, and methodologies. Internal Rudlyn Academy programmes are at no cost; platform certifications
                are billed transparently to your L&amp;D pool — so your engagement compounds in capability without surprise cost.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { k: "all",                       label: `All (${DEVELOPMENT_PROGRAMS.length})` },
            { k: "in-progress" as DevStatus,  label: `In progress (${DEVELOPMENT_PROGRAMS.filter(d => d.status === "in-progress").length})` },
            { k: "scheduled"   as DevStatus,  label: `Scheduled (${DEVELOPMENT_PROGRAMS.filter(d => d.status === "scheduled").length})` },
            { k: "completed"   as DevStatus,  label: `Completed (${DEVELOPMENT_PROGRAMS.filter(d => d.status === "completed").length})` },
          ].map(f => (
            <button key={f.k} onClick={() => setFilter(f.k as typeof filter)}
              className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition-all ${
                filter === f.k ? "text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              style={filter === f.k ? { backgroundColor: B.primary } : {}}>
              <Filter className="w-3 h-3 inline mr-1" />{f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <SectionCard title="Programs">
              <div className="space-y-3">
                {visible.map(d => {
                  const meta = STATUS_META[d.status];
                  const Ico = meta.icon;
                  const catColor = CAT_COLOR[d.category] ?? B.primary;
                  return (
                    <div key={d.id} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-white">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{d.empInitials}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[13px] font-black text-slate-900">{d.program}</span>
                            <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded" style={{ backgroundColor: catColor + "18", color: catColor }}>{d.category}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {d.empName} · <span className="font-semibold text-slate-700">{d.vendor}</span>
                          </div>
                        </div>
                        <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1"
                          style={{ backgroundColor: meta.bg, color: meta.fg }}>
                          <Ico className="w-2.5 h-2.5" />{meta.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                          <div className="text-[9px] uppercase font-bold text-slate-500">Hours</div>
                          <div className="text-[12.5px] font-black text-slate-900 mt-0.5">{d.hours} hrs</div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase font-bold text-slate-500">Investment</div>
                          <div className="text-[12.5px] font-black text-slate-900 mt-0.5">{d.cost === 0 ? "Free · Rudlyn Academy" : fmtUSD(d.cost)}</div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase font-bold text-slate-500">Timeline</div>
                          <div className="text-[11.5px] font-bold text-slate-700 mt-0.5">{d.startedOn} → {d.expectedCompletion}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9.5px] uppercase font-bold text-slate-500">Progress</span>
                        <span className="text-[11px] font-bold" style={{ color: catColor }}>{d.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${d.progress}%`, background: `linear-gradient(90deg, ${catColor}, ${B.emerald})` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>

          <SectionCard title="L&D hours · per FTE">
            <div className="space-y-2.5">
              {perEmp.map((e, i) => (
                <div key={e.name} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50">
                  <div className="text-[11px] font-black text-slate-400 w-4 text-center">{i + 1}</div>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10.5px] font-bold text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.violet})` }}>{e.initials}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-bold text-slate-900 truncate">{e.name}</div>
                    <div className="text-[10.5px] text-slate-500">{e.programs} program{e.programs === 1 ? "" : "s"}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[12.5px] font-black text-slate-900">{e.hours}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-500">hrs</div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
