import { useMemo, useState } from "react";
import { Receipt, Plus, Download, IndianRupee, Clock, CheckCircle2, AlertTriangle, MoreHorizontal, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { CLIENT_LEVEL_MIXES, buildBillLines, periodToISO } from "@/lib/clientData";

type Inv = { no: string; client: string; period: string; amount: string; status: "Paid" | "Sent" | "Overdue" | "Draft"; due: string; days?: string };

const INVOICES: Inv[] = [
  { no: "INV-2026-0431", client: "HDFC Bank Ltd.",         period: "April 2026", amount: "₹4.62 Cr", status: "Sent",    due: "15 May", days: "Due in 3d" },
  { no: "INV-2026-0432", client: "Tanishq · Titan Co.",     period: "April 2026", amount: "₹3.36 Cr", status: "Overdue", due: "08 May", days: "6 days late" },
  { no: "INV-2026-0433", client: "Maruti Suzuki India",     period: "April 2026", amount: "₹3.74 Cr", status: "Paid",    due: "10 May" },
  { no: "INV-2026-0434", client: "Tata 1mg",                period: "April 2026", amount: "₹2.40 Cr", status: "Sent",    due: "15 May", days: "Due in 3d" },
  { no: "INV-2026-0501", client: "Horizon Foods",           period: "April 2026", amount: "₹21.4 L",  status: "Sent",    due: "31 May", days: "Due in 3d" },
  { no: "INV-2026-0435", client: "Zomato",                  period: "April 2026", amount: "₹2.81 Cr", status: "Paid",    due: "10 May" },
  { no: "INV-2026-0436", client: "Swiggy",                  period: "April 2026", amount: "₹4.02 Cr", status: "Paid",    due: "10 May" },
  { no: "INV-2026-0437", client: "Nykaa Fashion",           period: "April 2026", amount: "₹2.05 Cr", status: "Overdue", due: "05 May", days: "9 days late" },
  { no: "INV-2026-0410", client: "Horizon Foods",           period: "March 2026", amount: "₹17.7 L",  status: "Paid",    due: "31 Mar" },
  { no: "INV-2026-0438", client: "Paytm Money",             period: "April 2026", amount: "₹1.01 Cr", status: "Draft",   due: "—" },
];

const STATUS: Record<Inv["status"], "emerald" | "indigo" | "rose" | "slate"> = {
  Paid: "emerald", Sent: "indigo", Overdue: "rose", Draft: "slate",
};

const fmtL = (n: number) => `₹${(n / 100000).toFixed(2)} L`;

const GEN_CLIENTS = ["Horizon Foods", ...Object.keys(CLIENT_LEVEL_MIXES)];
const GEN_PERIODS = ["May 2026", "Apr 2026", "Mar 2026", "Feb 2026", "Jan 2026", "Dec 2025"];

export default function AdminBilling() {
  const { toast } = useToast();
  const [showGen, setShowGen] = useState(false);
  const [genClient, setGenClient] = useState<string>("Horizon Foods");
  const [genPeriod, setGenPeriod] = useState<string>("May 2026");

  const draft = useMemo(() => buildBillLines(genClient, periodToISO(genPeriod)), [genClient, genPeriod]);
  const draftSubtotal = draft.reduce((s, l) => s + l.amount, 0);
  const draftGst = Math.round(draftSubtotal * 0.18);
  const draftTotal = draftSubtotal + draftGst;
  const draftFteCount = draft.reduce((s, l) => s + l.qty, 0);

  const handleCreateDraft = () => {
    toast({ title: "Draft invoice created", description: `${genClient} · ${genPeriod} · ${draftFteCount} FTEs · ${fmtL(draftTotal)} (incl. GST)` });
    setShowGen(false);
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Billing & Invoices" }]}
        eyebrow="Finance"
        title="Billing & Invoices"
        subtitle="Generate, send and track invoices across all 248 client engagements. AR tracked in real-time."
        actions={
          <>
            <button className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export AR ageing
            </button>
            <button onClick={() => setShowGen(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              <Plus className="w-3.5 h-3.5" /> Generate invoice
            </button>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Billed (April)",   value: "₹48.6 Cr", delta: "+4.8% MoM",   deltaTone: "up",   icon: IndianRupee, accent: VIOLET },
          { label: "Collected",        value: "₹41.3 Cr", delta: "85% collected",deltaTone: "up",  icon: CheckCircle2, accent: EMERALD },
          { label: "Outstanding",      value: "₹6.2 Cr",  delta: "47 invoices",  deltaTone: "flat",icon: Clock,        accent: GOLD },
          { label: "Overdue > 30d",    value: "₹1.1 Cr",  delta: "8 invoices",   deltaTone: "down",icon: AlertTriangle,accent: "#dc2626" },
        ]} />

        <Card title="Recent invoices" subtitle="April 2026 billing run">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Invoice #</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Client</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Period</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Amount</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Due</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Note</th>
                <th className="px-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INVOICES.map(i => (
                <tr key={i.no} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-[11px] text-slate-600">{i.no}</td>
                  <td className="px-3 py-3 font-bold text-slate-900">{i.client}</td>
                  <td className="px-3 py-3 text-slate-700">{i.period}</td>
                  <td className="px-3 py-3 text-right font-bold text-slate-900">{i.amount}</td>
                  <td className="px-3 py-3"><Pill color={STATUS[i.status]}>{i.status}</Pill></td>
                  <td className="px-3 py-3 text-slate-700">{i.due}</td>
                  <td className="px-3 py-3 text-[11.5px]" style={{ color: i.status === "Overdue" ? "#dc2626" : "#475569" }}>{i.days ?? "—"}</td>
                  <td className="px-5 py-3 text-right"><button className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400"><MoreHorizontal className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card title="AR ageing" subtitle="Outstanding by bucket">
            <div className="px-5 py-4 space-y-3">
              {[
                { b: "0–30 days",  v: "₹4.1 Cr", pct: 66, c: EMERALD },
                { b: "31–60 days", v: "₹1.4 Cr", pct: 23, c: GOLD },
                { b: "61–90 days", v: "₹0.4 Cr", pct: 7,  c: "#f97316" },
                { b: "> 90 days",  v: "₹0.3 Cr", pct: 4,  c: "#dc2626" },
              ].map(b => (
                <div key={b.b}>
                  <div className="flex items-center justify-between text-[12.5px] mb-1">
                    <span className="text-slate-700">{b.b}</span>
                    <span className="font-bold text-slate-900">{b.v} <span className="text-[10.5px] font-normal text-slate-500">({b.pct}%)</span></span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: b.c }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Top defaulters" subtitle="Manual follow-up needed">
            <div className="divide-y divide-slate-100">
              {[
                { c: "Nykaa Fashion",  amt: "₹2.05 Cr", days: "9 days late",  csm: "Nikita B." },
                { c: "Tanishq",        amt: "₹3.36 Cr", days: "6 days late",  csm: "Nikita B." },
                { c: "BharatPe",       amt: "₹1.40 Cr", days: "32 days late", csm: "Karthik M." },
                { c: "Cars24",         amt: "₹0.94 Cr", days: "18 days late", csm: "Aditi K." },
              ].map((d, i) => (
                <div key={i} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-[12.5px] font-bold text-slate-900">{d.c}</div>
                    <div className="text-[10.5px] text-slate-500">CSM: {d.csm} · {d.days}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[12.5px] font-bold" style={{ color: "#dc2626" }}>{d.amt}</div>
                    <button className="px-2.5 py-1 text-[10.5px] font-bold rounded-md bg-violet-600 text-white hover:bg-violet-700">Follow-up</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>

      {/* ── Generate Invoice modal ── */}
      {showGen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(15,23,42,0.45)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowGen(false); }}>
          <div className="w-full max-w-[620px] bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">Generate Invoice</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Itemised draft from the contracted rate card × active roster</p>
              </div>
              <button onClick={() => setShowGen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Client</label>
                  <select value={genClient} onChange={e => setGenClient(e.target.value)}
                    className="w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100">
                    {GEN_CLIENTS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Billing month</label>
                  <select value={genPeriod} onChange={e => setGenPeriod(e.target.value)}
                    className="w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100">
                    {GEN_PERIODS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="text-left px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Line item</th>
                      <th className="text-center px-3 py-2 font-bold uppercase tracking-wider text-[10px]">Qty</th>
                      <th className="text-right px-3 py-2 font-bold uppercase tracking-wider text-[10px]">Rate/mo</th>
                      <th className="text-right px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {draft.map((l, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2 text-slate-800">{l.label}</td>
                        <td className="px-3 py-2 text-center text-slate-600">{l.qty}</td>
                        <td className="px-3 py-2 text-right text-slate-600">{fmtL(l.rate)}</td>
                        <td className="px-4 py-2 text-right font-bold text-slate-900">{fmtL(l.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-200">
                    <tr>
                      <td colSpan={3} className="px-4 py-2 text-right text-slate-500">Subtotal ({draftFteCount} FTEs)</td>
                      <td className="px-4 py-2 text-right font-bold text-slate-900">{fmtL(draftSubtotal)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="px-4 py-2 text-right text-slate-500">GST @ 18%</td>
                      <td className="px-4 py-2 text-right font-bold text-slate-900">{fmtL(draftGst)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="px-4 py-2.5 text-right font-black text-slate-900">Total</td>
                      <td className="px-4 py-2.5 text-right font-black" style={{ color: VIOLET }}>{fmtL(draftTotal)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[11.5px] text-emerald-800">
                Calculated from contracted rate card × active roster. Timesheet hours have no effect on billing.
              </div>
            </div>

            <div className="flex gap-3 px-6 py-4 border-t border-slate-100 shrink-0">
              <button onClick={() => setShowGen(false)}
                className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleCreateDraft}
                className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                Create Draft Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
