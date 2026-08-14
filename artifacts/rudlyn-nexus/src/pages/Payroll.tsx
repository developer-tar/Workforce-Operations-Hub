import { useState } from "react";
import { Link } from "wouter";
import { LOCAL_PAYSLIPS } from "@/lib/localData";
import { IndianRupee, TrendingUp, PiggyBank, FileText, ShieldCheck, ArrowUp, Info, Landmark, Calculator, CreditCard, ChevronRight, CheckCircle2, Clock, Banknote } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { getSalaryPayments, getPayCycle } from "@/lib/salaryStore";

const CTC_COMPONENTS = [
  { label: "Basic Salary",          value: 85000, pct: 40, type: "earning" },
  { label: "HRA",                   value: 34000, pct: 16, type: "earning" },
  { label: "Special Allowance",     value: 42500, pct: 20, type: "earning" },
  { label: "Performance Bonus",     value: 21250, pct: 10, type: "earning" },
  { label: "Medical Allowance",     value: 1500,  pct: 1,  type: "earning" },
  { label: "Provident Fund (EE)",   value: 10200, pct: 12, type: "deduction" },
  { label: "Professional Tax",      value: 200,   pct: 0,  type: "deduction" },
  { label: "Income Tax (TDS)",      value: 14800, pct: 7,  type: "deduction" },
];

const SAVINGS = [
  { label: "80C — ELSS / PPF",     declared: 150000, limit: 150000, pct: 100, color: "#059669" },
  { label: "80D — Health Premium", declared: 22000,  limit: 25000,  pct: 88,  color: B.primary },
  { label: "NPS (80CCD)",          declared: 50000,  limit: 50000,  pct: 100, color: "#7C3AED" },
  { label: "HRA Exemption",        declared: 34000,  limit: 34000,  pct: 100, color: "#059669" },
];

const MONTHLY_TREND = [82000,84000,83500,85000,85000,85000,86500,87000,87000,87000,87000,87000];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function Payroll() {
  const payslips = LOCAL_PAYSLIPS;


  const gross = CTC_COMPONENTS.filter(c => c.type === "earning").reduce((a, c) => a + c.value, 0);
  const deductions = CTC_COMPONENTS.filter(c => c.type === "deduction").reduce((a, c) => a + c.value, 0);
  const netPay = gross - deductions;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Payroll & Compensation" subtitle="CTC breakdown · Tax planning · Investment declarations · Salary trends"
        image={IMGS.payroll} badge={{ label: "Compensation & Benefits" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Gross Monthly"  value={fmt(gross)}   icon={IndianRupee} color="#059669" sub="Before deductions" />
          <StatCard label="Net Take-Home"  value={fmt(netPay)}  icon={CreditCard}  color={B.primary} sub="After all deductions" />
          <StatCard label="Annual CTC"     value="₹24.6L"       icon={TrendingUp}  color="#7C3AED" sub="FY 2025–26" />
          <StatCard label="Tax Saved (YTD)"value="₹82,000"      icon={PiggyBank}   color="#D97706" sub="Via declarations" />
        </div>

        {/* Payroll next date + live payment status */}
        {(() => {
          const myPay = getSalaryPayments().find(p => p.empId === "RUD-2024-0847");
          const cycle = getPayCycle();
          const statusSteps: Array<{ label: string; sub: string; doneAt: string; done: boolean; active: boolean }> = [
            { label: "Pay run initiated",   sub: `Rashmi Gupta · Finance`,  doneAt: cycle.runInitiatedOn ?? "—", done: true,  active: false },
            { label: "Bank file submitted", sub: `HDFC Payroll Gateway`,    doneAt: cycle.bankFileOn ?? "—",     done: cycle.status === "bank_file_sent" || cycle.status === "credited", active: cycle.status === "bank_file_sent" },
            { label: "Salary credited",     sub: `HDFC ****4892`,           doneAt: myPay?.paidDate ?? "28 May", done: myPay?.status === "paid",         active: myPay?.status === "processing" },
          ];
          return (
            <div className="rounded-2xl overflow-hidden shadow-lg" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <div className="absolute-0 h-[2px] w-full" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                  <div className="md:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1">May 2026 Payroll</p>
                    <p className="text-[24px] font-black text-white mb-1">Credit: 28 May, 2026</p>
                    <p className="text-[13px] text-white/55">
                      {myPay?.status === "paid"
                        ? `Credited to HDFC ****4892 · Ref: ${myPay.reference}`
                        : myPay?.status === "processing"
                        ? "Payment processing — bank file submitted"
                        : "Scheduled · HDFC Bank ****4892"}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-white/40 uppercase mb-2">Net Pay</p>
                    <p className="text-[28px] font-black" style={{ color: B.cyan }}>{fmt(myPay?.netINR ?? netPay)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-white/40 uppercase mb-2">YTD Earnings</p>
                    <p className="text-[28px] font-black text-white">{fmt(netPay * 3)}</p>
                  </div>
                </div>

                {/* 3-step payment pipeline */}
                <div className="border-t border-white/10 pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-4">Payment Pipeline · May 2026</p>
                  <div className="flex items-start gap-0">
                    {statusSteps.map((step, i) => (
                      <div key={step.label} className="flex items-start flex-1">
                        <div className="flex flex-col items-center w-full relative">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all z-10
                            ${step.done ? "bg-emerald-400" : step.active ? "bg-amber-400" : "bg-white/10"}`}>
                            {step.done
                              ? <CheckCircle2 className="w-4 h-4 text-white" />
                              : step.active
                              ? <Clock className="w-4 h-4 text-white animate-pulse" />
                              : <Banknote className="w-4 h-4 text-white/30" />}
                          </div>
                          <p className={`text-[11px] font-bold mt-2 text-center ${step.done || step.active ? "text-white" : "text-white/30"}`}>{step.label}</p>
                          <p className="text-[9px] text-white/40 text-center mt-0.5">{step.sub}</p>
                          <p className={`text-[9px] font-bold mt-1 text-center ${step.done ? "text-emerald-300" : step.active ? "text-amber-300" : "text-white/20"}`}>
                            {step.done ? step.doneAt : step.active ? "In progress" : step.doneAt}
                          </p>
                        </div>
                        {i < statusSteps.length - 1 && (
                          <div className={`h-[2px] flex-1 mt-4 rounded-full transition-all ${step.done ? "bg-emerald-400/60" : "bg-white/10"}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* CTC breakdown */}
            <SectionCard title="Monthly CTC Breakdown" icon={Calculator} iconColor={B.primary}>
              <div className="p-5 space-y-1">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Earnings</p>
                    <p className="text-[20px] font-black text-emerald-600">{fmt(gross)}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Deductions</p>
                    <p className="text-[20px] font-black text-rose-600">{fmt(deductions)}</p>
                  </div>
                </div>
                {CTC_COMPONENTS.map(c => (
                  <div key={c.label} className={`flex items-center gap-4 py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors ${c.type === "deduction" ? "border-l-2 border-rose-200" : "border-l-2 border-emerald-200"}`}>
                    <span className={`text-[11px] font-black w-3 ${c.type === "deduction" ? "text-rose-400" : "text-emerald-500"}`}>
                      {c.type === "deduction" ? "−" : "+"}
                    </span>
                    <span className="flex-1 text-[13px] font-semibold text-slate-700">{c.label}</span>
                    <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.max(c.pct, 2)}%`, backgroundColor: c.type === "deduction" ? "#DC2626" : "#059669" }} />
                    </div>
                    <span className="text-[13px] font-black w-24 text-right" style={{ color: c.type === "deduction" ? "#DC2626" : "#059669" }}>{fmt(c.value)}</span>
                  </div>
                ))}
                <div className="mt-4 pt-4 border-t-2 border-slate-200 flex items-center justify-between px-3">
                  <span className="text-[14px] font-black text-slate-700">Net Take-Home</span>
                  <span className="text-[22px] font-black" style={{ color: B.primary }}>{fmt(netPay)}</span>
                </div>
              </div>
            </SectionCard>

            {/* Salary trend */}
            <SectionCard title="Monthly Salary Trend (FY26)" icon={TrendingUp}>
              <div className="p-5">
                <div className="flex items-end gap-2 h-28 mb-2">
                  {MONTHLY_TREND.map((val, i) => {
                    const maxVal = Math.max(...MONTHLY_TREND);
                    const h = (val / maxVal) * 80;
                    const isCurrent = i === 4;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        {isCurrent && <span className="text-[9px] font-black" style={{ color: B.gold }}>NOW</span>}
                        <div className="w-full rounded-t-lg" style={{ height: `${h}px`, backgroundColor: isCurrent ? B.gold : B.primary + "55" }} />
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  {MONTHS.map((m, i) => (
                    <div key={m} className="flex-1 text-center text-[8px] font-bold" style={{ color: i === 4 ? B.gold : "#94A3B8" }}>{m}</div>
                  ))}
                </div>
              </div>
            </SectionCard>

            {/* Investment declarations */}
            <SectionCard title="Investment Declarations (FY26)" icon={Landmark} iconColor="#7C3AED">
              <div className="p-5 space-y-3">
                {SAVINGS.map(s => (
                  <div key={s.label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[12px] font-bold text-slate-700">{s.label}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: s.color + "15", color: s.color }}>
                        ₹{s.declared.toLocaleString("en-IN")} / ₹{s.limit.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">{s.pct}% of limit utilised</p>
                  </div>
                ))}
                <div className="flex items-center gap-2 p-3 rounded-xl border border-amber-200 bg-amber-50">
                  <Info className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-[11px] text-amber-700">Submission deadline for Q4 declarations: <b>31 Jan 2027</b></p>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* PF accumulation */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <PiggyBank className="w-4 h-4" style={{ color: "#059669" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>PF Accumulation</span>
              </div>
              <div className="text-center py-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Balance</p>
                <p className="text-[32px] font-black" style={{ color: "#059669" }}>₹3,84,200</p>
                <p className="text-[11px] text-slate-400 mt-1">@ 8.5% p.a. interest</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center mb-3">
                <div className="p-3 bg-emerald-50 rounded-xl">
                  <p className="text-[9px] font-bold text-emerald-600 uppercase">Employee</p>
                  <p className="text-[15px] font-black text-emerald-700">₹1,92,100</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl">
                  <p className="text-[9px] font-bold text-blue-600 uppercase">Employer</p>
                  <p className="text-[15px] font-black text-blue-700">₹1,92,100</p>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 text-[11px] space-y-1">
                <div className="flex justify-between"><span className="text-slate-400">Monthly EE</span><span className="font-bold text-emerald-600">₹10,200</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Monthly ER</span><span className="font-bold" style={{ color: B.primary }}>₹10,200</span></div>
              </div>
            </div>

            {/* Tax summary dark */}
            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <ShieldCheck className="w-5 h-5 mb-3" style={{ color: B.cyan }} />
                <p className="text-[12px] font-black text-white mb-3">FY26 Tax Computation</p>
                <div className="space-y-2 text-[11px]">
                  {[
                    ["Gross Taxable", "₹18,40,000", false],
                    ["Std. Deduction", "−₹50,000", true],
                    ["Sec 80C",       "−₹1,50,000", true],
                    ["NPS 80CCD",    "−₹50,000", true],
                    ["HRA Exemption","−₹4,08,000", true],
                    ["Net Taxable",  "₹11,82,000", false],
                    ["Tax Payable",  "₹1,77,600", false],
                  ].map(([l, v, isSav]) => (
                    <div key={String(l)} className="flex justify-between">
                      <span className="text-white/50">{l}</span>
                      <span className={`font-bold ${isSav ? "text-emerald-300" : String(l).includes("Tax Payable") ? "text-rose-300" : "text-white"}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* HR & Payroll Support contact */}
            <div className="bg-white rounded-2xl border-2 shadow-sm p-5" style={{ borderColor: "#D9770620" }}>
              <div className="flex items-center gap-2 mb-3">
                <IndianRupee className="w-4 h-4" style={{ color: "#D97706" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>HR & Payroll Support</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-[13px] font-black shrink-0"
                  style={{ background: "linear-gradient(135deg, #D97706, #f59e0b)" }}>RG</div>
                <div>
                  <p className="text-[13px] font-black text-slate-900">Rashmi Gupta</p>
                  <p className="text-[11px] text-slate-500">Payroll Specialist · Rudlyn Technology</p>
                </div>
              </div>
              <div className="space-y-1.5 pt-3 border-t border-slate-50 text-[12px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span style={{ color: "#D97706" }}>✉</span>
                  <span>payroll@rudlyn.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span style={{ color: "#D97706" }}>📞</span>
                  <span>Ext. 1200 · Mon–Fri, 10 AM – 5 PM IST</span>
                </div>
              </div>
            </div>

            {/* Recent payslips */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Recent Payslips</span>
              </div>
              <div className="space-y-2">
                {(payslips ?? []).slice(0, 4).map(ps => (
                  <Link key={ps.id} href="/payslips">
                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer group">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                        <FileText className="w-4 h-4" style={{ color: B.primary }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-slate-800">{ps.month} {ps.year}</p>
                        <p className="text-[11px] text-slate-400">{fmt(ps.netSalary ?? netPay)} net</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0a579f] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
