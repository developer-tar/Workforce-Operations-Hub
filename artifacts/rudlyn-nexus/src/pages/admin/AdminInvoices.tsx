import { useEffect, useMemo, useState } from "react";
import { FileText, Wallet, Receipt, AlertTriangle, Download, Plus, Send, ChevronDown, ChevronUp, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { CLIENT_LEVEL_MIXES, buildBillLines, periodToISO } from "@/lib/clientData";
import {
  type Invoice, type InvStatus,
  INVOICES_EVENT, initInvoicesSeed, getInvoices, addInvoice, setInvoiceStatus,
} from "@/lib/miscStores";

// Clients billed on the fixed-fee-per-FTE rate card (invoice = roster × rate).
const RATE_CARD_CLIENTS = ["Horizon Foods", ...Object.keys(CLIENT_LEVEL_MIXES)];

const INVOICES_INIT: Invoice[] = [
  { id: "INV-2026-0512", client: "HDFC Bank",     clientInitials: "HB", period: "Apr 2026", amount: 4200000, gst: 756000,  total: 4956000, issued: "2026-05-01", due: "2026-05-31", status: "Paid",      type: "Tax Invoice", irn: "IND2026051200001" },
  { id: "INV-2026-0513", client: "Maruti Suzuki", clientInitials: "MS", period: "Apr 2026", amount: 2800000, gst: 504000,  total: 3304000, issued: "2026-05-01", due: "2026-05-31", status: "Overdue",   type: "Tax Invoice", irn: "IND2026051300002" },
  { id: "INV-2026-0514", client: "Tanishq",       clientInitials: "TQ", period: "Apr 2026", amount: 1900000, gst: 342000,  total: 2242000, issued: "2026-05-01", due: "2026-05-31", status: "Viewed",    type: "Tax Invoice", irn: "IND2026051400003" },
  { id: "INV-2026-0515", client: "Horizon Foods",  clientInitials: "HF", period: "Apr 2026", amount: 2140000, gst: 385200,  total: 2525200, issued: "2026-05-01", due: "2026-05-31", status: "Paid",      type: "Tax Invoice", irn: "IND2026051500004" },
  { id: "INV-2026-0509", client: "Horizon Foods",  clientInitials: "HF", period: "Mar 2026", amount: 1770000, gst: 318600,  total: 2088600, issued: "2026-04-01", due: "2026-04-30", status: "Paid",      type: "Tax Invoice", irn: "IND2026050900008" },
  { id: "INV-2026-0516", client: "Zomato",        clientInitials: "ZO", period: "Apr 2026", amount: 1800000, gst: 324000,  total: 2124000, issued: "2026-05-01", due: "2026-05-31", status: "Sent",      type: "Tax Invoice", irn: "IND2026051600005" },
  { id: "INV-2026-0517", client: "Swiggy",        clientInitials: "SW", period: "Apr 2026", amount: 2100000, gst: 378000,  total: 2478000, issued: "2026-05-01", due: "2026-05-31", status: "Overdue",   type: "Tax Invoice", irn: "IND2026051700006" },
  { id: "INV-2026-0518", client: "Tata 1mg",      clientInitials: "T1", period: "Apr 2026", amount: 1600000, gst: 288000,  total: 1888000, issued: "2026-05-01", due: "2026-05-31", status: "Sent",      type: "Tax Invoice", irn: "IND2026051800007" },
  { id: "STA-2026-0505", client: "HDFC Bank",     clientInitials: "HB", period: "Apr 2026", amount: 4200000, gst: 0,       total: 4200000, issued: "2026-05-05", due: "—",          status: "Sent",      type: "Statement",   irn: null },
  { id: "STA-2026-0506", client: "Maruti Suzuki", clientInitials: "MS", period: "Apr 2026", amount: 2800000, gst: 0,       total: 2800000, issued: "2026-05-05", due: "—",          status: "Viewed",    type: "Statement",   irn: null },
  { id: "CN-2026-0488",  client: "Tanishq",       clientInitials: "TQ", period: "Mar 2026", amount: -180000, gst: -32400,  total: -212400, issued: "2026-05-03", due: "—",          status: "Credit Note",type: "Credit Note", irn: null },
];

const STATUS_COLOR: Record<InvStatus, "emerald" | "violet" | "cyan" | "amber" | "rose" | "slate"> = {
  "Paid": "emerald", "Sent": "violet", "Viewed": "cyan", "Draft": "slate", "Overdue": "rose", "Credit Note": "amber",
};

const PERIODS = ["May 2026", "Apr 2026", "Mar 2026", "Feb 2026", "Jan 2026", "Dec 2025"];

function fmtAmt(n: number) {
  if (n < 0) return `-₹${(Math.abs(n)/100000).toFixed(2)}L`;
  return `₹${(n/100000).toFixed(2)}L`;
}

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminInvoices() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<InvStatus | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>(() => initInvoicesSeed(INVOICES_INIT));
  useEffect(() => {
    const sync = () => setInvoices(getInvoices());
    window.addEventListener(INVOICES_EVENT, sync);
    return () => window.removeEventListener(INVOICES_EVENT, sync);
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    client: "Horizon Foods", period: "May 2026", due: "",
    type: "Tax Invoice" as "Tax Invoice" | "Statement" | "Credit Note",
  });

  // Rate-card derived draft — no free-form totals. Amount = roster × BILL_RATES.
  const formLines = useMemo(
    () => (form.client ? buildBillLines(form.client, periodToISO(form.period)) : []),
    [form.client, form.period],
  );
  const formSubtotal = formLines.reduce((s, l) => s + l.amount, 0);
  const formGst      = form.type === "Tax Invoice" ? Math.round(formSubtotal * 0.18) : 0;
  const formTotal    = formSubtotal + formGst;
  const formFteCount = formLines.reduce((s, l) => s + l.qty, 0);

  const visible      = filter === "All" ? invoices : invoices.filter(i => i.status === filter);
  const taxInvoices  = invoices.filter(i => i.type === "Tax Invoice");
  const totalInvoiced= taxInvoices.reduce((a, i) => a + i.total, 0);
  const outstanding  = taxInvoices.filter(i => i.status !== "Paid").reduce((a, i) => a + i.total, 0);
  const overdue      = taxInvoices.filter(i => i.status === "Overdue").length;
  const paid         = taxInvoices.filter(i => i.status === "Paid").length;

  const handleBulkDownload = () => {
    toast({ title: "Bulk download initiated", description: `${taxInvoices.length} tax invoices zipped and downloading to your device.` });
  };

  const handleDownloadPDF = (id: string, client: string) => {
    toast({ title: "Downloading PDF", description: `${id} — ${client} downloaded to your device.` });
  };

  const handleSendReminder = (id: string, client: string) => {
    toast({ title: "Payment reminder sent", description: `Reminder email dispatched to ${client} finance team for ${id}.` });
  };

  const handleMarkPaid = (id: string, client: string) => {
    setInvoiceStatus(id, "Paid");
    setInvoices(getInvoices());
    toast({ title: "Invoice marked as paid", description: `${id} — ${client} · Payment received and reconciled.` });
    setExpanded(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client) { toast({ title: "Select a client" }); return; }
    if (formSubtotal <= 0) { toast({ title: "No active FTEs for this client in the selected month" }); return; }
    const amountRaw = formSubtotal;
    const gstRaw = formGst;
    const totalRaw = formTotal;
    const typePrefix = form.type === "Tax Invoice" ? "INV" : form.type === "Statement" ? "STA" : "CN";
    const seq = String(invoices.length + 519);
    const newId = `${typePrefix}-2026-${seq}`;
    const initials = form.client.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    addInvoice({
      id: newId, client: form.client, clientInitials: initials, period: form.period,
      amount: amountRaw, gst: gstRaw, total: totalRaw,
      issued: "2026-05-22", due: form.due || "2026-06-21",
      status: "Draft" as InvStatus, type: form.type,
      irn: form.type === "Tax Invoice" ? `IND2026${seq}999` : null,
    });
    setInvoices(getInvoices());
    setForm({ client: "Horizon Foods", period: "May 2026", due: "", type: "Tax Invoice" });
    setShowForm(false);
    toast({ title: "Invoice created", description: `${newId} — ${form.client} · ${form.period} · ${fmtAmt(totalRaw)} created as Draft.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Statements" }]}
        eyebrow="Finance"
        title="Client Statements & Invoices"
        subtitle="Monthly statements of account, GST invoices, debit/credit notes per client engagement."
        actions={
          <>
            <button onClick={handleBulkDownload} className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Bulk Download
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
              <Plus className="w-3.5 h-3.5" /> New Invoice
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Invoiced MTD",    value: fmtAmt(totalInvoiced), icon: Receipt,      accent: NAVY,    delta: "Apr 2026 cycle" },
          { label: "Outstanding",     value: fmtAmt(outstanding),   icon: Wallet,       accent: GOLD,    delta: "Awaiting payment" },
          { label: "Overdue",         value: String(overdue),       icon: AlertTriangle,accent: "#dc2626",delta: "Past due date" },
          { label: "Paid",            value: String(paid),          icon: FileText,     accent: EMERALD, delta: "Cleared this cycle" },
        ]} />

        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm flex-wrap">
          {(["All","Paid","Sent","Viewed","Overdue","Credit Note"] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === s ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={filter === s ? { background: s === "Overdue" ? "#dc2626" : `linear-gradient(135deg, ${NAVY}, ${VIOLET})` } : {}}>
              {s}
            </button>
          ))}
        </div>

        <Card title={`Invoices & Statements (${visible.length})`}>
          <div className="divide-y divide-slate-100">
            {visible.map(inv => {
              const isOpen = expanded === inv.id;
              return (
                <div key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[11px] text-white shrink-0"
                      style={{ backgroundColor: inv.type === "Credit Note" ? "#d97706" : inv.type === "Statement" ? NAVY : VIOLET }}>
                      {inv.clientInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13px] font-black text-slate-900">{inv.id}</span>
                        <Pill color={STATUS_COLOR[inv.status]}>{inv.status}</Pill>
                        <span className="text-[10px] text-slate-400 font-semibold">{inv.type}</span>
                      </div>
                      <p className="text-[12px] text-slate-500">{inv.client} · {inv.period} · Issued: {inv.issued}</p>
                    </div>
                    <div className="text-right shrink-0 w-28">
                      <p className="text-[10px] text-slate-400">Total (incl. GST)</p>
                      <p className="text-[15px] font-black" style={{ color: inv.total < 0 ? "#d97706" : "rgb(15 23 42)" }}>
                        {fmtAmt(inv.total)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 w-20">
                      <p className="text-[10px] text-slate-400">Due</p>
                      <p className="text-[12px] font-bold" style={{ color: inv.status === "Overdue" ? "#dc2626" : "#475569" }}>
                        {inv.due}
                      </p>
                    </div>
                    <button onClick={() => setExpanded(isOpen ? null : inv.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-0">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-4 gap-3 text-[12px]">
                          <div><span className="text-slate-400">Base Amount</span><p className="font-bold text-slate-800 mt-0.5">{fmtAmt(inv.amount)}</p></div>
                          <div><span className="text-slate-400">GST (18%)</span><p className="font-bold text-slate-800 mt-0.5">{inv.gst > 0 ? fmtAmt(inv.gst) : "—"}</p></div>
                          <div><span className="text-slate-400">Total</span><p className="font-bold text-slate-800 mt-0.5">{fmtAmt(inv.total)}</p></div>
                          {inv.irn && <div><span className="text-slate-400">IRN</span><p className="font-bold text-slate-800 mt-0.5 text-[10px] break-all">{inv.irn}</p></div>}
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <button onClick={() => handleDownloadPDF(inv.id, inv.client)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white flex items-center gap-1.5"
                            style={{ backgroundColor: NAVY }}>
                            <Download className="w-3 h-3" /> Download PDF
                          </button>
                          {inv.status !== "Paid" && inv.type === "Tax Invoice" && (
                            <button onClick={() => handleSendReminder(inv.id, inv.client)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-violet-200 text-violet-700 hover:bg-violet-50 flex items-center gap-1.5">
                              <Send className="w-3 h-3" /> Send Reminder
                            </button>
                          )}
                          {inv.status === "Overdue" && (
                            <button onClick={() => handleMarkPaid(inv.id, inv.client)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                              Mark as Paid
                            </button>
                          )}
                          {inv.status === "Draft" && (
                            <button onClick={() => {
                              setInvoiceStatus(inv.id, "Sent");
                              setInvoices(getInvoices());
                              toast({ title: "Invoice sent", description: `${inv.id} dispatched to ${inv.client} finance team.` });
                              setExpanded(null);
                            }} className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white flex items-center gap-1.5"
                              style={{ backgroundColor: VIOLET }}>
                              <Send className="w-3 h-3" /> Send to Client
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </Section>

      {/* ── New Invoice slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">New Invoice</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Create a client invoice or statement</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Client *</Label>
                <select required value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  {RATE_CARD_CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Invoice Type *</Label>
                <div className="flex gap-2">
                  {(["Tax Invoice", "Statement", "Credit Note"] as const).map(t => (
                    <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                      className="flex-1 py-2 px-1 rounded-xl border-2 text-[11px] font-bold transition-all text-center"
                      style={form.type === t
                        ? { borderColor: NAVY, backgroundColor: NAVY + "14", color: NAVY }
                        : { borderColor: "#e2e8f0", color: "#64748b" }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Billing Period *</Label>
                  <select value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} className={inputCls}>
                    {PERIODS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Due Date</Label>
                  <input type="date" value={form.due}
                    onChange={e => setForm(f => ({ ...f, due: e.target.value }))} className={inputCls} />
                </div>
              </div>

              {/* Rate-card derived line items (read-only — no free-form totals) */}
              <div>
                <Label>Line items · rate card × active roster ({formFteCount} FTEs)</Label>
                {formLines.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[11.5px] text-slate-500">
                    No active FTEs for {form.client} in {form.period}.
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-[11.5px]">
                      <tbody className="divide-y divide-slate-100">
                        {formLines.map((l, i) => (
                          <tr key={i}>
                            <td className="px-3 py-1.5 text-slate-700">{l.label}</td>
                            <td className="px-2 py-1.5 text-center text-slate-500">×{l.qty}</td>
                            <td className="px-3 py-1.5 text-right font-bold text-slate-900">{fmtAmt(l.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t border-slate-200 text-[11.5px]">
                        <tr><td colSpan={2} className="px-3 py-1.5 text-right text-slate-500">Subtotal</td><td className="px-3 py-1.5 text-right font-bold">{fmtAmt(formSubtotal)}</td></tr>
                        {form.type === "Tax Invoice" && (
                          <tr><td colSpan={2} className="px-3 py-1.5 text-right text-slate-500">GST 18%</td><td className="px-3 py-1.5 text-right font-bold">{fmtAmt(formGst)}</td></tr>
                        )}
                        <tr><td colSpan={2} className="px-3 py-2 text-right font-black text-slate-700">Total</td><td className="px-3 py-2 text-right font-black" style={{ color: NAVY }}>{fmtAmt(formTotal)}</td></tr>
                      </tfoot>
                    </table>
                  </div>
                )}
                <p className="text-[10.5px] text-slate-500 mt-1.5">
                  Amount is calculated from the contracted rate card × active roster. Timesheet hours have no effect on billing.
                </p>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
