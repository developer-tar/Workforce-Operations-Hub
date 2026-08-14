import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Award, Upload, X, FileText, Plus, ExternalLink } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const ISSUERS = ["AWS", "Google Cloud", "Microsoft", "Meta", "HubSpot", "Salesforce", "PMI", "Scrum Alliance", "Adobe", "Oracle", "Other"];

export default function AddCertification() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: "", issuer: "AWS", credentialId: "", url: "",
    issued: "", expires: "", neverExpires: false, hours: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const update = <K extends keyof typeof form>(k: K, v: typeof form[K]) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.name.trim()) { toast({ title: "Certificate name required" }); return; }
    if (!form.issued) { toast({ title: "Issue date required" }); return; }
    if (!file) { toast({ title: "Upload your certificate", description: "Attach the PDF or image of the credential" }); return; }
    toast({ title: "Certification added", description: `${form.name} pending L&D verification` });
    setLocation("/certifications");
  };

  return (
    <DetailScaffold title="Add Certification" subtitle="Credentials are verified by L&D and added to your Rudlyn profile and LinkedIn export"
      image={IMGS.certs} badge={{ label: "Credentials" }} backHref="/certifications" backLabel="Back to certifications">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FormCard title="Credential Details">
            <div className="space-y-4">
              <Field label="Certificate name" required><input value={form.name} onChange={e => update("name", e.target.value)} className={inputCls} placeholder="e.g. AWS Certified Solutions Architect — Associate" autoFocus /></Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Issuing organisation" required>
                  <select value={form.issuer} onChange={e => update("issuer", e.target.value)} className={inputCls}>
                    {ISSUERS.map(i => <option key={i}>{i}</option>)}
                  </select>
                </Field>
                <Field label="Credential ID"><input value={form.credentialId} onChange={e => update("credentialId", e.target.value)} className={inputCls} placeholder="e.g. AWS-SAA-2026-12345" /></Field>
                <Field label="Verification URL" hint="Public link the L&D team can validate against"><input value={form.url} onChange={e => update("url", e.target.value)} className={inputCls} placeholder="https://..." /></Field>
                <Field label="Effort (hours)" hint="Used for credit-hour reporting"><input type="number" value={form.hours} onChange={e => update("hours", e.target.value)} className={inputCls} placeholder="e.g. 40" /></Field>
                <Field label="Issue date" required><input type="date" value={form.issued} onChange={e => update("issued", e.target.value)} className={inputCls} /></Field>
                <Field label="Expiry date">
                  <input type="date" value={form.expires} disabled={form.neverExpires} onChange={e => update("expires", e.target.value)} className={inputCls} />
                  <label className="flex items-center gap-2 mt-2 text-[11px] text-slate-500"><input type="checkbox" checked={form.neverExpires} onChange={e => update("neverExpires", e.target.checked)} /> Does not expire</label>
                </Field>
              </div>
            </div>
          </FormCard>

          <FormCard title="Certificate File">
            <input ref={fileRef} type="file" accept="image/*,application/pdf" onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); e.target.value = ""; }} className="hidden" />
            {!file ? (
              <button type="button" onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed rounded-xl p-6 hover:border-[#0a579f] hover:bg-blue-50/40 transition-all text-center" style={{ borderColor: "#cbd5e1" }}>
                <Upload className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                <p className="text-[12px] font-bold text-slate-700">Upload certificate (PDF / image)</p>
                <p className="text-[11px] text-slate-400">Max 5 MB · used for L&D verification</p>
              </button>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="flex items-center gap-2 text-[12px] text-slate-700"><FileText className="w-4 h-4 text-slate-400" /> {file.name} <span className="text-slate-400">· {(file.size / 1024).toFixed(0)} KB</span></span>
                <button type="button" onClick={() => setFile(null)} className="text-slate-400 hover:text-red-600"><X className="w-4 h-4" /></button>
              </div>
            )}
            <div className="flex gap-3 justify-end pt-4 mt-4 border-t border-slate-50">
              <SecondaryBtn onClick={() => setLocation("/certifications")}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Submit for Verification</span></PrimarySubmitBtn>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="What happens next">
            <ol className="text-[12px] text-slate-600 space-y-2 list-decimal list-inside">
              <li>L&D verifies via the public URL or issuer portal.</li>
              <li>Approved within 3 working days.</li>
              <li>Auto-added to your Rudlyn profile and LinkedIn export.</li>
              <li>Eligible credits added to your annual learning hours.</li>
            </ol>
          </FormCard>
          <FormCard title="Reimbursement?">
            <p className="text-[12px] text-slate-600">If Rudlyn paid for or sponsored this certification, raise a separate reimbursement under <span className="font-bold">Learning</span> with the invoice attached.</p>
            <Link href="/reimbursements/new" className="inline-flex items-center gap-1 text-[11px] font-bold mt-2 hover:underline" style={{ color: B.primary }}>Open expense claim <ExternalLink className="w-3 h-3" /></Link>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Award className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Earn the Learning Badge</p>
            <p className="text-[11px] opacity-80">Add three or more verified certifications in a year to earn the gold Learning Champion badge.</p>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
