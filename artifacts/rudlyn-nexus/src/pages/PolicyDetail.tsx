import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { Download, Printer, Calendar, ShieldCheck, FileText, ChevronRight, Mail } from "lucide-react";
import DetailScaffold, { FormCard, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { downloadPolicyPDF } from "@/lib/download";
import { isPolicyAcknowledged, acknowledgePolicy, POLICY_ACK_EVENT } from "@/lib/miscStores";

const POLICIES_DATA: Record<string, any> = {
  "leave-policy": {
    title: "Leave Policy",
    subtitle: "Effective Apr 1, 2025 · Version 3.1 · Owner: People Office",
    category: "HR Policy", lastUpdated: "Apr 1, 2025", version: "3.1", owner: "People Office",
    sections: [
      { heading: "1. Purpose", body: "This policy defines the leave entitlements, accrual, application, and approval framework for all Rudlyn employees in India." },
      { heading: "2. Annual Leave (Earned Leave)", body: "Confirmed full-time employees accrue 2.0 days of earned leave per month, capped at 24 days per calendar year. Up to 30 days may be carried forward at year-end. Unutilised balance beyond 30 days is encashed at basic pay." },
      { heading: "3. Casual Leave", body: "Each employee receives 8 casual leave days per calendar year, prorated for new joiners. Casual leave cannot be carried forward." },
      { heading: "4. Sick Leave", body: "12 days of sick leave per calendar year. Sick leave exceeding 3 consecutive days requires a medical certificate from a registered practitioner." },
      { heading: "5. Maternity & Paternity Leave", body: "Maternity leave: 26 weeks of fully paid leave, in compliance with the Maternity Benefit (Amendment) Act 2017. Paternity leave: 15 days of fully paid leave to be availed within 6 months of childbirth/adoption." },
      { heading: "6. Bereavement Leave", body: "5 paid days for the loss of an immediate family member (parents, spouse, child, sibling). Additional unpaid leave may be granted on request." },
      { heading: "7. Application & Approval", body: "All leave requests must be submitted through the Rudlyn Nexus portal with at least 3 working days' notice for planned leave (sick/emergency leave excepted). Approval is at the discretion of your reporting manager." },
      { heading: "8. Loss of Pay (LOP)", body: "Leave taken without an available balance and outside the LOP-approved scenarios will be treated as Loss of Pay and deducted from the next salary cycle." },
    ],
    relatedPolicies: ["Attendance Policy", "Work-from-Home Policy", "Sabbatical Policy"],
  },
  "wfh-policy": {
    title: "Work-from-Home & Hybrid Policy",
    subtitle: "Effective Apr 1, 2025 · Version 2.4 · Owner: People Office",
    category: "HR Policy", lastUpdated: "Apr 1, 2025", version: "2.4", owner: "People Office",
    sections: [
      { heading: "1. Hybrid Work Model", body: "All Bangalore-based employees follow a 3:2 hybrid model — 3 days from office, 2 days from home, per week. Days are coordinated by team leads." },
      { heading: "2. Eligibility", body: "All confirmed full-time employees are eligible. Hybrid days for new joiners begin after 60 days of joining." },
      { heading: "3. WFH Stipend", body: "₹2,500 per month is added to your CTC towards home internet and ergonomics. No separate claim is required." },
      { heading: "4. Equipment", body: "Rudlyn provides a laptop and noise-cancelling headset. Monitors and chairs may be requested via the IT helpdesk subject to approval." },
      { heading: "5. Availability & Communication", body: "All hybrid employees must be reachable via Slack between 10 AM – 6 PM IST and attend scheduled team rituals." },
    ],
    relatedPolicies: ["Leave Policy", "IT Asset Policy", "Information Security Policy"],
  },
  "code-of-conduct": {
    title: "Code of Conduct",
    subtitle: "Effective Jan 1, 2024 · Version 5.0 · Owner: Compliance Office",
    category: "Compliance", lastUpdated: "Jan 1, 2024", version: "5.0", owner: "Compliance Office",
    sections: [
      { heading: "1. Our Values", body: "Customer obsession, ownership, integrity, and respect. The Code of Conduct gives practical effect to these values." },
      { heading: "2. Conflicts of Interest", body: "Disclose any actual or perceived conflict between personal interests and Rudlyn's interests. Examples include external roles, investments in customers/competitors, and gifts above ₹5,000." },
      { heading: "3. Confidentiality", body: "Confidential information about Rudlyn, our customers, or partners must be protected and used only for legitimate business purposes." },
      { heading: "4. Anti-Bribery & Anti-Corruption", body: "Rudlyn maintains a zero-tolerance policy for bribery in any form. Refer to the Anti-Bribery Standard for details." },
      { heading: "5. Reporting Concerns", body: "Concerns may be raised confidentially via the Speak Up channel (speakup@rudlyn.com) or the third-party Ethics Hotline. Retaliation is strictly prohibited." },
    ],
    relatedPolicies: ["Anti-Bribery Standard", "Whistleblower Policy", "Information Security Policy"],
  },
  "posh-policy": {
    title: "Prevention of Sexual Harassment (POSH) Policy",
    subtitle: "Effective Jan 1, 2024 · Version 4.2 · Owner: ICC",
    category: "Compliance", lastUpdated: "Jan 1, 2024", version: "4.2", owner: "Internal Complaints Committee",
    sections: [
      { heading: "1. Commitment", body: "Rudlyn is committed to providing a workplace free from sexual harassment, in compliance with the POSH Act 2013." },
      { heading: "2. Scope", body: "This policy applies to all employees, contractors, interns, and visitors at Rudlyn premises and at any work-related location or event." },
      { heading: "3. What Constitutes Sexual Harassment", body: "Unwelcome physical contact and advances, requests for sexual favours, sexually coloured remarks, showing pornography, and any other unwelcome physical/verbal/non-verbal conduct of a sexual nature." },
      { heading: "4. Internal Complaints Committee (ICC)", body: "The ICC investigates complaints under this policy. Members are listed on the intranet. The Committee is led by a senior woman employee and includes an external member." },
      { heading: "5. How to File a Complaint", body: "Email icc@rudlyn.com or use the confidential portal at /icc. Complaints must be filed within 3 months of the incident, extendable by another 3 months at the ICC's discretion." },
      { heading: "6. Confidentiality & Protection from Retaliation", body: "Identities of all parties are kept strictly confidential. Retaliation against a complainant or witness is treated as misconduct and may result in termination." },
    ],
    relatedPolicies: ["Code of Conduct", "Whistleblower Policy", "Diversity & Inclusion"],
  },
  "investment-declaration": {
    title: "Annual Investment Declaration Guide",
    subtitle: "Effective Apr 1, 2025 · Version 2.0 · Owner: Finance Office",
    category: "Pay & Tax", lastUpdated: "Apr 1, 2025", version: "2.0", owner: "Finance Office",
    sections: [
      { heading: "1. Purpose", body: "This guide explains how employees declare tax-saving investments and expenses so that TDS (tax deducted at source) is computed accurately across the financial year." },
      { heading: "2. Declaration Window", body: "Provisional declarations open in April and can be revised until the December payroll cut-off. Final proof submission is due by January 31 each year." },
      { heading: "3. Eligible Investments (Old Regime)", body: "Section 80C (up to ₹1,50,000): EPF, PPF, ELSS, life insurance, principal repayment on home loan, and children's tuition fees. Section 80D: health insurance premium. Section 24: home loan interest." },
      { heading: "4. New vs Old Tax Regime", body: "Employees must elect a regime at the start of the year via the Nexus portal. Most exemptions and deductions are not available under the new regime; choose based on your investment profile." },
      { heading: "5. Proof Submission", body: "Upload legible proofs (receipts, statements, certificates) to Nexus → Pay & Tax → Investment Declaration. Declarations without valid proofs by the deadline will be disregarded and taxed accordingly." },
      { heading: "6. Support", body: "For help, contact the payroll team at payroll@rudlyn.com. A tax helpdesk is available during January." },
    ],
    relatedPolicies: ["Salary & Compensation Policy", "Expense Reimbursement Policy", "Travel Policy"],
  },
  "information-security-policy": {
    title: "Information Security & IT Acceptable Use Policy",
    subtitle: "Effective Apr 1, 2025 · Version 4.1 · Owner: IT Security Office",
    category: "IT & Security", lastUpdated: "Apr 1, 2025", version: "4.1", owner: "IT Security Office",
    sections: [
      { heading: "1. Purpose", body: "This policy sets the standards for the acceptable use of Rudlyn's information systems, devices, and data to protect against security threats and data loss." },
      { heading: "2. Acceptable Use", body: "Company devices and accounts are provided for legitimate business use. Incidental personal use is permitted provided it does not affect performance, security, or violate any policy." },
      { heading: "3. Passwords & Authentication", body: "Use strong, unique passwords and enable multi-factor authentication (MFA) on all corporate accounts. Never share credentials or reuse passwords across services." },
      { heading: "4. Data Handling & Classification", body: "Classify and store data per the Data Classification standard. Confidential and restricted data must not be copied to personal devices or unapproved cloud services." },
      { heading: "5. Use of AI Tools", body: "Do not paste confidential, customer, or personal data into public generative-AI tools. Use only Rudlyn-approved enterprise AI services for work involving proprietary information." },
      { heading: "6. Incident Reporting", body: "Report suspected phishing, malware, or data breaches immediately to itsecurity@rudlyn.com or via the Nexus incident form. Prompt reporting is protected and expected." },
    ],
    relatedPolicies: ["Data Privacy (GDPR/DPDPA) Policy", "Code of Conduct", "Insider Trading Policy"],
  },
  "data-privacy-policy": {
    title: "Data Privacy (GDPR / DPDPA) Policy",
    subtitle: "Effective Apr 1, 2025 · Version 1.3 · Owner: Compliance Office",
    category: "Compliance", lastUpdated: "Apr 1, 2025", version: "1.3", owner: "Compliance Office",
    sections: [
      { heading: "1. Purpose", body: "This policy describes how Rudlyn collects, processes, and protects personal data in line with the EU GDPR and India's Digital Personal Data Protection Act (DPDPA) 2023." },
      { heading: "2. Lawful Processing", body: "Personal data is processed only where there is a lawful basis — consent, contract, legal obligation, or legitimate interest — and only for specified, explicit purposes." },
      { heading: "3. Data Minimisation & Retention", body: "Collect only the data needed for the stated purpose, and retain it only for as long as necessary or as required by law. Follow the retention schedule for deletion." },
      { heading: "4. Data Subject Rights", body: "Individuals may request access, correction, erasure, or portability of their data. Route all such requests to privacy@rudlyn.com for handling within statutory timelines." },
      { heading: "5. Cross-Border Transfers", body: "Transfers of personal data outside the country of origin must use approved safeguards (e.g., standard contractual clauses) and be logged in the transfer register." },
      { heading: "6. Breach Notification", body: "Any suspected personal data breach must be reported to the Data Protection Officer within 24 hours to allow timely regulatory notification where required." },
    ],
    relatedPolicies: ["Information Security & IT Acceptable Use Policy", "Code of Conduct", "Whistleblower Policy"],
  },
  "insider-trading-policy": {
    title: "Insider Trading Policy",
    subtitle: "Effective Jan 1, 2024 · Version 3.0 · Owner: Compliance Office",
    category: "Compliance", lastUpdated: "Jan 1, 2024", version: "3.0", owner: "Compliance Office",
    sections: [
      { heading: "1. Purpose", body: "This policy prohibits trading in securities on the basis of unpublished price-sensitive information (UPSI) and ensures compliance with SEBI (Prohibition of Insider Trading) Regulations, 2015." },
      { heading: "2. Who is Covered", body: "All employees, directors, contractors, and their immediate relatives who may have access to UPSI in the course of their work at Rudlyn." },
      { heading: "3. Prohibited Conduct", body: "Do not trade in relevant securities while in possession of UPSI, and do not pass UPSI to others ('tipping'). This applies to Rudlyn and to customers, partners, or competitors." },
      { heading: "4. Trading Windows & Pre-Clearance", body: "Designated persons may trade only during open trading windows and must obtain pre-clearance for transactions above the notified threshold." },
      { heading: "5. Acknowledgement", body: "All covered persons must acknowledge this policy annually. Violations may result in disciplinary action, termination, and regulatory penalties." },
    ],
    relatedPolicies: ["Code of Conduct", "Whistleblower Policy", "Information Security & IT Acceptable Use Policy"],
  },
};

export default function PolicyDetail() {
  const params = useParams();
  const { toast } = useToast();
  const slug = String(params.id ?? "");
  const [acknowledged, setAcknowledged] = useState(() => isPolicyAcknowledged(slug));

  useEffect(() => {
    const sync = () => setAcknowledged(isPolicyAcknowledged(slug));
    sync();
    window.addEventListener(POLICY_ACK_EVENT, sync);
    return () => window.removeEventListener(POLICY_ACK_EVENT, sync);
  }, [slug]);

  const policy = POLICIES_DATA[params.id as string];

  if (!policy) {
    // Honest "not yet digitized" state for real library documents that don't
    // have full content online yet — instead of a misleading 404.
    const derivedTitle = String(params.id ?? "")
      .split("-")
      .map(w => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w.toUpperCase()))
      .join(" ");
    return (
      <DetailScaffold
        title={derivedTitle || "Policy document"}
        subtitle="This document is maintained by the Compliance Office and is available on request"
        image={IMGS.helpdesk}
        badge={{ label: "Policy Library", color: B.coral }}
        backHref="/policies"
        backLabel="Back to policy library"
      >
        <FormCard title="Full text available on request">
          <div className="px-5 py-4 text-[13px] text-slate-600 space-y-3">
            <p>
              The current signed version of <span className="font-semibold text-slate-900">{derivedTitle}</span> has
              not been digitized for self-service viewing yet. It remains in force and applies to all employees.
            </p>
            <p>
              To obtain the full document, email{" "}
              <a className="font-semibold text-indigo-600" href="mailto:policy-team@rudlyn.com">policy-team@rudlyn.com</a>{" "}
              or raise a Document Request from the HR Helpdesk — copies are shared within one business day.
            </p>
            <div className="flex gap-2 pt-1">
              <Link href="/policies" className="px-4 py-2 rounded-lg text-[12.5px] font-bold bg-slate-900 text-white">Back to policy library</Link>
              <a href="mailto:policy-team@rudlyn.com" className="px-4 py-2 rounded-lg text-[12.5px] font-bold border border-slate-200 text-slate-700">Email Compliance</a>
            </div>
          </div>
        </FormCard>
      </DetailScaffold>
    );
  }

  return (
    <DetailScaffold title={policy.title} subtitle={policy.subtitle}
      image={IMGS.payslips} badge={{ label: policy.category, color: policy.category === "Compliance" ? "#DC2626" : undefined }}
      backHref="/policies" backLabel="Back to all policies"
      actions={
        <div className="flex gap-2">
          <button onClick={() => { downloadPolicyPDF(policy.title, policy.sections.map((s: any) => `${s.heading}\n${"-".repeat(s.heading.length)}\n${s.body}`).join("\n\n")); toast({ title: "Downloaded", description: policy.title }); }}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      }>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-5">
          <FormCard>
            <article className="space-y-5">
              {policy.sections.map((s: any, i: number) => (
                <section key={i}>
                  <h3 className="text-[15px] font-black text-slate-800 mb-1.5">{s.heading}</h3>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{s.body}</p>
                </section>
              ))}
            </article>
          </FormCard>

          <FormCard title="Acknowledge Policy">
            <p className="text-[12px] text-slate-500 mb-3">Please acknowledge that you have read and understood this policy. Your acknowledgement is logged for audit.</p>
            <button onClick={() => { acknowledgePolicy(slug); setAcknowledged(true); toast({ title: "Policy acknowledged", description: policy.title }); }}
              disabled={acknowledged}
              className="text-[12px] font-bold px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: acknowledged ? "#059669" : B.primary }}>
              {acknowledged ? "✓ Acknowledged" : "I have read and acknowledge this policy"}
            </button>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="At a Glance">
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between"><span className="text-slate-500">Category</span><span className="font-bold text-slate-700">{policy.category}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Version</span><span className="font-bold text-slate-700">{policy.version}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-500">Last updated</span><span className="font-bold text-slate-700"><Calendar className="w-3 h-3 inline mr-1" />{policy.lastUpdated}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Owner</span><span className="font-bold text-slate-700">{policy.owner}</span></div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-50"><span className="text-slate-500">Status</span><span className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1" style={{ backgroundColor: "#05966915", color: "#059669" }}><ShieldCheck className="w-2.5 h-2.5" />Active</span></div>
            </div>
          </FormCard>

          <FormCard title="Related Policies">
            {policy.relatedPolicies.map((p: string) => (
              <Link key={p} href={`/policies/${p.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}`}>
                <div className="flex items-center gap-2 py-2 text-[12px] text-slate-600 hover:text-[#0a579f] cursor-pointer group transition-colors">
                  <FileText className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0a579f]" />
                  <span className="flex-1">{p}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0a579f]" />
                </div>
              </Link>
            ))}
          </FormCard>

          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Mail className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Have a question?</p>
            <p className="text-[11px] opacity-80 mb-3">Reach the policy owner directly.</p>
            <a href={`mailto:${policy.owner.toLowerCase().replace(/[^a-z]/g, "")}@rudlyn.com`}
              className="text-[11px] font-bold px-3 py-1.5 rounded-lg inline-block" style={{ backgroundColor: B.cyan, color: B.dk }}>
              Email {policy.owner} →
            </a>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
