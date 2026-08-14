import { useState } from "react";
import { BarChart3, Wallet, Users, ShieldCheck, TrendingUp, Download, RefreshCw, Calendar } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";

type ReportTab = "executive" | "workforce" | "finance" | "compliance";

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${Math.min((value / max) * 100, 100)}%`, backgroundColor: color }} />
      </div>
      <span className="text-[11px] font-black text-slate-700 w-8 text-right">{value}</span>
    </div>
  );
}

const WORKFORCE_DATA = [
  { client: "HDFC Bank",     fte: 2102, utilisation: 96, bench: 2,  attrition: 2.1  },
  { client: "Maruti Suzuki", fte: 1402, utilisation: 88, bench: 4,  attrition: 3.4  },
  { client: "Tanishq",       fte: 964,  utilisation: 91, bench: 2,  attrition: 1.8  },
  { client: "Horizon Foods",  fte: 789,  utilisation: 94, bench: 1,  attrition: 0.0  },
  { client: "Zomato",        fte: 1271, utilisation: 83, bench: 5,  attrition: 5.2  },
  { client: "Swiggy",        fte: 1052, utilisation: 87, bench: 3,  attrition: 4.1  },
  { client: "Tata 1mg",      fte: 832,  utilisation: 89, bench: 2,  attrition: 2.6  },
];

const FINANCE_DATA = [
  { client: "HDFC Bank",     revenue: 12.17, gm: 38, arAgeing: 0,  invoiced: 12.17 },
  { client: "Maruti Suzuki", revenue: 8.10,  gm: 35, arAgeing: 45, invoiced: 8.10  },
  { client: "Tanishq",       revenue: 5.50,  gm: 40, arAgeing: 14, invoiced: 5.50  },
  { client: "Horizon Foods",  revenue: 6.94,  gm: 36, arAgeing: 0,  invoiced: 6.94  },
  { client: "Zomato",        revenue: 5.20,  gm: 34, arAgeing: 0,  invoiced: 5.20  },
  { client: "Swiggy",        revenue: 6.09,  gm: 33, arAgeing: 60, invoiced: 6.09  },
  { client: "Tata 1mg",      revenue: 4.60,  gm: 37, arAgeing: 0,  invoiced: 4.60  },
];

const COMPLIANCE_DATA = [
  { state: "Maharashtra",   status: "Green", pf: "Filed", esi: "Filed", pt: "Filed", tds: "Filed" },
  { state: "Karnataka",     status: "Green", pf: "Filed", esi: "Filed", pt: "Filed", tds: "Filed" },
  { state: "Delhi NCR",     status: "Amber", pf: "Filed", esi: "Pending",pt:"Filed",  tds: "Filed" },
  { state: "Tamil Nadu",    status: "Green", pf: "Filed", esi: "Filed", pt: "Filed", tds: "Filed" },
  { state: "Telangana",     status: "Green", pf: "Filed", esi: "Filed", pt: "Filed", tds: "Filed" },
];

const REPORTS_LIST = [
  { name: "Monthly Headcount Report",       scope: "Workforce",  generated: "May 1, 2026",  format: "XLSX" },
  { name: "Q4 FY25 Revenue Reconciliation", scope: "Finance",    generated: "Apr 25, 2026", format: "PDF"  },
  { name: "Statutory Compliance Heatmap",   scope: "Compliance", generated: "May 1, 2026",  format: "PDF"  },
  { name: "Attrition & Retention Report",   scope: "Workforce",  generated: "Apr 30, 2026", format: "XLSX" },
  { name: "AR Ageing Report — May 2026",    scope: "Finance",    generated: "May 5, 2026",  format: "XLSX" },
  { name: "Performance Calibration Summary",scope: "Workforce",  generated: "Apr 15, 2026", format: "PDF"  },
];

export default function AdminReports() {
  const [tab, setTab] = useState<ReportTab>("executive");

  const totalFTE = WORKFORCE_DATA.reduce((a, r) => a + r.fte, 0);
  const totalRevenue = FINANCE_DATA.reduce((a, r) => a + r.revenue, 0);
  const avgGM = Math.round(FINANCE_DATA.reduce((a, r) => a + r.gm, 0) / FINANCE_DATA.length);
  const avgUtilisation = Math.round(WORKFORCE_DATA.reduce((a, r) => a + r.utilisation, 0) / WORKFORCE_DATA.length);

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Reports & Analytics" }]}
        eyebrow="Governance"
        title="Executive Reports & Analytics"
        subtitle="Executive dashboards across workforce, finance, recruitment and compliance. Q1 FY26 business review ready."
        actions={
          <>
            <button className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              <Download className="w-3.5 h-3.5" /> Export Deck
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Total FTEs",      value: totalFTE.toLocaleString("en-IN"), icon: Users,      accent: VIOLET,  delta: "Across all engagements" },
          { label: "Revenue MTD",     value: `₹${totalRevenue.toFixed(1)}Cr`, icon: Wallet, accent: EMERALD, delta: "Apr 2026 cycle" },
          { label: "Avg GM %",        value: `${avgGM}%`,              icon: TrendingUp, accent: GOLD,    delta: "Gross margin blended" },
          { label: "Avg Utilisation", value: `${avgUtilisation}%`,     icon: BarChart3,  accent: NAVY,    delta: "Billable FTE efficiency" },
        ]} />

        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          {([
            ["executive", "Executive Summary"],
            ["workforce", "Workforce"],
            ["finance",   "Finance"],
            ["compliance","Compliance"],
          ] as [ReportTab, string][]).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-lg text-[12px] font-bold transition-all ${tab === k ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={tab === k ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {l}
            </button>
          ))}
        </div>

        {tab === "executive" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="Revenue by Client (Apr 2026)">
                <div className="p-5 space-y-3">
                  {FINANCE_DATA.map(r => (
                    <div key={r.client}>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="font-semibold text-slate-700">{r.client}</span>
                        <span className="font-black text-slate-900">₹{r.revenue.toFixed(2)}Cr</span>
                      </div>
                      <MiniBar value={r.revenue} max={13} color={EMERALD} />
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="FTE Utilisation by Client">
                <div className="p-5 space-y-3">
                  {WORKFORCE_DATA.map(r => (
                    <div key={r.client}>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="font-semibold text-slate-700">{r.client}</span>
                        <span className="font-black" style={{ color: r.utilisation >= 90 ? EMERALD : r.utilisation >= 80 ? GOLD : "#dc2626" }}>
                          {r.utilisation}%
                        </span>
                      </div>
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${r.utilisation}%`,
                          backgroundColor: r.utilisation >= 90 ? EMERALD : r.utilisation >= 80 ? GOLD : "#dc2626"
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            <Card title="Saved Reports" action={
              <button className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> Schedule Report
              </button>
            }>
              <div className="divide-y divide-slate-100">
                {REPORTS_LIST.map(r => (
                  <div key={r.name} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/60">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-black text-white shrink-0"
                      style={{ backgroundColor: r.scope === "Finance" ? EMERALD : r.scope === "Compliance" ? GOLD : VIOLET }}>
                      {r.format}
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-slate-900">{r.name}</p>
                      <p className="text-[11px] text-slate-500">{r.scope} · Generated: {r.generated}</p>
                    </div>
                    <button className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}

        {tab === "workforce" && (
          <Card title="Workforce — Per-Client Breakdown">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Client","FTEs","Utilisation","On Bench","Attrition %"].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {WORKFORCE_DATA.map(r => (
                    <tr key={r.client} className="hover:bg-slate-50/50">
                      <td className="px-5 py-3.5 text-[13px] font-bold text-slate-900">{r.client}</td>
                      <td className="px-5 py-3.5 text-[13px] font-semibold text-slate-700">{r.fte}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-bold" style={{ color: r.utilisation >= 90 ? EMERALD : GOLD }}>{r.utilisation}%</span>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] font-semibold text-slate-700">{r.bench}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-bold" style={{ color: r.attrition <= 2 ? EMERALD : r.attrition <= 4 ? GOLD : "#dc2626" }}>{r.attrition}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === "finance" && (
          <Card title="Finance — Per-Client P&L Summary">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Client","Revenue (Cr)","Gross Margin","AR Ageing (days)","Status"].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {FINANCE_DATA.map(r => (
                    <tr key={r.client} className="hover:bg-slate-50/50">
                      <td className="px-5 py-3.5 text-[13px] font-bold text-slate-900">{r.client}</td>
                      <td className="px-5 py-3.5 text-[13px] font-bold text-slate-700">₹{r.revenue.toFixed(2)}Cr</td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-bold" style={{ color: r.gm >= 37 ? EMERALD : r.gm >= 33 ? GOLD : "#dc2626" }}>{r.gm}%</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-bold" style={{ color: r.arAgeing === 0 ? EMERALD : r.arAgeing <= 30 ? GOLD : "#dc2626" }}>
                          {r.arAgeing === 0 ? "—" : `${r.arAgeing}d`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <Pill color={r.arAgeing === 0 ? "emerald" : r.arAgeing <= 30 ? "amber" : "rose"}>
                          {r.arAgeing === 0 ? "Clear" : r.arAgeing <= 30 ? "Due Soon" : "Overdue"}
                        </Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === "compliance" && (
          <Card title="Statutory Compliance Heatmap — May 2026">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["State","PF","ESI","PT","TDS Q4","Status"].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {COMPLIANCE_DATA.map(r => (
                    <tr key={r.state} className="hover:bg-slate-50/50">
                      <td className="px-5 py-3.5 text-[13px] font-bold text-slate-900">{r.state}</td>
                      {[r.pf, r.esi, r.pt, r.tds].map((v, i) => (
                        <td key={i} className="px-5 py-3.5">
                          <Pill color={v === "Filed" ? "emerald" : "amber"}>{v}</Pill>
                        </td>
                      ))}
                      <td className="px-5 py-3.5">
                        <div className={`w-3 h-3 rounded-full inline-block`}
                          style={{ backgroundColor: r.status === "Green" ? EMERALD : GOLD }} />
                        <span className="text-[12px] font-bold ml-2" style={{ color: r.status === "Green" ? EMERALD : GOLD }}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </Section>
    </div>
  );
}
