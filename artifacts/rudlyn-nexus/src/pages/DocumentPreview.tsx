import { useMemo } from "react";
import { useLocation, Link } from "wouter";
import {
  Download, FileText, Printer, Share2, ShieldCheck, Clock,
  CheckCircle2, Building2, User, Calendar, Hash, AlertCircle,
  History, ArrowRight, FileCheck, Paperclip, Briefcase,
} from "lucide-react";
import DetailScaffold, { FormCard } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { triggerDownload } from "@/lib/download";

const DOC_DETAIL: Record<string, {
  issuedBy: string; issuedOn: string; validUntil?: string;
  size: string; pages: number; version: string; format: string;
  refNo: string; signedBy: string; seal: string;
  sections: { title: string; content: string }[];
}> = {
  default: {
    issuedBy: "Rudlyn People & Culture",
    issuedOn: "10 May 2026",
    size: "184 KB",
    pages: 2,
    version: "v1.0",
    format: "PDF",
    refNo: "RUD/HR/",
    signedBy: "Neha Agarwal, HR Partner",
    seal: "Rudlyn Technology Pvt. Ltd.",
    sections: [
      {
        title: "To Whomsoever It May Concern",
        content: "This is to certify that the individual named herein is / was an employee of Rudlyn Technology Pvt. Ltd., a Global MarTech company headquartered in Mumbai, India with offices in Bangalore, Hyderabad, Delhi, London, and Singapore.",
      },
      {
        title: "Employee Details",
        content: "The above-named employee's details are maintained in accordance with applicable HR policies and statutory records of Rudlyn Technology Pvt. Ltd.",
      },
      {
        title: "Disclaimer",
        content: "This document has been generated electronically via the Rudlyn Nexus Employee Console and carries the digital seal of the People & Culture division. For any discrepancy, please raise a correction request via the HR Helpdesk within 15 working days of issuance.",
      },
    ],
  },
};

const RELATED_DOCS = [
  { label: "Salary Revision Letter — FY25",   cat: "Compensation",  date: "1 Apr 2025" },
  { label: "Employment Contract — FY24",        cat: "Legal",         date: "15 Jan 2024" },
  { label: "Form 16 — AY 2024-25",             cat: "Tax",           date: "1 May 2026" },
];

const VERSION_HISTORY = [
  { version: "v1.0", date: "10 May 2026", by: "HR System",   note: "Initial generation" },
];

export default function DocumentPreview() {
  const [location] = useLocation();
  const { toast } = useToast();

  const params = useMemo(() => {
    const q = location.split("?")[1] ?? "";
    return new URLSearchParams(q);
  }, [location]);

  const docName = params.get("doc") || "Document";
  const cat = params.get("cat") || "Document";

  const detail = DOC_DETAIL.default;
  const refNo = detail.refNo + docName.replace(/[^a-z0-9]+/gi, "").toUpperCase().slice(0, 8);
  const docId = "DOC-" + docName.replace(/[^a-z0-9]+/gi, "").toUpperCase().slice(0, 8);

  const downloadBody = `RUDLYN TECHNOLOGY PVT. LTD.
Official Document — ${docName}
Reference: ${refNo}
Employee: Arjun Patra (RUD-2024-0847)
Issued: ${detail.issuedOn}
Issued by: ${detail.signedBy}

${detail.sections.map(s => `${s.title}\n${s.content}`).join("\n\n")}

Digital Seal: ${detail.seal}
This document was generated electronically via Rudlyn Nexus.`;

  return (
    <DetailScaffold
      title={docName}
      subtitle={`${cat} · Issued by Rudlyn HR · ${detail.issuedOn}`}
      image={IMGS.payslips}
      badge={{ label: cat }}
      backHref="/documents"
      backLabel="Back to documents"
      actions={
        <div className="flex gap-2">
          <button
            onClick={() => { triggerDownload(`Rudlyn-${docName.replace(/[^a-z0-9]+/gi, "-")}.txt`, downloadBody); toast({ title: "Downloaded", description: docName }); }}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast({ title: "Link copied" }); }}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Document viewer */}
        <div className="lg:col-span-2 space-y-4">

          {/* Authenticity strip */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="flex-1">
              <p className="text-[12.5px] font-black text-emerald-800">Verified Document</p>
              <p className="text-[11px] text-emerald-600">Digitally generated and sealed by Rudlyn HR · No physical signature required</p>
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-full bg-emerald-600 text-white">VALID</span>
          </div>

          {/* The document */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Document letterhead */}
            <div className="px-8 pt-7 pb-5 border-b border-slate-100">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: B.primary }}>
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-[13px] font-black text-slate-900">RUDLYN TECHNOLOGY PVT. LTD.</p>
                      <p className="text-[10px] text-slate-400 tracking-wide">GLOBAL MARTECH MNC · EST. 2018</p>
                    </div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-2">People & Culture Division</p>
                  <p className="text-[10.5px] text-slate-400">BKC, Bandra East, Mumbai — 400051</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Reference</p>
                  <p className="text-[11px] font-mono font-bold text-slate-700 mt-0.5">{refNo}</p>
                  <p className="text-[10px] text-slate-400 mt-2">Date: {detail.issuedOn}</p>
                  <p className="text-[10px] text-slate-400">Format: {detail.format} · {detail.size}</p>
                </div>
              </div>

              {/* Gradient separator */}
              <div className="h-0.5 mt-5 rounded-full" style={{ background: `linear-gradient(90deg, ${B.primary}, ${B.gold}, ${B.primary})` }} />
            </div>

            {/* Document title */}
            <div className="px-8 pt-6 pb-4 bg-slate-50/50">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Official Document</p>
              <h2 className="text-[20px] font-black text-slate-900">{docName}</h2>
              <p className="text-[12px] text-slate-500 mt-1">{cat} · Confidential Employee Record</p>
            </div>

            {/* Employee summary */}
            <div className="mx-8 my-4 p-4 rounded-xl border border-slate-100 bg-slate-50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: User,     label: "Employee Name", value: "Arjun Patra" },
                  { icon: Hash,     label: "Employee ID",   value: "RUD-2024-0847" },
                  { icon: Briefcase,label: "Designation",   value: "Sr. Marketing Manager" },
                  { icon: Calendar, label: "Issued",        value: detail.issuedOn },
                ].map(f => (
                  <div key={f.label}>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 flex items-center gap-1">
                      <f.icon className="w-3 h-3" /> {f.label}
                    </p>
                    <p className="text-[12.5px] font-black text-slate-800">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Document body */}
            <div className="px-8 pb-6 space-y-5">
              {detail.sections.map((s, i) => (
                <div key={i}>
                  {i > 0 && <div className="border-t border-slate-100 pt-5" />}
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-2">{s.title}</h3>
                  <p className="text-[13px] text-slate-700 leading-relaxed">{s.content}</p>
                </div>
              ))}

              {/* Signature block */}
              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="h-8 mb-2">
                      <p className="font-black text-slate-700 text-[15px] italic" style={{ fontFamily: "Georgia, serif" }}>
                        Neha Agarwal
                      </p>
                    </div>
                    <p className="text-[11px] font-bold text-slate-600">Neha Agarwal</p>
                    <p className="text-[10.5px] text-slate-400">HR Partner · People & Culture</p>
                    <p className="text-[10.5px] text-slate-400">Rudlyn Technology Pvt. Ltd.</p>
                  </div>
                  <div className="text-right">
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed mb-1 ml-auto"
                      style={{ borderColor: B.primary + "40" }}>
                      <div className="text-center">
                        <Building2 className="w-5 h-5 mx-auto mb-0.5" style={{ color: B.primary + "80" }} />
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-wider">Digital<br />Seal</p>
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400">Rudlyn Technology Pvt. Ltd.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">

          {/* Document metadata */}
          <FormCard title="Document Info">
            <div className="space-y-3">
              {[
                { icon: FileText,   label: "Document ID",   value: docId,          color: B.primary },
                { icon: Paperclip,  label: "Category",      value: cat,            color: "#7C3AED" },
                { icon: FileCheck,  label: "Status",        value: "Available",    color: "#059669" },
                { icon: Hash,       label: "Format",        value: `${detail.format} · ${detail.pages} pages`, color: "#0891B2" },
                { icon: Clock,      label: "Issued",        value: detail.issuedOn, color: B.gold },
                { icon: User,       label: "Issued by",     value: "HR Operations", color: "#D97706" },
              ].map(r => (
                <div key={r.label} className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: r.color + "12" }}>
                    <r.icon className="w-3 h-3" style={{ color: r.color }} />
                  </div>
                  <span className="text-[11px] text-slate-500 flex-1">{r.label}</span>
                  <span className="text-[11.5px] font-bold text-slate-700">{r.value}</span>
                </div>
              ))}
            </div>
          </FormCard>

          {/* Version history */}
          <FormCard title="Version History">
            <div className="space-y-2.5">
              {VERSION_HISTORY.map(v => (
                <div key={v.version} className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white text-[9px] font-black" style={{ backgroundColor: B.primary }}>
                    <History className="w-3 h-3" />
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-700">{v.version} — {v.note}</p>
                    <p className="text-[10.5px] text-slate-400">{v.date} · {v.by}</p>
                  </div>
                </div>
              ))}
            </div>
          </FormCard>

          {/* Related documents */}
          <FormCard title="Related Documents">
            <div className="space-y-2.5">
              {RELATED_DOCS.map(r => (
                <Link key={r.label} href={`/documents/preview?doc=${encodeURIComponent(r.label)}&cat=${r.cat}`}>
                  <div className="flex items-start gap-2 p-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                    <FileText className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#7C3AED" }} />
                    <div>
                      <p className="text-[12px] font-semibold text-slate-700 group-hover:text-[#0a579f] transition-colors leading-snug">{r.label}</p>
                      <p className="text-[10.5px] text-slate-400">{r.cat} · {r.date}</p>
                    </div>
                  </div>
                </Link>
              ))}
              <Link href="/documents">
                <div className="flex items-center gap-1.5 text-[11px] font-bold mt-1 cursor-pointer hover:underline" style={{ color: B.primary }}>
                  All documents <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </div>
          </FormCard>

          {/* Correction CTA */}
          <div className="rounded-2xl p-4 border border-amber-200 bg-amber-50">
            <div className="flex items-start gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[12px] font-black text-amber-800">Notice an error?</p>
            </div>
            <p className="text-[11.5px] text-amber-700 leading-relaxed mb-3">
              Raise a correction request and HR will update your record within the standard SLA.
            </p>
            <Link href={`/documents/request?doc=${encodeURIComponent(docName)}&purpose=Correction`}>
              <button className="w-full text-[12px] font-bold py-2.5 rounded-xl text-white transition-all hover:opacity-90"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.md})` }}>
                Request Correction
              </button>
            </Link>
          </div>

        </div>
      </div>
    </DetailScaffold>
  );
}
