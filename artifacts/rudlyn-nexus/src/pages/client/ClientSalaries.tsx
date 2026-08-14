import { DollarSign, Users, TrendingUp, CheckCircle2, Clock, Calendar, Banknote, ArrowRight } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { ONBOARDED, fmtUSD, fmtUSDK, fmtUSDM } from "@/lib/clientData";
import { getSalaryPayments, getPayCycle, SalaryPayment } from "@/lib/salaryStore";

const INR_TO_USD = 0.012;
const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function PayStatusBadge({ s }: { s: SalaryPayment["status"] }) {
  const cfg = {
    paid:       { bg: "#d1fae5", fg: "#065f46", icon: CheckCircle2, label: "Credited" },
    processing: { bg: "#fef3c7", fg: "#92400e", icon: Clock,        label: "Processing" },
    scheduled:  { bg: "#dbeafe", fg: "#1e40af", icon: Calendar,     label: "Scheduled" },
    "on-hold":  { bg: "#fee2e2", fg: "#991b1b", icon: Clock,        label: "On Hold" },
  }[s];
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.fg }}>
      <Icon className="w-2.5 h-2.5" /> {cfg.label}
    </span>
  );
}

export default function ClientSalaries() {
  const totalCtc     = ONBOARDED.reduce((s, e) => s + e.ctcAnnual, 0);
  const totalMonthly = ONBOARDED.reduce((s, e) => s + e.monthlyBill, 0);
  const salaryData   = getSalaryPayments();
  const cycle        = getPayCycle();
  const paid         = salaryData.filter(p => p.status === "paid").length;
  const processing   = salaryData.filter(p => p.status === "processing").length;
  const scheduled    = salaryData.filter(p => p.status === "scheduled").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Salaries & CTC" subtitle="Transparent compensation · Monthly payout status · Annualized cost — all in USD"
        image={IMGS.payroll} badge={{ label: "FY27 · May 2026" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Annualized CTC"  value={fmtUSDM(totalCtc)}     icon={DollarSign}  color={B.primary} sub={`${ONBOARDED.length} FTEs`} />
          <StatCard label="Monthly Outflow" value={fmtUSDK(totalMonthly)} icon={TrendingUp}  color={B.emerald} sub="Monthly GCC cost" />
          <StatCard label="Paid (May 2026)" value={String(paid)}          icon={CheckCircle2} color="#059669"  sub={`of ${ONBOARDED.length} employees`} />
          <StatCard label="In Pipeline"     value={String(processing + scheduled)} icon={Clock} color={B.gold} sub={`${processing} processing · ${scheduled} scheduled`} />
        </div>

        <SectionCard title="Compensation register · per employee · USD">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200">
                  <th className="py-3 pr-4">Employee</th>
                  <th className="py-3 pr-4">Level</th>
                  <th className="py-3 pr-4 text-right">Annual CTC</th>
                  <th className="py-3 pr-4 text-right">Monthly Bill</th>
                  <th className="py-3 pr-4 text-right">Take-home est.</th>
                  <th className="py-3 pr-4">May 2026 Pay</th>
                  <th className="py-3">Last credited</th>
                </tr>
              </thead>
              <tbody>
                {ONBOARDED.map(e => {
                  const takeHome = Math.round(e.monthlyBill * 0.74);
                  return (
                    <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10.5px] font-bold text-white shrink-0"
                            style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{e.initials}</div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-bold text-slate-900 truncate">{e.name}</div>
                            <div className="text-[10px] text-slate-500 truncate">{e.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: B.gold + "22", color: "#92400e" }}>{e.level}</span>
                      </td>
                      <td className="py-3 pr-4 text-right font-bold text-slate-900">{fmtUSDK(e.ctcAnnual)}</td>
                      <td className="py-3 pr-4 text-right font-bold" style={{ color: B.primary }}>{fmtUSD(e.monthlyBill)}</td>
                      <td className="py-3 pr-4 text-right text-slate-700">{fmtUSD(takeHome)}</td>
                      <td className="py-3 pr-4">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded inline-flex items-center gap-1"
                          style={{ backgroundColor: e.payStatus === "paid" ? "#d1fae5" : e.payStatus === "processing" ? "#fef3c7" : "#dbeafe",
                                   color: e.payStatus === "paid" ? "#065f46" : e.payStatus === "processing" ? "#92400e" : "#1e40af" }}>
                          {e.payStatus === "paid" ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                          {e.payStatus}
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Apr 28, 2026</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-black">
                  <td className="py-3 pr-4 text-[12px]">Total · {ONBOARDED.length} FTEs</td>
                  <td></td>
                  <td className="py-3 pr-4 text-right text-slate-900">{fmtUSDM(totalCtc)}/yr</td>
                  <td className="py-3 pr-4 text-right" style={{ color: B.primary }}>{fmtUSDK(totalMonthly)}/mo</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </SectionCard>

        {/* Live cycle steps */}
        <SectionCard title={`Payroll cycle · ${cycle.period}`}
          action={<span className="text-[11px] text-slate-400 font-medium">{paid}/{salaryData.length} credited · {cycle.creditDate}</span>}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-5 pb-5">
            {[
              {
                label: "Pay run initiated",
                date: cycle.runInitiatedOn ? `${cycle.runInitiatedOn}` : "Pending",
                detail: cycle.runInitiatedBy ?? "Rashmi Gupta, Finance",
                done: !!cycle.runInitiatedOn,
                active: !cycle.runInitiatedOn,
                icon: CheckCircle2,
              },
              {
                label: "Bank file submitted",
                date: cycle.bankFileOn ?? "Pending",
                detail: "Rudlyn ICICI Payroll A/C",
                done: !!cycle.bankFileOn,
                active: !!cycle.runInitiatedOn && !cycle.bankFileOn,
                icon: Banknote,
              },
              {
                label: "Salary credited",
                date: cycle.status === "credited" ? cycle.creditDate : `Expected: ${cycle.creditDate}`,
                detail: `${paid}/${salaryData.length} credited · ${processing} processing`,
                done: cycle.status === "credited",
                active: cycle.status === "bank_file_sent",
                icon: Calendar,
              },
            ].map((s, i) => {
              const color = s.done ? B.emerald : s.active ? "#d97706" : "#94a3b8";
              const Icon = s.icon;
              return (
                <div key={s.label} className="relative p-4 rounded-xl border-2 transition-all"
                  style={{ borderColor: color + "40", backgroundColor: s.done ? "#d1fae510" : s.active ? "#fef3c710" : "#f8fafc" }}>
                  {i < 2 && <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-300"><ArrowRight className="w-5 h-5" /></div>}
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2 shadow-sm" style={{ backgroundColor: color + "18" }}>
                    <Icon className={`w-4 h-4 ${s.active ? "animate-pulse" : ""}`} style={{ color }} />
                  </div>
                  <div className="text-[12.5px] font-bold text-slate-900">{s.label}</div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{s.detail}</div>
                  <div className="text-[9.5px] font-bold uppercase mt-2" style={{ color }}>
                    {s.done ? "Complete" : s.active ? "In progress" : "Pending"} · {s.date}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Per-employee May 2026 salary status */}
        <SectionCard title="May 2026 · Per-employee salary status"
          action={<span className="text-[11px] text-slate-400 font-medium">Real-time disbursement status</span>}>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-200 bg-slate-50">
                  <th className="py-3 px-5">Employee</th>
                  <th className="py-3 pr-4">Net Pay (INR)</th>
                  <th className="py-3 pr-4">Bank</th>
                  <th className="py-3 pr-4">May Status</th>
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Credit Date</th>
                </tr>
              </thead>
              <tbody>
                {salaryData.map(p => (
                  <tr key={p.empId} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10.5px] font-bold text-white shrink-0"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{p.empInitials}</div>
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-bold text-slate-900 truncate">{p.empName}</div>
                          <div className="text-[10px] text-slate-500 truncate">{p.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900">{fmtINR(p.netINR)}</td>
                    <td className="py-3 pr-4 text-slate-600 font-mono text-[11px]">{p.bank}</td>
                    <td className="py-3 pr-4"><PayStatusBadge s={p.status} /></td>
                    <td className="py-3 pr-4 text-slate-500 font-mono text-[10.5px]">{p.reference ?? "—"}</td>
                    <td className="py-3 pr-4 text-slate-500">{p.paidDate ?? p.scheduledDate}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-black bg-slate-50">
                  <td className="py-3 px-5">Total · {salaryData.length} employees</td>
                  <td className="py-3 pr-4 text-slate-900">{fmtINR(salaryData.reduce((s, p) => s + p.netINR, 0))}</td>
                  <td colSpan={4}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
