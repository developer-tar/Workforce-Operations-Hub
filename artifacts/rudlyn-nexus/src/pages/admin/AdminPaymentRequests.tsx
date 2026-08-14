import { useState, useEffect } from "react";
import {
  Send, CheckCircle2, XCircle, Clock, DollarSign, Building2,
  ChevronDown, ChevronUp, Plus, AlertTriangle, FileText, User, Filter,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, NAVY, GOLD, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import {
  getPaymentRequests, savePaymentRequests, getRudlynAccounts,
  PaymentRequest, PayReqStatus,
} from "@/lib/paymentStore";

const STATUS_COLOR: Record<PayReqStatus, "slate" | "amber" | "violet" | "indigo" | "emerald" | "rose"> = {
  submitted: "amber",
  approved: "emerald",
  rejected: "rose",
  processing: "indigo",
  completed: "emerald",
  failed: "rose",
};

const STATUS_LABEL: Record<PayReqStatus, string> = {
  submitted: "Pending Super Admin",
  approved: "Pending Client",
  rejected: "Rejected",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const CLIENTS = [
  { code: "HF", name: "Horizon Foods" },
  { code: "MS", name: "Maruti Suzuki" },
  { code: "ZO", name: "Zomato" },
  { code: "HD", name: "HDFC Bank" },
];

function fmtUSD(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

interface NewReqForm {
  clientCode: string; clientName: string; invoiceNumber: string;
  amountUSD: string; billingMonth: string; notes: string; rudlynAccountId: string;
}
const EMPTY_FORM: NewReqForm = {
  clientCode: "HF", clientName: "Horizon Foods", invoiceNumber: "",
  amountUSD: "", billingMonth: "May 2026", notes: "", rudlynAccountId: "",
};

export default function AdminPaymentRequests() {
  const { toast } = useToast();
  const { session } = useAuth();
  const isSuperAdmin = session?.adminRole === "full_admin";

  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [filter, setFilter] = useState<PayReqStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewReqForm>(EMPTY_FORM);
  const [approvalNote, setApprovalNote] = useState<Record<string, string>>({});

  const accounts = getRudlynAccounts();
  const defaultAccount = accounts.find(a => a.isDefault) ?? accounts[0];

  useEffect(() => {
    setRequests(getPaymentRequests());
    const sync = () => setRequests(getPaymentRequests());
    window.addEventListener("rudlyn:pay:update", sync);
    return () => window.removeEventListener("rudlyn:pay:update", sync);
  }, []);

  useEffect(() => {
    if (showForm && !form.rudlynAccountId && defaultAccount) {
      setForm(f => ({ ...f, rudlynAccountId: defaultAccount.id }));
    }
  }, [showForm, defaultAccount, form.rudlynAccountId]);

  const visible = filter === "all" ? requests : requests.filter(r => r.status === filter);

  const handleSubmit = () => {
    const amount = parseFloat(form.amountUSD.replace(/,/g, ""));
    if (!form.invoiceNumber.trim() || isNaN(amount) || amount <= 0 || !form.notes.trim()) {
      toast({ title: "Complete all required fields", description: "Invoice #, amount and description are required." }); return;
    }
    const newReq: PaymentRequest = {
      id: `PAY-2026-${String(requests.length + 3).padStart(4, "0")}`,
      clientCode: form.clientCode,
      clientName: form.clientName,
      invoiceNumber: form.invoiceNumber,
      amountUSD: amount,
      billingMonth: form.billingMonth,
      notes: form.notes,
      submittedBy: session?.email ?? "finance@rudlyn.com",
      submittedByName: session?.name ?? "Finance Admin",
      submittedAt: new Date().toISOString(),
      status: "submitted",
      rudlynAccountId: form.rudlynAccountId || defaultAccount?.id || "acc-001",
    };
    const updated = [newReq, ...requests];
    savePaymentRequests(updated);
    setRequests(updated);
    setShowForm(false);
    setForm(EMPTY_FORM);
    toast({
      title: "Payment request submitted",
      description: `${newReq.id} · ${fmtUSD(amount)} · Pending Super Admin approval.`,
    });
  };

  const approve = (id: string) => {
    const note = approvalNote[id] ?? "";
    const updated = requests.map(r =>
      r.id === id
        ? {
            ...r,
            status: "approved" as PayReqStatus,
            superAdminApprovedBy: session?.email ?? "admin@rudlyn.com",
            superAdminApprovedAt: new Date().toISOString(),
            superAdminNote: note || "Reviewed and approved. Payment request forwarded to client.",
          }
        : r
    );
    savePaymentRequests(updated);
    setRequests(updated);
    setExpanded(null);
    toast({ title: "Approved — forwarding to client", description: `${id} approved. Client will be notified to pay.` });
  };

  const reject = (id: string) => {
    const updated = requests.map(r =>
      r.id === id
        ? { ...r, status: "rejected" as PayReqStatus, rejectedReason: approvalNote[id] || "Rejected by Super Admin." }
        : r
    );
    savePaymentRequests(updated);
    setRequests(updated);
    setExpanded(null);
    toast({ title: "Request rejected", description: `${id} rejected and returned to Finance.`, variant: "destructive" });
  };

  const pendingCount  = requests.filter(r => r.status === "submitted").length;
  const approvedCount = requests.filter(r => r.status === "approved").length;
  const completedAmt  = requests.filter(r => r.status === "completed").reduce((s, r) => s + r.amountUSD, 0);

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Finance" }, { label: "Payment Requests" }]}
        eyebrow="Finance"
        title="Payment Requests"
        subtitle={
          isSuperAdmin
            ? "Review and approve outbound payment requests before they are sent to clients."
            : "Submit monthly payment requests for client approval. Super Admin reviews first."
        }
        actions={
          !isSuperAdmin && (
            <button onClick={() => setShowForm(true)}
              className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              <Plus className="w-3.5 h-3.5" /> New request
            </button>
          )
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Pending Approval",  value: String(pendingCount),        icon: Clock,         accent: GOLD,    delta: "Awaiting Super Admin" },
          { label: "Pending Client Pay",value: String(approvedCount),       icon: Send,          accent: VIOLET,  delta: "Sent to client" },
          { label: "Completed (MTD)",   value: fmtUSD(completedAmt),        icon: CheckCircle2,  accent: EMERALD, delta: "Received this month" },
          { label: "Total Requests",    value: String(requests.length),     icon: FileText,      accent: NAVY,    delta: "All time" },
        ]} />

        {/* Stage pipeline banner */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Payment approval pipeline</p>
          <div className="flex items-center gap-0">
            {[
              { label: "1  Finance submits",        color: VIOLET,  desc: "Creates request with invoice + amount" },
              { label: "2  Super Admin approves",   color: NAVY,    desc: "Verifies against SOW, approves to client" },
              { label: "3  Client reviews & pays",  color: EMERALD, desc: "Client clicks Approve & Pay" },
              { label: "4  Auto-transfer complete", color: GOLD,    desc: "Funds credited to Rudlyn account" },
            ].map((step, i, arr) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center px-4 py-2 rounded-xl" style={{ backgroundColor: step.color + "12" }}>
                  <span className="text-[11.5px] font-bold" style={{ color: step.color }}>{step.label}</span>
                  <span className="text-[9.5px] text-slate-500 mt-0.5">{step.desc}</span>
                </div>
                {i < arr.length - 1 && <div className="w-6 h-[2px] bg-slate-200 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        {/* New request form (Finance only) */}
        {showForm && !isSuperAdmin && (
          <div className="rounded-2xl border-2 p-6 bg-white shadow-lg" style={{ borderColor: VIOLET + "40" }}>
            <h3 className="text-[15px] font-bold text-slate-900 mb-5">New payment request</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Client <span className="text-rose-500">*</span></label>
                <select value={form.clientCode}
                  onChange={e => { const c = CLIENTS.find(c => c.code === e.target.value); setForm(f => ({ ...f, clientCode: e.target.value, clientName: c?.name ?? "" })); }}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none">
                  {CLIENTS.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Invoice number <span className="text-rose-500">*</span></label>
                <input value={form.invoiceNumber} onChange={e => setForm(f => ({ ...f, invoiceNumber: e.target.value.toUpperCase() }))}
                  placeholder="e.g. INV-2026-0520" className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none font-mono" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Amount (USD) <span className="text-rose-500">*</span></label>
                <input value={form.amountUSD} onChange={e => setForm(f => ({ ...f, amountUSD: e.target.value }))}
                  placeholder="e.g. 48500" type="number" min="0"
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Billing month</label>
                <input value={form.billingMonth} onChange={e => setForm(f => ({ ...f, billingMonth: e.target.value }))}
                  placeholder="e.g. May 2026" className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Receiving account</label>
                <select value={form.rudlynAccountId} onChange={e => setForm(f => ({ ...f, rudlynAccountId: e.target.value }))}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none">
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.label}{a.isDefault ? " ★" : ""}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Description / breakdown <span className="text-rose-500">*</span></label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3}
                  placeholder="Describe what this payment covers — FTE seats, retainer, reimbursements, etc."
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
              <button onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                className="px-4 py-2 text-[12px] font-semibold border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleSubmit}
                className="px-5 py-2 text-[12px] font-bold text-white rounded-lg flex items-center gap-1.5"
                style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                <Send className="w-3.5 h-3.5" /> Submit for approval
              </button>
            </div>
          </div>
        )}

        {/* Status filter */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(["all", "submitted", "approved", "completed", "rejected"] as const).map(s => (
            <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === s ? "text-white shadow-sm" : "text-slate-500"}`}
              style={filter === s ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {s === "all" ? "All" : STATUS_LABEL[s]}
            </button>
          ))}
        </div>

        <Card title={`Payment Requests — ${visible.length} shown`}>
          {visible.length === 0 && (
            <div className="px-5 py-12 text-center text-slate-400 text-[13px]">No payment requests found.</div>
          )}
          <div className="divide-y divide-slate-100">
            {visible.map(r => {
              const isOpen = expanded === r.id;
              const acct = accounts.find(a => a.id === r.rudlynAccountId);
              return (
                <div key={r.id} className="hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-black text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                      {r.clientCode}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13.5px] font-bold text-slate-900">{r.clientName}</span>
                        <span className="text-[9px] font-mono text-slate-400">{r.id}</span>
                      </div>
                      <p className="text-[12px] text-slate-500">
                        {r.invoiceNumber} · {r.billingMonth} · By {r.submittedByName} · {fmtDate(r.submittedAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[16px] font-black text-slate-900">{fmtUSD(r.amountUSD)}</div>
                      <div className="text-[10px] text-slate-400">USD</div>
                    </div>
                    <Pill color={STATUS_COLOR[r.status]}>{STATUS_LABEL[r.status]}</Pill>
                    <button onClick={() => setExpanded(isOpen ? null : r.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="px-5 pb-5">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-4">
                        {/* Details grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[12px] text-slate-600">
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Invoice</span>{r.invoiceNumber}</div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Amount</span><span className="font-black text-slate-900">{fmtUSD(r.amountUSD)}</span></div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Billing month</span>{r.billingMonth}</div>
                          <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Receiving account</span><span className="font-mono text-[11px]">{acct?.swift ?? r.rudlynAccountId}</span></div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-700">
                          <span className="font-bold text-slate-800">Description: </span>{r.notes}
                        </div>

                        {/* Approval trail */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-[12px]">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-slate-500">Submitted by</span>
                            <span className="font-semibold text-slate-800">{r.submittedByName}</span>
                            <span className="text-slate-400 text-[11px]">{fmtDate(r.submittedAt)}</span>
                          </div>
                          {r.superAdminApprovedAt && (
                            <div className="flex items-center gap-2 text-[12px]">
                              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: EMERALD }} />
                              <span className="text-slate-500">Super Admin approved</span>
                              <span className="font-semibold text-slate-800">{r.superAdminApprovedBy}</span>
                              <span className="text-slate-400 text-[11px]">{fmtDate(r.superAdminApprovedAt)}</span>
                            </div>
                          )}
                          {r.superAdminNote && (
                            <div className="text-[11.5px] text-slate-600 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                              <span className="font-bold">Super Admin note: </span>{r.superAdminNote}
                            </div>
                          )}
                          {r.clientApprovedAt && (
                            <div className="flex items-center gap-2 text-[12px]">
                              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: EMERALD }} />
                              <span className="text-slate-500">Client paid</span>
                              <span className="text-slate-400 text-[11px]">{fmtDate(r.clientApprovedAt)}</span>
                              {r.clientTxnRef && <span className="font-mono text-[11px] text-slate-600">Ref: {r.clientTxnRef}</span>}
                            </div>
                          )}
                          {r.rejectedReason && (
                            <div className="text-[11.5px] text-rose-700 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                              <span className="font-bold">Rejection reason: </span>{r.rejectedReason}
                            </div>
                          )}
                        </div>

                        {/* Super Admin approval actions */}
                        {isSuperAdmin && r.status === "submitted" && (
                          <div className="pt-3 border-t border-slate-200 space-y-3">
                            <div>
                              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Approval note (optional)</label>
                              <input
                                value={approvalNote[r.id] ?? ""}
                                onChange={e => setApprovalNote(prev => ({ ...prev, [r.id]: e.target.value }))}
                                placeholder="Note for client visibility..."
                                className="w-full px-3 py-2 text-[12px] rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-400"
                              />
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => approve(r.id)}
                                className="px-5 py-2.5 rounded-lg text-[12.5px] font-bold text-white flex items-center gap-1.5 shadow-md"
                                style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                                <CheckCircle2 className="w-4 h-4" /> Approve & forward to client
                              </button>
                              <button onClick={() => reject(r.id)}
                                className="px-4 py-2.5 rounded-lg text-[12.5px] font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center gap-1.5">
                                <XCircle className="w-4 h-4" /> Reject
                              </button>
                            </div>
                          </div>
                        )}

                        {r.status === "approved" && (
                          <div className="pt-3 border-t border-slate-200">
                            <div className="flex items-center gap-2 text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
                              <Send className="w-3.5 h-3.5" />
                              Payment request sent to {r.clientName}. Awaiting client approval and payment.
                            </div>
                          </div>
                        )}

                        {r.status === "completed" && (
                          <div className="pt-3 border-t border-slate-200">
                            <div className="flex items-center gap-2 text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Payment completed · <span className="font-mono font-bold">{r.clientTxnRef}</span> · Funds credited to {acct?.label ?? "Rudlyn account"}.</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {isSuperAdmin && pendingCount > 0 && (
          <div className="rounded-2xl p-4 border border-amber-200 bg-amber-50 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-[12.5px] text-amber-800">
              <span className="font-bold">{pendingCount} payment request{pendingCount > 1 ? "s" : ""}</span> waiting for your approval.
              Expand each request above to review and approve or reject.
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
