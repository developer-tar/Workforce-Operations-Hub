import { useMemo, useState } from "react";
import { Layers, Plus, Search, Filter, IndianRupee, Shield, CheckCircle2, AlertTriangle, ExternalLink, Users } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

type Tool = { id: number; name: string; vendor: string; category: string; tier: "Strategic" | "Standard" | "Trial"; owner: string; users: number; renewal: string; annualINR: number; status: "Healthy" | "At Risk" | "Review"; sso: boolean };

const SEED: Tool[] = [
  { id: 1, name: "Adobe Experience Platform", vendor: "Adobe",       category: "CDP",          tier: "Strategic", owner: "Anita Reddy",   users: 184, renewal: "2027-03-31", annualINR: 38400000, status: "Healthy", sso: true },
  { id: 2, name: "Salesforce Marketing Cloud",vendor: "Salesforce",  category: "Marketing Automation", tier: "Strategic", owner: "Priya Sharma", users: 220, renewal: "2026-09-15", annualINR: 28200000, status: "Review",   sso: true },
  { id: 3, name: "Snowflake Data Cloud",      vendor: "Snowflake",   category: "Data Warehouse", tier: "Strategic", owner: "Karthik Iyer", users: 92,  renewal: "2027-01-31", annualINR: 21800000, status: "Healthy", sso: true },
  { id: 4, name: "Iterable",                  vendor: "Iterable",    category: "Lifecycle Email",tier: "Standard",  owner: "Rohit Kumar",  users: 64,  renewal: "2026-07-10", annualINR:  6800000, status: "Healthy", sso: true },
  { id: 5, name: "Braze",                     vendor: "Braze",       category: "CRM Mobile",     tier: "Standard",  owner: "Sneha Nair",   users: 48,  renewal: "2026-11-22", annualINR:  9200000, status: "Healthy", sso: true },
  { id: 6, name: "Segment",                   vendor: "Twilio",      category: "CDP / Pipeline", tier: "Standard",  owner: "Karthik Iyer", users: 38,  renewal: "2026-08-05", annualINR:  4400000, status: "At Risk", sso: false },
  { id: 7, name: "GA4 + BigQuery export",     vendor: "Google",      category: "Analytics",      tier: "Strategic", owner: "Anita Reddy",  users: 312, renewal: "2027-04-01", annualINR:  3200000, status: "Healthy", sso: true },
  { id: 8, name: "Innovid CTV",               vendor: "Innovid",     category: "Ad Serving",     tier: "Standard",  owner: "Rohit Kumar",  users: 18,  renewal: "2026-12-15", annualINR:  2800000, status: "Healthy", sso: true },
  { id: 9, name: "Heap",                      vendor: "Heap",        category: "Product Analytics", tier: "Trial",  owner: "Arjun Patra",  users: 8,   renewal: "2026-06-30", annualINR:        0, status: "Review",  sso: false },
];

const STATUS_COLOR = { Healthy: "#059669", "At Risk": "#dc2626", Review: "#D97706" };
const TIER_COLOR = { Strategic: B.primary, Standard: "#7C3AED", Trial: "#94a3b8" };
const fmtINR = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(n);

export default function MartechStack() {
  const { toast } = useToast();
  const [tools, setTools] = useState<Tool[]>(SEED);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [requestOpen, setRequestOpen] = useState(false);
  const [req, setReq] = useState({ tool: "", vendor: "", category: "Marketing Automation", users: "1", justification: "" });

  const cats = useMemo(() => Array.from(new Set(tools.map(t => t.category))).sort(), [tools]);
  const filtered = useMemo(() => tools.filter(t => (cat === "All" || t.category === cat) && (!q || t.name.toLowerCase().includes(q.toLowerCase()) || t.vendor.toLowerCase().includes(q.toLowerCase()))), [tools, q, cat]);

  const totals = useMemo(() => ({
    annual: tools.reduce((a, t) => a + t.annualINR, 0),
    users:  tools.reduce((a, t) => a + t.users, 0),
    healthy: tools.filter(t => t.status === "Healthy").length,
    risk:    tools.filter(t => t.status === "At Risk").length,
  }), [tools]);

  const submitReq = () => {
    if (!req.tool || !req.justification) { toast({ title: "Add tool name and justification" }); return; }
    toast({ title: "Tool request submitted", description: req.tool + " · routed to MarTech Governance" });
    setRequestOpen(false); setReq({ tool: "", vendor: "", category: "Marketing Automation", users: "1", justification: "" });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="MarTech Stack" subtitle="Vendors, licenses, owners and renewal calendar across our marketing platforms"
        image={IMGS.cdp} variant="intelligence" badge={{ label: "Governance · Procurement", color: B.gold }}
        actions={<PrimaryBtn icon={Plus} onClick={() => setRequestOpen(true)}>Request New Tool</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Tools"      value={tools.length}                    icon={Layers}       color={B.primary} sub={cats.length + " categories"} />
          <StatCard label="Annual Spend"      value={fmtINR(totals.annual)}           icon={IndianRupee}  color="#7C3AED"   sub="Software OpEx" />
          <StatCard label="Total Seats"       value={new Intl.NumberFormat("en-IN").format(totals.users)} icon={Users} color="#059669" sub="Provisioned" />
          <StatCard label="Stack Health"      value={totals.healthy + " healthy"}     icon={Shield}       color={B.gold}    sub={totals.risk + " at risk"} />
        </div>

        {requestOpen && (
          <FormCard title="Request a new MarTech tool">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Tool name" required><input className={inputCls} value={req.tool} onChange={e => setReq({ ...req, tool: e.target.value })} placeholder="e.g. Hightouch Reverse ETL" /></Field>
              <Field label="Vendor"><input className={inputCls} value={req.vendor} onChange={e => setReq({ ...req, vendor: e.target.value })} /></Field>
              <Field label="Category">
                <select className={inputCls} value={req.category} onChange={e => setReq({ ...req, category: e.target.value })}>{["Marketing Automation","CDP","Analytics","Lifecycle Email","CRM Mobile","Ad Serving","Product Analytics","Other"].map(c => <option key={c}>{c}</option>)}</select>
              </Field>
              <Field label="Estimated seats"><input type="number" className={inputCls} value={req.users} onChange={e => setReq({ ...req, users: e.target.value })} /></Field>
              <div className="md:col-span-2">
                <Field label="Business justification" required><textarea rows={3} className={inputCls} value={req.justification} onChange={e => setReq({ ...req, justification: e.target.value })} placeholder="Use cases, brands impacted, expected ROI…" /></Field>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50">
              <SecondaryBtn onClick={() => setRequestOpen(false)}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submitReq}>Submit request</PrimarySubmitBtn>
            </div>
          </FormCard>
        )}

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-4 flex flex-wrap items-center gap-3 border-b border-slate-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tools or vendors…" className="w-full pl-9 pr-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white" />
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select value={cat} onChange={e => setCat(e.target.value)} className="px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-white font-bold text-slate-700">
                <option>All</option>{cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr className="text-left text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-2 px-4">Tool</th><th className="py-2 px-4">Category</th><th className="py-2 px-4">Tier</th><th className="py-2 px-4">Owner</th>
                <th className="py-2 px-4 text-right">Seats</th><th className="py-2 px-4 text-right">Annual</th><th className="py-2 px-4">Renewal</th><th className="py-2 px-4">Status</th><th className="py-2 px-4"></th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">
                      <p className="font-black text-slate-800">{t.name}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">{t.vendor} {t.sso ? <Shield className="w-3 h-3 text-emerald-600" /> : <span className="text-amber-600 text-[10px] font-bold">no SSO</span>}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{t.category}</td>
                    <td className="py-3 px-4"><span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: TIER_COLOR[t.tier] + "18", color: TIER_COLOR[t.tier] }}>{t.tier}</span></td>
                    <td className="py-3 px-4 text-slate-600">{t.owner}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-700">{t.users}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-700">{t.annualINR ? fmtINR(t.annualINR) : "—"}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{t.renewal}</td>
                    <td className="py-3 px-4"><span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-flex items-center gap-1" style={{ background: STATUS_COLOR[t.status] + "18", color: STATUS_COLOR[t.status] }}>{t.status === "Healthy" ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />} {t.status}</span></td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => { window.open("https://sso.rudlyn.com/launch?app=" + encodeURIComponent(t.vendor.toLowerCase().replace(/\s+/g, "-")), "_blank", "noopener,noreferrer"); toast({ title: "Opening vendor portal", description: t.vendor + " — SSO via Okta" }); }} className="text-[11px] font-bold text-[#0a579f] hover:underline flex items-center gap-1 ml-auto"><ExternalLink className="w-3 h-3" /> Open</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
