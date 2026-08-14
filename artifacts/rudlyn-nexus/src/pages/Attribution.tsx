import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Target, TrendingUp, IndianRupee, Activity, GitBranch, Info } from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { triggerDownload } from "@/lib/download";

type Channel = { name: string; spend: number; revenue: number; conversions: number; firstTouch: number; lastTouch: number; linear: number; dataDriven: number; mmm: number };

const CHANNELS: Channel[] = [
  { name: "Paid Search",   spend: 41800000, revenue: 268000000, conversions: 41200, firstTouch: 18, lastTouch: 32, linear: 24, dataDriven: 28, mmm: 22 },
  { name: "Paid Social",   spend: 28400000, revenue: 142000000, conversions: 22100, firstTouch: 28, lastTouch: 14, linear: 21, dataDriven: 19, mmm: 23 },
  { name: "Display + CTV", spend: 18100000, revenue:  56000000, conversions:  9100, firstTouch: 22, lastTouch:  9, linear: 15, dataDriven: 12, mmm: 14 },
  { name: "Email / CRM",   spend:  6200000, revenue:  98000000, conversions: 18400, firstTouch:  6, lastTouch: 21, linear: 14, dataDriven: 16, mmm: 12 },
  { name: "Organic Search",spend:        0, revenue:  84000000, conversions: 14800, firstTouch: 14, lastTouch: 12, linear: 13, dataDriven: 15, mmm: 17 },
  { name: "Direct",        spend:        0, revenue:  68000000, conversions: 12100, firstTouch:  8, lastTouch:  9, linear:  9, dataDriven: 6,  mmm:  9 },
  { name: "Affiliates",    spend:  3400000, revenue:  21000000, conversions:  3200, firstTouch:  4, lastTouch:  3, linear:  4, dataDriven: 4,  mmm:  3 },
];

const MODELS = [
  { id: "lastTouch",  label: "Last-Touch",  desc: "100% credit to last touchpoint before conversion" },
  { id: "firstTouch", label: "First-Touch", desc: "100% credit to first known touchpoint" },
  { id: "linear",     label: "Linear",      desc: "Equal credit across every touchpoint" },
  { id: "dataDriven", label: "Data-Driven", desc: "ML-derived weights from cohort uplift (90d window)" },
  { id: "mmm",        label: "MMM",          desc: "Marketing Mix Modeling — incremental incl. brand & macro" },
] as const;

type ModelId = typeof MODELS[number]["id"];
const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const fmtINR = (n: number) => "₹" + fmt(n);

export default function Attribution() {
  const { toast } = useToast();
  const [model, setModel] = useState<ModelId>("dataDriven");
  const [window, setWindow] = useState("30");

  const totals = useMemo(() => CHANNELS.reduce((a, c) => ({ spend: a.spend + c.spend, revenue: a.revenue + c.revenue, conv: a.conv + c.conversions }), { spend: 0, revenue: 0, conv: 0 }), []);
  const blendedRoas = (totals.revenue / Math.max(1, totals.spend)).toFixed(2);
  const ranked = useMemo(() => [...CHANNELS].sort((a, b) => b[model] - a[model]), [model]);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Attribution & ROI" subtitle="Compare attribution models — Last-Touch · First-Touch · Linear · Data-Driven · MMM"
        image={IMGS.attribution} variant="intelligence" badge={{ label: "Measurement · Finance-grade", color: B.gold }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Marketing Spend" value={fmtINR(totals.spend)}  icon={IndianRupee} color={B.primary} sub={"Last " + window + " days"} />
          <StatCard label="Attributed Revenue" value={fmtINR(totals.revenue)} icon={TrendingUp} color="#059669"  sub="Across channels" />
          <StatCard label="Blended ROAS"    value={blendedRoas + "x"}      icon={Target}      color={B.gold}    sub="Spend-weighted" />
          <StatCard label="Conversions"     value={fmt(totals.conv)}       icon={Activity}    color="#7C3AED"  sub="De-duplicated" />
        </div>

        <FormCard title="Attribution model">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {MODELS.map(m => (
              <button key={m.id} onClick={() => { setModel(m.id); toast({ title: "Model: " + m.label, description: m.desc }); }} className="text-[12px] font-bold px-4 py-2 rounded-xl border-2 transition-all" style={model === m.id ? { background: B.primary + "12", borderColor: B.primary, color: B.primary } : { borderColor: "#e2e8f0", color: "#475569" }}>{m.label}</button>
            ))}
            <div className="ml-auto flex items-center gap-2 text-[12px]">
              <span className="text-slate-500 font-bold">Window:</span>
              <select value={window} onChange={e => setWindow(e.target.value)} className="px-3 py-1.5 text-[12px] border border-slate-200 rounded-xl bg-white font-bold text-slate-700">
                {["7","30","90","365"].map(w => <option key={w} value={w}>{w} days</option>)}
              </select>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 flex items-start gap-2 mb-4">
            <Info className="w-4 h-4 mt-0.5 shrink-0" style={{ color: B.primary }} />
            <p className="text-[12px] text-slate-600">{MODELS.find(m => m.id === model)?.desc}. Numbers refresh nightly from BigQuery, MMM updated quarterly with finance.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-4">Channel</th>
                  <th className="py-2 pr-4 text-right">Spend</th>
                  <th className="py-2 pr-4 text-right">Revenue</th>
                  <th className="py-2 pr-4 text-right">ROAS</th>
                  <th className="py-2 pr-4 text-right">Conversions</th>
                  <th className="py-2 pl-4">Credit ({MODELS.find(m=>m.id===model)?.label}) %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {ranked.map(c => {
                  const pct = c[model];
                  const roas = c.spend ? c.revenue / c.spend : 0;
                  return (
                    <tr key={c.name} className="hover:bg-slate-50/60">
                      <td className="py-2.5 pr-4 font-black text-slate-800">{c.name}</td>
                      <td className="py-2.5 pr-4 text-right font-bold text-slate-700">{c.spend ? fmtINR(c.spend) : "—"}</td>
                      <td className="py-2.5 pr-4 text-right font-bold text-slate-700">{fmtINR(c.revenue)}</td>
                      <td className="py-2.5 pr-4 text-right font-bold" style={{ color: roas >= 5 ? "#059669" : roas >= 2 ? "#D97706" : roas > 0 ? "#dc2626" : "#94a3b8" }}>{roas ? roas.toFixed(2) + "x" : "—"}</td>
                      <td className="py-2.5 pr-4 text-right font-bold text-slate-700">{fmt(c.conversions)}</td>
                      <td className="py-2.5 pl-4 min-w-[200px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full" style={{ width: pct + "%", background: `linear-gradient(90deg, ${B.primary}, ${B.violet})` }} /></div>
                          <span className="font-bold text-slate-700 w-10 text-right">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </FormCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormCard title="Methodology">
            <ul className="text-[12px] text-slate-600 space-y-1.5">
              <li>📐 Touchpoints unified via CDP user_id stitching</li>
              <li>🧪 90-day attribution lookback for digital, 12-month for MMM</li>
              <li>🛡️ DPDP-safe — no PII leaves the warehouse</li>
              <li>🔁 Reconciled with Finance MoM</li>
            </ul>
          </FormCard>
          <FormCard title="Quick links">
            <div className="space-y-1 text-[12px]">
              <Link href="/campaigns" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Campaign performance</Link>
              <Link href="/journeys" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Journey conversions</Link>
              <Link href="/analytics" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ Analytics Pulse</Link>
              <Link href="/martech-stack" className="block p-2 rounded-lg hover:bg-slate-50 font-bold text-slate-700">→ MarTech Stack</Link>
            </div>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.violet})` }}>
            <GitBranch className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Quarterly MMM refresh</p>
            <p className="text-[11px] opacity-80 mb-3">The next Marketing Mix Model rebuild is scheduled for Jul 2026 with Finance & Analytics.</p>
            <button onClick={() => { const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Rudlyn Nexus//EN","BEGIN:VEVENT","UID:mmm-2026-q3@rudlyn.com","DTSTAMP:20260513T100000Z","DTSTART:20260701T090000Z","DTEND:20260701T110000Z","SUMMARY:Quarterly MMM Refresh — Kickoff","DESCRIPTION:Marketing Mix Model rebuild with Finance & Analytics","LOCATION:Rudlyn HQ + Zoom","END:VEVENT","END:VCALENDAR"].join("\r\n"); triggerDownload("Rudlyn-MMM-Kickoff.ics", ics, "text/calendar"); toast({ title: "Calendar invite downloaded", description: "Open to add to your calendar" }); }} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.cyan, color: B.dk }}>Add to calendar →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
