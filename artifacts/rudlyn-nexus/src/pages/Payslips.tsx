import { Link } from "wouter";
import { FileText, Download, TrendingUp, IndianRupee, Receipt, ArrowUp, BarChart3, PiggyBank, Calendar } from "lucide-react";
import PageBanner, { StatCard, SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { downloadPolicyPDF } from "@/lib/download";
import { useToast } from "@/hooks/use-toast";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const PAYSLIP_MONTHS = ["May","Apr","Mar","Feb","Jan","Dec","Nov","Oct","Sep","Aug"];
const PAYSLIP_YEARS =  [2026, 2026, 2026, 2026, 2026, 2025, 2025, 2025, 2025, 2025];
const NET_PAYS = [72300, 71800, 72100, 71200, 72300, 68900, 68400, 67800, 68200, 67500];
const GROSS =   [84250, 84250, 84250, 84250, 84250, 81000, 81000, 81000, 81000, 81000];
const DEDUCT =  [11950, 12450, 12150, 13050, 11950, 12100, 12600, 13200, 12800, 13500];

export default function Payslips() {
  const { toast } = useToast();
  const maxNet = Math.max(...NET_PAYS);

  const downloadPayslip = (i: number) => {
    const month = PAYSLIP_MONTHS[i], year = PAYSLIP_YEARS[i], net = NET_PAYS[i];
    const gross = GROSS[i], deduct = DEDUCT[i];
    const body = `Employee:        Arjun Patra (RUD-2024-0847)\nDesignation:     Sr. Marketing Manager\nDepartment:      Brand & Performance Marketing\nLocation:        Mumbai, Maharashtra · India\nPay Period:      ${month} ${year}\n\nEARNINGS\n--------\nBasic Salary                        ₹${(gross*0.5).toLocaleString("en-IN")}\nHRA                                 ₹${(gross*0.2).toLocaleString("en-IN")}\nSpecial Allowance                   ₹${(gross*0.2).toLocaleString("en-IN")}\nConveyance + Other                  ₹${(gross*0.1).toLocaleString("en-IN")}\nGross Earnings                      ₹${gross.toLocaleString("en-IN")}\n\nDEDUCTIONS\n----------\nIncome Tax (TDS)                    ₹${Math.round(deduct*0.55).toLocaleString("en-IN")}\nProvident Fund                      ₹${Math.round(deduct*0.35).toLocaleString("en-IN")}\nProfessional Tax                    ₹${Math.round(deduct*0.10).toLocaleString("en-IN")}\nTotal Deductions                    ₹${deduct.toLocaleString("en-IN")}\n\nNET PAY                             ₹${net.toLocaleString("en-IN")}\nCredited to HDFC Bank ****4521 on ${month} 28, ${year}\n\nThis is a system-generated payslip. For queries, contact payroll@rudlyn.com.`;
    downloadPolicyPDF(`Payslip — ${month} ${year}`, body);
    toast({ title: "Payslip downloaded", description: `${month} ${year} · ₹${net.toLocaleString("en-IN")}` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Payslip Centre" subtitle="Monthly payslips · Download history · Earnings & deductions · Annual summary"
        image={IMGS.payslips} badge={{ label: "Payroll Records" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="YTD Earnings"   value="₹4,31,250" icon={TrendingUp} color="#059669" sub="Jan–May 2026" />
          <StatCard label="YTD Deductions" value="₹60,750"   icon={Receipt}    color="#DC2626" sub="Tax + PF + PT" />
          <StatCard label="YTD Net Pay"    value="₹3,61,500" icon={IndianRupee} color={B.primary} sub="Credited to bank" />
          <StatCard label="Avg Monthly"    value="₹72,060"   icon={BarChart3}  color="#D97706" sub="FY26 average" />
        </div>

        {/* Net pay trend bars */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4" style={{ color: B.primary }} />
            <span className="text-[13px] font-bold" style={{ color: B.primary }}>Net Pay Trend (Last 10 Months)</span>
          </div>
          <div className="flex items-end gap-3 h-24 mb-2">
            {NET_PAYS.map((val, i) => {
              const h = (val / maxNet) * 80;
              const isCurrent = i === 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  {isCurrent && <span className="text-[8px] font-black" style={{ color: B.gold }}>NOW</span>}
                  <div className="group relative w-full rounded-t-xl cursor-pointer hover:opacity-90 transition-all"
                    style={{ height: `${h}px`, background: isCurrent ? `linear-gradient(to top, ${B.primary}, ${B.cyan})` : B.primary + "40" }}>
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap">
                      {fmt(val)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-3">
            {PAYSLIP_MONTHS.map((m, i) => (
              <div key={i} className="flex-1 text-center text-[8px] font-bold" style={{ color: i === 0 ? B.gold : "#94A3B8" }}>{m}</div>
            ))}
          </div>
        </div>

        {/* Payslip cards */}
        <SectionCard title="All Payslips" icon={FileText}>
          {false ? (
            <div className="p-5 grid grid-cols-2 md:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="h-44 bg-slate-50 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {PAYSLIP_MONTHS.map((m, i) => ({
                id: i, month: m, year: PAYSLIP_YEARS[i], grossPay: GROSS[i], netPay: NET_PAYS[i],
                deductions: DEDUCT[i], status: "Published",
              })).map((ps, i) => (
                <div key={ps.id ?? i} className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 mb-1">{(ps as any).year}</div>
                      <h3 className="text-[17px] font-black" style={{ color: B.primary }}>{(ps as any).month}</h3>
                    </div>
                    <StatusPill status={(ps as any).status ?? "Published"} />
                  </div>
                  {/* Earnings breakdown mini */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Gross Earnings</span>
                      <span className="font-bold text-emerald-600">{fmt((ps as any).grossPay ?? GROSS[i])}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Total Deductions</span>
                      <span className="font-bold text-rose-500">−{fmt((ps as any).deductions ?? DEDUCT[i])}</span>
                    </div>
                    <div className="h-px bg-slate-100 my-1" />
                    <div className="flex justify-between text-[13px]">
                      <span className="font-bold text-slate-700">Net Pay</span>
                      <span className="font-black" style={{ color: B.primary }}>{fmt((ps as any).netPay ?? NET_PAYS[i])}</span>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div className="h-full rounded-full" style={{ width: `${((ps as any).netPay ?? NET_PAYS[i]) / maxNet * 100}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                  </div>
                  {/* Download */}
                  <button onClick={() => downloadPayslip(i)} className="w-full flex items-center justify-center gap-2 text-[11px] font-bold py-2 rounded-xl border transition-all group-hover:text-white group-hover:border-transparent"
                    style={{ color: B.primary, borderColor: B.primary + "30", backgroundColor: "transparent" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = B.primary; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}>
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Annual summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: IndianRupee, label: "Total Gross FY26",    value: "₹10,11,000", color: "#059729", sub: "Apr 25–Mar 26",         href: undefined },
            { icon: PiggyBank,  label: "PF Contribution FY26",value: "₹1,22,400",  color: "#7C3AED", sub: "Employee + Employer",   href: undefined },
            { icon: Calendar,   label: "Form 16 Available",   value: "Jun 15, 2026", color: B.primary, sub: "Download from HR portal", href: "/documents" },
          ].map(s => {
            const inner = (
              <>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                  <s.icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                  <p className="text-[18px] font-black" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[10px] text-slate-400">{s.sub}</p>
                </div>
              </>
            );
            return s.href ? (
              <Link key={s.label} href={s.href} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer">
                {inner}
              </Link>
            ) : (
              <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
