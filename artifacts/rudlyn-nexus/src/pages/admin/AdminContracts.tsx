import { useEffect, useState } from "react";
import { FileText, Briefcase, ShieldCheck, AlertTriangle, Plus, Download, ChevronDown, ChevronUp, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { BILL_RATES } from "@/lib/clientData";
import {
  type Contract, type ContractType, type ContractStatus as Status, type RateCard,
  CONTRACTS_EVENT, initContractsSeed, getContracts, addContract, setContractStatus,
} from "@/lib/miscStores";

const fmtRate = (n: number) => `₹${(n / 100000).toFixed(1)}L`;

// Days remaining computed live from the contract end date vs. today.
const daysLeftFor = (end: string) =>
  Math.ceil((new Date(end).getTime() - Date.now()) / 86400000);

const CONTRACTS: Contract[] = [
  { id: "MSA-2024-001", client: "HDFC Bank",     clientInitials: "HB", type: "MSA", title: "Master Services Agreement — MarTech Practice",       value: "₹18.4 Cr",  start: "2024-01-01", end: "2026-12-31", status: "Active",         signedBy: "Rajesh Iyer"    },
  { id: "MSA-2023-014", client: "Maruti Suzuki", clientInitials: "MS", type: "MSA", title: "Master Services Agreement — Brand & Digital",         value: "₹9.2 Cr",   start: "2023-06-01", end: "2026-05-31", status: "Expiring Soon",  signedBy: "Anita Menon"    },
  { id: "MSA-2024-008", client: "Tanishq",       clientInitials: "TQ", type: "MSA", title: "Master Services Agreement — Performance Marketing",   value: "₹6.8 Cr",   start: "2024-04-01", end: "2027-03-31", status: "Active",         signedBy: "Priya Kapoor"   },
  { id: "MSA-2025-042", client: "Horizon Foods",  clientInitials: "HF", type: "MSA", title: "Master Services Agreement — Dedicated Offshore Workforce", value: "₹2.57 Cr/yr", start: "2025-06-01", end: "2027-05-31", status: "Active",         signedBy: "Sarah Mitchell", rateCard: BILL_RATES },
  { id: "SOW-2026-112", client: "Horizon Foods",  clientInitials: "HF", type: "SOW", title: "Project Nexus Alpha — MarTech Build & Operate",       value: "₹2.4 Cr",   start: "2026-01-01", end: "2026-12-31", status: "Active",         signedBy: "Sarah Mitchell", rateCard: BILL_RATES },
  { id: "SOW-2026-118", client: "HDFC Bank",     clientInitials: "HB", type: "SOW", title: "CDP Implementation — Phase 2",                       value: "₹3.1 Cr",   start: "2026-03-01", end: "2026-08-31", status: "Active",         signedBy: "Rajesh Iyer"    },
  { id: "SOW-2026-125", client: "Zomato",        clientInitials: "ZO", type: "SOW", title: "CRM & Lifecycle Automation",                          value: "₹1.8 Cr",   start: "2026-04-01", end: "2026-09-30", status: "Expiring Soon",  signedBy: "Client GM"      },
  { id: "DPA-2024-001", client: "HDFC Bank",     clientInitials: "HB", type: "DPA", title: "Data Processing Agreement — DPDP Act 2023",          value: "—",          start: "2024-01-01", end: "2027-12-31", status: "Active",         signedBy: "Rajesh Iyer"    },
  { id: "DPA-2024-008", client: "Maruti Suzuki", clientInitials: "MS", type: "DPA", title: "Data Processing Agreement — DPDP Act 2023",          value: "—",          start: "2024-06-01", end: "2027-05-31", status: "Active",         signedBy: "Anita Menon"    },
  { id: "SOW-2025-098", client: "Swiggy",        clientInitials: "SW", type: "SOW", title: "Lifecycle PM & MarTech Analytics — FY26",             value: "₹2.0 Cr",   start: "2025-10-01", end: "2026-06-30", status: "Under Review",   signedBy: "Client VP"      },
];

const STATUS_COLOR: Record<Status, "emerald" | "amber" | "rose" | "violet"> = {
  "Active": "emerald", "Expiring Soon": "amber", "Expired": "rose", "Under Review": "violet",
};

const TYPE_COLOR: Record<ContractType, string> = {
  MSA: NAVY, SOW: VIOLET, DPA: EMERALD,
};

const CLIENTS = ["HDFC Bank", "Maruti Suzuki", "Tanishq", "Horizon Foods", "Zomato", "Swiggy", "Tata 1mg", "Flipkart", "Meesho"];
const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminContracts() {
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState<ContractType | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [contracts, setContracts] = useState<Contract[]>(() => initContractsSeed(CONTRACTS));
  useEffect(() => {
    const sync = () => setContracts(getContracts());
    window.addEventListener(CONTRACTS_EVENT, sync);
    return () => window.removeEventListener(CONTRACTS_EVENT, sync);
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    client: "", type: "SOW" as ContractType, title: "", value: "", start: "", end: "", signedBy: "",
  });
  // Optional rate card (₹/FTE/month per level) — prefilled with standard BILL_RATES.
  const [includeRateCard, setIncludeRateCard] = useState(true);
  const [rateForm, setRateForm] = useState({
    L3: String(BILL_RATES.L3), L4: String(BILL_RATES.L4), L5: String(BILL_RATES.L5), L6: String(BILL_RATES.L6),
  });

  const visible = typeFilter === "All" ? contracts : contracts.filter(c => c.type === typeFilter);
  const active   = contracts.filter(c => c.status === "Active").length;
  const expiring = contracts.filter(c => c.status === "Expiring Soon").length;
  const msas     = contracts.filter(c => c.type === "MSA").length;
  const dpas     = contracts.filter(c => c.type === "DPA").length;

  const handleExport = () => {
    toast({ title: "Contracts exported", description: `${contracts.length} contracts exported to PDF/Excel package.` });
  };

  const handleViewDocument = (id: string, title: string) => {
    toast({ title: "Document viewer", description: `Opening ${title} (${id}) in the document viewer.` });
  };

  const handleDownloadPDF = (id: string, client: string) => {
    toast({ title: "Downloading PDF", description: `${id} — ${client} downloaded to your device.` });
  };

  const handleInitiateRenewal = (id: string, client: string) => {
    setContractStatus(id, "Under Review");
    setContracts(getContracts());
    toast({ title: "Renewal initiated", description: `${client} contract ${id} moved to Under Review. Legal team notified.` });
    setExpanded(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client || !form.title || !form.start || !form.end) {
      toast({ title: "Fill in all required fields" }); return;
    }
    const typePrefix = form.type;
    const year = new Date().getFullYear();
    const existing = contracts.filter(c => c.type === form.type && c.id.includes(String(year))).length + 1;
    const newId = `${typePrefix}-${year}-${String(existing + 100)}`;
    const initials = form.client.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const rateCard: RateCard | undefined =
      includeRateCard && form.type !== "DPA"
        ? {
            L3: Math.round(parseFloat(rateForm.L3) || 0),
            L4: Math.round(parseFloat(rateForm.L4) || 0),
            L5: Math.round(parseFloat(rateForm.L5) || 0),
            L6: Math.round(parseFloat(rateForm.L6) || 0),
          }
        : undefined;
    addContract({
      id: newId, client: form.client, clientInitials: initials, type: form.type,
      title: form.title, value: form.value || "—", start: form.start, end: form.end,
      status: "Under Review" as Status, signedBy: form.signedBy || "Pending",
      rateCard,
    });
    setContracts(getContracts());
    setForm({ client: "", type: "SOW", title: "", value: "", start: "", end: "", signedBy: "" });
    setRateForm({ L3: String(BILL_RATES.L3), L4: String(BILL_RATES.L4), L5: String(BILL_RATES.L5), L6: String(BILL_RATES.L6) });
    setIncludeRateCard(true);
    setShowForm(false);
    toast({ title: "Contract created", description: `${newId} — ${form.client} added as Under Review. Legal team notified.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Contracts & SOWs" }]}
        eyebrow="Clients"
        title="Contracts & SOWs"
        subtitle="Master Services Agreements, Statements of Work, Data Processing Agreements and renewals — kept clean for every brand we partner with."
        actions={
          <>
            <button onClick={handleExport} className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
              <Plus className="w-3.5 h-3.5" /> New Contract
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Active Contracts",  value: String(active),   icon: FileText,    accent: EMERALD, delta: "MSAs + SOWs in force" },
          { label: "Expiring ≤ 90 days",value: String(expiring), icon: AlertTriangle,accent: GOLD,   delta: "Requires renewal action" },
          { label: "MSAs on file",      value: String(msas),     icon: Briefcase,   accent: NAVY,    delta: "Master agreements" },
          { label: "DPAs signed",       value: String(dpas),     icon: ShieldCheck, accent: VIOLET,  delta: "DPDP Act 2023 compliant" },
        ]} />

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          {(["All", "MSA", "SOW", "DPA"] as const).map(t => {
            const isActive = typeFilter === t;
            const label = t === "All" ? "All Contracts" : `${t} (${contracts.filter(c => c.type === t).length})`;
            return (
              <button key={t}
                aria-pressed={isActive}
                onClick={() => setTypeFilter(t)}
                className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-all ${isActive ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                style={isActive ? { background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` } : {}}>
                {label}
              </button>
            );
          })}
        </div>

        <Card title={`${typeFilter === "All" ? "All Contracts" : typeFilter} (${visible.length})`}>
          <div className="divide-y divide-slate-100">
            {visible.map(c => {
              const isOpen = expanded === c.id;
              const daysLeft = daysLeftFor(c.end);
              const isExpired = daysLeft < 0;
              return (
                <div key={c.id} className="hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[11px] text-white shrink-0"
                      style={{ backgroundColor: TYPE_COLOR[c.type] }}>
                      {c.type}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13px] font-black text-slate-900">{c.title}</span>
                        <span className="text-[9px] font-mono text-slate-400">{c.id}</span>
                      </div>
                      <p className="text-[12px] text-slate-500">{c.client} · {c.start} → {c.end} · Value: <span className="font-bold text-slate-700">{c.value}</span></p>
                      {c.rateCard && (
                        <p className="text-[10.5px] text-slate-500 mt-0.5">
                          Rate card / FTE / mo: <span className="font-semibold text-slate-700">L3 {fmtRate(c.rateCard.L3)} · L4 {fmtRate(c.rateCard.L4)} · L5 {fmtRate(c.rateCard.L5)} · L6 {fmtRate(c.rateCard.L6)}</span>
                        </p>
                      )}
                    </div>
                    <Pill color={STATUS_COLOR[c.status]}>{c.status}</Pill>
                    <div className="text-[11px] font-semibold shrink-0 w-24 text-right"
                      style={{ color: isExpired ? "#dc2626" : daysLeft <= 90 ? "#d97706" : "#475569" }}>
                      {isExpired ? "Expired" : daysLeft <= 90 ? `⚠ ${daysLeft}d left` : `${daysLeft}d left`}
                    </div>
                    <button onClick={() => setExpanded(isOpen ? null : c.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-0">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-3 gap-3 text-[12px]">
                          <div><span className="text-slate-400">Signed by</span><p className="font-bold text-slate-800 mt-0.5">{c.signedBy}</p></div>
                          <div><span className="text-slate-400">Contract Value</span><p className="font-bold text-slate-800 mt-0.5">{c.value}</p></div>
                          <div><span className="text-slate-400">Days Remaining</span>
                            <p className="font-bold mt-0.5" style={{ color: isExpired ? "#dc2626" : daysLeft <= 90 ? "#d97706" : EMERALD }}>{isExpired ? "Expired" : `${daysLeft} days`}</p>
                          </div>
                        </div>
                        {c.rateCard && (
                          <div>
                            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Agreed rate card · fixed monthly billed rate per FTE</p>
                            <div className="grid grid-cols-4 gap-2">
                              {(["L3", "L4", "L5", "L6"] as const).map(l => (
                                <div key={l} className="bg-white rounded-lg border border-slate-200 p-2.5 text-center">
                                  <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">{l}</div>
                                  <div className="text-[14px] font-black text-slate-900 mt-0.5">{fmtRate(c.rateCard![l])}</div>
                                  <div className="text-[9px] text-slate-400">/ FTE / mo</div>
                                </div>
                              ))}
                            </div>
                            <p className="text-[10.5px] text-slate-500 mt-1.5">Invoice = Σ(rate × active roster). Timesheet hours have no effect on billing.</p>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <button onClick={() => handleViewDocument(c.id, c.title)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white" style={{ backgroundColor: NAVY }}>
                            View Document
                          </button>
                          <button onClick={() => handleDownloadPDF(c.id, c.client)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                            Download PDF
                          </button>
                          {daysLeft <= 90 && c.status !== "Under Review" && (
                            <button onClick={() => handleInitiateRenewal(c.id, c.client)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50">
                              Initiate Renewal
                            </button>
                          )}
                          {c.status === "Under Review" && (
                            <span className="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-violet-50 text-violet-600">Renewal in progress</span>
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

      {/* ── New Contract slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">New Contract</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Create a new client contract</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Client *</Label>
                <select required value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  <option value="">Select client…</option>
                  {CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Contract Type *</Label>
                <div className="flex gap-2">
                  {(["MSA", "SOW", "DPA"] as ContractType[]).map(t => (
                    <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                      className="flex-1 py-2 rounded-xl border-2 text-[12px] font-bold transition-all"
                      style={form.type === t
                        ? { borderColor: TYPE_COLOR[t], backgroundColor: TYPE_COLOR[t] + "14", color: TYPE_COLOR[t] }
                        : { borderColor: "#e2e8f0", color: "#64748b" }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Contract Title *</Label>
                <input type="text" required placeholder="e.g. Master Services Agreement — Brand Practice" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Contract Value</Label>
                <input type="text" placeholder="e.g. ₹4.2 Cr or — for DPAs" value={form.value}
                  onChange={e => setForm(f => ({ ...f, value: e.target.value }))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Start Date *</Label>
                  <input type="date" required value={form.start}
                    onChange={e => setForm(f => ({ ...f, start: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <Label>End Date *</Label>
                  <input type="date" required value={form.end}
                    onChange={e => setForm(f => ({ ...f, end: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div>
                <Label>Signed By (Client)</Label>
                <input type="text" placeholder="e.g. Rajesh Iyer" value={form.signedBy}
                  onChange={e => setForm(f => ({ ...f, signedBy: e.target.value }))} className={inputCls} />
              </div>

              {form.type !== "DPA" && (
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <label className="flex items-center gap-2 mb-2 cursor-pointer">
                    <input type="checkbox" checked={includeRateCard}
                      onChange={e => setIncludeRateCard(e.target.checked)} className="accent-violet-600" />
                    <span className="text-[11.5px] font-bold text-slate-700">Attach fixed-fee rate card (₹/FTE/month)</span>
                  </label>
                  {includeRateCard && (
                    <>
                      <div className="grid grid-cols-4 gap-2">
                        {(["L3", "L4", "L5", "L6"] as const).map(l => (
                          <div key={l}>
                            <span className="block text-[9.5px] font-bold uppercase tracking-wider text-slate-400 mb-1">{l}</span>
                            <input type="number" min="0" step="1000" value={rateForm[l]}
                              onChange={e => setRateForm(r => ({ ...r, [l]: e.target.value }))}
                              className="w-full px-2 py-1.5 text-[11.5px] rounded-lg border border-slate-200 bg-white focus:border-blue-400 focus:outline-none" />
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1.5">Prefilled with standard rates. Invoicing = rate × active roster; hours have no effect.</p>
                    </>
                  )}
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                  Create Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
