import { useState } from "react";
import { Link } from "wouter";
import { BarChart3, TrendingUp, Users, Clock, Activity, Award, Download, HeartPulse, GraduationCap, Target, CheckCircle2, Star, Zap } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV } from "@/lib/download";

const MY_UTIL_TREND = [
  { month: "Nov", value: 82 }, { month: "Dec", value: 76 }, { month: "Jan", value: 88 },
  { month: "Feb", value: 92 }, { month: "Mar", value: 90 }, { month: "Apr", value: 88 },
  { month: "May", value: 91 },
];

const MY_HOURS_TREND = [
  { month: "Nov", billable: 148, total: 160 }, { month: "Dec", billable: 136, total: 160 },
  { month: "Jan", billable: 158, total: 168 }, { month: "Feb", billable: 152, total: 160 },
  { month: "Mar", billable: 162, total: 168 }, { month: "Apr", billable: 158, total: 168 },
  { month: "May", billable: 87,  total: 96  },
];

const MY_PERFORMANCE = [
  { metric: "Client CSAT",         value: "4.8/5", desc: "Last 3 client feedback sessions",  color: B.gold    },
  { metric: "Goal Completion",     value: "68%",   desc: "3 of 6 goals met YTD",             color: "#059669" },
  { metric: "Billable Efficiency", value: "91%",   desc: "vs. 85% team benchmark",           color: B.primary },
  { metric: "Learning Hours",      value: "18h",   desc: "This quarter (target: 20h)",       color: "#7C3AED" },
];

const MY_SKILLS = [
  { skill: "Performance Marketing", pct: 92, color: B.primary  },
  { skill: "GA4 / Attribution",     pct: 78, color: "#0891B2"  },
  { skill: "Brand Strategy",        pct: 65, color: "#7C3AED"  },
  { skill: "Campaign Delivery",     pct: 85, color: "#059669"  },
  { skill: "Client Engagement",     pct: 80, color: B.gold     },
];

const MY_GOALS = [
  { title: "Google Analytics 4 Certification", pct: 20,  color: B.primary,  due: "Sep 2026"   },
  { title: "Lead 2 campaign reviews",           pct: 100, color: "#059669",  due: "Completed"  },
  { title: "Mentor 2 junior marketers",         pct: 50,  color: "#7C3AED",  due: "Dec 2026"   },
  { title: "Complete POSH training",            pct: 100, color: "#059669",  due: "Completed"  },
];

export default function WorkforceAnalytics() {
  const { toast } = useToast();
  const [period, setPeriod] = useState<"M" | "Q" | "Y">("Q");

  const exportAll = () => {
    downloadCSV("My-Engagement-Analytics.csv", [
      ["Section", "Key", "Value"],
      ...MY_UTIL_TREND.map(u => ["Utilisation", u.month, u.value]),
      ...MY_PERFORMANCE.map(u => ["Performance", u.metric, u.value]),
      ...MY_SKILLS.map(u => ["Skills", u.skill, u.pct + "%"]),
    ]);
    toast({ title: "Analytics exported", description: "CSV downloaded" });
  };

  const utilMax = Math.max(...MY_UTIL_TREND.map(u => u.value));
  const hoursMax = Math.max(...MY_HOURS_TREND.map(u => u.total));

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Engagement Analytics"
        subtitle="Utilisation · Billable hours · Client satisfaction · Skills proficiency · Goals · Personal performance signals"
        image={IMGS.profile} badge={{ label: "My Dashboard" }}
        actions={
          <button onClick={exportAll}
            className="text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/30 text-white hover:bg-white/10 flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export my report
          </button>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "My Utilisation", value: "91%",    icon: Activity,     color: "#059669", sub: "This month" },
            { label: "Billable Hours", value: "87h",    icon: Clock,        color: B.primary, sub: "May 2026" },
            { label: "Client CSAT",    value: "4.8/5",  icon: Star,         color: B.gold,    sub: "Last 3 sessions" },
            { label: "Goals Met",      value: "3 / 6",  icon: Target,       color: "#7C3AED", sub: "YTD" },
          ].map(s => <StatCard key={s.label} {...s} />)}
        </div>

        <FormCard>
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            Period:
            {(["M", "Q", "Y"] as const).map(p => (
              <button key={p} onClick={() => setPeriod(p)} className="px-3 py-1 rounded-lg"
                style={period === p ? { backgroundColor: B.primary, color: "white" } : { backgroundColor: "#f1f5f9", color: "#64748b" }}>
                {p === "M" ? "Monthly" : p === "Q" ? "Quarterly" : "Yearly"}
              </button>
            ))}
            <span className="ml-auto text-slate-400">Engagement: Horizon Foods · Refreshed daily 02:00 IST</span>
          </div>
        </FormCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FormCard title="My Utilisation Trend (last 7 months)">
            <div className="flex items-end gap-2 h-48">
              {MY_UTIL_TREND.map(u => (
                <div key={u.month} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500">{u.value}%</span>
                  <div className="w-full rounded-t-lg transition-all"
                    style={{ height: `${(u.value / utilMax) * 100}%`, background: `linear-gradient(180deg, ${B.cyan}, ${B.primary})`, minHeight: 8 }} />
                  <span className="text-[10px] text-slate-400">{u.month}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-3">Billable efficiency tracking above the 85% team benchmark. Current month on pace for 91%.</p>
          </FormCard>

          <FormCard title="Billable vs. Total Hours">
            <div className="flex items-end gap-2 h-48">
              {MY_HOURS_TREND.map(u => (
                <div key={u.month} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500">{u.billable}h</span>
                  <div className="w-full flex flex-col justify-end gap-0.5" style={{ height: `${(u.total / hoursMax) * 130}px` }}>
                    <div className="w-full rounded-t-lg" style={{ height: "100%", backgroundColor: "#e2e8f0" }} />
                    <div className="w-full rounded-t-lg -mt-1" style={{ height: `${(u.billable / u.total) * 100}%`, backgroundColor: B.primary + "cc" }} />
                  </div>
                  <span className="text-[10px] text-slate-400">{u.month}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-2 text-[10px] font-semibold">
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded" style={{ backgroundColor: B.primary + "cc" }} /> Billable</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-slate-200" /> Total logged</span>
            </div>
          </FormCard>

          <FormCard title="My Performance Signals">
            <div className="grid grid-cols-2 gap-3">
              {MY_PERFORMANCE.map(e => (
                <div key={e.metric} className="rounded-xl p-3 border border-slate-100">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{e.metric}</p>
                  <p className="text-[22px] font-black mt-1" style={{ color: e.color }}>{e.value}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{e.desc}</p>
                </div>
              ))}
            </div>
          </FormCard>

          <FormCard title="My Skills Proficiency">
            <div className="space-y-4">
              {MY_SKILLS.map(s => (
                <div key={s.skill}>
                  <div className="flex justify-between text-[12px] font-semibold mb-1.5">
                    <span className="text-slate-700">{s.skill}</span>
                    <span className="font-black" style={{ color: s.color }}>{s.pct}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <FormCard title="My Goals Progress · FY26">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MY_GOALS.map(g => (
              <div key={g.title} className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all">
                <div className="flex items-start justify-between mb-3">
                  <p className="text-[13px] font-bold text-slate-800 flex-1 pr-3">{g.title}</p>
                  <span className="text-[10px] font-bold text-slate-400 shrink-0">{g.due}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1.5">
                  <div className="h-full rounded-full" style={{ width: `${g.pct}%`, backgroundColor: g.color }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{g.pct}% complete</span>
                  {g.pct === 100 && (
                    <span className="flex items-center gap-1 text-[10px] font-black" style={{ color: "#059669" }}>
                      <CheckCircle2 className="w-3 h-3" /> Done
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </FormCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link href="/learning">
            <FormCard>
              <div className="flex items-center gap-3">
                <GraduationCap className="w-6 h-6" style={{ color: B.primary }} />
                <div><p className="text-[13px] font-black text-slate-800">My Learning</p><p className="text-[11px] text-slate-500">Courses · certifications · skill tracks</p></div>
              </div>
            </FormCard>
          </Link>
          <Link href="/performance">
            <FormCard>
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6" style={{ color: "#7C3AED" }} />
                <div><p className="text-[13px] font-black text-slate-800">My Reviews</p><p className="text-[11px] text-slate-500">Performance · goals · 360 feedback</p></div>
              </div>
            </FormCard>
          </Link>
          <Link href="/org-chart">
            <FormCard>
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6" style={{ color: "#059669" }} />
                <div><p className="text-[13px] font-black text-slate-800">My People</p><p className="text-[11px] text-slate-500">Manager · HR partner · client team</p></div>
              </div>
            </FormCard>
          </Link>
        </div>
      </div>
    </div>
  );
}
