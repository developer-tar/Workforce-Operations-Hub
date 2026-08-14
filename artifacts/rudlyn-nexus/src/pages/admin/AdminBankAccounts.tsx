import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck, CheckCircle2, Clock, AlertCircle, X,
  Eye, EyeOff, IndianRupee, Users, ChevronDown, ChevronUp,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Section, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getAllRequests, hrAction, financeAction,
  maskAccount, statusLabel, statusColor,
  type BankAccountRequest,
} from "@/lib/bankAccountStore";
import { useAuth } from "@/lib/auth";

const ROSE   = "#e11d74";
const CYAN   = "#0891b2";

function StatusBadge({ status }: { status: BankAccountRequest["status"] }) {
  const color = statusColor(status);
  const label = statusLabel(status);
  const Icon = status === "active" ? CheckCircle2 :
               ["pending_hr", "hr_verified"].includes(status) ? Clock : AlertCircle;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{label}
    </span>
  );
}

function AccountRow({
  req, showFull, onToggle,
}: { req: BankAccountRequest; showFull: boolean; onToggle: () => void }) {
  return (
    <div className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
      onClick={onToggle}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-[12px] shrink-0"
        style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
        {req.empInitials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-bold text-slate-900">{req.empName}</div>
        <div className="text-[10.5px] text-slate-500">{req.designation} · {req.client}</div>
      </div>
      <div className="hidden md:block min-w-0 flex-1">
        <div className="text-[12px] font-semibold text-slate-700">{req.bankName}</div>
        <div className="text-[10.5px] text-slate-500 font-mono">{maskAccount(req.accountNumber)} · {req.ifscCode}</div>
      </div>
      <div className="text-[10.5px] text-slate-400 hidden lg:block shrink-0">{req.submittedOn}</div>
      <StatusBadge status={req.status} />
      {showFull ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
    </div>
  );
}

function DetailPanel({
  req, stage, onDone,
}: { req: BankAccountRequest; stage: "hr" | "finance"; onDone: () => void }) {
  const { toast } = useToast();
  const { session } = useAuth();
  const reviewer = session?.name ?? "Admin";

  const [note,    setNote]    = useState("");
  const [payDate, setPayDate] = useState("Last working day of every month");
  const [showFull, setShowFull] = useState(false);
  const [busy,    setBusy]    = useState(false);

  const act = (approve: boolean) => {
    if (!note.trim() && !approve) { return; }
    setBusy(true);
    setTimeout(() => {
      if (stage === "hr") {
        hrAction(req.id, approve, reviewer, note || (approve ? "Account verified." : "Rejected."));
        toast({
          title: approve ? "Account verified" : "Account rejected",
          description: `${req.empName}'s bank account has been ${approve ? "verified and forwarded to Finance" : "rejected"}.`,
        });
      } else {
        financeAction(req.id, approve, reviewer, note || (approve ? "Scheduled." : "On hold."), payDate);
        toast({
          title: approve ? "Payment scheduled" : "Account on hold",
          description: approve
            ? `${req.empName}'s salary will be credited: ${payDate}.`
            : `${req.empName}'s account is on hold. Employee notified.`,
        });
      }
      setBusy(false);
      onDone();
    }, 500);
  };

  const approveColor = stage === "hr" ? CYAN : EMERALD;

  return (
    <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/60">
      {/* Account details grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 mb-4">
        <Detail label="Account Holder" value={req.holderName} />
        <Detail label="Bank" value={req.bankName} />
        <Detail label="Account Type" value={req.accountType} />
        <Detail
          label="Account Number"
          value={showFull ? req.accountNumber : maskAccount(req.accountNumber)}
          suffix={
            <button onClick={() => setShowFull(v => !v)} className="ml-1.5 text-slate-400 hover:text-slate-700">
              {showFull ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            </button>
          }
        />
        <Detail label="IFSC Code" value={req.ifscCode} />
        <Detail label="Branch" value={req.branch} />
        <Detail label="City" value={req.city} />
        <Detail label="Submitted" value={req.submittedOn} />
        {req.isModification && (
          <div className="col-span-2 md:col-span-4">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">Modification Request</span>
          </div>
        )}
      </div>

      {/* Prior HR trail for finance stage */}
      {stage === "finance" && req.hrReviewedBy && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 mb-4 text-[11.5px] text-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>HR verified by <strong>{req.hrReviewedBy}</strong> on {req.hrReviewedOn} — {req.hrNote}</span>
        </div>
      )}

      {/* Action panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        {stage === "finance" && (
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">Payment Schedule *</label>
            <select value={payDate} onChange={e => setPayDate(e.target.value)}
              className="w-full md:w-80 px-3 py-2 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200">
              <option>Last working day of every month</option>
              <option>25th of every month</option>
              <option>1st of every month</option>
              <option>5th of every month</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            {stage === "hr" ? "Verification note *" : "Finance note"}
            {stage === "hr" && <span className="font-normal text-slate-400 ml-1">(required to reject)</span>}
          </label>
          <textarea
            value={note} onChange={e => setNote(e.target.value)}
            rows={2}
            placeholder={stage === "hr"
              ? "e.g. Account verified against onboarding KYC documents."
              : "e.g. Account activated for monthly payroll disbursement."}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200 resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button onClick={() => act(true)} disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-[12px] font-bold transition-all disabled:opacity-60"
            style={{ backgroundColor: approveColor }}>
            {busy
              ? <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              : <CheckCircle2 className="w-3.5 h-3.5" />}
            {stage === "hr" ? "Verify Account" : "Activate & Schedule"}
          </button>
          <button onClick={() => act(false)} disabled={busy || (!note.trim() && stage === "hr")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-bold transition-all border disabled:opacity-40"
            style={{ color: ROSE, borderColor: ROSE + "40", backgroundColor: ROSE + "08" }}>
            <X className="w-3.5 h-3.5" />
            {stage === "hr" ? "Reject" : "Put on Hold"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section2({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50">
        <div className="text-[12px] font-black uppercase tracking-widest text-slate-500">{title}</div>
      </div>
      {children}
    </div>
  );
}

export default function AdminBankAccounts() {
  const [all,      setAll]      = useState<BankAccountRequest[]>(() => getAllRequests());
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = useCallback(() => { setAll(getAllRequests()); setExpanded(null); }, []);

  useEffect(() => {
    window.addEventListener("bankAccountStoreChange", refresh);
    return () => window.removeEventListener("bankAccountStoreChange", refresh);
  }, [refresh]);

  const pendingHR  = all.filter(r => r.status === "pending_hr");
  const pendingFin = all.filter(r => r.status === "hr_verified");
  const active     = all.filter(r => r.status === "active");
  const others     = all.filter(r => ["rejected_hr", "on_hold", "superseded"].includes(r.status));

  const toggle = (id: string) => setExpanded(v => v === id ? null : id);

  return (
    <div className="min-h-full bg-[#F4F7FB] text-slate-900">
      <AdminPageHeader
        title="Salary Account Verification"
        subtitle="HR verification and Finance payment scheduling for employee bank accounts"
        eyebrow="Payroll · Finance"
      />

      <div className="px-8 py-6 max-w-[1200px] mx-auto space-y-6">
        <KpiStrip items={[
          { label: "Awaiting HR",      value: String(pendingHR.length),  icon: Clock,       accent: GOLD   },
          { label: "Awaiting Finance", value: String(pendingFin.length), icon: IndianRupee, accent: CYAN   },
          { label: "Active Accounts",  value: String(active.length),     icon: CheckCircle2,accent: EMERALD },
          { label: "Total Employees",  value: String(new Set(all.map(r => r.empId)).size), icon: Users, accent: NAVY },
        ]} />

        {/* ── HR Verification queue ── */}
        {pendingHR.length > 0 && (
          <Section2 title={`Awaiting HR Verification — ${pendingHR.length} request${pendingHR.length > 1 ? "s" : ""}`}>
            <div className="divide-y divide-slate-100">
              {pendingHR.map(req => (
                <div key={req.id}>
                  <AccountRow req={req} showFull={expanded === req.id} onToggle={() => toggle(req.id)} />
                  {expanded === req.id && (
                    <DetailPanel req={req} stage="hr" onDone={refresh} />
                  )}
                </div>
              ))}
            </div>
          </Section2>
        )}

        {/* ── Finance Scheduling queue ── */}
        {pendingFin.length > 0 && (
          <Section2 title={`Awaiting Finance Scheduling — ${pendingFin.length} request${pendingFin.length > 1 ? "s" : ""}`}>
            <div className="divide-y divide-slate-100">
              {pendingFin.map(req => (
                <div key={req.id}>
                  <AccountRow req={req} showFull={expanded === req.id} onToggle={() => toggle(req.id)} />
                  {expanded === req.id && (
                    <DetailPanel req={req} stage="finance" onDone={refresh} />
                  )}
                </div>
              ))}
            </div>
          </Section2>
        )}

        {pendingHR.length === 0 && pendingFin.length === 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 flex flex-col items-center text-center">
            <CheckCircle2 className="w-10 h-10 mb-3" style={{ color: EMERALD }} />
            <div className="text-[15px] font-black text-slate-700">All clear</div>
            <div className="text-[12.5px] text-slate-400 mt-1">No pending bank account verifications or scheduling requests.</div>
          </div>
        )}

        {/* ── Active Accounts ── */}
        {active.length > 0 && (
          <Section2 title={`Active Salary Accounts — ${active.length}`}>
            <div className="divide-y divide-slate-100">
              {active.map(req => (
                <div key={req.id} className="px-5 py-3 flex items-center gap-4">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-[12px] shrink-0"
                    style={{ background: `linear-gradient(135deg, ${NAVY}, ${EMERALD})` }}>
                    {req.empInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-slate-900">{req.empName}</div>
                    <div className="text-[10.5px] text-slate-500">{req.designation} · {req.client}</div>
                  </div>
                  <div className="hidden md:block flex-1 min-w-0">
                    <div className="text-[12px] font-semibold text-slate-700">{req.bankName} · {req.accountType}</div>
                    <div className="text-[10.5px] text-slate-500 font-mono">{maskAccount(req.accountNumber)} · {req.ifscCode}</div>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold hidden lg:block">{req.scheduledPaymentDate}</div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          </Section2>
        )}

        {/* ── Others (rejected / on hold / superseded) ── */}
        {others.length > 0 && (
          <Section2 title="Other Records">
            <div className="divide-y divide-slate-100">
              {others.map(req => (
                <div key={req.id} className="px-5 py-3 flex items-center gap-4 opacity-70">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-[12px] shrink-0 bg-slate-400">
                    {req.empInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-bold text-slate-700">{req.empName}</div>
                    <div className="text-[10.5px] text-slate-400">{req.submittedOn}</div>
                  </div>
                  <div className="hidden md:block flex-1 min-w-0">
                    <div className="text-[11.5px] text-slate-600">{req.bankName} · {maskAccount(req.accountNumber)}</div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          </Section2>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value, suffix }: { label: string; value: string; suffix?: React.ReactNode }) {
  return (
    <div>
      <div className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-0.5">{label}</div>
      <div className="text-[12.5px] font-bold text-slate-800 flex items-center gap-1">{value}{suffix}</div>
    </div>
  );
}
