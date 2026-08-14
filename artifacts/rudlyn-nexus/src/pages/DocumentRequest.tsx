import { useState } from "react";
import { useLocation } from "wouter";
import { FileText, Send, Clock, CheckCircle2 } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addDocumentRequest } from "@/lib/documentRequestStore";

const DOC_TYPES = [
  { type: "Experience Letter",         sla: "5 working days", desc: "Confirms employment dates and role" },
  { type: "Salary Certificate",         sla: "3 working days", desc: "Bank/visa requirement" },
  { type: "Address Proof Letter",        sla: "3 working days", desc: "Confirms residential address registered with HR" },
  { type: "No Objection Certificate",    sla: "5 working days", desc: "For visa, education or external engagements" },
  { type: "Income Tax Computation",      sla: "7 working days", desc: "FY-wise income/deduction summary" },
  { type: "PF/ESI Statement",            sla: "5 working days", desc: "Statutory contribution summary" },
  { type: "Other (specify)",             sla: "Variable",       desc: "Custom request — HR will route" },
];

export default function DocumentRequest() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [docType, setDocType] = useState("");
  const [purpose, setPurpose] = useState("");
  const [details, setDetails] = useState("");
  const [urgent, setUrgent] = useState(false);

  const submit = () => {
    if (!docType || !purpose) {
      toast({ title: "Missing required fields", description: "Please select a document type and provide a purpose" });
      return;
    }
    const req = addDocumentRequest({
      empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
      designation: "Sr. Marketing Manager", client: "Horizon Foods",
      docType, purpose, details, urgent,
    });
    toast({ title: "Request submitted", description: `${docType} · Tracking ID: ${req.id} — HR will process within SLA` });
    setLocation("/documents");
  };

  const selected = DOC_TYPES.find(d => d.type === docType);

  return (
    <DetailScaffold title="Request a Document" subtitle="Tell HR what you need — most documents are issued within 3–7 working days"
      image={IMGS.payslips} badge={{ label: "HR Services" }} backHref="/documents" backLabel="Back to documents">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard title="Document Details">
            <Field label="Document type" required>
              <select value={docType} onChange={e => setDocType(e.target.value)} className={inputCls}>
                <option value="">Select a document</option>
                {DOC_TYPES.map(d => <option key={d.type} value={d.type}>{d.type}</option>)}
              </select>
            </Field>
            {selected && (
              <div className="mt-3 rounded-xl p-3 flex items-center gap-3" style={{ backgroundColor: B.primary + "08" }}>
                <Clock className="w-4 h-4 shrink-0" style={{ color: B.primary }} />
                <p className="text-[12px] text-slate-600"><span className="font-bold">SLA:</span> {selected.sla} · {selected.desc}</p>
              </div>
            )}
            <div className="mt-4">
              <Field label="Purpose" required hint="Helps HR prioritise and customise the document">
                <select value={purpose} onChange={e => setPurpose(e.target.value)} className={inputCls}>
                  <option value="">Select a purpose</option>
                  <option>Bank loan / credit card</option>
                  <option>Visa application</option>
                  <option>New rental agreement</option>
                  <option>Higher education</option>
                  <option>External engagement / moonlighting disclosure</option>
                  <option>Personal records</option>
                  <option>Other</option>
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Additional details" hint="Specific dates, recipient name, format requirements, etc.">
                <textarea value={details} onChange={e => setDetails(e.target.value)} rows={4} className={inputCls} />
              </Field>
            </div>
            <label className="flex items-start gap-2 mt-5 text-[12px] text-slate-600 cursor-pointer">
              <input type="checkbox" checked={urgent} onChange={e => setUrgent(e.target.checked)} className="mt-0.5" />
              <span>Mark as urgent (manager approval required for SLA escalation)</span>
            </label>
            <div className="flex gap-3 mt-5 justify-end">
              <SecondaryBtn onClick={() => setLocation("/documents")}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit Request</span></PrimarySubmitBtn>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="What happens next">
            {[
              { step: "Submit request",   desc: "You'll receive a tracking ID" },
              { step: "HR review",         desc: "Within 1 working day" },
              { step: "Document prepared", desc: "As per SLA above" },
              { step: "Available to download", desc: "From My Documents" },
            ].map((s, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{i + 1}</div>
                <div>
                  <p className="text-[12px] font-bold text-slate-800">{s.step}</p>
                  <p className="text-[11px] text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </FormCard>
          <FormCard title="Recent Requests">
            {[
              { name: "Salary Certificate", status: "Available", date: "May 8" },
              { name: "Experience Letter",  status: "Processing", date: "May 6" },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <p className="text-[12px] font-bold text-slate-700">{r.name}</p>
                  <p className="text-[10px] text-slate-400">Requested {r.date}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={r.status === "Available" ? { backgroundColor: "#05966915", color: "#059669" } : { backgroundColor: "#D9770615", color: "#D97706" }}>
                  {r.status === "Available" ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-2.5 h-2.5" />{r.status}</span> : r.status}
                </span>
              </div>
            ))}
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
