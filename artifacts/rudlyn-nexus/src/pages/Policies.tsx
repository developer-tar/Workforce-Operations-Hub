import { ShieldCheck, FileText, AlertTriangle, CheckCircle2, Clock, Search, Download, ExternalLink, BookOpen, Scale, Users, Laptop, IndianRupee, Heart } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, StatusPill, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV, downloadPolicyPDF } from "@/lib/download";

const BANNER_IMG = "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1400&q=80&fit=crop";

const COMPLIANCE_ITEMS = [
  { id: 1, slug: "code-of-conduct",           title: "Code of Conduct Acknowledgement",            due: "May 20", mandatory: true,  pct: 0,   category: "Governance" },
  { id: 2, slug: "posh-policy",               title: "POSH Awareness Training",                    due: "Jun 30", mandatory: true,  pct: 0,   category: "Regulation" },
  { id: 3, slug: "investment-declaration",    title: "Annual Investment Declaration",              due: "May 31", mandatory: true,  pct: 60,  category: "Pay & Tax" },
  { id: 4, slug: "information-security-policy",title: "IT Security Awareness Training",             due: "Jun 15", mandatory: true,  pct: 100, category: "IT" },
  { id: 5, slug: "data-privacy-policy",       title: "Data Privacy (GDPR/DPDPA) Awareness",       due: "Jul 1",  mandatory: false, pct: 100, category: "Compliance" },
  { id: 6, slug: "insider-trading-policy",    title: "Insider Trading Policy Acknowledgement",     due: "Jun 30", mandatory: false, pct: 0,   category: "Finance" },
];

const POLICY_CATEGORIES = [
  { icon: Users,     label: "HR & People",       count: 12, color: "#7C3AED", policies: [
    { label: "Leave & Attendance Policy", slug: "leave-policy" },
    { label: "Work From Home Guidelines", slug: "wfh-policy" },
    { label: "Anti-Harassment Policy (POSH)", slug: "posh-policy" },
    { label: "Dress Code & Conduct", slug: "code-of-conduct" },
    { label: "Grievance Redressal", slug: "grievance-redressal" },
  ] },
  { icon: IndianRupee,label: "Pay & Finance",     count: 8,  color: "#059669", policies: [
    { label: "Salary & Compensation Policy", slug: "salary-compensation-policy" },
    { label: "Expense Reimbursement Policy", slug: "expense-reimbursement-policy" },
    { label: "Travel Policy", slug: "travel-policy" },
    { label: "Investment Declaration Guide", slug: "investment-declaration" },
    { label: "Bonus & Incentive Policy", slug: "bonus-incentive-policy" },
  ] },
  { icon: Laptop,    label: "IT & Security",     count: 10, color: B.primary, policies: [
    { label: "Acceptable Use Policy", slug: "acceptable-use-policy" },
    { label: "Information Security Policy", slug: "information-security-policy" },
    { label: "BYOD Guidelines", slug: "byod-guidelines" },
    { label: "Data Classification Policy", slug: "data-classification-policy" },
    { label: "Incident Reporting", slug: "incident-reporting" },
  ] },
  { icon: Scale,     label: "Legal & Compliance",count: 9,  color: "#D97706", policies: [
    { label: "Code of Business Ethics", slug: "code-of-conduct" },
    { label: "Insider Trading Policy", slug: "insider-trading-policy" },
    { label: "Anti-Bribery Policy", slug: "anti-bribery-policy" },
    { label: "Conflict of Interest", slug: "conflict-of-interest" },
    { label: "Whistleblower Policy", slug: "whistleblower-policy" },
  ] },
  { icon: Heart,     label: "Wellbeing",         count: 5,  color: "#DC2626", policies: [
    { label: "EAP & Counselling Policy", slug: "eap-counselling-policy" },
    { label: "Health Insurance Guidelines", slug: "health-insurance-guidelines" },
    { label: "Parental Leave Policy", slug: "leave-policy" },
    { label: "Wellness Programme Terms", slug: "wellness-programme-terms" },
    { label: "Flexible Working Policy", slug: "wfh-policy" },
  ] },
  { icon: BookOpen,  label: "Learning & Growth", count: 6,  color: "#0891B2", policies: [
    { label: "Training & Development Policy", slug: "training-development-policy" },
    { label: "Certification Reimbursement", slug: "certification-reimbursement" },
    { label: "Study Leave Policy", slug: "study-leave-policy" },
    { label: "Knowledge Transfer Guidelines", slug: "knowledge-transfer-guidelines" },
    { label: "Mentorship Programme", slug: "mentorship-programme" },
  ] },
];

const RECENT_UPDATES = [
  { title: "Updated Maternity & Paternity Leave Policy 2025", slug: "leave-policy",                date: "May 10", urgency: "high", category: "HR & People" },
  { title: "New Code of Conduct — Version 3.0",             slug: "code-of-conduct",             date: "May 8",  urgency: "high", category: "Governance" },
  { title: "IT Acceptable Use Policy — Revised for AI tools", slug: "information-security-policy", date: "Apr 28", urgency: "medium", category: "IT & Security" },
  { title: "Travel Policy — Updated per-diem rates FY26",    slug: "travel-policy",               date: "Apr 20", urgency: "low",  category: "Pay & Finance" },
];

export default function Policies() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const { toast } = useToast();

  const pendingCount = COMPLIANCE_ITEMS.filter(c => c.pct < 100).length;
  const completedCount = COMPLIANCE_ITEMS.filter(c => c.pct === 100).length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Policies & Compliance"
        subtitle="Company policies · Mandatory acknowledgements · Compliance tracker · Recent updates"
        image={BANNER_IMG}
        badge={{ label: "Policy Library" }}
        actions={
          <PrimaryBtn icon={Download} onClick={() => { const all = POLICY_CATEGORIES.flatMap(c => c.policies.map(p => [c.label, p.label])); downloadCSV("Rudlyn-Policy-Pack-Manifest.csv", [["Category","Policy"], ...all]); toast({ title: "Policy pack ready", description: "Manifest CSV downloaded · Individual PDFs available per policy" }); }}>Download Policy Pack</PrimaryBtn>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Policies"       value="50"                  icon={FileText}     color={B.primary} sub="Across all categories" />
          <StatCard label="Pending Actions"       value={String(pendingCount)} icon={AlertTriangle} color="#DC2626"   sub="Require your attention" />
          <StatCard label="Completed"            value={String(completedCount)}icon={CheckCircle2}  color="#059669"  sub="Acknowledged / trained" />
          <StatCard label="Next Due"             value="May 20"               icon={Clock}         color="#D97706"   sub="Code of Conduct" />
        </div>

        {/* Compliance tracker */}
        <SectionCard title="My Compliance Checklist" icon={ShieldCheck} iconColor="#059669"
          action={<span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: "#DC262612", color: "#DC2626" }}>{pendingCount} items pending</span>}>
          <div className="divide-y divide-slate-50">
            {COMPLIANCE_ITEMS.map(item => (
              <div key={item.id} className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50/40 transition-colors">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.pct === 100 ? "bg-emerald-50" : item.mandatory ? "bg-rose-50" : "bg-amber-50"}`}>
                  {item.pct === 100
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    : <AlertTriangle className={`w-4 h-4 ${item.mandatory ? "text-rose-500" : "text-amber-500"}`} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-[13px] font-bold text-slate-800">{item.title}</p>
                    {item.mandatory && <span className="text-[9px] font-bold bg-rose-50 text-rose-600 border border-rose-200 px-1.5 py-0.5 rounded-full shrink-0">MANDATORY</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[180px]">
                      <div className="h-full rounded-full transition-all" style={{ width: `${item.pct}%`, backgroundColor: item.pct === 100 ? "#059669" : item.mandatory ? "#DC2626" : B.primary }} />
                    </div>
                    <span className="text-[11px] font-bold" style={{ color: item.pct === 100 ? "#059669" : item.mandatory ? "#DC2626" : "#D97706" }}>{item.pct}%</span>
                    <span className="text-[10px] text-slate-400">{item.category}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-slate-400 mb-1.5">Due: <span className="font-bold text-slate-600">{item.due}</span></p>
                  {item.pct < 100 ? (
                    <Link href={`/policies/${item.slug}`}>
                      <button
                        className="text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                        style={{ backgroundColor: item.mandatory ? "#DC262610" : B.primary + "10", color: item.mandatory ? "#DC2626" : B.primary, border: `1px solid ${item.mandatory ? "#DC262630" : B.primary + "30"}` }}>
                        {item.pct > 0 ? "Continue" : "Start Now"}
                      </button>
                    </Link>
                  ) : (
                    <StatusPill status="Approved" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Policy library */}
            <SectionCard title="Policy Library" icon={BookOpen}
              action={
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search policies…"
                    className="pl-8 pr-3 py-1.5 text-[12px] border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-[#0a579f] w-48" />
                </div>
              }>
              <div className="p-5 space-y-3">
                {POLICY_CATEGORIES.map((cat, idx) => (
                  <div key={cat.label} className="rounded-xl border border-slate-100 overflow-hidden">
                    <button
                      onClick={() => setExpanded(expanded === idx ? null : idx)}
                      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50/60 transition-colors text-left"
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: cat.color + "15" }}>
                        <cat.icon className="w-4 h-4" style={{ color: cat.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-slate-800">{cat.label}</p>
                        <p className="text-[10px] text-slate-400">{cat.count} policies</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: cat.color + "12", color: cat.color }}>{cat.count}</span>
                    </button>
                    {expanded === idx && (
                      <div className="border-t border-slate-50 bg-slate-50/30 px-4 py-3 space-y-1">
                        {cat.policies
                          .filter(p => !search || p.label.toLowerCase().includes(search.toLowerCase()))
                          .map(policy => (
                          <Link key={policy.label} href={`/policies/${policy.slug}`}>
                            <div className="flex items-center justify-between py-1.5 hover:bg-white rounded-lg px-2 transition-colors cursor-pointer group">
                              <div className="flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />
                                <span className="text-[12px] text-slate-700 group-hover:text-slate-900">{policy.label}</span>
                              </div>
                              <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="p-1 hover:bg-slate-200 rounded" title="View"><ExternalLink className="w-3 h-3 text-slate-500" /></span>
                                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); downloadPolicyPDF(policy.label, `This is the official "${policy.label}" policy.\n\nFor the full text, please visit the policy detail page on Rudlyn Nexus.`); toast({ title: "Downloaded", description: policy.label }); }} className="p-1 hover:bg-slate-200 rounded" title="Download"><Download className="w-3 h-3 text-slate-500" /></button>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>

          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Recent updates */}
            <SectionCard title="Recent Policy Updates" icon={Clock}>
              <div className="divide-y divide-slate-50">
                {RECENT_UPDATES.map((u, i) => {
                  const col = u.urgency === "high" ? "#DC2626" : u.urgency === "medium" ? "#D97706" : "#64748b";
                  return (
                    <Link key={i} href={`/policies/${u.slug}`}>
                    <div className="px-5 py-3.5 hover:bg-slate-50/60 transition-colors cursor-pointer">
                      <p className="text-[12px] font-semibold text-slate-800 leading-snug">{u.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: col + "12", color: col }}>{u.category}</span>
                        <span className="text-[10px] text-slate-400">{u.date}</span>
                      </div>
                    </div>
                    </Link>
                  );
                })}
              </div>
            </SectionCard>

            {/* Contact */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-[12px] font-bold mb-3" style={{ color: B.primary }}>Need Help?</p>
              <div className="space-y-3">
                {[
                  { q: "Policy clarification", a: "hr@rudlyn.com", icon: "📧" },
                  { q: "Compliance queries",   a: "compliance@rudlyn.com", icon: "⚖️" },
                  { q: "IT policy questions",  a: "itsecurity@rudlyn.com", icon: "💻" },
                ].map(c => (
                  <a key={c.q} href={`mailto:${c.a}`} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50/30 transition-colors cursor-pointer">
                    <span className="text-[18px]">{c.icon}</span>
                    <div>
                      <p className="text-[11px] font-bold text-slate-700">{c.q}</p>
                      <p className="text-[10px] text-slate-400">{c.a}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
