import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Wallet, CheckCircle2, Clock, XCircle, ChevronDown, ChevronUp,
  IndianRupee, Users, Receipt, RefreshCw,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getClaims, updateClaimStatus, emitReimbChange,
  type ReimbursementClaim,
} from "@/lib/reimbursementStore";
import { useAuth } from "@/lib/auth";

const ROSE  = "#e11d74";
const AMBER = "#d97706";
const CYAN  = "#0891b2";

const STATUS_COLOR: Record<ReimbursementClaim["status"], string> = {
  Pending:   AMBER,
  Approved:  CYAN,
  Rejected:  ROSE,
  Processed: EMERALD,
};

const CATEGORY_ICON: Record<string, string> = {
  Travel: "✈️", Meals: "🍽️", Equipment: "💻", Learning: "📚",
  Medical: "🏥", Communication: "📱", Accommodation: "🏨", Other: "📋",
};

type Filter = "All" | ReimbursementClaim["status"];
const FILTERS: Filter[] = ["All", "Pending", "Approved", "Processed", "Rejected"];

function StatusBadge({ status }: { status: ReimbursementClaim["status"] }) {
  const color = STATUS_COLOR[status];
  const Icon = status === "Processed" ? CheckCircle2 :
               status === "Approved"  ? CheckCircle2 :
               status === "Rejected"  ? XCircle : Clock;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{status}
    </span>
  );
}

function DetailPanel({ claim, onDone }: { claim: ReimbursementClaim; onDone: () => void }) {
  const { toast } = useToast();
  const { session } = useAuth();
  const reviewer = session?.name ?? "Admin";
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const act = (status: "Approved" | "Rejected" | "Processed") => {
    setBusy(true);
    setTimeout(() => {
      updateClaimStatus(claim.id, status, reviewer, note || undefined);
      emitReimbChange();
      toast({
        title: `Claim ${status.toLowerCase()}`,
        description: `${claim.empName}'s ₹${claim.amount.toLocaleString()} claim has been ${status.toLowerCase()}.`,
      });
      setBusy(false);
      onDone();
    }, 400);
  };

  return (
    <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/60">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 mb-4">
        <Detail label="Category"     value={`${CATEGORY_ICON[claim.category] ?? "📋"} ${claim.category}`} />
        <Detail label="Merchant"     value={claim.merchant} />
        <Detail label="Expense Date" value={claim.date} />
        <Detail label="Submitted"    value={claim.submittedDate} />
        <Detail label="Project"      value={claim.project} />
        <Detail label="Payment Mode" value={claim.payment} />
        <Detail label="Receipts"     value={`${claim.receipts} attached`} />
        <Detail label="Amount"       value={`₹${claim.amount.toLocaleString()}`} highlight />
      </div>
      <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] text-slate-700 mb-4 italic">
        "{claim.description}"
      </div>

      {claim.reviewedBy && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 mb-4 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Reviewed by <strong>{claim.reviewedBy}</strong> on {claim.reviewedOn}
            {claim.managerNote && ` — "${claim.managerNote}"`}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">Note (optional)</label>
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
            placeholder="Add a note for the employee..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {claim.status === "Pending" && (
            <>
              <button onClick={() => act("Approved")} disabled={busy}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-[12px] font-bold disabled:opacity-60"
                style={{ backgroundColor: EMERALD }}>
                {busy ? <Spinner /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Approve
              </button>
              <button onClick={() => act("Rejected")} disabled={busy}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-bold border disabled:opacity-60"
                style={{ color: ROSE, borderColor: ROSE + "40", backgroundColor: ROSE + "08" }}>
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
            </>
          )}
          {claim.status === "Approved" && (
            <button onClick={() => act("Processed")} disabled={busy}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-[12px] font-bold disabled:opacity-60"
              style={{ backgroundColor: CYAN }}>
              {busy ? <Spinner /> : <RefreshCw className="w-3.5 h-3.5" />}
              Mark as Processed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminReimbursements() {
  const [all,      setAll]      = useState<ReimbursementClaim[]>(() => getClaims());
  const [filter,   setFilter]   = useState<Filter>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = useCallback(() => { setAll(getClaims()); setExpanded(null); }, []);

  useEffect(() => {
    window.addEventListener("reimbursementStoreChange", refresh);
    return () => window.removeEventListener("reimbursementStoreChange", refresh);
  }, [refresh]);

  const pending   = all.filter(c => c.status === "Pending");
  const approved  = all.filter(c => c.status === "Approved");
  const processed = all.filter(c => c.status === "Processed");
  const totalPendingAmt = pending.reduce((s, c) => s + c.amount, 0);

  const visible = filter === "All" ? all : all.filter(c => c.status === filter);
  const toggle  = (id: string) => setExpanded(v => v === id ? null : id);

  return (
    <div className="min-h-full bg-[#F4F7FB] text-slate-900">
      <AdminPageHeader
        title="Reimbursement Claims"
        subtitle="Review, approve and process employee expense reimbursements"
        eyebrow="Finance · HR"
      />

      <div className="px-8 py-6 max-w-[1200px] mx-auto space-y-6">
        <KpiStrip items={[
          { label: "Pending Approval", value: String(pending.length),   icon: Clock,        accent: GOLD },
          { label: "Pending Amount",   value: `₹${(totalPendingAmt/1000).toFixed(1)}K`, icon: IndianRupee, accent: AMBER },
          { label: "Approved",         value: String(approved.length),  icon: CheckCircle2, accent: CYAN },
          { label: "Processed",        value: String(processed.length), icon: Wallet,       accent: EMERALD },
        ]} />

        {/* Filter bar */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition-all ${
                filter === f
                  ? "border-violet-500 bg-violet-50 text-violet-700"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
              }`}>
              {f} {f === "All" ? `(${all.length})` : `(${all.filter(c => c.status === f).length})`}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {visible.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2" style={{ color: EMERALD }} />
              <div className="text-[14px] font-black text-slate-700">No claims in this category</div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visible.map(claim => (
                <div key={claim.id}>
                  {/* Row */}
                  <div className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => toggle(claim.id)}>
                    <div className="text-xl w-8 text-center shrink-0">{CATEGORY_ICON[claim.category] ?? "📋"}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-slate-900">{claim.empName}</div>
                      <div className="text-[10.5px] text-slate-500">{claim.description}</div>
                    </div>
                    <div className="hidden md:block text-[12px] text-slate-600 min-w-[80px] text-right font-semibold">
                      ₹{claim.amount.toLocaleString()}
                    </div>
                    <div className="text-[10.5px] text-slate-400 hidden lg:block shrink-0">{claim.submittedDate}</div>
                    <StatusBadge status={claim.status} />
                    {expanded === claim.id
                      ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </div>
                  {expanded === claim.id && (
                    <DetailPanel claim={claim} onDone={refresh} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending value summary */}
        {pending.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3.5 flex items-center gap-3">
            <Receipt className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-[12.5px] text-amber-800 font-semibold">
              <strong>{pending.length} claims</strong> totalling{" "}
              <strong>₹{totalPendingAmt.toLocaleString()}</strong> are awaiting approval.
              Approved claims will be processed in the next payroll run.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-0.5">{label}</div>
      <div className={`text-[12.5px] font-bold ${highlight ? "text-emerald-700" : "text-slate-800"}`}>{value}</div>
    </div>
  );
}

function Spinner() {
  return <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />;
}
