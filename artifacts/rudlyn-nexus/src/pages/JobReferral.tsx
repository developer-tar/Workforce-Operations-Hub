import { useState } from "react";
import { useLocation } from "wouter";
import { Send, Users, Award, IndianRupee } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

export default function JobReferral() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "", linkedIn: "", note: "", consent: false });
  const update = (k: keyof typeof form, v: any) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.name || !form.email || !form.role) {
      toast({ title: "Missing required fields", description: "Please fill in name, email, and target role" });
      return;
    }
    if (!form.consent) {
      toast({ title: "Consent required", description: "Confirm your friend has agreed to be referred" });
      return;
    }
    toast({ title: "Referral submitted", description: `${form.name} has been referred to Talent Acquisition` });
    setLocation("/jobs");
  };

  return (
    <DetailScaffold title="Refer a Friend" subtitle="Help us hire — earn ₹15,000 referral bonus when your friend joins"
      image={IMGS.profile} badge={{ label: "Referral Program" }} backHref="/jobs" backLabel="Back to jobs">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FormCard title="Candidate Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Full name" required><input value={form.name} onChange={e => update("name", e.target.value)} className={inputCls} /></Field>
              <Field label="Email" required><input type="email" value={form.email} onChange={e => update("email", e.target.value)} className={inputCls} /></Field>
              <Field label="Phone"><input value={form.phone} onChange={e => update("phone", e.target.value)} className={inputCls} /></Field>
              <Field label="Target role" required>
                <select value={form.role} onChange={e => update("role", e.target.value)} className={inputCls}>
                  <option value="">Select a role</option>
                  <option>Senior Engineering Manager</option>
                  <option>Staff Software Engineer — Platform</option>
                  <option>Product Manager — HR Suite</option>
                  <option>Senior UX Designer</option>
                  <option>Data Engineer</option>
                  <option>SRE — Platform Reliability</option>
                  <option>Other (specify in note)</option>
                </select>
              </Field>
              <div className="md:col-span-2">
                <Field label="LinkedIn / Portfolio URL"><input value={form.linkedIn} onChange={e => update("linkedIn", e.target.value)} placeholder="https://linkedin.com/in/..." className={inputCls} /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Why is this person a great fit?" hint="A short note really helps Talent Acquisition prioritise.">
                  <textarea value={form.note} onChange={e => update("note", e.target.value)} rows={4} className={inputCls} />
                </Field>
              </div>
            </div>
            <label className="flex items-start gap-2 mt-5 text-[12px] text-slate-600 cursor-pointer">
              <input type="checkbox" checked={form.consent} onChange={e => update("consent", e.target.checked)} className="mt-0.5" />
              <span>I confirm this person has consented to being referred and to Rudlyn contacting them about this role.</span>
            </label>
            <div className="flex gap-3 mt-5 justify-end">
              <SecondaryBtn onClick={() => setLocation("/jobs")}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit Referral</span></PrimarySubmitBtn>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="How it works">
            {[
              { n: 1, label: "Submit referral", desc: "Share their info using this form" },
              { n: 2, label: "TA reaches out",   desc: "Within 5 business days" },
              { n: 3, label: "Interview process",desc: "Standard 3-stage panel" },
              { n: 4, label: "Bonus payout",     desc: "₹15,000 after they complete 90 days" },
            ].map(s => (
              <div key={s.n} className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{s.n}</div>
                <div>
                  <p className="text-[12px] font-bold text-slate-800">{s.label}</p>
                  <p className="text-[11px] text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Award className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold uppercase tracking-wider opacity-70">Referral Bonus</p>
            <p className="text-[28px] font-black mt-1 flex items-baseline gap-1"><IndianRupee className="w-5 h-5" />15,000</p>
            <p className="text-[11px] opacity-70 mt-1">For every successful referral · Paid post 90 days</p>
          </div>
          <FormCard title="Your Referral Stats">
            <div className="space-y-3">
              <div className="flex items-center justify-between"><span className="text-[12px] text-slate-500"><Users className="w-3.5 h-3.5 inline mr-1" />Total referred</span><span className="text-[15px] font-black text-slate-800">3</span></div>
              <div className="flex items-center justify-between"><span className="text-[12px] text-slate-500">In pipeline</span><span className="text-[15px] font-black" style={{ color: "#D97706" }}>1</span></div>
              <div className="flex items-center justify-between"><span className="text-[12px] text-slate-500">Hired</span><span className="text-[15px] font-black" style={{ color: "#059669" }}>1</span></div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-50"><span className="text-[12px] text-slate-500">Bonus earned</span><span className="text-[15px] font-black" style={{ color: B.primary }}>₹15,000</span></div>
            </div>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
