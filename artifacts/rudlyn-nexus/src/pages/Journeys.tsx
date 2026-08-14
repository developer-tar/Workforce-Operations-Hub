import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Send, Plus, Play, Pause, GitBranch, Users, MousePointerClick, IndianRupee, Mail, MessageSquare, Bell, Smartphone, ChevronRight, Activity } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

type Status = "Live" | "Paused" | "Draft";
type Step = { type: "Email" | "SMS" | "Push" | "WhatsApp" | "Wait"; label: string; meta?: string };
type Journey = { id: number; name: string; brand: string; trigger: string; status: Status; entries: number; conversions: number; revenueINR: number; steps: Step[]; channels: number };

const SEED: Journey[] = [
  { id: 1, name: "Welcome Series — Premium Onboarding", brand: "HDFC Life", trigger: "Sign-up event (CDP)", status: "Live", entries: 41200, conversions: 9412, revenueINR: 38400000, channels: 3,
    steps: [{type:"Email",label:"Welcome + KYC nudge",meta:"Open 62%"},{type:"Wait",label:"3 days"},{type:"WhatsApp",label:"Premium product brief",meta:"Read 81%"},{type:"Wait",label:"5 days"},{type:"Email",label:"Advisor connect CTA",meta:"CTR 14%"}] },
  { id: 2, name: "Cart Abandonment Recovery",          brand: "Myntra",    trigger: "abandon_cart event", status: "Live", entries: 28400, conversions: 6700, revenueINR: 14800000, channels: 4,
    steps: [{type:"Push",label:"60-min reminder",meta:"CTR 9%"},{type:"Wait",label:"24 hr"},{type:"Email",label:"Personalised picks",meta:"Open 41%"},{type:"Wait",label:"2 days"},{type:"SMS",label:"₹100 incentive",meta:"Redeem 6%"}] },
  { id: 3, name: "Loyalty Tier Promotion — Diamond",   brand: "Tanishq",   trigger: "tier_changed:Diamond", status: "Paused", entries: 1820, conversions: 412, revenueINR: 9200000, channels: 2,
    steps: [{type:"Email",label:"Welcome to Diamond",meta:"Open 78%"},{type:"Wait",label:"7 days"},{type:"WhatsApp",label:"Concierge intro"}] },
  { id: 4, name: "Win-Back · 90 Day Lapsed",          brand: "BookMyShow", trigger: "schedule:weekly", status: "Draft", entries: 0, conversions: 0, revenueINR: 0, channels: 0,
    steps: [{type:"Email",label:"We miss you"},{type:"Wait",label:"5 days"},{type:"Push",label:"₹150 movie voucher"}] },
];

const STATUS_COLOR: Record<Status, string> = { Live: "#059669", Paused: "#D97706", Draft: "#94a3b8" };
const STEP_ICON = { Email: Mail, SMS: MessageSquare, Push: Bell, WhatsApp: Smartphone, Wait: Activity };
const STEP_COLOR = { Email: "#0a579f", SMS: "#7C3AED", Push: "#D97706", WhatsApp: "#059669", Wait: "#94a3b8" };
const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const fmtINR = (n: number) => "₹" + fmt(n);

export default function Journeys() {
  const { toast } = useToast();
  const [items, setItems] = useState<Journey[]>(SEED);
  const [active, setActive] = useState<number>(SEED[0].id);
  const [holdout, setHoldout] = useState<Record<number, boolean>>({});
  const j = useMemo(() => items.find(x => x.id === active) || items[0], [items, active]);

  const toggle = (id: number) => setItems(xs => xs.map(x => x.id === id ? { ...x, status: x.status === "Live" ? "Paused" : x.status === "Paused" || x.status === "Draft" ? "Live" : x.status } : x));

  const totals = useMemo(() => items.reduce((a, x) => ({ entries: a.entries + x.entries, conv: a.conv + x.conversions, rev: a.rev + x.revenueINR }), { entries: 0, conv: 0, rev: 0 }), [items]);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Journey Orchestration" subtitle="Design, launch and monitor cross-channel customer journeys — Email · SMS · Push · WhatsApp"
        image={IMGS.audiences} variant="martech" badge={{ label: "Lifecycle · Always-On", color: B.cyan }}
        actions={<PrimaryBtn icon={Plus} onClick={() => { const id = items.length + 1; setItems([{ id, name: "New Journey " + id, brand: "—", trigger: "schedule:once", status: "Draft", entries: 0, conversions: 0, revenueINR: 0, channels: 0, steps: [{ type: "Email", label: "Step 1" }] }, ...items]); setActive(id); toast({ title: "New journey created", description: "Add steps and triggers, then launch" }); }}>New Journey</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Journeys"  value={items.filter(x => x.status === "Live").length} icon={GitBranch}        color="#059669"   sub={items.filter(x => x.status === "Draft").length + " in draft"} />
          <StatCard label="Entries · 30d"    value={fmt(totals.entries)}                            icon={Users}            color={B.primary} sub="Across all brands" />
          <StatCard label="Conversions"      value={fmt(totals.conv)}                               icon={MousePointerClick} color="#7C3AED"  sub={Math.round((totals.conv/Math.max(1,totals.entries))*1000)/10 + "% conv rate"} />
          <StatCard label="Attributed Revenue" value={fmtINR(totals.rev)}                           icon={IndianRupee}      color={B.gold}    sub="Last-touch model" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="p-3 border-b border-slate-100"><h3 className="text-[12px] font-black uppercase tracking-wider text-slate-500">Journeys</h3></div>
            <div className="divide-y divide-slate-50 max-h-[600px] overflow-y-auto">
              {items.map(x => (
                <button key={x.id} onClick={() => setActive(x.id)} className="w-full text-left p-4 hover:bg-slate-50 transition-colors" style={x.id === active ? { background: B.primary + "08", borderLeft: "3px solid " + B.primary } : { borderLeft: "3px solid transparent" }}>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-black text-slate-800 truncate">{x.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{x.brand} · {fmt(x.entries)} entries</p>
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0" style={{ background: STATUS_COLOR[x.status] + "18", color: STATUS_COLOR[x.status] }}>{x.status}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-5">
            <FormCard title={j.name}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] text-slate-500">Trigger: <span className="font-bold text-slate-700">{j.trigger}</span></p>
                  <p className="text-[11px] text-slate-500">Brand: <span className="font-bold text-slate-700">{j.brand}</span> · {j.steps.length} steps</p>
                </div>
                <button onClick={() => { toggle(j.id); toast({ title: j.status === "Live" ? "Journey paused" : "Journey launched", description: j.name }); }}
                  className="text-[11px] font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                  style={j.status === "Live" ? { background: "#fef3c7", color: "#92400e" } : { background: B.primary, color: "white" }}>
                  {j.status === "Live" ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> {j.status === "Draft" ? "Launch" : "Resume"}</>}
                </button>
              </div>
              <div className="relative">
                {j.steps.map((s, i) => {
                  const Icon = STEP_ICON[s.type];
                  const color = STEP_COLOR[s.type];
                  return (
                    <div key={i} className="flex items-start gap-4 pb-4 last:pb-0">
                      <div className="flex flex-col items-center self-stretch">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ background: color + "18", color }}><Icon className="w-4 h-4" /></div>
                        {i < j.steps.length - 1 && <div className="w-0.5 flex-1 mt-1 mb-1" style={{ background: "linear-gradient(180deg, " + color + "55, #e2e8f0)" }} />}
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-xl p-3 mt-0.5">
                        <p className="text-[10px] font-black uppercase tracking-wider" style={{ color }}>{s.type}</p>
                        <p className="text-[13px] font-bold text-slate-800 mt-0.5">{s.label}</p>
                        {s.meta && <p className="text-[11px] text-slate-500 mt-0.5">{s.meta}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-50">
                {(["Email","SMS","Push","WhatsApp","Wait"] as const).map(t => (
                  <button key={t} onClick={() => { setItems(xs => xs.map(x => x.id === j.id ? { ...x, steps: [...x.steps, { type: t, label: t === "Wait" ? "1 day" : t + " step" }] } : x)); toast({ title: "Step added", description: t }); }} className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center gap-1 text-slate-700"><Plus className="w-3 h-3" /> {t}</button>
                ))}
              </div>
            </FormCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormCard title="Performance · last 30 days">
                <div className="space-y-2 text-[12px]">
                  <div className="flex justify-between"><span className="text-slate-500">Entries</span><span className="font-bold text-slate-700">{fmt(j.entries)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Conversions</span><span className="font-bold text-slate-700">{fmt(j.conversions)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Conv. rate</span><span className="font-bold text-emerald-600">{j.entries ? ((j.conversions / j.entries) * 100).toFixed(1) : "0"}%</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Attributed revenue</span><span className="font-bold" style={{ color: B.gold }}>{fmtINR(j.revenueINR)}</span></div>
                </div>
              </FormCard>
              <FormCard title="Quick actions">
                <div className="space-y-1">
                  <button onClick={() => { setHoldout(h => ({ ...h, [j.id]: !h[j.id] })); toast({ title: holdout[j.id] ? "Holdout disabled" : "Holdout enabled", description: holdout[j.id] ? "All eligible users entered" : "10% control group reserved for measurement" }); }} className="w-full text-left p-2 rounded-lg hover:bg-slate-50 text-[12px] font-bold text-slate-700 flex items-center justify-between">{holdout[j.id] ? "Disable holdout (currently 10%)" : "Enable 10% holdout"} <ChevronRight className="w-3 h-3 text-slate-400" /></button>
                  <Link href="/audiences" className="block p-2 rounded-lg hover:bg-slate-50 text-[12px] font-bold text-slate-700">→ Edit entry segment</Link>
                  <Link href="/creative" className="block p-2 rounded-lg hover:bg-slate-50 text-[12px] font-bold text-slate-700">→ Update creative</Link>
                  <Link href="/attribution" className="block p-2 rounded-lg hover:bg-slate-50 text-[12px] font-bold text-slate-700">→ View attribution model</Link>
                </div>
              </FormCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
