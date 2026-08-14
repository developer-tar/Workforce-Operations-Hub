import { ShieldCheck, AlertTriangle, FileText, CheckCircle2, Clock, Download, Calendar } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY } from "./_shared";

const FILINGS = [
  { name: "EPF (Provident Fund) — April",          authority: "EPFO",                 due: "15 May 2026", status: "Filed",   amount: "₹4.61 Cr",   ref: "TRRN-202605-1124378" },
  { name: "ESI (Employee State Insurance) — Apr",  authority: "ESIC",                 due: "15 May 2026", status: "Filed",   amount: "₹0.92 Cr",   ref: "ESIC-MH-20260512" },
  { name: "TDS u/s 192 — April",                   authority: "Income Tax Dept.",     due: "07 May 2026", status: "Filed",   amount: "₹6.84 Cr",   ref: "TAN-MUMR12345B-Q1" },
  { name: "Professional Tax — Maharashtra",        authority: "Govt of Maharashtra",  due: "30 May 2026", status: "Pending", amount: "₹0.18 Cr",   ref: "—" },
  { name: "Professional Tax — Karnataka",          authority: "Govt of Karnataka",    due: "20 May 2026", status: "Pending", amount: "₹0.11 Cr",   ref: "—" },
  { name: "Labour Welfare Fund — June",            authority: "State LWF Boards",     due: "30 Jun 2026", status: "Upcoming",amount: "₹0.04 Cr",   ref: "—" },
  { name: "Form 16 distribution — FY 25-26",       authority: "Income Tax Dept.",     due: "15 Jun 2026", status: "Upcoming",amount: "8,412 forms",ref: "—" },
  { name: "Gratuity Trust audit — FY 25-26",       authority: "LIC Group Gratuity",   due: "30 Jul 2026", status: "Upcoming",amount: "—",          ref: "—" },
];

const REGISTRATIONS = [
  { name: "Shops & Establishment — Mumbai",   number: "MUM/I-X/45612/2018", expiry: "31 Mar 2027", status: "Valid" },
  { name: "Shops & Establishment — Bengaluru",number: "BLR/COM/AT-9847/2019",expiry: "31 Mar 2027", status: "Valid" },
  { name: "GST Registration — Maharashtra",   number: "27AAACR1234B1Z2",   expiry: "—",            status: "Valid" },
  { name: "PAN — Rudlyn Marketing Pvt Ltd",   number: "AAACR1234B",        expiry: "—",            status: "Valid" },
  { name: "PF Code (Establishment)",          number: "MH/MUM/0011247/000",expiry: "—",            status: "Valid" },
  { name: "ESI Code",                         number: "31000123450000999", expiry: "—",            status: "Valid" },
  { name: "DPDP Data Fiduciary Reg.",         number: "DPDPB/2024/RUD/0418",expiry: "Apr 2027",   status: "Valid" },
  { name: "ISO 27001:2022 Certificate",       number: "BSI-IS-784512",     expiry: "Sep 2026",     status: "Valid" },
];

const STAT_COLOR: Record<string, "emerald" | "amber" | "indigo" | "slate"> = {
  Filed: "emerald", Pending: "amber", Upcoming: "indigo", Valid: "emerald",
};

export default function AdminCompliance() {
  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Compliance" }]}
        eyebrow="Governance"
        title="Statutory Compliance"
        subtitle="Rudlyn is the Employer of Record for all 8,412 FTEs. Every filing tracked, every registration current."
        actions={
          <>
            <button className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Compliance calendar
            </button>
            <button className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${EMERALD})` }}>
              <Download className="w-3.5 h-3.5" /> Audit pack (PDF)
            </button>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Compliance Index", value: "98.7%",  delta: "Audit-ready",      deltaTone: "up",   icon: ShieldCheck,  accent: EMERALD },
          { label: "Open Filings",     value: "2",      delta: "Both due > 7d",    deltaTone: "flat", icon: Clock,        accent: GOLD },
          { label: "Active Registrations", value: "26", delta: "All valid",        deltaTone: "up",   icon: FileText,     accent: VIOLET },
          { label: "Audits This Year", value: "4 / 4",  delta: "Zero findings",    deltaTone: "up",   icon: CheckCircle2, accent: NAVY },
        ]} />

        <Card title="Statutory filings · this cycle" subtitle="PF, ESI, PT, TDS, LWF, gratuity, F16 — month and quarter ledger">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Filing</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Authority</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Due</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Value</th>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FILINGS.map(f => (
                <tr key={f.name} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-slate-900">{f.name}</td>
                  <td className="px-3 py-3 text-slate-700">{f.authority}</td>
                  <td className="px-3 py-3 text-slate-700">{f.due}</td>
                  <td className="px-3 py-3"><Pill color={STAT_COLOR[f.status]}>{f.status}</Pill></td>
                  <td className="px-3 py-3 text-right font-semibold text-slate-900">{f.amount}</td>
                  <td className="px-5 py-3 font-mono text-[11px] text-slate-500">{f.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Active registrations & certifications">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Registration</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Number</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Expiry</th>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {REGISTRATIONS.map(r => (
                <tr key={r.number} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-slate-900">{r.name}</td>
                  <td className="px-3 py-3 font-mono text-[11.5px] text-slate-700">{r.number}</td>
                  <td className="px-3 py-3 text-slate-700">{r.expiry}</td>
                  <td className="px-5 py-3"><Pill color="emerald"><CheckCircle2 className="w-3 h-3 mr-1 inline" />{r.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="rounded-2xl p-5 border border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 mt-0.5 text-amber-600" />
          <div className="flex-1">
            <div className="font-bold text-amber-900 text-[13px]">2 filings need attention before 30 May</div>
            <div className="text-[12px] text-amber-800 mt-0.5">Professional Tax (MH & KA) — combined ₹0.29 Cr for 312 FTEs across Mumbai, Pune and Bengaluru. Auto-debit configured but human sign-off required.</div>
          </div>
          <button className="px-3 py-1.5 text-[11.5px] font-bold rounded-lg bg-amber-600 text-white hover:bg-amber-700">Sign off</button>
        </div>
      </Section>
    </div>
  );
}
