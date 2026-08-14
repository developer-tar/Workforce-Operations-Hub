import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart3, Download, TrendingUp, Users, DollarSign,
  ShieldCheck, Clock, GraduationCap, Star
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { ONBOARDED, fmtUSDK, horizonRosterForMonth, periodToISO } from "@/lib/clientData";
import { downloadCSV, downloadPolicyPDF } from "@/lib/download";

// Operational history (leave / timesheet / training / SLA) is retained as recorded.
// Headcount and payroll are DERIVED from the canonical ONBOARDED roster (clientData.ts)
// per billing month, so figures never drift from the single source of truth.
// payrollL = monthly CTC cost (our cost, ₹L) = Σ(ctcAnnual)/12 for the engaged roster.
// Billing is a separate fixed-fee-per-FTE rate card and is NOT derived from payroll.
const WF_HISTORY = [
  { month: "Jun 2025", leaveDays: 18, timesheetHrs: 1824, trainingHrs: 48,  sla: 94 },
  { month: "Jul 2025", leaveDays: 14, timesheetHrs: 1982, trainingHrs: 56,  sla: 96 },
  { month: "Aug 2025", leaveDays: 22, timesheetHrs: 1910, trainingHrs: 32,  sla: 95 },
  { month: "Sep 2025", leaveDays: 11, timesheetHrs: 2134, trainingHrs: 72,  sla: 97 },
  { month: "Oct 2025", leaveDays: 16, timesheetHrs: 2080, trainingHrs: 40,  sla: 96 },
  { month: "Nov 2025", leaveDays: 20, timesheetHrs: 2210, trainingHrs: 88,  sla: 98 },
  { month: "Dec 2025", leaveDays: 31, timesheetHrs: 1890, trainingHrs: 24,  sla: 95 },
  { month: "Jan 2026", leaveDays: 14, timesheetHrs: 2240, trainingHrs: 64,  sla: 97 },
  { month: "Feb 2026", leaveDays: 12, timesheetHrs: 2016, trainingHrs: 56,  sla: 98 },
  { month: "Mar 2026", leaveDays: 18, timesheetHrs: 2312, trainingHrs: 80,  sla: 99 },
  { month: "Apr 2026", leaveDays: 16, timesheetHrs: 2420, trainingHrs: 96,  sla: 98 },
  { month: "May 2026", leaveDays: 10, timesheetHrs: 2480, trainingHrs: 48,  sla: 97 },
];

const WF = WF_HISTORY.map(m => {
  const roster = horizonRosterForMonth(periodToISO(m.month));
  const payrollL = roster.reduce((s, e) => s + e.ctcAnnual, 0) / 12 / 1e5;
  return { ...m, headcount: roster.length, payrollL: Math.round(payrollL * 10) / 10 };
});

const REPORT_PACKS = [
  { id: "workforce-may", label: "Workforce Summary — May 2026",     desc: "Headcount, payroll, leave & attendance",    tag: "Monthly",    color: B.primary },
  { id: "payroll-q1",   label: "Payroll Register — Q1 FY27",       desc: "Per-FTE CTC, statutory deductions, net pay", tag: "Quarterly",  color: B.emerald },
  { id: "compliance",   label: "Compliance Certificate — FY27",     desc: "PF · ESI · PT · TDS · DPDP · ISO posture",  tag: "Compliance", color: B.violet },
  { id: "performance",  label: "Performance Pack — Q4 FY26",        desc: "Ratings, promotion outcomes, 360° feedback", tag: "Quarterly",  color: B.gold },
  { id: "tenure",       label: "Retention & Tenure Report — FY26",  desc: "Attrition, tenure bands, retention actions", tag: "Annual",     color: B.magenta },
  { id: "training",     label: "L&D Report — FY26–27",              desc: "Certifications, hours, sponsors, ROI",       tag: "Annual",     color: "#7c3aed" },
];

type TPayload = { value?: number | string | (string | number)[] };
function ChartTooltip({ active, payload, label, unit = "" }: { active?: boolean; payload?: TPayload[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-4 py-3 pointer-events-none">
      <div className="text-[9.5px] font-black uppercase tracking-widest text-slate-400 mb-0.5">{label}</div>
      <div className="text-[17px] font-black" style={{ color: B.primary }}>{Number(payload[0].value)}{unit}</div>
    </div>
  );
}

export default function ClientReports() {
  const { toast } = useToast();
  const last  = WF[WF.length - 1];
  const first = WF[0];
  const totalPayroll   = WF.reduce((s, m) => s + m.payrollL, 0);
  const totalTraining  = WF.reduce((s, m) => s + m.trainingHrs, 0);
  const avgSLA         = Math.round(WF.reduce((s, m) => s + m.sla, 0) / WF.length);
  const activeCount    = ONBOARDED.filter(e => e.status === "active").length;

  const downloadCsv = () => {
    const headers = ["Month", "Headcount", "Payroll ($K)", "Leave Days", "Timesheet Hrs", "Training Hrs", "SLA Score"];
    const rows = [headers, ...WF.map(m => [m.month, m.headcount, (m.payrollL * 100 / 83.5).toFixed(1), m.leaveDays, m.timesheetHrs, m.trainingHrs, m.sla])];
    downloadCSV(`rudlyn-workforce-${Date.now()}.csv`, rows);
    toast({ title: "CSV downloaded", description: `${WF.length} months · Workforce & operations data` });
  };

  const downloadPdf = () => {
    const body = `GCC Workforce Operations Report\nPartner:           Horizon Foods Ltd.\nDelivered by:      Rudlyn Technology Pvt. Ltd.\nPeriod:            ${first.month} – ${last.month}\n\nKEY HIGHLIGHTS\n--------------\n• Headcount grew from ${first.headcount} → ${last.headcount} FTEs (+${last.headcount - first.headcount})\n• Total payroll disbursed: ${fmtUSDK(totalPayroll * 1e5)} USD (12 months)\n• Total training hours: ${totalTraining} hrs across all FTEs\n• Average SLA score: ${avgSLA}/100\n• Active FTEs as of May 2026: ${activeCount}\n\nMONTHLY BREAKDOWN\n-----------------\n${WF.map(m => `${m.month.padEnd(12)}  HC ${String(m.headcount).padStart(3)}  Payroll $${(m.payrollL * 100 / 83.5).toFixed(1)}K  Leave ${String(m.leaveDays).padStart(3)}d  Timesheet ${String(m.timesheetHrs).padStart(5)}h  Training ${String(m.trainingHrs).padStart(3)}h  SLA ${m.sla}`).join("\n")}\n\nReport prepared by Rudlyn Partner Operations team.\nFor queries: ops@rudlyn.com | ${last.month} data cut-off`;
    downloadPolicyPDF("GCC Workforce Operations Report — 12 Months", body);
    toast({ title: "Report downloaded", description: "12-month workforce operations · PDF" });
  };

  const downloadPack = (r: typeof REPORT_PACKS[0]) => {
    const body = `${r.label}\n\nPrepared by Rudlyn Partner Operations\nFor: Horizon Foods Ltd.\n\n${r.desc}\n\nThis is a system-generated summary. The full report is available from your PSM.\nFor queries: ops@rudlyn.com`;
    downloadPolicyPDF(r.label, body);
    toast({ title: "Downloaded", description: r.label });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Workforce & Operations Reports" subtitle="Headcount · Payroll · Compliance · Attendance · Performance · L&D — all in one download centre"
        image={IMGS.attribution} badge={{ label: `${last.month} current` }}
        actions={
          <div className="flex gap-2">
            <button onClick={downloadCsv} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11.5px] font-bold bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-colors">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={downloadPdf} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11.5px] font-bold text-white shadow-md transition-all hover:scale-[1.02]" style={{ backgroundColor: B.gold, color: "#1f1003" }}>
              <Download className="w-3.5 h-3.5" /> Full PDF
            </button>
          </div>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active FTEs"      value={String(activeCount)}                   icon={Users}         color={B.primary} sub={`+${last.headcount - first.headcount} since ${first.month}`} />
          <StatCard label="Payroll (12 mo)"  value={fmtUSDK(totalPayroll * 1e5)}           icon={DollarSign}    color={B.emerald} sub="Gross · USD" />
          <StatCard label="Avg SLA Score"    value={`${avgSLA}/100`}                       icon={ShieldCheck}   color={B.violet}  sub="Across all months" />
          <StatCard label="Training Hours"   value={totalTraining.toLocaleString("en-US")} icon={GraduationCap} color={B.gold}    sub="Sponsored · all FTEs" />
        </div>

        <SectionCard title="GCC headcount · 12-month growth">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={WF} margin={{ top: 10, right: 4, left: -28, bottom: 0 }} barCategoryGap="42%">
              <defs>
                <linearGradient id="hcBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={B.emerald} />
                  <stop offset="100%" stopColor={B.primary} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tickFormatter={(m: string) => m.slice(0, 3)} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[0, "auto"]} tickCount={5} />
              <Tooltip content={(props) => <ChartTooltip {...props} unit=" FTEs" />} cursor={{ fill: "#f8fafc", radius: 4 }} />
              <Bar dataKey="headcount" fill="url(#hcBarGrad)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Monthly workforce register">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200">
                  <th className="py-3 pr-4">Month</th>
                  <th className="py-3 pr-4 text-right">Headcount</th>
                  <th className="py-3 pr-4 text-right">Payroll ($K)</th>
                  <th className="py-3 pr-4 text-right">Leave Days</th>
                  <th className="py-3 pr-4 text-right">Timesheet Hrs</th>
                  <th className="py-3 pr-4 text-right">Training Hrs</th>
                  <th className="py-3 text-right">SLA Score</th>
                </tr>
              </thead>
              <tbody>
                {[...WF].reverse().map(m => (
                  <tr key={m.month} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 pr-4 font-bold text-slate-900">{m.month}</td>
                    <td className="py-3 pr-4 text-right font-bold" style={{ color: B.primary }}>{m.headcount}</td>
                    <td className="py-3 pr-4 text-right">{fmtUSDK(m.payrollL * 1e5)}</td>
                    <td className="py-3 pr-4 text-right">{m.leaveDays}d</td>
                    <td className="py-3 pr-4 text-right">{m.timesheetHrs.toLocaleString("en-US")}</td>
                    <td className="py-3 pr-4 text-right">{m.trainingHrs}</td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${m.sla}%`, background: `linear-gradient(90deg, ${B.emerald}, ${B.primary})` }} />
                        </div>
                        <span className="font-bold text-slate-700 w-8">{m.sla}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Download centre · available packs"
          action={<span className="text-[11px] font-bold text-slate-500">{REPORT_PACKS.length} reports available</span>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {REPORT_PACKS.map(r => (
              <div key={r.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:shadow-md hover:border-slate-300 transition-all">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: r.color + "18" }}>
                  <BarChart3 className="w-4 h-4" style={{ color: r.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-black text-slate-900 truncate">{r.label}</div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{r.desc}</div>
                  <span className="inline-block mt-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded" style={{ backgroundColor: r.color + "18", color: r.color }}>{r.tag}</span>
                </div>
                <button onClick={() => downloadPack(r)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 shrink-0 mt-0.5">
                  <Download className="w-3 h-3" /> PDF
                </button>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="SLA performance · 12-month trend">
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={WF} margin={{ top: 10, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="slaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={B.violet} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={B.violet} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tickFormatter={(m: string) => m.slice(0, 3)} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[90, 100]} tickCount={6} />
              <Tooltip content={(props) => <ChartTooltip {...props} unit="/100" />} />
              <Area type="monotone" dataKey="sla" stroke={B.violet} strokeWidth={2.5} fill="url(#slaAreaGrad)" dot={false} activeDot={{ r: 4, fill: B.violet, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 text-[10.5px] text-slate-500">
            <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" style={{ color: B.emerald }} /> Avg SLA: <strong className="text-slate-800">{avgSLA}/100</strong></span>
            <span>·</span>
            <span className="flex items-center gap-1"><Star className="w-3 h-3" style={{ color: B.gold }} /> Peak: <strong className="text-slate-800">{Math.max(...WF.map(m => m.sla))}/100</strong></span>
            <span>·</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" style={{ color: B.primary }} /> {WF.length} months tracked</span>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
