import { useToast } from "@/hooks/use-toast";
import { FileText, Calendar, DollarSign, Shield, CheckCircle2, AlertTriangle, Download, ScrollText } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { CONTRACTS, SUBSCRIPTION, fmtUSDK } from "@/lib/clientData";
import { downloadPolicyPDF } from "@/lib/download";

export default function ClientContracts() {
  const { toast } = useToast();
  const totalValue = CONTRACTS.reduce((s, c) => s + c.value, 0);
  const renewing   = CONTRACTS.filter(c => c.status === "renewing").length;

  const downloadContract = (c: typeof CONTRACTS[0]) => {
    const body = `Contract:          ${c.number}\nType:              ${c.type}\nTitle:             ${c.title}\n\nParties:           Horizon Foods Ltd. (Partner)\n                   Rudlyn Technology Pvt. Ltd. (Service Provider)\n\nSigned on:         ${c.signedOn}\nValid till:        ${c.validTill}\n${c.value > 0 ? `Contract value:    ${fmtUSDK(c.value)} USD` : "Value:             Non-monetary instrument"}\nStatus:            ${c.status.toUpperCase()}\nSigned by:         ${c.signedBy}\n\nKey Terms (summary)\n-------------------\n• Service standards as per Schedule A · SLA-bound delivery\n• Payment terms: ${SUBSCRIPTION.paymentTerms}\n• Governing law: Republic of India · Jurisdiction: Mumbai\n• Confidentiality: Mutual · 5-year survival\n• Data protection: DPDP Act 2023 compliant · DPA in force\n• Intellectual property: Work product owned by Partner on payment\n• Termination: 90 days written notice for convenience\n• Dispute resolution: Arbitration under SIAC rules\n\nThis is a system-generated copy. The executed original is stored in the\nRudlyn Nexus document vault and available on demand.\n\nFor questions: legal@rudlyn.com`;
    downloadPolicyPDF(`${c.type} ${c.number}`, body);
    toast({ title: "Contract downloaded", description: `${c.number} · ${c.type}` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Contracts & SOWs" subtitle="Master Services Agreement · Statements of Work · NDA & DPA · Lifecycle managed"
        image={IMGS.dashboard} badge={{ label: `${CONTRACTS.length} on file` }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Contracts"  value={String(CONTRACTS.filter(c => c.status === "active").length)} icon={CheckCircle2} color={B.emerald} sub="Currently in force" />
          <StatCard label="Total MSA Value"   value={fmtUSDK(totalValue)} icon={DollarSign} color={B.primary} sub="Across all instruments" />
          <StatCard label="Renewing Soon"     value={String(renewing)} icon={AlertTriangle} color={B.gold} sub="Next 90 days" />
          <StatCard label="Compliance"        value="100%" icon={Shield} color={B.violet} sub="DPDP · ISO · SOC 2" />
        </div>

        <SectionCard title="Contract register">
          <div className="space-y-3">
            {CONTRACTS.map(c => (
              <div key={c.number} className="p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-all">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: c.type === "MSA" ? "#dbeafe" : c.type === "SOW" ? "#d1fae5" : c.type === "NDA" ? "#fef3c7" : "#ede9fe",
                             color: c.type === "MSA" ? "#1e40af" : c.type === "SOW" ? "#065f46" : c.type === "NDA" ? "#92400e" : "#5b21b6" }}>
                    <ScrollText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-[260px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                        style={{ backgroundColor: c.type === "MSA" ? "#dbeafe" : c.type === "SOW" ? "#d1fae5" : c.type === "NDA" ? "#fef3c7" : "#ede9fe",
                                 color: c.type === "MSA" ? "#1e40af" : c.type === "SOW" ? "#065f46" : c.type === "NDA" ? "#92400e" : "#5b21b6" }}>{c.type}</span>
                      <span className="text-[13px] font-black text-slate-900">{c.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 font-mono">{c.number}</div>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-600">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Signed {c.signedOn}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Valid till {c.validTill}</span>
                    </div>
                    <div className="text-[10.5px] text-slate-500 mt-1 italic">Signed by {c.signedBy}</div>
                  </div>
                  <div className="text-right">
                    {c.value > 0 ? (
                      <>
                        <div className="text-[10px] uppercase font-bold text-slate-500">Value</div>
                        <div className="text-[16px] font-black" style={{ color: B.primary }}>{fmtUSDK(c.value)}</div>
                      </>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic">Non-monetary</div>
                    )}
                    <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded mt-1 inline-block"
                      style={{ backgroundColor: c.status === "active" ? "#d1fae5" : c.status === "renewing" ? "#fef3c7" : "#fee2e2",
                               color: c.status === "active" ? "#065f46" : c.status === "renewing" ? "#92400e" : "#991b1b" }}>{c.status}</span>
                  </div>
                  <button onClick={() => downloadContract(c)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-bold border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 shrink-0">
                    <Download className="w-3 h-3" /> Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
