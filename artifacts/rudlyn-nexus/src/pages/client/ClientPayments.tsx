import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  DollarSign, CheckCircle2, Clock, Building2, CreditCard,
  ChevronDown, ChevronUp, AlertTriangle, ShieldCheck, ArrowRight, Loader2, Send,
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import {
  getPaymentRequests, savePaymentRequests, getRudlynAccounts,
  getClientMethod, PaymentRequest, PayReqStatus,
} from "@/lib/paymentStore";

function fmtUSD(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const STATUS_STYLE: Record<PayReqStatus, { bg: string; text: string; label: string }> = {
  submitted:  { bg: "#fef3c7", text: "#92400e", label: "Under review" },
  approved:   { bg: "#ecfdf5", text: "#065f46", label: "Action required — Pay now" },
  rejected:   { bg: "#fef2f2", text: "#991b1b", label: "Cancelled" },
  processing: { bg: "#eff6ff", text: "#1e40af", label: "Processing payment…" },
  completed:  { bg: "#f0fdf4", text: "#14532d", label: "Paid" },
  failed:     { bg: "#fef2f2", text: "#991b1b", label: "Payment failed" },
};

export default function ClientPayments() {
  const { toast } = useToast();
  const { session } = useAuth();
  const clientCode = session?.clientCode ?? "HF";

  const [allRequests, setAllRequests] = useState<PaymentRequest[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [savedMethod, setSavedMethod] = useState(() => getClientMethod(clientCode));

  const accounts = getRudlynAccounts();

  useEffect(() => {
    setAllRequests(getPaymentRequests());
    setSavedMethod(getClientMethod(clientCode));
    const sync = () => {
      setAllRequests(getPaymentRequests());
      setSavedMethod(getClientMethod(clientCode));
    };
    window.addEventListener("rudlyn:pay:update", sync);
    return () => window.removeEventListener("rudlyn:pay:update", sync);
  }, [clientCode]);

  const requests = allRequests.filter(r => r.clientCode === clientCode);
  const pending  = requests.filter(r => r.status === "approved");
  const history  = requests.filter(r => r.status !== "approved");

  const pendingAmount  = pending.reduce((s, r) => s + r.amountUSD, 0);
  const completedAmount = requests.filter(r => r.status === "completed").reduce((s, r) => s + r.amountUSD, 0);

  const handlePay = (req: PaymentRequest) => {
    if (!savedMethod) {
      toast({
        title: "No payment method on file",
        description: "Please set up your payment method first before making a payment.",
      });
      return;
    }
    setPaying(req.id);

    setTimeout(() => {
      const txnRef = `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const updated = allRequests.map(r =>
        r.id === req.id
          ? {
              ...r,
              status: "completed" as PayReqStatus,
              clientApprovedAt: new Date().toISOString(),
              clientTxnRef: txnRef,
            }
          : r
      );
      savePaymentRequests(updated);
      setAllRequests(updated);
      setPaying(null);
      setExpanded(null);
      toast({
        title: "Payment successful",
        description: `${fmtUSD(req.amountUSD)} sent · ${savedMethod.type === "wire" ? "International Wire Transfer" : "Card ****" + savedMethod.card?.last4} · Ref: ${txnRef}`,
      });
    }, 2500);
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Payments"
        subtitle="Review and pay Rudlyn's monthly service invoices. Payments are automatically processed after your approval."
        image={IMGS.payroll}
        badge={{ label: pending.length > 0 ? `${pending.length} action required` : "All clear" }}
        variant="executive"
      />

      <div className="px-8 py-7 max-w-[960px] mx-auto space-y-6">
        {/* KPI strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Action Required"   value={String(pending.length)}        icon={AlertTriangle} color={pending.length > 0 ? "#d97706" : B.emerald} sub="Pending payment" />
          <StatCard label="Outstanding Amount" value={pendingAmount > 0 ? fmtUSD(pendingAmount) : "$0"} icon={DollarSign} color={pendingAmount > 0 ? "#dc2626" : B.emerald} sub="Total due" />
          <StatCard label="Paid (MTD)"         value={fmtUSD(completedAmount)}       icon={CheckCircle2}  color={B.emerald}  sub="Completed this month" />
          <StatCard label="Payment Method"     value={savedMethod ? (savedMethod.type === "wire" ? "Wire" : "Card") : "Not set"} icon={savedMethod?.type === "card" ? CreditCard : Building2} color={savedMethod ? B.primary : "#94a3b8"} sub={savedMethod ? "On file" : "Setup required"} />
        </div>

        {/* Pending action banner */}
        {pending.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-amber-700 mb-1">Action required · Payment due</div>
                <div className="text-[28px] font-black text-slate-900">{fmtUSD(pendingAmount)}</div>
                <div className="text-[12px] text-amber-800 mt-1">{pending.length} invoice{pending.length > 1 ? "s" : ""} approved by Rudlyn — awaiting your payment</div>
              </div>
              <div className="flex flex-col gap-2">
                {!savedMethod && (
                  <Link href="/client/payment-method">
                    <span className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12.5px] font-bold border-2 border-amber-400 text-amber-800 bg-white cursor-pointer hover:bg-amber-50 transition-colors">
                      Set up payment method <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Payment method notice */}
        {!savedMethod && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <div className="text-[13px] font-bold text-slate-900">No payment method on file</div>
                <div className="text-[11.5px] text-slate-500">You need to set up a payment method before you can pay invoices.</div>
              </div>
            </div>
            <Link href="/client/payment-method">
              <span className="px-4 py-2 rounded-xl text-[12.5px] font-bold text-white cursor-pointer"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                Set up now
              </span>
            </Link>
          </div>
        )}

        {savedMethod && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: B.emerald }} />
            <div className="flex-1">
              <span className="text-[12.5px] font-bold text-emerald-900">
                {savedMethod.type === "wire"
                  ? `International Wire · ${savedMethod.wire?.swift ?? "SWIFT"} · ${savedMethod.wire?.iban?.slice(0, 12) ?? "IBAN"}…`
                  : `Card ****${savedMethod.card?.last4} · Expires ${savedMethod.card?.expiry}`}
              </span>
              <span className="text-[11px] text-emerald-700 ml-2">— Your default payment method</span>
            </div>
            <Link href="/client/payment-method">
              <span className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer">Change</span>
            </Link>
          </div>
        )}

        {/* Pending payments */}
        {pending.length > 0 && (
          <SectionCard title={`Pending Payments (${pending.length})`}>
            <div className="divide-y divide-slate-100 -mx-5">
              {pending.map(r => {
                const isOpen = expanded === r.id;
                const rudlynAcct = accounts.find(a => a.id === r.rudlynAccountId);
                const isProcessing = paying === r.id;
                return (
                  <div key={r.id} className="hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4 px-5 py-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[11px] text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                        {r.clientCode}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13.5px] font-bold text-slate-900">{r.invoiceNumber}</div>
                        <div className="text-[12px] text-slate-500">{r.billingMonth} · Rudlyn Technology Pvt. Ltd.</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[18px] font-black text-slate-900">{fmtUSD(r.amountUSD)}</div>
                        <div className="text-[10px] text-slate-400">USD</div>
                      </div>
                      <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full shrink-0"
                        style={{ backgroundColor: STATUS_STYLE[r.status].bg, color: STATUS_STYLE[r.status].text }}>
                        {STATUS_STYLE[r.status].label}
                      </span>
                      <button onClick={() => setExpanded(isOpen ? null : r.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                        className="p-1.5 rounded-lg hover:bg-slate-100">
                        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="px-5 pb-5 space-y-4">
                        {/* Invoice breakdown */}
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-[12px]">
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Invoice #</span>{r.invoiceNumber}</div>
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Billing period</span>{r.billingMonth}</div>
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Amount (USD)</span><span className="font-black text-slate-900 text-[14px]">{fmtUSD(r.amountUSD)}</span></div>
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Approved by</span>Rudlyn Super Admin</div>
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Approved on</span>{r.superAdminApprovedAt ? fmtDate(r.superAdminApprovedAt) : "—"}</div>
                            <div><span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">Receiving bank</span><span className="font-mono text-[11px]">{rudlynAcct?.swift ?? "HDFCINBB"}</span></div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-700">
                            <span className="font-bold text-slate-800">Description: </span>{r.notes}
                          </div>
                          {r.superAdminNote && (
                            <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-[11.5px] text-blue-800">
                              <span className="font-bold">Rudlyn note: </span>{r.superAdminNote}
                            </div>
                          )}
                        </div>

                        {/* Rudlyn bank details */}
                        {rudlynAcct && (
                          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Beneficiary account details</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {[
                                { label: "Beneficiary",  value: rudlynAcct.beneficiary,  mono: false },
                                { label: "Bank",         value: rudlynAcct.bankName,      mono: false },
                                { label: "SWIFT",        value: rudlynAcct.swift,         mono: true },
                                { label: "IBAN",         value: rudlynAcct.iban,          mono: true },
                                { label: "IFSC",         value: rudlynAcct.ifsc || "—",   mono: true },
                                { label: "Currency",     value: rudlynAcct.currency,      mono: false },
                              ].map(f => (
                                <div key={f.label}>
                                  <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">{f.label}</div>
                                  <div className={`text-[12px] font-semibold text-slate-800${f.mono ? " font-mono" : ""}`}>{f.value}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Pay button */}
                        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200">
                          <div className="text-[11.5px] text-slate-500 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: B.emerald }} />
                            Clicking "Approve & Pay" deducts {fmtUSD(r.amountUSD)} from your saved{" "}
                            {savedMethod?.type === "wire" ? `wire account (${savedMethod.wire?.swift})` : `card (****${savedMethod?.card?.last4})`}{" "}
                            and transfers it to Rudlyn's account. You'll receive an email receipt.
                          </div>
                          <button
                            onClick={() => handlePay(r)}
                            disabled={isProcessing || !savedMethod}
                            aria-label="Approve and pay"
                            className="px-6 py-3 rounded-xl text-[13px] font-bold text-white shadow-lg flex items-center gap-2 shrink-0 disabled:opacity-60"
                            style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                            {isProcessing
                              ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                              : <><Send className="w-4 h-4" /> Approve & Pay {fmtUSD(r.amountUSD)}</>}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        {pending.length === 0 && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-3" style={{ color: B.emerald }} />
            <div className="text-[14px] font-bold text-emerald-900 mb-1">All payments up to date</div>
            <div className="text-[12px] text-emerald-700">No pending invoices. You'll be notified when Rudlyn submits the next billing cycle.</div>
          </div>
        )}

        {/* Payment history */}
        {history.length > 0 && (
          <SectionCard title="Payment History">
            <div className="divide-y divide-slate-100 -mx-5">
              {history.map(r => (
                <div key={r.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full shrink-0`}
                    style={{ backgroundColor: STATUS_STYLE[r.status].text }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-slate-900">{r.invoiceNumber}</span>
                      <span className="text-[11px] text-slate-400">{r.billingMonth}</span>
                      {r.clientTxnRef && <span className="text-[10px] font-mono text-slate-400">Ref: {r.clientTxnRef}</span>}
                    </div>
                  </div>
                  <div className="text-[13px] font-bold text-slate-900">{fmtUSD(r.amountUSD)}</div>
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: STATUS_STYLE[r.status].bg, color: STATUS_STYLE[r.status].text }}>
                    {STATUS_STYLE[r.status].label}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Trust strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, title: "256-bit Encryption",  desc: "All payment data encrypted end-to-end" },
            { icon: CheckCircle2, title: "3-Stage Approval",   desc: "Finance → Super Admin → You before funds move" },
            { icon: Clock,        title: "24h Email Receipt",  desc: "Confirmation & receipt sent to your inbox" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-3">
              <Icon className="w-5 h-5 shrink-0 mt-0.5" style={{ color: B.primary }} />
              <div>
                <div className="text-[12.5px] font-bold text-slate-900">{title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
