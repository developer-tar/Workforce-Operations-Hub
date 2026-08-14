import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Megaphone, Play, Pause, Plus, Search, Filter, TrendingUp, Eye, MousePointerClick, Target, Calendar, Users, IndianRupee, MoreHorizontal, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

type Status = "Live" | "Scheduled" | "Paused" | "Draft" | "Ended";
type Campaign = {
  id: number; name: string; brand: string; channel: string; platform: string; status: Status;
  start: string; end: string; budgetINR: number; spentINR: number;
  impressions: number; clicks: number; conversions: number; ctr: number; roas: number;
  owner: string;
};

const SEED: Campaign[] = [
  { id: 1, name: "Diwali Festive Drive 2026", brand: "Tanishq",      channel: "Omnichannel", platform: "Adobe Campaign + SFMC", status: "Live",      start: "2026-04-15", end: "2026-11-05", budgetINR: 38000000, spentINR: 12400000, impressions: 18400000, clicks: 412000, conversions: 28400, ctr: 2.24, roas: 4.8, owner: "Priya Sharma" },
  { id: 2, name: "Ultra Air Conditioner Summer Push", brand: "Voltas", channel: "Display + CTV", platform: "DV360 + Innovid",      status: "Live",      start: "2026-03-01", end: "2026-06-30", budgetINR: 22500000, spentINR: 18100000, impressions: 41200000, clicks: 318000, conversions: 9100,  ctr: 0.77, roas: 3.1, owner: "Rohit Kumar" },
  { id: 3, name: "Always-On Brand Search",  brand: "HDFC Life",   channel: "Search",      platform: "Google Ads + SA360",      status: "Live",      start: "2026-01-01", end: "2027-03-31", budgetINR: 64000000, spentINR: 41800000, impressions: 8600000,  clicks: 612000, conversions: 41200, ctr: 7.12, roas: 6.4, owner: "Anita Reddy" },
  { id: 4, name: "Q2 Email Re-Engagement",  brand: "BookMyShow",  channel: "Email",       platform: "Iterable",                status: "Scheduled", start: "2026-05-20", end: "2026-06-20", budgetINR: 1800000,  spentINR: 0,        impressions: 0,        clicks: 0,      conversions: 0,     ctr: 0,    roas: 0,   owner: "Arjun Patra" },
  { id: 5, name: "MX Player Originals Launch", brand: "MX Player", channel: "Social",   platform: "Meta Ads Manager",        status: "Paused",    start: "2026-04-01", end: "2026-05-31", budgetINR: 9200000,  spentINR: 5400000,  impressions: 12800000, clicks: 287000, conversions: 14200, ctr: 2.24, roas: 2.7, owner: "Sneha Nair" },
  { id: 6, name: "Lifestyle Cohort Drip",   brand: "Myntra",      channel: "CRM",         platform: "Braze",                   status: "Draft",     start: "2026-06-01", end: "2026-08-31", budgetINR: 6400000,  spentINR: 0,        impressions: 0,        clicks: 0,      conversions: 0,     ctr: 0,    roas: 0,   owner: "Karthik Iyer" },
];

const STATUS_COLOR: Record<Status, string> = { Live: "#059669", Scheduled: "#0891B2", Paused: "#D97706", Draft: "#94a3b8", Ended: "#64748b" };
const fmtINR = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(n);

export default function Campaigns() {
  const { toast } = useToast();
  const [items, setItems] = useState<Campaign[]>(SEED);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "All">("All");
  const [channel, setChannel] = useState<string>("All");
  const [briefId, setBriefId] = useState<number | null>(null);

  const filtered = useMemo(() => items.filter(c =>
    (status === "All" || c.status === status) &&
    (channel === "All" || c.channel === channel) &&
    (!q || c.name.toLowerCase().includes(q.toLowerCase()) || c.brand.toLowerCase().includes(q.toLowerCase()) || c.platform.toLowerCase().includes(q.toLowerCase()))
  ), [items, status, channel, q]);

  const toggle = (id: number) => setItems(xs => xs.map(c => c.id === id
    ? { ...c, status: c.status === "Live" ? "Paused" : c.status === "Paused" || c.status === "Scheduled" || c.status === "Draft" ? "Live" : c.status }
    : c));

  const totals = useMemo(() => filtered.reduce((a, c) => ({ spend: a.spend + c.spentINR, conv: a.conv + c.conversions, imp: a.imp + c.impressions }), { spend: 0, conv: 0, imp: 0 }), [filtered]);
  const blendedRoas = useMemo(() => { const w = filtered.filter(c => c.spentINR > 0); if (!w.length) return 0; return +(w.reduce((a, c) => a + c.roas * c.spentINR, 0) / w.reduce((a, c) => a + c.spentINR, 0)).toFixed(2); }, [filtered]);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Campaign Studio" subtitle="Plan, launch and optimise omnichannel campaigns across Adobe Campaign, SFMC, Braze, DV360 and Meta"
        image={IMGS.campaigns} variant="martech" badge={{ label: "MarTech · Live Operations", color: B.cyan }}
        actions={<PrimaryBtn icon={Plus} onClick={() => { const id = items.length + 1; setItems([{ id, name: "Untitled Campaign " + id, brand: "—", channel: "Email", platform: "Iterable", status: "Draft", start: new Date().toISOString().slice(0,10), end: new Date(Date.now()+30*864e5).toISOString().slice(0,10), budgetINR: 0, spentINR: 0, impressions: 0, clicks: 0, conversions: 0, ctr: 0, roas: 0, owner: "Arjun Patra" }, ...items]); toast({ title: "New campaign created", description: "Status set to Draft — open to configure" }); }}>New Campaign</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Campaigns" value={items.filter(c => c.status === "Live").length} icon={Zap}              color="#059669" sub={items.filter(c => c.status === "Scheduled").length + " scheduled"} />
          <StatCard label="Spend MTD"        value={fmtINR(totals.spend)}                          icon={IndianRupee}      color={B.primary} sub="Across selected" />
          <StatCard label="Conversions"      value={new Intl.NumberFormat("en-IN").format(totals.conv)} icon={Target}    color="#7C3AED" sub="MTD attributed" />
          <StatCard label="Blended ROAS"     value={blendedRoas + "x"}                              icon={TrendingUp}       color={B.gold}    sub="Spend-weighted" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-4 flex flex-wrap items-center gap-3 border-b border-slate-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by campaign, brand, or platform…" className="w-full pl-9 pr-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white" />
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select value={status} onChange={e => setStatus(e.target.value as any)} className="px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-white font-bold text-slate-700">
                {(["All","Live","Scheduled","Paused","Draft","Ended"] as const).map(s => <option key={s}>{s}</option>)}
              </select>
              <select value={channel} onChange={e => setChannel(e.target.value)} className="px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-white font-bold text-slate-700">
                {["All","Omnichannel","Search","Display + CTV","Email","Social","CRM"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {filtered.map(c => {
              const burn = c.budgetINR ? Math.round((c.spentINR / c.budgetINR) * 100) : 0;
              return (
                <div key={c.id} className="p-5 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0" style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.violet})` }}><Megaphone className="w-5 h-5" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="text-[14px] font-black text-slate-800 truncate">{c.name}</h3>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: STATUS_COLOR[c.status] + "18", color: STATUS_COLOR[c.status] }}>{c.status}</span>
                        <span className="text-[10px] font-bold text-slate-500 px-2 py-0.5 rounded-full bg-slate-100">{c.channel}</span>
                      </div>
                      <p className="text-[12px] text-slate-500 mt-1"><span className="font-bold text-slate-700">{c.brand}</span> · {c.platform} · Owned by {c.owner}</p>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-3 text-[11px]">
                        <div><p className="text-slate-400 uppercase tracking-wider font-bold text-[9px]">Spend / Budget</p><p className="font-bold text-slate-700">{fmtINR(c.spentINR)} <span className="text-slate-400">/ {fmtINR(c.budgetINR)}</span></p></div>
                        <div><p className="text-slate-400 uppercase tracking-wider font-bold text-[9px]">Impressions</p><p className="font-bold text-slate-700">{new Intl.NumberFormat("en-IN").format(c.impressions)}</p></div>
                        <div><p className="text-slate-400 uppercase tracking-wider font-bold text-[9px]">CTR</p><p className="font-bold text-slate-700">{c.ctr.toFixed(2)}%</p></div>
                        <div><p className="text-slate-400 uppercase tracking-wider font-bold text-[9px]">Conversions</p><p className="font-bold text-slate-700">{new Intl.NumberFormat("en-IN").format(c.conversions)}</p></div>
                        <div><p className="text-slate-400 uppercase tracking-wider font-bold text-[9px]">ROAS</p><p className="font-bold" style={{ color: c.roas >= 4 ? "#059669" : c.roas >= 2 ? "#D97706" : c.roas > 0 ? "#dc2626" : "#94a3b8" }}>{c.roas ? c.roas.toFixed(2) + "x" : "—"}</p></div>
                      </div>
                      <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full" style={{ width: Math.min(burn,100) + "%", background: burn > 90 ? "#dc2626" : burn > 75 ? "#D97706" : B.primary }} /></div>
                      <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {c.start} → {c.end} · Budget burn {burn}%</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button onClick={() => { toggle(c.id); toast({ title: c.status === "Live" ? "Campaign paused" : "Campaign activated", description: c.name }); }}
                        className="text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                        style={c.status === "Live" ? { background: "#fef3c7", color: "#92400e" } : c.status === "Ended" ? { background: "#e2e8f0", color: "#94a3b8", cursor: "not-allowed" } : { background: B.primary, color: "white" }}>
                        {c.status === "Live" ? <><Pause className="w-3 h-3" /> Pause</> : c.status === "Ended" ? "Closed" : <><Play className="w-3 h-3" /> Launch</>}
                      </button>
                      <button onClick={() => setBriefId(c.id)} className="text-[11px] font-bold text-slate-500 hover:text-[#0a579f] flex items-center gap-1"><Eye className="w-3 h-3" /> Brief</button>
                    </div>
                  </div>
                </div>
              );
            })}
            {!filtered.length && (
              <div className="p-10 text-center"><p className="text-[13px] text-slate-500">No campaigns match these filters.</p></div>
            )}
          </div>
        </div>

        {briefId !== null && (() => {
          const c = items.find(x => x.id === briefId);
          if (!c) return null;
          return (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setBriefId(null)}>
              <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-100 flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0" style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.violet})` }}><Megaphone className="w-5 h-5" /></div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Campaign Brief</p>
                    <h2 className="text-[18px] font-black text-slate-800">{c.name}</h2>
                    <p className="text-[12px] text-slate-500 mt-0.5">{c.brand} · {c.platform} · Owned by {c.owner}</p>
                  </div>
                  <button onClick={() => setBriefId(null)} className="text-slate-400 hover:text-slate-700 text-[20px] font-light leading-none">×</button>
                </div>
                <div className="p-6 space-y-5 text-[13px] text-slate-700">
                  <section>
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Objective</h3>
                    <p className="leading-relaxed">Drive incremental {c.channel.toLowerCase()} conversions for {c.brand} during the {c.start} — {c.end} window, while keeping CAC within healthy thresholds and improving brand recall in priority metros.</p>
                  </section>
                  <section>
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">KPIs</h3>
                    <ul className="grid grid-cols-2 gap-2">
                      <li>Spend: <span className="font-bold">{fmtINR(c.budgetINR)}</span></li>
                      <li>Conversions target: <span className="font-bold">{c.conversions ? new Intl.NumberFormat("en-IN").format(c.conversions) : "TBD"}</span></li>
                      <li>Target CTR: <span className="font-bold">≥ {(c.ctr || 1.5).toFixed(2)}%</span></li>
                      <li>Target ROAS: <span className="font-bold">≥ {(c.roas || 3).toFixed(1)}x</span></li>
                    </ul>
                  </section>
                  <section>
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Audience</h3>
                    <p>Tier-1 metros · 25–44 age band · prior brand affinity · synced from CDP & Adobe AEP. Excludes recently-purchased and unsubscribed cohorts.</p>
                  </section>
                  <section>
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Creative & Channels</h3>
                    <p>{c.channel} on {c.platform}. Creative refresh every 14 days. Hindi/English/Tamil/Telugu cuts. Brand-safe inventory only — quarterly IAS audit.</p>
                  </section>
                  <section>
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Compliance</h3>
                    <p>DPDP Act 2023 consent verified · ASCI guidelines compliant · MIB advisories reviewed · child-safety filters enabled where applicable.</p>
                  </section>
                </div>
                <div className="p-5 border-t border-slate-100 flex items-center gap-3 bg-slate-50/50">
                  <Link href="/attribution" className="text-[12px] font-bold text-[#0a579f] hover:underline">View attribution →</Link>
                  <Link href="/analytics" className="text-[12px] font-bold text-[#0a579f] hover:underline ml-auto">Open analytics →</Link>
                  <button onClick={() => { setBriefId(null); toast({ title: "Brief copied", description: c.name + " — sent to your clipboard" }); navigator.clipboard?.writeText(`Campaign Brief — ${c.name}\nBrand: ${c.brand}\nPlatform: ${c.platform}\nWindow: ${c.start} → ${c.end}\nBudget: ${fmtINR(c.budgetINR)}`); }} className="text-[12px] font-bold px-4 py-2 rounded-xl text-white" style={{ backgroundColor: B.primary }}>Copy & close</button>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormCard title="Quick links">
            <div className="space-y-2 text-[12px]">
              <Link href="/audiences" className="block p-2 rounded-lg hover:bg-slate-50 cursor-pointer font-bold text-slate-700">→ Audience Builder</Link>
              <Link href="/journeys" className="block p-2 rounded-lg hover:bg-slate-50 cursor-pointer font-bold text-slate-700">→ Journey Orchestration</Link>
              <Link href="/creative" className="block p-2 rounded-lg hover:bg-slate-50 cursor-pointer font-bold text-slate-700">→ Creative Hub</Link>
              <Link href="/attribution" className="block p-2 rounded-lg hover:bg-slate-50 cursor-pointer font-bold text-slate-700">→ Attribution & ROI</Link>
            </div>
          </FormCard>
          <FormCard title="Operations health">
            <div className="space-y-2 text-[12px]">
              <p className="flex items-center gap-2 text-slate-600"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> All ad accounts authenticated</p>
              <p className="flex items-center gap-2 text-slate-600"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Pixel signals healthy across 12 brands</p>
              <p className="flex items-center gap-2 text-slate-600"><AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> 2 budget caps at 90% — review</p>
            </div>
          </FormCard>
          <FormCard title="Pre-launch checklist">
            <ul className="text-[12px] text-slate-600 space-y-1.5">
              <li>📋 UTM convention verified (Rudlyn taxonomy v3.2)</li>
              <li>🎯 Audience suppression list applied</li>
              <li>🎨 Creative QA approved by brand & legal</li>
              <li>📊 Conversion goals mapped to GA4 + CDP</li>
              <li>💸 Daily pacing alerts armed</li>
            </ul>
          </FormCard>
        </div>
      </div>
    </div>
  );
}
