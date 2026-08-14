import { useState } from "react";
import { ShieldCheck, Globe2, Lock, FileText, Mail, Eye, Database, UserCheck, AlertTriangle, ChevronRight } from "lucide-react";
import PageBanner, { SectionCard, B } from "@/components/ui/PageBanner";

const TABS = [
  { id: "privacy", label: "Privacy Policy", icon: ShieldCheck },
  { id: "workforce", label: "Global Workforce Privacy Statement", icon: Globe2 },
] as const;
type Tab = typeof TABS[number]["id"];

export default function ClientLegal() {
  const [tab, setTab] = useState<Tab>("privacy");

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Legal & Privacy"
        subtitle="Rudlyn Technology Pvt. Ltd. · Data protection, privacy rights and workforce confidentiality"
        badge={{ label: "DPDP Act 2023 · GDPR aligned" }}
      />

      <div className="px-8 py-7 max-w-[1000px] mx-auto space-y-6">

        {/* Tab switcher */}
        <div className="flex gap-2">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all border"
                style={{
                  backgroundColor: active ? B.primary : "white",
                  color: active ? "white" : "#475569",
                  borderColor: active ? B.primary : "#e2e8f0",
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "privacy" && <PrivacyPolicy />}
        {tab === "workforce" && <WorkforcePrivacy />}

        {/* Footer note */}
        <div className="text-[11px] text-slate-400 pb-6 text-center">
          For privacy queries, contact{" "}
          <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] hover:underline font-semibold">
            privacy@rudlyn.com
          </a>{" "}
          · Rudlyn Technology Pvt. Ltd. · 8-2-293/82/A/431, Road No. 22, Jubilee Hills, Hyderabad 500033 · India
        </div>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof ShieldCheck; title: string; children: React.ReactNode }) {
  return (
    <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: B.primary + "15" }}>
          <Icon className="w-4 h-4" style={{ color: B.primary }} />
        </div>
        <div className="text-[14px] font-black text-slate-900">{title}</div>
      </div>
      <div className="text-[12.5px] text-slate-600 leading-relaxed space-y-2">{children}</div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <ChevronRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: B.primary }} />
      <span>{children}</span>
    </div>
  );
}

function PrivacyPolicy() {
  return (
    <div className="space-y-4">
      <SectionCard title="Privacy Policy">
        <div className="text-[11.5px] text-slate-500 mb-4">
          Effective date: 1 April 2024 · Last updated: 1 January 2026 · Version 3.1
        </div>
        <p className="text-[12.5px] text-slate-600 leading-relaxed">
          Rudlyn Technology Pvt. Ltd. ("Rudlyn", "we", "us") is committed to protecting the privacy and security of information
          shared with us through the Rudlyn Nexus platform. This Privacy Policy describes how we collect, use, disclose,
          and protect information relating to you as a Partner organisation or authorised user of the Nexus portal.
        </p>
      </SectionCard>

      <Section icon={Database} title="1. Information we collect">
        <Bullet>
          <strong>Account &amp; identity data:</strong> Name, designation, email, phone, organisation name, GSTIN, and portal access credentials of authorised Nexus users.
        </Bullet>
        <Bullet>
          <strong>Workforce data:</strong> Employee roster information you provide or approve within Nexus — names, roles, CTC, team structures, performance ratings, and payroll statuses of your embedded GCC team.
        </Bullet>
        <Bullet>
          <strong>Engagement &amp; billing data:</strong> Contract values, invoice history, payment records, subscription details, and support ticket content.
        </Bullet>
        <Bullet>
          <strong>Usage data:</strong> Log data, IP addresses, device identifiers, browser type, and interaction logs within the Nexus portal — collected to maintain security and improve service quality.
        </Bullet>
        <Bullet>
          <strong>Communication data:</strong> Emails, messages, and support tickets exchanged with your Partner Success Manager or Rudlyn teams.
        </Bullet>
      </Section>

      <Section icon={Eye} title="2. How we use your information">
        <Bullet>Delivering, operating, and improving the Rudlyn Nexus platform and your Virtual GCC engagement.</Bullet>
        <Bullet>Processing payroll, billing, invoices, and statutory filings on your behalf.</Bullet>
        <Bullet>Communicating service updates, renewal reminders, and engagement reviews.</Bullet>
        <Bullet>Complying with applicable Indian law — including the Digital Personal Data Protection Act 2023 (DPDP Act), the Income Tax Act 1961, and the Companies Act 2013.</Bullet>
        <Bullet>Fraud prevention, security monitoring, and abuse detection within the platform.</Bullet>
        <Bullet>Responding to legal process, regulatory inquiries, or court orders where required.</Bullet>
      </Section>

      <Section icon={UserCheck} title="3. Legal basis for processing">
        <p>We process personal data on the following lawful bases:</p>
        <Bullet><strong>Contract performance:</strong> Data necessary to deliver services under your Master Services Agreement with Rudlyn.</Bullet>
        <Bullet><strong>Legitimate interests:</strong> Platform security, fraud prevention, service improvement, and business analytics — where such interests are not overridden by your rights.</Bullet>
        <Bullet><strong>Legal obligation:</strong> Statutory compliance with Indian labour, tax, and financial regulations.</Bullet>
        <Bullet><strong>Consent:</strong> For optional communications such as product updates, event invitations, and webinars — always withdrawable.</Bullet>
      </Section>

      <Section icon={Globe2} title="4. Data sharing &amp; transfers">
        <Bullet>
          We do not sell, rent, or trade your personal data. We share data only with:
          (a) authorised Rudlyn personnel on a need-to-know basis;
          (b) sub-processors who support service delivery (payroll vendors, cloud infrastructure, communication tools) under confidentiality agreements;
          (c) government or regulatory authorities where legally required.
        </Bullet>
        <Bullet>
          If data is transferred outside India, we apply appropriate safeguards — including Standard Contractual Clauses and adequacy assessments — consistent with the DPDP Act 2023 and applicable Indian regulations.
        </Bullet>
      </Section>

      <Section icon={Lock} title="5. Data security">
        <Bullet>All data is encrypted in transit (TLS 1.3) and at rest (AES-256).</Bullet>
        <Bullet>Access to Nexus is role-gated; sensitive financial and HR data is restricted to authorised users only.</Bullet>
        <Bullet>We conduct regular penetration tests, vulnerability assessments, and third-party security audits.</Bullet>
        <Bullet>Rudlyn is on a certified path for SOC 2 Type II and ISO 27001 — status available on request.</Bullet>
        <Bullet>
          In the event of a personal data breach that poses risk to your rights, we will notify you without undue delay and, where required, to the Data Protection Board of India — within 72 hours of becoming aware.
        </Bullet>
      </Section>

      <Section icon={FileText} title="6. Data retention">
        <Bullet>Active engagement data is retained for the duration of your MSA plus 7 years, as required by Indian financial record-keeping regulations.</Bullet>
        <Bullet>Portal access logs are retained for 24 months for security and audit purposes.</Bullet>
        <Bullet>Support ticket data is retained for 3 years after resolution.</Bullet>
        <Bullet>You may request deletion of personal data outside mandatory retention windows by emailing <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] font-semibold">privacy@rudlyn.com</a>.</Bullet>
      </Section>

      <Section icon={ShieldCheck} title="7. Your rights">
        <p>As a data principal under the DPDP Act 2023 and (where applicable) GDPR, you have the right to:</p>
        <Bullet>Access the personal data we hold about you.</Bullet>
        <Bullet>Correct inaccurate or incomplete data.</Bullet>
        <Bullet>Request erasure of data (subject to legal retention requirements).</Bullet>
        <Bullet>Object to or restrict certain processing activities.</Bullet>
        <Bullet>Withdraw consent for optional communications at any time.</Bullet>
        <Bullet>Lodge a complaint with the Data Protection Board of India.</Bullet>
        <p className="mt-2">
          To exercise any right, email{" "}
          <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] font-semibold">privacy@rudlyn.com</a>{" "}
          with the subject line "Privacy Request — [Your Organisation Name]". We will respond within 30 days.
        </p>
      </Section>

      <Section icon={Mail} title="8. Contact &amp; grievance officer">
        <p>
          <strong>Data Protection Officer / Grievance Officer</strong><br />
          Rudlyn Technology Pvt. Ltd.<br />
          8-2-293/82/A/431, Road No. 22, Jubilee Hills, Hyderabad 500033, Telangana, India<br />
          <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] font-semibold">privacy@rudlyn.com</a> · +91 40 6800 1200
        </p>
        <p className="mt-2">
          We may update this Privacy Policy periodically. Material changes will be communicated via Nexus notifications and email to your registered contact. Continued use of Nexus after updates constitutes acceptance of the revised policy.
        </p>
      </Section>
    </div>
  );
}

function WorkforcePrivacy() {
  return (
    <div className="space-y-4">
      <SectionCard title="Global Workforce Privacy Statement">
        <div className="text-[11.5px] text-slate-500 mb-4">
          Effective date: 1 April 2024 · Last updated: 1 January 2026 · Version 2.0
        </div>
        <p className="text-[12.5px] text-slate-600 leading-relaxed">
          This Global Workforce Privacy Statement ("Statement") sets out how Rudlyn Technology Pvt. Ltd. processes personal data
          relating to employees deployed within your Virtual GCC ("GCC employees") and individuals engaged in talent sourcing processes.
          It supplements the Rudlyn Privacy Policy and applies specifically to workforce-related data flows between Rudlyn,
          its Partner organisations, and individual employees.
        </p>
      </SectionCard>

      <Section icon={AlertTriangle} title="1. Scope">
        <Bullet>This Statement applies to all current GCC employees on Rudlyn's payroll, candidates in talent sourcing pipelines, and former employees whose data is retained for legal or audit purposes.</Bullet>
        <Bullet>It governs data flows within the Rudlyn Nexus platform, between Rudlyn and Partner organisations, and between Rudlyn and third-party sub-processors (payroll vendors, background verification agencies, benefits administrators, statutory authorities).</Bullet>
      </Section>

      <Section icon={Database} title="2. Categories of workforce data processed">
        <Bullet><strong>Identity &amp; contact:</strong> Legal name, date of birth, gender, photograph, PAN, Aadhaar (last 4 digits only, as permitted), contact address, phone, and personal email.</Bullet>
        <Bullet><strong>Employment records:</strong> Designation, team, reporting structure, level, start date, employment type, and contract terms.</Bullet>
        <Bullet><strong>Compensation &amp; payroll:</strong> CTC, gross salary, deductions, take-home pay, bank account details, Form 16, and payslip data.</Bullet>
        <Bullet><strong>Performance &amp; development:</strong> Ratings provided by Partner organisations, goal progress, L&amp;D participation, promotion history, and 360° feedback.</Bullet>
        <Bullet><strong>Statutory compliance:</strong> PF UAN, ESI number, professional tax registration, leave records, and F&amp;F settlement data.</Bullet>
        <Bullet><strong>Health &amp; wellness:</strong> Only as required for statutory benefits administration; not shared with Partner organisations without employee consent.</Bullet>
        <Bullet><strong>Background verification:</strong> Education, prior employment, reference checks, and criminal record checks — conducted by authorised BGV partners under a separate data processing agreement.</Bullet>
      </Section>

      <Section icon={Globe2} title="3. Data shared with Partner organisations">
        <p>Partner organisations (as co-data controllers for the employee's work outputs) have access to the following within Nexus:</p>
        <Bullet>Name, designation, team, level, and contact details of their assigned GCC employees.</Bullet>
        <Bullet>Monthly billing cost and aggregate CTC (not individual payslip breakdowns).</Bullet>
        <Bullet>Utilisation, performance ratings they themselves provide, and L&amp;D progress.</Bullet>
        <Bullet>Leave status and statutory compliance status at an aggregate level.</Bullet>
        <p className="mt-2">
          Partners do <strong>not</strong> have access to: individual bank details, PAN/Aadhaar, payslip line-item breakdowns, health data, BGV detailed reports, or any data beyond what is explicitly displayed in Nexus.
        </p>
      </Section>

      <Section icon={Lock} title="4. Employee data rights">
        <p>Every GCC employee retains the following rights under the DPDP Act 2023 and applicable Indian labour law:</p>
        <Bullet>Right to access their personal data held by Rudlyn — via the Rudlyn Employee Nexus or by emailing <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] font-semibold">privacy@rudlyn.com</a>.</Bullet>
        <Bullet>Right to correct inaccurate data — via their HR contact or directly to <a href="mailto:payroll@rudlyn.com" className="text-[#0a579f] font-semibold">payroll@rudlyn.com</a>.</Bullet>
        <Bullet>Right to nominate a person to exercise rights on their behalf in case of death or incapacity.</Bullet>
        <Bullet>Right to grievance redressal — via the Grievance Officer at privacy@rudlyn.com within 30 days of raising a concern.</Bullet>
        <Bullet>Right to withdraw consent for optional data uses — such as appearing in case studies, testimonials, or internal spotlights.</Bullet>
      </Section>

      <Section icon={UserCheck} title="5. Sub-processors &amp; third-party data flows">
        <p>Rudlyn uses the following categories of sub-processors for workforce data. All are bound by confidentiality agreements and data processing addenda:</p>
        <Bullet><strong>Payroll &amp; statutory:</strong> Greytip Software Pvt. Ltd. (payroll processing &amp; compliance filings).</Bullet>
        <Bullet><strong>Background verification:</strong> AuthBridge Research Services Pvt. Ltd. or equivalent — for BGV on new hires.</Bullet>
        <Bullet><strong>Benefits administration:</strong> Group health insurance and statutory benefits are administered via RBI-registered and IRDAI-licensed partners.</Bullet>
        <Bullet><strong>Cloud infrastructure:</strong> Amazon Web Services (ap-south-1 region, India) — all data stored within Indian data centres.</Bullet>
        <Bullet><strong>Communication tools:</strong> Google Workspace (Rudlyn-managed tenant) for internal collaboration. No employee personal data is stored in external SaaS platforms without a DPA.</Bullet>
      </Section>

      <Section icon={FileText} title="6. International transfers">
        <Bullet>By default, all GCC employee data is stored and processed within India (AWS ap-south-1).</Bullet>
        <Bullet>Where a Partner organisation is based outside India and requires data transfer (e.g., for consolidated global HR reporting), such transfers will occur only (a) with the employee's informed consent, (b) under Standard Contractual Clauses, and (c) in compliance with DPDP Act 2023 cross-border transfer provisions once notified by the Central Government.</Bullet>
      </Section>

      <Section icon={AlertTriangle} title="7. Retention &amp; deletion">
        <Bullet>Active employee data is retained for the duration of employment plus 8 years (as required under PF, ESIC, and income tax law).</Bullet>
        <Bullet>BGV data is retained for 3 years after the BGV report date.</Bullet>
        <Bullet>Candidate data (unsuccessful placements) is deleted after 12 months unless the candidate provides consent for continued outreach.</Bullet>
        <Bullet>Upon employee exit, F&amp;F data is retained for 10 years; payroll data for 8 years; BGV data for 3 years — all consistent with statutory requirements.</Bullet>
      </Section>

      <Section icon={Mail} title="8. Grievance officer &amp; contact">
        <p>
          <strong>Grievance Officer — Workforce Privacy</strong><br />
          Rudlyn Technology Pvt. Ltd.<br />
          8-2-293/82/A/431, Road No. 22, Jubilee Hills, Hyderabad 500033, Telangana, India<br />
          <a href="mailto:privacy@rudlyn.com" className="text-[#0a579f] font-semibold">privacy@rudlyn.com</a> · Response within 30 days.
        </p>
        <p className="mt-2">
          For payroll-related data queries: <a href="mailto:payroll@rudlyn.com" className="text-[#0a579f] font-semibold">payroll@rudlyn.com</a><br />
          For BGV-related queries: <a href="mailto:bgv@rudlyn.com" className="text-[#0a579f] font-semibold">bgv@rudlyn.com</a>
        </p>
        <p className="mt-2">
          This Statement may be updated to reflect changes in applicable law or Rudlyn's processing practices. All substantive updates will be communicated to affected employees and Partners via Nexus and registered email.
        </p>
      </Section>
    </div>
  );
}
