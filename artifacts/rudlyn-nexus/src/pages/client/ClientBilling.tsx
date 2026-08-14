import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  Receipt, DollarSign, CheckCircle2, Clock, AlertTriangle,
  Download, ExternalLink, Calendar, FileText, CreditCard, ArrowRight
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { INVOICES, SUBSCRIPTION, fmtUSD, fmtUSDK } from "@/lib/clientData";
import { downloadPolicyPDF } from "@/lib/download";

export default function ClientBilling() {
  const { toast } = useToast();
  const due  = INVOICES.filter(i => i.status === "due" || i.status === "overdue");
  const paid = INVOICES.filter(i => i.status === "paid");
  const totalDue = due.reduce((s, i) => s + i.total, 0);
  const ytdPaid  = paid.reduce((s, i) => s + i.total, 0);
  const ytdTax   = INVOICES.reduce((s, i) => s + i.gst, 0);

  const downloadInvoice = (n: typeof INVOICES[0]) => {
    const lines = n.lineItems.map(li => `${li.label.padEnd(48, " ")}  ${fmtUSD(li.amount)}`).join("\n");
    const body = `Invoice:           ${n.number}\nIssued:            ${n.issued}\nPeriod:            ${n.period}\nDue Date:          ${n.due}\nStatus:            ${n.status.toUpperCase()}\nCurrency:          USD\n\nBill To:           Partner Company\n\nFrom:              Rudlyn Technology Pvt. Ltd.\n                   Hyderabad, India\n                   GSTIN: ${SUBSCRIPTION.gstNumber}\n\nLINE ITEMS\n----------\n${lines}\n\nSubtotal                                          ${fmtUSD(n.amount)}\nApplicable Tax                                    ${fmtUSD(n.gst)}\nTOTAL DUE (USD)                                   ${fmtUSD(n.total)}\n\nBilling basis:     Fixed monthly rate per engaged FTE — independent of hours logged.\n\nPayment Terms:     ${SUBSCRIPTION.paymentTerms}\nBank:              HDFC Bank · SWIFT: HDFCINBB · A/c ****4521\n${n.utr ? `\nPaid on:           ${n.paidOn}\nRef:               ${n.utr}` : ""}\n\nFor billing queries: billing@rudlyn.com`;
    downloadPolicyPDF(`Invoice ${n.number}`, body);
    toast({ title: "Invoice downloaded", description: `${n.number} · ${fmtUSD(n.total)}` });
  };

  const payNow = (n: typeof INVOICES[0]) => {
    toast({ title: "Redirecting to payment gateway", description: `${n.number} · ${fmtUSD(n.total)} · Wire Transfer · SWIFT: HDFCINBB` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Billing & Invoices" subtitle={`${SUBSCRIPTION.plan} · ${SUBSCRIPTION.tier} · ${SUBSCRIPTION.paymentTerms} · USD`}
        image={IMGS.payroll} badge={{ label: "Live billing" }} variant="executive" />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Current Dues"     value={fmtUSD(totalDue)}                       icon={AlertTriangle} color={totalDue > 0 ? "#dc2626" : B.emerald} sub={`${due.length} pending`} />
          <StatCard label="Paid YTD"         value={fmtUSDK(ytdPaid)}                       icon={CheckCircle2}  color={B.emerald} sub={`${paid.length} invoices`} />
          <StatCard label="Monthly Retainer" value={fmtUSDK(SUBSCRIPTION.monthlyRetainer)}  icon={Receipt}       color={B.primary} sub={`${SUBSCRIPTION.fteCount} FTEs · fixed rate`} />
          <StatCard label="Tax Paid YTD"     value={fmtUSD(ytdTax)}                         icon={DollarSign}    color={B.violet}  sub="Applicable tax" />
        </div>

        {/* Payment method quick link */}
        <Link href="/client/payment-method">
          <div className="flex items-center gap-4 p-4 rounded-2xl border border-slate-200 bg-white hover:shadow-md hover:border-slate-300 cursor-pointer transition-all">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
              <CreditCard className="w-5 h-5" style={{ color: B.primary }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-bold text-slate-900">Manage payment method & auto-pay</div>
              <div className="text-[11.5px] text-slate-500 mt-0.5">Set up wire transfer or card · Enable monthly auto-pay · Currency: USD</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </Link>

        {/* Subscription card */}
        <SectionCard title="Active subscription">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 p-5 rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary}, #0b6b5e)` }}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-widest text-white/65">Plan</div>
                  <div className="text-[20px] font-black mt-1">{SUBSCRIPTION.plan}</div>
                  <div className="text-[12.5px] text-white/80 mt-0.5">{SUBSCRIPTION.tier} tier · {SUBSCRIPTION.fteCount} FTEs</div>
                </div>
                <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full" style={{ backgroundColor: B.gold, color: "#1f1003" }}>Active</span>
              </div>
              <div className="text-[11px] text-white/75 mb-3 -mt-1">
                Fixed monthly rate per engaged FTE — independent of hours logged.
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/15">
                <div><div className="text-[9.5px] uppercase font-bold text-white/55">Started</div><div className="text-[13px] font-bold mt-0.5">{SUBSCRIPTION.startDate}</div></div>
                <div><div className="text-[9.5px] uppercase font-bold text-white/55">Renews</div><div className="text-[13px] font-bold mt-0.5">{SUBSCRIPTION.renewalDate}</div></div>
                <div><div className="text-[9.5px] uppercase font-bold text-white/55">MSA value</div><div className="text-[13px] font-bold mt-0.5">{fmtUSDK(SUBSCRIPTION.msaValue)}</div></div>
                <div><div className="text-[9.5px] uppercase font-bold text-white/55">Monthly</div><div className="text-[13px] font-bold mt-0.5">{fmtUSDK(SUBSCRIPTION.monthlyRetainer)}</div></div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200">
              <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500">Partner Success Manager</div>
              <div className="flex items-center gap-3 mt-3">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[14px] font-bold text-white shadow-md"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>IV</div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
                </div>
                <div>
                  <div className="text-[13px] font-black text-slate-900">{SUBSCRIPTION.csm.name}</div>
                  <div className="text-[10.5px] text-slate-500">{SUBSCRIPTION.csm.role}</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 space-y-1.5">
                <div>{SUBSCRIPTION.csm.email}</div>
                <div className="font-mono">{SUBSCRIPTION.csm.phone}</div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Invoices list */}
        <SectionCard title="Invoice history">
          <div className="text-[11px] text-slate-500 mb-3">
            Each invoice is one line per engaged FTE at the contracted fixed monthly rate for their level. Timesheet hours have no effect on billing.
          </div>
          <div className="space-y-3">
            {INVOICES.map(inv => (
              <div key={inv.number} className="p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-all">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: inv.status === "paid" ? "#d1fae5" : "#fef3c7" }}>
                    <FileText className="w-5 h-5" style={{ color: inv.status === "paid" ? "#059669" : "#d97706" }} />
                  </div>
                  <div className="flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-black text-slate-900">{inv.number}</span>
                      <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: inv.status === "paid" ? "#d1fae5" : inv.status === "due" ? "#fef3c7" : "#fee2e2",
                                 color: inv.status === "paid" ? "#065f46" : inv.status === "due" ? "#92400e" : "#991b1b" }}>{inv.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Period: {inv.period} · Issued {inv.issued} · Due {inv.due}</div>
                    <div className="text-[10.5px] text-slate-500 mt-1">{inv.lineItems.length} line item{inv.lineItems.length === 1 ? "" : "s"}</div>
                    {inv.utr && <div className="text-[10.5px] text-emerald-700 font-mono mt-0.5">Ref: {inv.utr} · paid {inv.paidOn}</div>}
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">Subtotal: {fmtUSD(inv.amount)}</div>
                    <div className="text-[11px] text-slate-500">Tax: {fmtUSD(inv.gst)}</div>
                    <div className="text-[18px] font-black text-slate-900 mt-1">{fmtUSD(inv.total)}</div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button onClick={() => downloadInvoice(inv)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700">
                      <Download className="w-3 h-3" /> PDF
                    </button>
                    {inv.status !== "paid" && (
                      <button onClick={() => payNow(inv)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: B.emerald }}>
                        <ExternalLink className="w-3 h-3" /> Pay now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
