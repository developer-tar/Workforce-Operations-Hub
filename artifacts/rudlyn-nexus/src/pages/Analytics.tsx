import { useMemo, useState } from "react";
import { Link } from "wouter";
import { BarChart3, TrendingUp, TrendingDown, Activity, IndianRupee, Users, MousePointerClick, Target, Download, RefreshCw } from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV } from "@/lib/download";

const KPIS = [
  { label: "Marketing-Sourced Revenue", value: "₹64.2 Cr", change: 18.4, target: "₹70 Cr", icon: IndianRupee, color: "#059669" },
  { label: "Pipeline Generated",        value: "₹128 Cr",  change: 12.1, target: "₹140 Cr", icon: TrendingUp,  color: B.primary },
  { label: "MQLs",                      value: "18,420",   change: 7.8,  target: "20,000", icon: Users,       color: "#7C3AED" },
  { label: "MQL → SQL %",               value: "32%",      change: -2.1, target: "35%",    icon: Activity,    color: "#D97706" },
  { label: "Avg CAC",                   value: "₹1,840",   change: -8.4, target: "₹2,000", icon: Target,      color: B.gold },
  { label: "CTR (Blended)",             value: "2.41%",    change: 0.9,  target: "2.5%",   icon: MousePointerClick, color: "#0891B2" },
];

const TREND = [
  { week: "W14", revenue: 38, mqls: 2400, spend: 14 },
  { week: "W15", revenue: 41, mqls: 2880, spend: 16 },
  { week: "W16", revenue: 45, mqls: 3120, spend: 17 },
  { week: "W17", revenue: 52, mqls: 3640, spend: 18 },
  { week: "W18", revenue: 58, mqls: 4100, spend: 19 },
  { week: "W19", revenue: 64, mqls: 4280, spend: 20 },
];

const BRANDS = [
  { name: "HDFC Life",   sourced: 24.4, share: 38, trend: "up" as const },
  { name: "Tanishq",     sourced: 18.2, share: 28, trend: "up" as const },
  { name: "Voltas",      sourced:  9.1, share: 14, trend: "down" as const },
  { name: "Myntra",      sourced:  6.8, share: 11, trend: "up" as const },
  { name: "BookMyShow",  sourced:  3.4, share:  5, trend: "down" as const },
  { name: "MX Player",   sourced:  2.3, share:  4, trend: "up" as const },
];

export default function Analytics() {
  const { toast } = useToast();
  const [range, setRange] = useState("90");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); toast({ title: "Pulse refreshed", description: "Last sync · just now" }); }, 1100);
  };

  const max = useMemo(() => Math.max(...TREND.map(t => t.revenue)), []);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Analytics Pulse" subtitle="Marketing performance dashboard — Revenue · Pipeline · MQLs · Efficiency · Channel mix"
        image={IMGS.dashboard} variant="executive" badge={{ label: "Executive · Real-time", color: B.cyan }}
        actions={
          <div className="flex items-center gap-2">
            <select value={range} onChange={e => setRange(e.target.value)} className="text-[11px] font-bold px-3 py-2 rounded-xl bg-white/10 border border-white/30 text-white">
              {["7","30","90","365"].map(d => <option key={d} value={d} className="text-slate-800">Last {d} days</option>)}
            </select>
            <button onClick={refresh} disabled={refreshing} className="text-[11px] font-bold px-3 py-2 rounded-xl border border-white/30 text-white hover:bg-white/10 flex items-center gap-1.5"><RefreshCw className={"w-3 h-3" + (refreshing ? " animate-spin" : "")} /> Refresh</button>
            <button onClick={() => { downloadCSV("Rudlyn-Marketing-Analytics-" + new Date().toISOString().slice(0,10) + ".csv", [["KPI","Value","Change %","Target"], ...KPIS.map(k => [k.label, k.value, k.change, k.target])]); toast({ title: "Snapshot exported", description: "CSV downloaded · also delivered to arjun.patra@rudlyn.com" }); }} className="text-[11px] font-bold px-3 py-2 rounded-xl bg-white text-slate-800 hover:bg-slate-100 flex items-center gap-1.5"><Download className="w-3 h-3" /> Export</button>
          </div>
        } />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {KPIS.map(k => {
            const positive = k.change > 0;
            const Icon = k.icon;
            return (
              <div key={k.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-start justify-between"><Icon className="w-4 h-4" style={{ color: k.color }} /><span className="text-[10px] font-bold flex items-center gap-0.5" style={{ color: positive ? "#059669" : "#dc2626" }}>{positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />} {Math.abs(k.change)}%</span></div>
                <p className="text-[18px] font-black text-slate-800 mt-2">{k.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">{k.label}</p>
                <p className="text-[10px] text-slate-400 mt-1">Target: {k.target}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <FormCard title="Marketing-sourced revenue · weekly (₹ Cr)">
            <div className="flex items-end gap-2 h-44 mt-2">
              {TREND.map(t => (
                <div key={t.week} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-[10px] font-bold text-slate-700">{t.revenue}</p>
                  <div className="w-full rounded-t-md transition-all hover:opacity-80" style={{ height: (t.revenue / max) * 130 + "px", background: `linear-gradient(180deg, ${B.cyan}, ${B.primary})` }} />
                  <p className="text-[10px] text-slate-400 font-mono">{t.week}</p>
                </div>
              ))}
            </div>
          </FormCard>
          <FormCard title="MQLs · weekly">
            <div className="flex items-end gap-2 h-44 mt-2">
              {TREND.map(t => (
                <div key={t.week} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-[10px] font-bold text-slate-700">{(t.mqls/1000).toFixed(1)}k</p>
                  <div className="w-full rounded-t-md" style={{ height: (t.mqls / 4500) * 130 + "px", background: `linear-gradient(180deg, ${B.violet}, ${B.magenta})` }} />
                  <p className="text-[10px] text-slate-400 font-mono">{t.week}</p>
                </div>
              ))}
            </div>
          </FormCard>
          <FormCard title="Spend · weekly (₹ Cr)">
            <div className="flex items-end gap-2 h-44 mt-2">
              {TREND.map(t => (
                <div key={t.week} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-[10px] font-bold text-slate-700">{t.spend}</p>
                  <div className="w-full rounded-t-md" style={{ height: (t.spend / 25) * 130 + "px", background: `linear-gradient(180deg, ${B.gold}, #d97706)` }} />
                  <p className="text-[10px] text-slate-400 font-mono">{t.week}</p>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <FormCard title="Brand contribution · last 90 days">
              <div className="space-y-3">
                {BRANDS.map(b => (
                  <div key={b.name}>
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="font-bold text-slate-700">{b.name}</span>
                      <span className="text-slate-500">₹{b.sourced.toFixed(1)} Cr · {b.share}% share {b.trend === "up" ? <TrendingUp className="inline w-3 h-3 text-emerald-600" /> : <TrendingDown className="inline w-3 h-3 text-rose-500" />}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full" style={{ width: b.share * 2.5 + "%", background: `linear-gradient(90deg, ${B.primary}, ${B.violet})` }} /></div>
                  </div>
                ))}
              </div>
            </FormCard>
          </div>
          <FormCard title="Drill into">
            <div className="space-y-1 text-[12px]">
              <Link href="/campaigns" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Campaign performance</Link>
              <Link href="/audiences" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Audience reach</Link>
              <Link href="/journeys" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Journey conversions</Link>
              <Link href="/attribution" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Attribution model</Link>
              <Link href="/martech-stack" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Stack health</Link>
            </div>
          </FormCard>
        </div>
      </div>
    </div>
  );
}
