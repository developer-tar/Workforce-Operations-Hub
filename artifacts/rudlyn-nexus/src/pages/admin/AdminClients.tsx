import { useState } from "react";
import { Building2, Plus, IndianRupee, Users, FileText, MoreHorizontal, Activity, Download, Sparkles } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { CreateClientSheet } from "@/components/admin/CreateAccountSheet";
import { useAccountStore } from "@/lib/accountStore";
import { useToast } from "@/hooks/use-toast";

type Client = {
  code: string; name: string; logo: string; csm: string; phase: "Sourcing" | "Onboarding" | "Integration" | "Operations" | "Development" | "Performance";
  ftes: number; mrr: string; sla: string; renewal: string; health: "Healthy" | "Watch" | "At Risk";
};

const CLIENTS: Client[] = [
  { code: "CL-HDB-014", name: "HDFC Bank Ltd.",          logo: "HD", csm: "Ishaan Verma",    phase: "Operations",   ftes: 124, mrr: "₹4.20 Cr", sla: "99.4%", renewal: "Mar 2027", health: "Healthy" },
  { code: "CL-TNQ-001", name: "Tanishq · Titan Co.",      logo: "TN", csm: "Nikita Bansal",   phase: "Performance",  ftes:  88, mrr: "₹3.05 Cr", sla: "99.7%", renewal: "Aug 2026", health: "Healthy" },
  { code: "CL-MSI-008", name: "Maruti Suzuki India",      logo: "MS", csm: "Aditi Khanna",    phase: "Operations",   ftes:  96, mrr: "₹3.40 Cr", sla: "99.2%", renewal: "Jan 2027", health: "Healthy" },
  { code: "CL-T1M-022", name: "Tata 1mg",                 logo: "T1", csm: "Karthik Mahesh",  phase: "Development",  ftes:  64, mrr: "₹2.18 Cr", sla: "98.9%", renewal: "Sep 2026", health: "Watch"   },
  { code: "CL-ZOM-031", name: "Zomato",                   logo: "ZO", csm: "Riya Sengupta",   phase: "Operations",   ftes:  72, mrr: "₹2.55 Cr", sla: "99.0%", renewal: "Dec 2026", health: "Healthy" },
  { code: "CL-PSB-040", name: "Paytm Money",              logo: "PS", csm: "Aditi Khanna",    phase: "Integration",  ftes:  28, mrr: "₹0.92 Cr", sla: "98.4%", renewal: "Onboarding", health: "Watch" },
  { code: "CL-NYK-052", name: "Nykaa Fashion",            logo: "NY", csm: "Nikita Bansal",   phase: "Operations",   ftes:  54, mrr: "₹1.86 Cr", sla: "97.8%", renewal: "Jul 2026", health: "At Risk" },
  { code: "CL-SWG-061", name: "Swiggy",                   logo: "SW", csm: "Ishaan Verma",    phase: "Performance",  ftes: 102, mrr: "₹3.65 Cr", sla: "99.5%", renewal: "Feb 2027", health: "Healthy" },
];

const HEALTH_COLOR: Record<Client["health"], "emerald" | "amber" | "rose"> = { "Healthy": "emerald", "Watch": "amber", "At Risk": "rose" };
const PHASE_COLOR: Record<Client["phase"], "violet" | "amber" | "indigo" | "cyan" | "emerald" | "slate"> = {
  "Sourcing": "amber", "Onboarding": "violet", "Integration": "indigo", "Operations": "cyan", "Development": "emerald", "Performance": "slate",
};

export default function AdminClients() {
  const { toast } = useToast();
  const [sheetOpen, setSheetOpen] = useState(false);
  const store = useAccountStore();

  const handleClientAction = (name: string, code: string) => {
    toast({ title: name, description: `${code} · Full client profile, contracts, SLA history and CSM notes loaded.` });
  };

  const dynamicAsClients: (Client & { isNew?: boolean })[] = store.clients.map(d => ({
    code: d.clientCode,
    name: d.org,
    logo: d.initials,
    csm: d.csm,
    phase: d.phase,
    ftes: 0,
    mrr: "—",
    sla: "—",
    renewal: "Onboarding",
    health: "Healthy" as const,
    isNew: true,
  }));

  const allClients: (Client & { isNew?: boolean })[] = [...dynamicAsClients, ...CLIENTS];

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Clients" }]}
        eyebrow="Clients"
        title="Client Engagements"
        subtitle="Manage all 248 active brand engagements, their CSMs, contracts and SLAs."
        actions={
          <>
            <button onClick={() => toast({ title: "Client data exported", description: `${allClients.length} engagements exported to Excel.` })}
              className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button onClick={() => setSheetOpen(true)}
              className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${NAVY}, ${EMERALD})` }}>
              <Plus className="w-3.5 h-3.5" /> Add client
            </button>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Active Clients",   value: "248",      delta: "+6 MoM",  deltaTone: "up", icon: Building2,   accent: EMERALD },
          { label: "FTEs Deployed",    value: "8,412",    delta: "94% util",deltaTone: "flat", icon: Users,       accent: VIOLET },
          { label: "Combined MRR",     value: "₹48.6 Cr",delta: "+4.8% MoM",deltaTone: "up", icon: IndianRupee, accent: GOLD },
          { label: "Renewals < 90d",   value: "14",       delta: "9 healthy",deltaTone: "up", icon: FileText,    accent: NAVY },
        ]} />

        <Card title="Top engagements" subtitle="Sorted by MRR · click a row for full client view">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Client</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">CSM</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Phase</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">FTEs</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">MRR</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">SLA</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Renewal</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Health</th>
                <th className="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allClients.map(c => (
                <tr key={c.code} className="hover:bg-slate-50 cursor-pointer" onClick={() => handleClientAction(c.name, c.code)}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={c.logo} accent={EMERALD} />
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {c.name}
                          {c.isNew && <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700"><Sparkles className="w-2.5 h-2.5" /> New</span>}
                        </div>
                        <div className="text-[10.5px] font-mono text-slate-500">{c.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{c.csm}</td>
                  <td className="px-3 py-3"><Pill color={PHASE_COLOR[c.phase]}>{c.phase}</Pill></td>
                  <td className="px-3 py-3 text-right font-semibold text-slate-900">{c.ftes}</td>
                  <td className="px-3 py-3 text-right font-bold text-slate-900">{c.mrr}</td>
                  <td className="px-3 py-3 text-right text-slate-700 font-medium">{c.sla}</td>
                  <td className="px-3 py-3 text-slate-700">{c.renewal}</td>
                  <td className="px-3 py-3"><Pill color={HEALTH_COLOR[c.health]}>{c.health}</Pill></td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => handleClientAction(c.name, c.code)}
                      className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5 py-3 border-t border-slate-100 text-[11.5px] text-slate-500">Showing {allClients.length} of {248 + store.clients.length} active clients{store.clients.length > 0 && ` · ${store.clients.length} created via this console`}</div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title="Six-phase distribution">
            <div className="px-5 py-4 space-y-2">
              {[
                { phase: "Sourcing", n: 12, c: GOLD },
                { phase: "Onboarding", n: 18, c: VIOLET },
                { phase: "Integration", n: 26, c: "#6366f1" },
                { phase: "Operations", n: 132, c: "#06b6d4" },
                { phase: "Development", n: 38, c: EMERALD },
                { phase: "Performance", n: 22, c: "#475569" },
              ].map(p => (
                <div key={p.phase} className="flex items-center gap-3">
                  <div className="text-[12px] text-slate-700 w-24">{p.phase}</div>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(p.n / 132) * 100}%`, background: p.c }} />
                  </div>
                  <div className="text-[12px] font-bold text-slate-900 w-8 text-right">{p.n}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Recent renewals">
            <div className="divide-y divide-slate-100">
              {[
                { c: "Maruti Suzuki India", v: "₹14.6 Cr/yr", d: "Renewed 8 May" },
                { c: "Swiggy", v: "₹11.2 Cr/yr", d: "Renewed 2 May" },
                { c: "HDFC Bank", v: "₹26.8 Cr/yr", d: "Renewed 22 Apr" },
                { c: "Tanishq", v: "₹8.4 Cr/yr", d: "Renewed 14 Apr" },
              ].map((r, i) => (
                <div key={i} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-[12.5px] font-bold text-slate-900">{r.c}</div>
                    <div className="text-[10.5px] text-slate-500">{r.d}</div>
                  </div>
                  <div className="text-[12.5px] font-bold" style={{ color: EMERALD }}>{r.v}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="At-risk accounts">
            <div className="divide-y divide-slate-100">
              {[
                { c: "Nykaa Fashion", reason: "SLA 97.8% · 2 escalations open" },
                { c: "Tata 1mg",      reason: "Renewal in 4 mo · pricing review pending" },
                { c: "Paytm Money",   reason: "Integration delayed by 2 weeks" },
              ].map((r, i) => (
                <div key={i} className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5" style={{ color: "#dc2626" }} />
                    <div className="text-[12.5px] font-bold text-slate-900">{r.c}</div>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 ml-5">{r.reason}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>

      <CreateClientSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  );
}
