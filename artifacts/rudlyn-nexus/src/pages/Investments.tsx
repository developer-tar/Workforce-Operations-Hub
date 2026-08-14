import { useMemo, useState } from "react";
import { Link } from "wouter";
import { IndianRupee, TrendingUp, PiggyBank, Shield, FileText, Download, Calculator, AlertCircle, CheckCircle2, Calendar } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV, downloadPolicyPDF } from "@/lib/download";

const fmtINR = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));

type Decl = { id: number; section: string; instrument: string; amount: number; status: "Draft" | "Submitted" | "Verified" };

const SEED: Decl[] = [
  { id: 1, section: "80C",   instrument: "ELSS — Axis Long Term Equity",       amount: 80000,  status: "Verified" },
  { id: 2, section: "80C",   instrument: "PPF — SBI",                          amount: 40000,  status: "Verified" },
  { id: 3, section: "80D",   instrument: "Health Insurance Premium (Self+Family)", amount: 28000, status: "Submitted" },
  { id: 4, section: "80CCD(1B)", instrument: "NPS — Tier I",                   amount: 50000,  status: "Submitted" },
  { id: 5, section: "24(b)", instrument: "Home loan interest — HDFC",          amount: 180000, status: "Draft" },
];

const SECTIONS = [
  { code: "80C",       limit: 150000, desc: "ELSS, PPF, EPF, Life Ins, ULIP, NSC, Tuition fees" },
  { code: "80CCD(1B)", limit: 50000,  desc: "Additional NPS Tier I contribution (over and above 80C)" },
  { code: "80D",       limit: 50000,  desc: "Health insurance premium (self/family/parents)" },
  { code: "24(b)",     limit: 200000, desc: "Home loan interest deduction" },
  { code: "80E",       limit: 999999, desc: "Education loan interest (no upper limit)" },
  { code: "80G",       limit: 999999, desc: "Donations to approved relief funds & charities" },
];

const FBP = [
  { id: "lta",      label: "LTA",                       cap: 60000,  used: 0     },
  { id: "meal",     label: "Meal Card",                 cap: 26400,  used: 12000 },
  { id: "fuel",     label: "Fuel & Driver",             cap: 144000, used: 48000 },
  { id: "telecom",  label: "Telecom Reimbursement",     cap: 36000,  used: 18000 },
  { id: "books",    label: "Books & Periodicals",       cap: 24000,  used: 6000  },
];

export default function Investments() {
  const { toast } = useToast();
  const [items, setItems] = useState<Decl[]>(SEED);
  const [section, setSection] = useState("80C");
  const [instrument, setInstrument] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [grossSalary, setGrossSalary] = useState(1800000);
  const [regime, setRegime] = useState<"old" | "new">("old");

  const totalDeclared = useMemo(() => items.filter(i => i.status !== "Draft").reduce((a, b) => a + b.amount, 0), [items]);
  const taxable = useMemo(() => Math.max(0, grossSalary - (regime === "old" ? Math.min(150000, items.filter(i => i.section === "80C").reduce((a,b)=>a+b.amount,0)) + items.filter(i => i.section !== "80C").reduce((a,b)=>a+b.amount,0) : 0)), [grossSalary, regime, items]);
  const estTax = useMemo(() => {
    let t = 0; const ti = taxable;
    if (regime === "old") {
      if (ti > 1000000) t += (ti - 1000000) * 0.30; const x1 = Math.min(ti, 1000000);
      if (x1 > 500000) t += (x1 - 500000) * 0.20; const x2 = Math.min(x1, 500000);
      if (x2 > 250000) t += (x2 - 250000) * 0.05;
    } else {
      const slabs = [[300000,0],[700000,0.05],[1000000,0.10],[1200000,0.15],[1500000,0.20],[Infinity,0.30]] as const;
      let prev = 0;
      for (const [cap, rate] of slabs) { if (ti <= prev) break; t += (Math.min(ti, cap) - prev) * rate; prev = cap; }
    }
    return Math.round(t * 1.04);
  }, [taxable, regime]);

  const addDecl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instrument.trim() || !amount) { toast({ title: "Fill instrument and amount" }); return; }
    setItems(xs => [{ id: Date.now(), section, instrument, amount, status: "Draft" }, ...xs]);
    setInstrument(""); setAmount(0);
    toast({ title: "Added as draft", description: "Submit declaration when you're ready" });
  };
  const submitAll = () => { setItems(xs => xs.map(i => i.status === "Draft" ? { ...i, status: "Submitted" } : i)); toast({ title: "Declaration submitted", description: "Payroll will verify in next cycle" }); };
  const remove = (id: number) => { setItems(xs => xs.filter(i => i.id !== id)); toast({ title: "Removed" }); };

  const stats = [
    { label: "Total Declared",    value: fmtINR(totalDeclared),         icon: PiggyBank, color: B.primary },
    { label: "Estimated Tax",     value: fmtINR(estTax),                icon: Calculator, color: "#7C3AED" },
    { label: "FBP Utilised",      value: fmtINR(FBP.reduce((a,b)=>a+b.used,0)) + " / " + fmtINR(FBP.reduce((a,b)=>a+b.cap,0)), icon: TrendingUp, color: "#059669" },
    { label: "Submission deadline", value: "Jan 31",                    icon: Calendar, color: "#DC2626" },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Investments & Tax" subtitle="Declarations · FBP · Tax planning · Proofs · Form 16" image={IMGS.payslips} badge={{ label: "Financial Wellness" }}
        actions={<button onClick={() => downloadCSV("Rudlyn-Tax-Declarations.csv", [["Section","Instrument","Amount (INR)","Status"], ...items.map(i => [i.section, i.instrument, i.amount, i.status])])} className="text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/30 text-white hover:bg-white/10 flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export</button>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-4 gap-4">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <FormCard title="Add a tax-saving declaration">
              <form onSubmit={addDecl} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Field label="Section">
                  <select value={section} onChange={e => setSection(e.target.value)} className={inputCls}>
                    {SECTIONS.map(s => <option key={s.code} value={s.code}>{s.code} — limit {s.limit >= 999999 ? "No cap" : fmtINR(s.limit)}</option>)}
                  </select>
                </Field>
                <Field label="Instrument" required><input value={instrument} onChange={e => setInstrument(e.target.value)} placeholder="e.g. ELSS — Axis Long Term Equity" className={inputCls} /></Field>
                <Field label="Amount (₹)" required><input type="number" value={amount || ""} onChange={e => setAmount(+e.target.value)} placeholder="50000" className={inputCls} /></Field>
                <div className="md:col-span-3 flex gap-3"><PrimarySubmitBtn>Add to draft</PrimarySubmitBtn><SecondaryBtn type="button" onClick={submitAll}>Submit declaration to payroll</SecondaryBtn></div>
              </form>
            </FormCard>

            <FormCard title="My declarations">
              {items.length === 0 ? <p className="text-[12px] text-slate-400 py-6 text-center">No declarations yet.</p> : (
                <div className="divide-y divide-slate-100">
                  {items.map(i => (
                    <div key={i.id} className="py-3 flex items-center gap-3">
                      <div className="w-10 text-center"><span className="text-[10px] font-black px-2 py-1 rounded" style={{ backgroundColor: B.primary + "15", color: B.primary }}>{i.section}</span></div>
                      <div className="flex-1">
                        <p className="text-[13px] font-bold text-slate-800">{i.instrument}</p>
                        <p className="text-[11px] text-slate-500">{fmtINR(i.amount)}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={i.status === "Verified" ? { backgroundColor: "#05966915", color: "#059669" } : i.status === "Submitted" ? { backgroundColor: B.primary + "15", color: B.primary } : { backgroundColor: "#cbd5e120", color: "#64748b" }}>{i.status}</span>
                      <button onClick={() => remove(i.id)} className="text-[11px] font-bold text-rose-500 hover:underline">Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </FormCard>

            <FormCard title="Flexible Benefit Plan (FBP)">
              <p className="text-[12px] text-slate-500 mb-3">Allocate components to optimise take-home. Caps reset every fiscal year (Apr–Mar).</p>
              <div className="space-y-3">
                {FBP.map(f => (
                  <div key={f.id} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[12px] font-bold text-slate-800">{f.label}</p>
                        <p className="text-[11px] text-slate-500">{fmtINR(f.used)} / {fmtINR(f.cap)}</p>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(f.used / f.cap) * 100}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                      </div>
                    </div>
                    <Link href="/reimbursements"><button className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">Claim</button></Link>
                  </div>
                ))}
              </div>
            </FormCard>
          </div>

          <div className="space-y-5">
            <FormCard title="Tax regime calculator">
              <Field label="Annual gross salary (₹)"><input type="number" value={grossSalary} onChange={e => setGrossSalary(+e.target.value)} className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {(["old", "new"] as const).map(r => (
                  <button key={r} onClick={() => setRegime(r)} className="text-[12px] font-bold py-2 rounded-xl border transition-all"
                    style={regime === r ? { backgroundColor: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>
                    {r === "old" ? "Old regime" : "New regime"}
                  </button>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-xl bg-slate-50">
                <div className="flex justify-between text-[12px]"><span className="text-slate-500">Taxable income</span><span className="font-bold text-slate-800">{fmtINR(taxable)}</span></div>
                <div className="flex justify-between text-[12px] mt-1"><span className="text-slate-500">Estimated tax (incl. cess)</span><span className="font-black" style={{ color: "#DC2626" }}>{fmtINR(estTax)}</span></div>
              </div>
            </FormCard>
            <FormCard title="Quick downloads">
              <div className="space-y-2">
                <button onClick={() => { downloadPolicyPDF("Form 16 — FY 2025-26", "This is a sample Form 16 for demonstration. Actual Form 16 is generated by the payroll team after fiscal year-end.\n\nEmployer: Rudlyn India Pvt Ltd\nTAN: BLRR12345A\nPAN of employee: ABCDE1234F\n\nFor your actual Form 16, please contact payroll@rudlyn.com"); toast({ title: "Form 16 downloaded" }); }}
                  className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 flex items-center justify-between"><span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Form 16 (sample)</span><Download className="w-3.5 h-3.5 text-slate-400" /></button>
                <button onClick={() => { downloadPolicyPDF("Tax-Saving Investment Guide", "Section 80C: ELSS, PPF, EPF, Life Insurance, ULIP, NSC, Tuition fees (limit ₹1.5L)\nSection 80CCD(1B): Additional NPS Tier I (₹50,000 over and above 80C)\nSection 80D: Medical insurance premium\nSection 24(b): Home loan interest\n\nTax planning is a year-round activity. Submit your declarations early to enable monthly TDS optimisation."); toast({ title: "Investment guide downloaded" }); }}
                  className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 flex items-center justify-between"><span className="flex items-center gap-2"><Shield className="w-3.5 h-3.5" /> Investment guide</span><Download className="w-3.5 h-3.5 text-slate-400" /></button>
                <Link href="/payroll"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 flex items-center justify-between"><span className="flex items-center gap-2"><IndianRupee className="w-3.5 h-3.5" /> Payroll & CTC</span></button></Link>
              </div>
            </FormCard>
            <div className="rounded-2xl p-4 text-white text-[12px]" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="flex items-center gap-2 mb-2"><AlertCircle className="w-4 h-4" style={{ color: B.gold }} /><p className="font-bold">Reminder</p></div>
              <p className="opacity-85">Submit final proofs by <b>Jan 31, 2027</b>. Drafts not submitted will not reflect in your TDS.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
