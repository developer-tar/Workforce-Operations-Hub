import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Users, Plus, Search, Filter, Download, RefreshCw, Sparkles, Layers, Database, ChevronRight, X, CheckCircle2 } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV } from "@/lib/download";

type Segment = { id: number; name: string; reach: number; refresh: string; sources: string[]; status: "Synced" | "Refreshing" | "Stale"; rules: { attr: string; op: string; val: string }[]; destinations: string[] };

const ATTRS = ["country","city","ltv_band","last_purchase_days","propensity_to_churn","preferred_channel","loyalty_tier","abandoned_cart_count","email_engaged_30d","gender","age_band","device_class"];
const OPS = ["equals","not equals","greater than","less than","in","not in","contains"];

const SEED: Segment[] = [
  { id: 1, name: "High-LTV Diwali Buyers — Tier 1 Metros", reach: 184200, refresh: "2h ago", sources: ["CDP","Snowflake","Adobe AEP"], status: "Synced", rules: [{attr:"city",op:"in",val:"Mumbai, Bengaluru, Delhi"},{attr:"ltv_band",op:"equals",val:"Top 10%"}], destinations: ["Meta CAPI","Google Ads","SFMC"] },
  { id: 2, name: "Cart Abandoners — 7d Window",            reach: 41800, refresh: "12 min ago", sources: ["Segment","Shopify"], status: "Synced", rules: [{attr:"abandoned_cart_count",op:"greater than",val:"0"},{attr:"last_purchase_days",op:"greater than",val:"7"}], destinations: ["Braze","Iterable"] },
  { id: 3, name: "Lapsed Premium — Win-Back",              reach: 92400, refresh: "1d ago",  sources: ["CDP","Salesforce"], status: "Stale",   rules: [{attr:"loyalty_tier",op:"equals",val:"Premium"},{attr:"last_purchase_days",op:"greater than",val:"180"}], destinations: ["SFMC","Customer.io"] },
  { id: 4, name: "Engaged Email Cohort — Cross-Sell",      reach: 312900, refresh: "Refreshing…", sources: ["Iterable","CDP"], status: "Refreshing", rules: [{attr:"email_engaged_30d",op:"equals",val:"true"}], destinations: ["Iterable"] },
];

const STATUS_COLOR = { Synced: "#059669", Refreshing: "#0891B2", Stale: "#D97706" };
const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export default function Audiences() {
  const { toast } = useToast();
  const [segs, setSegs] = useState<Segment[]>(SEED);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Segment | null>(null);

  const filtered = useMemo(() => segs.filter(s => !q || s.name.toLowerCase().includes(q.toLowerCase())), [segs, q]);

  const newSeg = () => {
    const id = segs.length + 1;
    const s: Segment = { id, name: "New Segment " + id, reach: 0, refresh: "Not yet built", sources: ["CDP"], status: "Stale", rules: [{ attr: "country", op: "equals", val: "India" }], destinations: [] };
    setSegs([s, ...segs]); setEditing(s);
  };

  const refresh = (id: number) => {
    setSegs(xs => xs.map(s => s.id === id ? { ...s, status: "Refreshing", refresh: "Refreshing…" } : s));
    setTimeout(() => {
      setSegs(xs => xs.map(s => s.id === id ? { ...s, status: "Synced", refresh: "just now", reach: Math.max(s.reach, Math.floor(Math.random() * 20000) + s.reach + 1000) } : s));
      toast({ title: "Audience refreshed", description: "Reach recomputed and synced to destinations" });
    }, 1500);
  };

  const updateEditing = <K extends keyof Segment>(k: K, v: Segment[K]) => setEditing(e => e ? { ...e, [k]: v } : e);
  const saveEditing = () => {
    if (!editing) return;
    setSegs(xs => xs.map(s => s.id === editing.id ? editing : s));
    toast({ title: "Segment saved", description: editing.name });
    setEditing(null);
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Audience Builder" subtitle="Build, sync and govern customer segments across CDP, Snowflake, Adobe AEP and activation destinations"
        image={IMGS.audiences} variant="intelligence" badge={{ label: "Customer Data · Activation", color: B.cyan }}
        actions={<PrimaryBtn icon={Plus} onClick={newSeg}>New Segment</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Segments"   value={segs.length}                                                        icon={Layers}     color={B.primary} sub="Across all brands" />
          <StatCard label="Total Addressable" value={fmt(segs.reduce((a,s)=>a+s.reach,0))}                                 icon={Users}      color="#7C3AED"   sub="De-duplicated" />
          <StatCard label="Connected Sources" value={Array.from(new Set(segs.flatMap(s => s.sources))).length + " systems"} icon={Database}   color="#059669"   sub="CDP · DWH · CRM" />
          <StatCard label="Activation Targets"value={Array.from(new Set(segs.flatMap(s => s.destinations))).length}        icon={Sparkles}   color={B.gold}    sub="Live destinations" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="p-4 flex items-center gap-3 border-b border-slate-100">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search segments…" className="w-full pl-9 pr-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white" />
              </div>
              <button onClick={() => { downloadCSV("Rudlyn-Audiences.csv", [["ID","Segment","Reach","Status","Sources","Destinations","Last Refresh"], ...filtered.map(s => [s.id, s.name, s.reach, s.status, s.sources.join(" · "), s.destinations.join(" · "), s.refresh])]); toast({ title: "Export downloaded", description: filtered.length + " segment(s) · CSV" }); }} className="text-[12px] font-bold px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5 text-slate-700"><Download className="w-3.5 h-3.5" /> Export</button>
            </div>
            <div className="divide-y divide-slate-50">
              {filtered.map(s => (
                <div key={s.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: `linear-gradient(135deg, ${B.violet}, ${B.cyan})` }}><Users className="w-4 h-4" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={() => setEditing(s)} className="text-[14px] font-black text-slate-800 hover:text-[#0a579f] text-left truncate">{s.name}</button>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: STATUS_COLOR[s.status] + "18", color: STATUS_COLOR[s.status] }}>{s.status}</span>
                      </div>
                      <p className="text-[12px] text-slate-500 mt-0.5">{fmt(s.reach)} reachable · Sources: {s.sources.join(", ")} · Refreshed {s.refresh}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {s.destinations.map(d => <span key={d} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0a579f]">{d}</span>)}
                        {!s.destinations.length && <span className="text-[10px] text-slate-400 italic">No destinations yet</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <button onClick={() => refresh(s.id)} disabled={s.status === "Refreshing"} className="text-[11px] font-bold flex items-center gap-1 text-slate-600 hover:text-[#0a579f] disabled:opacity-40"><RefreshCw className={"w-3 h-3" + (s.status === "Refreshing" ? " animate-spin" : "")} /> Refresh</button>
                      <button onClick={() => setEditing(s)} className="text-[11px] font-bold text-[#0a579f] flex items-center gap-1">Edit <ChevronRight className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
              ))}
              {!filtered.length && <div className="p-8 text-center text-[13px] text-slate-500">No segments match your search.</div>}
            </div>
          </div>

          <div className="space-y-5">
            {editing ? (
              <FormCard title={"Edit · " + editing.name}>
                <div className="space-y-3">
                  <Field label="Segment name" required>
                    <input className={inputCls} value={editing.name} onChange={e => updateEditing("name", e.target.value)} />
                  </Field>
                  <div>
                    <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">Rules (AND)</p>
                    <div className="space-y-2">
                      {editing.rules.map((r, i) => (
                        <div key={i} className="grid grid-cols-7 gap-1.5">
                          <select className={inputCls + " col-span-3"} value={r.attr} onChange={e => updateEditing("rules", editing.rules.map((x,j)=>j===i?{...x,attr:e.target.value}:x))}>{ATTRS.map(a => <option key={a}>{a}</option>)}</select>
                          <select className={inputCls + " col-span-2"} value={r.op} onChange={e => updateEditing("rules", editing.rules.map((x,j)=>j===i?{...x,op:e.target.value}:x))}>{OPS.map(o => <option key={o}>{o}</option>)}</select>
                          <input className={inputCls + " col-span-2"} value={r.val} onChange={e => updateEditing("rules", editing.rules.map((x,j)=>j===i?{...x,val:e.target.value}:x))} />
                        </div>
                      ))}
                    </div>
                    <button onClick={() => updateEditing("rules", [...editing.rules, { attr: "country", op: "equals", val: "India" }])} className="mt-2 text-[11px] font-bold text-[#0a579f] flex items-center gap-1"><Plus className="w-3 h-3" /> Add rule</button>
                  </div>
                  <Field label="Destinations">
                    <div className="flex flex-wrap gap-1.5">
                      {["Meta CAPI","Google Ads","SFMC","Braze","Iterable","Customer.io","TikTok","DV360"].map(d => {
                        const on = editing.destinations.includes(d);
                        return (<button key={d} onClick={() => updateEditing("destinations", on ? editing.destinations.filter(x=>x!==d) : [...editing.destinations, d])} className="text-[10px] font-bold px-2 py-1 rounded-full border" style={on ? { background: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#475569" }}>{d}{on && " ✓"}</button>);
                      })}
                    </div>
                  </Field>
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
                    <button onClick={() => setEditing(null)} className="text-[11px] font-bold px-3 py-2 text-slate-500 hover:bg-slate-50 rounded-lg flex items-center gap-1"><X className="w-3 h-3" /> Cancel</button>
                    <button onClick={saveEditing} className="text-[11px] font-bold px-3 py-2 rounded-lg text-white flex items-center gap-1" style={{ background: B.primary }}><CheckCircle2 className="w-3 h-3" /> Save segment</button>
                  </div>
                </div>
              </FormCard>
            ) : (
              <FormCard title="Audience playbook">
                <ul className="text-[12px] text-slate-600 space-y-1.5">
                  <li>📐 Use suppression segments before activation</li>
                  <li>🔁 Refresh hourly for performance segments, daily for journeys</li>
                  <li>🛡️ DPDP compliance — consent attribute is mandatory before sync</li>
                  <li>🎯 Aim for ≥ 50k reach for paid social lookalike seeds</li>
                </ul>
              </FormCard>
            )}
            <FormCard title="Connected sources">
              <div className="space-y-1.5 text-[12px]">
                {["Adobe Experience Platform","Salesforce CDP","Snowflake","Segment","Shopify","Iterable"].map(src => (
                  <div key={src} className="flex items-center justify-between"><span className="text-slate-700 font-medium">{src}</span><span className="text-emerald-600 text-[10px] font-black">● LIVE</span></div>
                ))}
              </div>
            </FormCard>
          </div>
        </div>
      </div>
    </div>
  );
}
