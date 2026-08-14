import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Wallet, Plus, Receipt, Upload, X, IndianRupee, FileText } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addClaim } from "@/lib/reimbursementStore";

const CATEGORIES = [
  { value: "Travel",        emoji: "✈️", limit: 30000, used: 12400, color: B.primary },
  { value: "Meals",         emoji: "🍽️", limit: 10000, used: 4200,  color: "#059669" },
  { value: "Equipment",     emoji: "🖥️", limit: 50000, used: 48500, color: "#DC2626" },
  { value: "Learning",      emoji: "📚", limit: 20000, used: 8000,  color: "#7C3AED" },
  { value: "Accommodation", emoji: "🏨", limit: 25000, used: 5500,  color: "#D97706" },
  { value: "Medical",       emoji: "💊", limit: 15000, used: 3200,  color: "#0891B2" },
];

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function NewReimbursement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    category: "Travel", merchant: "", amount: "", date: "",
    description: "", project: "Internal", payment: "Personal card",
  });
  const [files, setFiles] = useState<File[]>([]);
  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));
  const cat = CATEGORIES.find(c => c.value === form.category)!;
  const amt = Number(form.amount) || 0;
  const remaining = cat.limit - cat.used;

  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files; if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, 6);
    setFiles(next);
    e.target.value = "";
  };

  const submit = () => {
    if (!form.merchant.trim()) { toast({ title: "Merchant required", description: "Enter the vendor or merchant name" }); return; }
    if (!form.amount || amt <= 0) { toast({ title: "Enter an amount", description: "Amount must be greater than 0" }); return; }
    if (!form.date) { toast({ title: "Date of expense required" }); return; }
    if (files.length === 0) { toast({ title: "Upload a receipt", description: "Attach at least one receipt or invoice" }); return; }
    if (amt > remaining) { toast({ title: "Exceeds category budget", description: `Only ${fmt(remaining)} remaining in ${form.category} this year` }); return; }
    const id = `REIMB-2026-${String(Math.floor(53 + Math.random() * 900)).padStart(4, "0")}`;
    addClaim({
      id,
      empId: "RUD-2024-0847",
      empName: "Arjun Patra",
      empInitials: "AP",
      category: form.category,
      merchant: form.merchant,
      amount: amt,
      date: form.date,
      submittedDate: new Date().toISOString().slice(0, 10),
      description: form.description || `${form.category} · ${form.merchant}`,
      project: form.project,
      payment: form.payment,
      receipts: files.length,
      status: "Pending",
    });
    toast({ title: "Claim submitted", description: `${id} · ${form.category} · ${fmt(amt)} sent to manager for approval` });
    setLocation("/reimbursements");
  };

  return (
    <DetailScaffold title="Submit Expense Claim" subtitle="Reimbursement requests are reviewed by your manager and processed by Finance"
      image={IMGS.reimbursements} badge={{ label: "Reimbursements" }} backHref="/reimbursements" backLabel="Back to reimbursements">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FormCard title="Category">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map(c => {
                const sel = form.category === c.value; const left = c.limit - c.used;
                return (
                  <button key={c.value} onClick={() => update("category", c.value)} type="button"
                    className="text-left p-3 rounded-xl border-2 transition-all"
                    style={sel ? { borderColor: c.color, backgroundColor: c.color + "0c" } : { borderColor: "#e2e8f0" }}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-lg">{c.emoji}</span>
                      <span className="text-[10px] font-bold" style={{ color: left < 0 ? "#b91c1c" : c.color }}>{fmt(left)}</span>
                    </div>
                    <p className="text-[12px] font-bold text-slate-800">{c.value}</p>
                    <p className="text-[10px] text-slate-400">remaining of {fmt(c.limit)}</p>
                  </button>
                );
              })}
            </div>
          </FormCard>

          <FormCard title="Expense Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Merchant / vendor" required><input value={form.merchant} onChange={e => update("merchant", e.target.value)} className={inputCls} placeholder="e.g. Indigo Airlines" /></Field>
              <Field label="Amount (INR)" required>
                <div className="relative"><IndianRupee className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="number" value={form.amount} onChange={e => update("amount", e.target.value)} className={`${inputCls} pl-8`} placeholder="0" />
                </div>
              </Field>
              <Field label="Date of expense" required><input type="date" value={form.date} onChange={e => update("date", e.target.value)} className={inputCls} /></Field>
              <Field label="Payment method">
                <select value={form.payment} onChange={e => update("payment", e.target.value)} className={inputCls}>
                  {["Personal card", "Corporate card", "Cash", "UPI"].map(p => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Project / cost centre">
                <select value={form.project} onChange={e => update("project", e.target.value)} className={inputCls}>
                  {["Internal", "Helios Modernization", "Aurora Replatform", "Client visit — Mumbai"].map(p => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Business purpose"><input value={form.description} onChange={e => update("description", e.target.value)} className={inputCls} placeholder="e.g. Client review — Acme Corp" /></Field>
            </div>
          </FormCard>

          <FormCard title="Receipts">
            <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" onChange={onPickFiles} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed rounded-xl p-6 hover:border-[#0a579f] hover:bg-blue-50/40 transition-all text-center"
              style={{ borderColor: "#cbd5e1" }}>
              <Upload className="w-6 h-6 mx-auto mb-2 text-slate-400" />
              <p className="text-[12px] font-bold text-slate-700">Upload receipts</p>
              <p className="text-[11px] text-slate-400">PDF, JPG, PNG · max 5 MB each · up to 6 files</p>
            </button>
            {files.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {files.map((f, i) => (
                  <li key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <span className="flex items-center gap-2 text-[12px] text-slate-700"><FileText className="w-3.5 h-3.5 text-slate-400" /> {f.name} <span className="text-slate-400">· {(f.size / 1024).toFixed(0)} KB</span></span>
                    <button type="button" onClick={() => setFiles(fs => fs.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-600"><X className="w-3.5 h-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-3 justify-end pt-4 mt-4 border-t border-slate-50">
              <SecondaryBtn onClick={() => setLocation("/reimbursements")}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Submit Claim</span></PrimarySubmitBtn>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="This Claim">
            <div className="space-y-2 text-[12px] text-slate-600">
              <div className="flex justify-between"><span>Category</span><span className="font-bold text-slate-800">{form.category}</span></div>
              <div className="flex justify-between"><span>Amount</span><span className="font-black" style={{ color: B.primary }}>{fmt(amt)}</span></div>
              <div className="flex justify-between"><span>Receipts</span><span className="font-bold text-slate-800">{files.length}</span></div>
              <div className="flex justify-between"><span>Budget left after</span><span className="font-bold" style={{ color: amt > remaining ? "#b91c1c" : "#059669" }}>{fmt(remaining - amt)}</span></div>
            </div>
          </FormCard>
          <FormCard title="Policy Reminders">
            <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc list-inside">
              <li>Submit within 30 days of expense date.</li>
              <li>Itemised GST invoice required above ₹2,000.</li>
              <li>Pre-approval needed for equipment above ₹25,000.</li>
              <li>Reimbursed on the next payroll cycle (15th).</li>
            </ul>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Receipt className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Auto-categorisation</p>
            <p className="text-[11px] opacity-80">Receipts are OCR-scanned & matched to GL codes by Finance. You'll be asked only if something is unclear.</p>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
