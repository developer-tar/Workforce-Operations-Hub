import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import PageBanner, { SectionCard, B } from "@/components/ui/PageBanner";
import {
  Landmark, CheckCircle2, Clock, ShieldCheck, AlertCircle, Pencil,
  ChevronRight, Info, Eye, EyeOff, History,
} from "lucide-react";
import {
  getBankAccount, getAccountHistory, submitBankAccount,
  maskAccount, statusLabel, statusColor,
  type BankAccountRequest, type AccountType,
} from "@/lib/bankAccountStore";
import { useAuth } from "@/lib/auth";

const EMP_ID     = "RUD-2024-0847";
const EMP_NAME   = "Arjun Patra";
const EMP_INIT   = "AP";
const EMP_ROLE   = "Sr. Marketing Manager";
const EMP_CLIENT = "Horizon Foods";

const BANKS = [
  "HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank",
  "Kotak Mahindra Bank", "IndusInd Bank", "Bank of Baroda", "Punjab National Bank",
  "Yes Bank", "IDFC First Bank", "Canara Bank", "Federal Bank",
  "RBL Bank", "South Indian Bank", "Karur Vysya Bank", "Other",
];

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCT_RE = /^[0-9]{9,18}$/;

interface FormState {
  holderName: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  accountType: AccountType;
  branch: string;
  city: string;
}

const EMPTY: FormState = {
  holderName: "", bankName: "", accountNumber: "",
  confirmAccountNumber: "", ifscCode: "", accountType: "Savings",
  branch: "", city: "",
};

function validate(f: FormState): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!f.holderName.trim())           errs.holderName = "Account holder name is required.";
  if (!f.bankName)                    errs.bankName   = "Please select a bank.";
  if (!ACCT_RE.test(f.accountNumber)) errs.accountNumber = "Enter a valid account number (9–18 digits).";
  if (f.accountNumber !== f.confirmAccountNumber)
                                      errs.confirmAccountNumber = "Account numbers do not match.";
  if (!IFSC_RE.test(f.ifscCode.toUpperCase()))
                                      errs.ifscCode = "Invalid IFSC code format (e.g. HDFC0001234).";
  if (!f.branch.trim())               errs.branch = "Branch name is required.";
  if (!f.city.trim())                 errs.city   = "City is required.";
  return errs;
}

function StepDot({ done, active, label, sub }: { done: boolean; active: boolean; label: string; sub: string }) {
  return (
    <div className="flex flex-col items-center flex-1">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
        done   ? "border-emerald-500 bg-emerald-500 text-white" :
        active ? "border-blue-500 bg-blue-500 text-white" :
                 "border-slate-300 bg-white text-slate-400"
      }`}>
        {done ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-[11px] font-black">{active ? "•" : "○"}</span>}
      </div>
      <div className={`text-[11px] font-bold mt-1.5 text-center ${done ? "text-emerald-600" : active ? "text-blue-600" : "text-slate-400"}`}>{label}</div>
      <div className="text-[9.5px] text-slate-400 text-center leading-tight mt-0.5">{sub}</div>
    </div>
  );
}

function StatusPill({ status }: { status: BankAccountRequest["status"] }) {
  const color = statusColor(status);
  const label = statusLabel(status);
  const Icon = status === "active" ? CheckCircle2 :
               status === "pending_hr" || status === "hr_verified" ? Clock :
               AlertCircle;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-3 h-3" />{label}
    </span>
  );
}

export default function SalaryAccount() {
  const { toast }   = useToast();
  const { session } = useAuth();
  const empId = session?.empId ?? EMP_ID;

  const [current,     setCurrent]     = useState<BankAccountRequest | undefined>(() => getBankAccount(empId));
  const [history,     setHistory]     = useState<BankAccountRequest[]>(() => getAccountHistory(empId));
  const [showForm,    setShowForm]    = useState(() => !getBankAccount(empId));
  const [form,        setForm]        = useState<FormState>(() =>
    getBankAccount(empId) ? EMPTY : { ...EMPTY, holderName: EMP_NAME }
  );
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [showAcct,    setShowAcct]    = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [submitting,  setSubmitting]  = useState(false);

  const refresh = useCallback(() => {
    setCurrent(getBankAccount(empId));
    setHistory(getAccountHistory(empId));
  }, [empId]);

  useEffect(() => {
    window.addEventListener("bankAccountStoreChange", refresh);
    return () => window.removeEventListener("bankAccountStoreChange", refresh);
  }, [refresh]);

  const isModification = !!current && current.status === "active";

  const openForm = () => {
    setForm(isModification && current
      ? { holderName: current.holderName, bankName: current.bankName, accountNumber: "",
          confirmAccountNumber: "", ifscCode: current.ifscCode, accountType: current.accountType,
          branch: current.branch, city: current.city }
      : { ...EMPTY, holderName: EMP_NAME }
    );
    setErrors({});
    setShowForm(true);
  };

  const set = (k: keyof FormState, v: string) => {
    setForm(f => ({ ...f, [k]: k === "ifscCode" ? v.toUpperCase() : v }));
    if (errors[k]) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const handleSubmit = () => {
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setTimeout(() => {
      submitBankAccount({
        empId, empName: EMP_NAME, empInitials: EMP_INIT,
        designation: EMP_ROLE, client: EMP_CLIENT,
        holderName: form.holderName, bankName: form.bankName,
        accountNumber: form.accountNumber, ifscCode: form.ifscCode,
        accountType: form.accountType, branch: form.branch, city: form.city,
        isModification,
      });
      setSubmitting(false);
      setShowForm(false);
      toast({
        title: isModification ? "Modification submitted" : "Bank account submitted",
        description: "Your request has been sent to HR for verification. You will be notified once approved.",
      });
    }, 600);
  };

  const stepStatus = (s: BankAccountRequest["status"]) => ({
    submitted: true,
    hrDone:  ["hr_verified", "active", "on_hold"].includes(s),
    finDone: s === "active",
  });

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Salary Account"
        subtitle="Set up or modify your salary disbursement bank account · HR-verified · Finance-scheduled"
        image="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&q=80"
        badge={{ label: current?.status === "active" ? "Account Active" : "Setup Required" }}
      />

      <div className="px-6 py-7 max-w-[860px] mx-auto space-y-6">

        {/* ── Current account summary (when account exists and form is hidden) ── */}
        {current && !showForm && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Status bar */}
            <div className="px-6 pt-5 pb-4 flex items-start justify-between">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Status</div>
                <StatusPill status={current.status} />
                {current.status === "pending_hr" && (
                  <p className="text-[11.5px] text-slate-500 mt-2 max-w-sm">Awaiting HR verification — typically 1–2 business days.</p>
                )}
                {current.status === "hr_verified" && (
                  <p className="text-[11.5px] text-slate-500 mt-2 max-w-sm">HR verified. Finance will schedule your payment shortly.</p>
                )}
                {current.status === "rejected_hr" && (
                  <p className="text-[11.5px] text-red-600 mt-2 max-w-sm font-medium">
                    HR rejection note: {current.hrNote || "Please resubmit with correct details."}
                  </p>
                )}
              </div>
              {(current.status === "active" || current.status === "rejected_hr") && (
                <button onClick={openForm}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-bold transition-all border"
                  style={{ color: B.primary, borderColor: B.primary + "50", backgroundColor: B.primary + "08" }}>
                  <Pencil className="w-3.5 h-3.5" />
                  {current.status === "rejected_hr" ? "Resubmit" : "Modify Account"}
                </button>
              )}
            </div>

            {/* Stepper */}
            {["pending_hr", "hr_verified", "active"].includes(current.status) && (() => {
              const s = stepStatus(current.status);
              return (
                <div className="relative flex items-start px-10 pb-5">
                  <div className="absolute top-4 left-10 right-10 h-0.5 bg-slate-200 z-0" />
                  <div className="absolute top-4 left-10 h-0.5 z-0 transition-all"
                    style={{ right: s.finDone ? "40px" : s.hrDone ? "50%" : "66.7%", backgroundColor: "#10b981" }} />
                  <StepDot done={s.submitted} active={false}           label="Submitted"         sub="Employee" />
                  <StepDot done={s.hrDone}    active={!s.hrDone}       label="HR Verified"       sub="People Ops" />
                  <StepDot done={s.finDone}   active={!s.finDone && s.hrDone} label="Finance Scheduled" sub="Payroll team" />
                </div>
              );
            })()}

            {/* Details grid */}
            <div className="mx-6 mb-5 grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <Field label="Account Holder"  value={current.holderName} />
              <Field label="Bank"            value={current.bankName} />
              <Field label="Account Type"    value={current.accountType} />
              <Field
                label="Account Number"
                value={showAcct ? current.accountNumber : maskAccount(current.accountNumber)}
                suffix={
                  <button onClick={() => setShowAcct(v => !v)} className="ml-1 text-slate-400 hover:text-slate-700">
                    {showAcct ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                }
              />
              <Field label="IFSC Code"  value={current.ifscCode} />
              <Field label="Branch"     value={`${current.branch}, ${current.city}`} />
              {current.status === "active" && current.scheduledPaymentDate && (
                <Field label="Payment Schedule" value={current.scheduledPaymentDate} highlight />
              )}
            </div>

            {/* Approval trail */}
            {(current.hrReviewedBy || current.financeScheduledBy) && (
              <div className="mx-6 mb-5 space-y-2">
                {current.hrReviewedBy && (
                  <TrailItem icon={ShieldCheck} color={B.cyan}
                    label="HR Verified" by={current.hrReviewedBy} on={current.hrReviewedOn} note={current.hrNote} />
                )}
                {current.financeScheduledBy && (
                  <TrailItem icon={Landmark} color="#10b981"
                    label="Finance Scheduled" by={current.financeScheduledBy} on={current.financeScheduledOn} note={current.financeNote} />
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Setup / Modify form — no card header, no close button ── */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {isModification && (
              <div className="mx-6 mt-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-[12px] text-amber-800 leading-relaxed">
                  Modifying your account will submit a new verification request to HR. Your existing account stays active until the new one is fully approved.
                </p>
              </div>
            )}

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <FormField label="Account Holder Name *" error={errors.holderName}>
                  <input value={form.holderName} onChange={e => set("holderName", e.target.value)}
                    placeholder="As per bank records" className={inputCls(!!errors.holderName)} />
                </FormField>

                <FormField label="Bank Name *" error={errors.bankName}>
                  <select value={form.bankName} onChange={e => set("bankName", e.target.value)}
                    className={inputCls(!!errors.bankName)}>
                    <option value="">Select bank</option>
                    {BANKS.map(b => <option key={b}>{b}</option>)}
                  </select>
                </FormField>

                <FormField label="Account Number *" error={errors.accountNumber}>
                  <input type="password" value={form.accountNumber}
                    onChange={e => set("accountNumber", e.target.value)}
                    placeholder="Enter account number" autoComplete="off"
                    className={inputCls(!!errors.accountNumber)} />
                </FormField>

                <FormField label="Confirm Account Number *" error={errors.confirmAccountNumber}>
                  <input type="text" value={form.confirmAccountNumber}
                    onChange={e => set("confirmAccountNumber", e.target.value)}
                    onPaste={e => e.preventDefault()}
                    placeholder="Re-enter to confirm" autoComplete="off"
                    className={inputCls(!!errors.confirmAccountNumber)} />
                </FormField>

                <FormField label="IFSC Code *" error={errors.ifscCode}
                  hint="Format: HDFC0001234 (4 letters · 0 · 6 chars)">
                  <input value={form.ifscCode} onChange={e => set("ifscCode", e.target.value)}
                    placeholder="e.g. HDFC0001234" maxLength={11}
                    className={`${inputCls(!!errors.ifscCode)} uppercase`} />
                </FormField>

                <FormField label="Account Type *">
                  <div className="flex gap-3 mt-1">
                    {(["Savings"] as AccountType[]).map(t => (
                      <label key={t} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 cursor-pointer text-[13px] font-bold transition-all ${
                        form.accountType === t
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}>
                        <input type="radio" className="sr-only" checked={form.accountType === t}
                          onChange={() => set("accountType", t)} />
                        {t}
                      </label>
                    ))}
                  </div>
                </FormField>

                <FormField label="Branch Name *" error={errors.branch}>
                  <input value={form.branch} onChange={e => set("branch", e.target.value)}
                    placeholder="e.g. Banjara Hills" className={inputCls(!!errors.branch)} />
                </FormField>

                <FormField label="City *" error={errors.city}>
                  <input value={form.city} onChange={e => set("city", e.target.value)}
                    placeholder="e.g. Hyderabad" className={inputCls(!!errors.city)} />
                </FormField>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button onClick={handleSubmit} disabled={submitting}
                  className="px-6 py-2.5 rounded-xl text-white text-[13px] font-bold flex items-center gap-2 disabled:opacity-60 transition-all"
                  style={{ background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }}>
                  {submitting
                    ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Submitting…</>
                    : <><ShieldCheck className="w-4 h-4" /> {isModification ? "Submit for Verification" : "Submit Account"}</>}
                </button>
                {isModification && (
                  <button onClick={() => setShowForm(false)}
                    className="px-4 py-2.5 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-100 transition-all">
                    Cancel
                  </button>
                )}
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Your bank details are shared only with HR (for verification) and Finance (for payment scheduling).
                By submitting, you confirm the account belongs to you and matches your KYC documents.
              </p>
            </div>
          </div>
        )}

        {/* ── Account history (collapsible, only shown when there are prior records) ── */}
        {history.length > 1 && (
          <SectionCard title={
            <button onClick={() => setShowHistory(v => !v)}
              className="flex items-center gap-2 w-full text-left">
              <History className="w-4 h-4 text-slate-500" />
              <span>Account History</span>
              <span className="text-[10px] font-semibold text-slate-400 ml-1">· {history.length} records</span>
              <ChevronRight className={`w-4 h-4 text-slate-400 ml-auto transition-transform ${showHistory ? "rotate-90" : ""}`} />
            </button> as unknown as string
          }>
            {showHistory && (
              <div className="divide-y divide-slate-100">
                {history.map(r => (
                  <div key={r.id} className="px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[12.5px] font-bold text-slate-800">{r.bankName} · {maskAccount(r.accountNumber)}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Submitted {r.submittedOn}{r.isModification ? " · Modification" : ""}
                      </div>
                    </div>
                    <StatusPill status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, highlight, suffix }: {
  label: string; value: string; highlight?: boolean; suffix?: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[9.5px] uppercase font-bold text-slate-400 tracking-widest mb-0.5">{label}</div>
      <div className={`text-[13px] font-bold flex items-center gap-1 ${highlight ? "text-emerald-700" : "text-slate-800"}`}>
        {value}{suffix}
      </div>
    </div>
  );
}

function FormField({ label, error, hint, children }: {
  label: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">{label}</label>
      {children}
      {hint  && !error && <div className="text-[10.5px] text-slate-400 mt-1">{hint}</div>}
      {error && <div className="text-[10.5px] text-red-600 mt-1 font-semibold">{error}</div>}
    </div>
  );
}

function TrailItem({ icon: Icon, color, label, by, on, note }: {
  icon: typeof ShieldCheck; color: string; label: string;
  by?: string; on?: string; note?: string;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: color + "15" }}>
        <Icon className="w-3.5 h-3.5" style={{ color }} />
      </div>
      <div>
        <div className="text-[11.5px] font-bold text-slate-800">{label}</div>
        {by && on && <div className="text-[10.5px] text-slate-500">by {by} on {on}</div>}
        {note && <div className="text-[11px] text-slate-600 mt-0.5 italic">"{note}"</div>}
      </div>
    </div>
  );
}

function inputCls(hasError: boolean) {
  return `w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none transition-all focus:ring-2 focus:ring-blue-200 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-slate-200 bg-white focus:border-blue-400"
  }`;
}
