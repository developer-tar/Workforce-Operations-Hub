import { useEffect, useState } from "react";
import { IndianRupee, Play, Download, ShieldCheck, Users, Calendar, CheckCircle2, Clock, AlertCircle, Banknote, Zap } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA, ROSE } from "./_shared";
import { getSalaryPayments, updatePaymentStatus, markAllPaid, getPayCycle, SalaryPayment, SALARY_EVENT } from "@/lib/salaryStore";
import { useToast } from "@/hooks/use-toast";

const RUNS = [
  { period: "Apr 2026", count: 8412, gross: "₹38.42 Cr", taxes: "₹6.84 Cr", net: "₹28.41 Cr", status: "Released",  released: "30 Apr",  by: "Meera I." },
  { period: "Mar 2026", count: 8367, gross: "₹38.06 Cr", taxes: "₹6.78 Cr", net: "₹28.12 Cr", status: "Released",  released: "31 Mar",  by: "Meera I." },
  { period: "Feb 2026", count: 8298, gross: "₹37.71 Cr", taxes: "₹6.71 Cr", net: "₹27.84 Cr", status: "Released",  released: "28 Feb",  by: "Meera I." },
  { period: "Jan 2026", count: 8234, gross: "₹37.38 Cr", taxes: "₹6.65 Cr", net: "₹27.55 Cr", status: "Released",  released: "31 Jan",  by: "Meera I." },
];

const COMPONENTS = [
  { name: "Basic salary",         amount: "₹19.21 Cr", pct: 50.0 },
  { name: "HRA",                  amount: "₹7.68 Cr",  pct: 20.0 },
  { name: "Special allowance",    amount: "₹5.76 Cr",  pct: 15.0 },
  { name: "LTA & medical",        amount: "₹1.92 Cr",  pct: 5.0 },
  { name: "Variable pay",         amount: "₹2.30 Cr",  pct: 6.0 },
  { name: "Employer PF & ESI",    amount: "₹1.55 Cr",  pct: 4.0 },
];

const STATUTORY = [
  { name: "PF (12% + 12%)",            value: "₹4.61 Cr", status: "Filed",  due: "15 May" },
  { name: "ESI (3.25% + 0.75%)",       value: "₹0.92 Cr", status: "Filed",  due: "15 May" },
  { name: "Professional Tax (state)",  value: "₹0.18 Cr", status: "Pending",due: "30 May" },
  { name: "TDS u/s 192",               value: "₹6.84 Cr", status: "Filed",  due: "07 May" },
  { name: "Labour Welfare Fund",       value: "₹0.04 Cr", status: "Filed",  due: "30 Jun" },
];

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function PayStatusBadge({ s }: { s: SalaryPayment["status"] }) {
  const cfg = {
    paid:       { bg: "#d1fae5", fg: "#065f46", label: "Credited",   icon: CheckCircle2 },
    processing: { bg: "#fef3c7", fg: "#92400e", label: "Processing", icon: Clock },
    scheduled:  { bg: "#dbeafe", fg: "#1e40af", label: "Scheduled",  icon: Calendar },
    "on-hold":  { bg: "#fee2e2", fg: "#991b1b", label: "On Hold",    icon: Clock },
  }[s];
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.fg }}>
      <Icon className="w-2.5 h-2.5" />{cfg.label}
    </span>
  );
}

export default function AdminPayroll() {
  const { toast } = useToast();
  const [payments, setPayments] = useState<SalaryPayment[]>(() => getSalaryPayments());
  const cycle = getPayCycle();

  const refresh = () => setPayments(getSalaryPayments());

  useEffect(() => {
    const onUpdate = () => refresh();
    window.addEventListener(SALARY_EVENT, onUpdate);
    return () => window.removeEventListener(SALARY_EVENT, onUpdate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMarkPaid = (empId: string, empName: string) => {
    updatePaymentStatus(empId, "paid");
    refresh();
    toast({ title: "Payment marked as credited", description: `${empName} · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` });
  };

  const handleMarkAllPaid = () => {
    markAllPaid();
    refresh();
    toast({ title: "All May 2026 salaries marked as credited", description: `${payments.length} employees · Rudlyn Finance — Rashmi Gupta` });
  };

  const paidCount = payments.filter(p => p.status === "paid").length;
  const pendingCount = payments.filter(p => p.status !== "paid").length;

  const handleDownloadBankFile = () => {
    const esc = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = [
      "Employee ID", "Employee Name", "Client", "Role",
      "Bank Account", "Gross (INR)", "Deductions (INR)", "Net Pay (INR)",
      "Status", "Credit Date", "Reference",
    ];
    const rows = payments.map(p => [
      p.empId, p.empName, p.client, p.role,
      p.bank, p.grossINR, p.deductionsINR, p.netINR,
      p.status, cycle.creditDate, p.reference ?? "",
    ]);
    const totalNet = payments.reduce((s, p) => s + p.netINR, 0);
    const totalGross = payments.reduce((s, p) => s + p.grossINR, 0);
    const totalDed = payments.reduce((s, p) => s + p.deductionsINR, 0);
    const totalRow = [
      "", `TOTAL · ${payments.length} FTEs`, "", "", "",
      totalGross, totalDed, totalNet, "", cycle.creditDate, "",
    ];
    const csv = [header, ...rows, totalRow]
      .map(r => r.map(esc).join(","))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const fileName = `bank-file-${cycle.period.replace(/\s+/g, "-").toLowerCase()}.csv`;
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Bank file downloaded",
      description: `NEFT/RTGS disbursement file for ${cycle.period} (${payments.length} FTEs) ready. Upload to ICICI Corporate Banking.`,
    });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Payroll" }]}
        eyebrow="Finance"
        title="Payroll Runs"
        subtitle="Process monthly payroll for 8,412 FTEs across 248 client engagements. All statutory filings tracked."
        actions={
          <>
            <button onClick={handleDownloadBankFile}
              className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Download bank file
            </button>
            <button onClick={() => toast({ title: "Payroll run initiated", description: "May 2026 payroll processing started for 8,412 FTEs. Estimated completion: 2–3 hours. Rashmi Gupta notified." })}
              className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              <Play className="w-3.5 h-3.5 fill-white" /> Run May 2026 payroll
            </button>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "April Gross",  value: "₹38.42 Cr", delta: "+0.95% MoM",     deltaTone: "up",   icon: IndianRupee, accent: VIOLET },
          { label: "FTEs Paid",    value: "8,412",     delta: "100% on time",   deltaTone: "up",   icon: Users,       accent: EMERALD },
          { label: "Statutory",    value: "₹12.59 Cr", delta: "All filed",      deltaTone: "up",   icon: ShieldCheck, accent: GOLD },
          { label: "Avg Net (FTE)",value: "₹33,772",   delta: "Cycle 30 days",  deltaTone: "flat", icon: Calendar,    accent: NAVY },
        ]} />

        <Card title="Recent payroll runs">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Period</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">FTEs</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Gross</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Taxes & Stat.</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Net Disbursed</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Released</th>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Approved by</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RUNS.map(r => (
                <tr key={r.period} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-slate-900">{r.period}</td>
                  <td className="px-3 py-3 text-right text-slate-700">{r.count.toLocaleString("en-IN")}</td>
                  <td className="px-3 py-3 text-right font-semibold text-slate-900">{r.gross}</td>
                  <td className="px-3 py-3 text-right text-slate-700">{r.taxes}</td>
                  <td className="px-3 py-3 text-right font-bold" style={{ color: EMERALD }}>{r.net}</td>
                  <td className="px-3 py-3"><Pill color="emerald"><CheckCircle2 className="w-3 h-3 mr-1 inline" />{r.status}</Pill></td>
                  <td className="px-3 py-3 text-slate-700">{r.released}</td>
                  <td className="px-5 py-3 text-slate-700">{r.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card title="April · pay components" subtitle="Gross break-up across the 8,412 FTEs">
            <div className="px-5 py-4 space-y-3">
              {COMPONENTS.map(c => (
                <div key={c.name}>
                  <div className="flex items-center justify-between text-[12.5px] mb-1">
                    <span className="text-slate-700">{c.name}</span>
                    <span className="font-bold text-slate-900">{c.amount}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${c.pct * 2}%`, background: `linear-gradient(90deg, ${VIOLET}, ${MAGENTA})` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="April · statutory filings" subtitle="PF, ESI, PT, TDS, LWF — month-end ledger">
            <div className="divide-y divide-slate-100">
              {STATUTORY.map(s => {
                const isPending = s.status === "Pending";
                return (
                  <div key={s.name} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      {isPending ? <Clock className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      <div>
                        <div className="text-[12.5px] font-semibold text-slate-900">{s.name}</div>
                        <div className="text-[10.5px] text-slate-500">Due {s.due}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[12.5px] font-bold text-slate-900">{s.value}</div>
                      <Pill color={isPending ? "amber" : "emerald"}>{s.status}</Pill>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* May 2026 Per-Employee Disbursement — Horizon Foods */}
        <Card title="May 2026 · Per-FTE Salary Disbursement — Horizon Foods"
          subtitle={`Cycle: ${cycle.period} · Credit date: ${cycle.creditDate} · ${paidCount}/${payments.length} credited`}>
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="text-[12px] text-slate-600">
                <span className="font-bold text-emerald-600">{paidCount}</span> credited &nbsp;·&nbsp;
                <span className="font-bold text-amber-600">{payments.filter(p => p.status === "processing").length}</span> processing &nbsp;·&nbsp;
                <span className="font-bold text-blue-600">{payments.filter(p => p.status === "scheduled").length}</span> scheduled
              </div>
            </div>
            {pendingCount > 0 && (
              <button onClick={handleMarkAllPaid}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-white shadow-sm hover:opacity-90 transition-all"
                style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                <Zap className="w-3.5 h-3.5" /> Mark All Credited ({pendingCount})
              </button>
            )}
          </div>
          <table className="w-full text-[12px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Employee</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Role</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Gross</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Net Pay</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Bank</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Reference</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map(p => (
                <tr key={p.empId} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>{p.empInitials}</div>
                      <div>
                        <div className="font-bold text-slate-900">{p.empName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{p.empId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{p.role}</td>
                  <td className="px-3 py-3 text-right text-slate-700">{fmtINR(p.grossINR)}</td>
                  <td className="px-3 py-3 text-right font-bold" style={{ color: EMERALD }}>{fmtINR(p.netINR)}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">{p.bank}</td>
                  <td className="px-3 py-3"><PayStatusBadge s={p.status} /></td>
                  <td className="px-3 py-3 font-mono text-[10px] text-slate-400">{p.reference ?? "—"}</td>
                  <td className="px-5 py-3 text-right">
                    {p.status !== "paid" && (
                      <button onClick={() => handleMarkPaid(p.empId, p.empName)}
                        className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50 transition-all flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-black">
                <td className="px-5 py-3 text-[12px]">Total · {payments.length} FTEs</td>
                <td />
                <td className="px-3 py-3 text-right text-slate-700">{fmtINR(payments.reduce((s, p) => s + p.grossINR, 0))}</td>
                <td className="px-3 py-3 text-right" style={{ color: EMERALD }}>{fmtINR(payments.reduce((s, p) => s + p.netINR, 0))}</td>
                <td colSpan={4} />
              </tr>
            </tfoot>
          </table>
        </Card>

        <div className="rounded-2xl p-5 border border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 mt-0.5 text-amber-600" />
          <div className="flex-1">
            <div className="font-bold text-amber-900 text-[13px]">Professional Tax (Maharashtra) due in 17 days</div>
            <div className="text-[12px] text-amber-800 mt-0.5">184 FTEs across Mumbai & Pune offices. Auto-debit from Rudlyn ICICI escrow account scheduled 28 May.</div>
          </div>
          <button onClick={() => toast({ title: "Professional Tax review", description: "184 FTEs across Mumbai & Pune. Auto-debit from Rudlyn ICICI escrow scheduled 28 May. Confirm with finance team." })}
            className="px-3 py-1.5 text-[11.5px] font-bold rounded-lg bg-amber-600 text-white hover:bg-amber-700">Review</button>
        </div>
      </Section>
    </div>
  );
}
