import { Users, Building2, UserPlus, IndianRupee, ShieldCheck, TrendingUp, Activity, ClipboardCheck, AlertTriangle, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, NAVY, EMERALD, GOLD, MAGENTA, NAVY_DK } from "./_shared";

const ACTIVITIES = [
  { who: "Neha Gupta",   role: "Recruiter", action: "shortlisted 4 candidates for HDFC Bank — Performance Marketer L4",  ago: "12 min ago", tone: "violet" as const },
  { who: "Karthik Rao",  role: "HR",        action: "approved promotion for Riya Mehta (L3 → L4) at Tanishq",            ago: "38 min ago", tone: "emerald" as const },
  { who: "Meera Iyer",   role: "Finance",   action: "released April payroll · 1,247 FTEs · ₹38.4 Cr",                     ago: "2 hr ago",   tone: "indigo" as const },
  { who: "Vikram Singh", role: "Full Admin",action: "signed renewal MSA with Maruti Suzuki India · ₹14.6 Cr/yr",          ago: "Today",      tone: "amber" as const },
  { who: "Neha Gupta",   role: "Recruiter", action: "raised offer for Sr. Data Analyst @ Tata 1mg · ₹28 LPA",             ago: "Yesterday",  tone: "violet" as const },
];

const PIPELINE = [
  { client: "HDFC Bank",      role: "Performance Marketer L4",  stage: "Client Interview",  due: "May 16", owner: "Neha G." },
  { client: "Tata 1mg",       role: "Sr. Data Analyst",         stage: "Offer",             due: "May 14", owner: "Neha G." },
  { client: "Maruti Suzuki",  role: "MarTech Engineer L5",      stage: "Rudlyn Screening",  due: "May 19", owner: "Neha G." },
  { client: "Tanishq",        role: "Brand Strategist",         stage: "Sourcing",          due: "May 22", owner: "Neha G." },
  { client: "Zomato",         role: "CRM Lead L4",              stage: "Client Interview",  due: "May 17", owner: "Neha G." },
];

const ALERTS = [
  { sev: "high",   text: "PT Maharashtra return due in 3 days — 184 FTEs", action: "Review", href: "/admin/compliance" },
  { sev: "medium", text: "12 timesheets pending approval > 48h",            action: "Resolve", href: "/admin/timesheet" },
  { sev: "medium", text: "Tanishq April invoice overdue by 6 days · ₹62L",  action: "Follow up", href: "/admin/billing" },
  { sev: "low",    text: "8 employee letters pending HR signature",          action: "Sign",   href: "/admin/employees" },
];

export default function AdminDashboard() {
  const { session } = useAuth();
  const roleLabel = session?.adminRole ? ADMIN_ROLE_LABELS[session.adminRole] : "Admin";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Operations"
        title={`Welcome back, ${session?.name?.split(" ")[0] ?? "Admin"}`}
        subtitle={`You're signed in as ${roleLabel}. Here's the state of Rudlyn Nexus across your remit.`}
        actions={
          <>
            <Link href="/admin/recruitment">
              <button className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700">Open recruitment board</button>
            </Link>
            <Link href="/admin/payroll">
              <button className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg" style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                Run payroll →
              </button>
            </Link>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Active Employees", value: "8,412",    delta: "+47 this month",      deltaTone: "up", icon: Users,     accent: VIOLET },
          { label: "Active Clients",   value: "248",      delta: "+6 this month",       deltaTone: "up", icon: Building2, accent: EMERALD },
          { label: "Open Requisitions",value: "6",        delta: "2 in client review",  deltaTone: "flat", icon: UserPlus,  accent: GOLD },
          { label: "April MRR",        value: "₹48.6 Cr",delta: "+4.8% MoM",           deltaTone: "up", icon: IndianRupee, accent: MAGENTA },
        ]} />

        <KpiStrip items={[
          { label: "Compliance Index",   value: "98.7%",  delta: "Audit-ready",        deltaTone: "up", icon: ShieldCheck, accent: EMERALD },
          { label: "FTE Utilisation",    value: "92.4%",  delta: "+1.2pp WoW",         deltaTone: "up", icon: Activity,    accent: VIOLET },
          { label: "Pending Approvals",  value: "47",     delta: "9 escalated",        deltaTone: "down", icon: ClipboardCheck, accent: GOLD },
          { label: "Avg Time-to-Hire",   value: "18 days",delta: "−2 days vs Q4",      deltaTone: "up", icon: TrendingUp,  accent: NAVY },
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card title="Recent admin activity" subtitle="Across Recruitment, HR, Finance and Operations" className="lg:col-span-2">
            <div className="divide-y divide-slate-100">
              {ACTIVITIES.map((a, i) => (
                <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                  <Avatar initials={a.who.split(" ").map(p => p[0]).join("")} accent={VIOLET} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-bold text-slate-900">{a.who}</span>
                      <Pill color={a.tone}>{a.role}</Pill>
                    </div>
                    <p className="text-[12.5px] text-slate-600 mt-0.5">{a.action}</p>
                  </div>
                  <span className="text-[10.5px] text-slate-400 shrink-0">{a.ago}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Action items" subtitle="Things needing attention">
            <div className="divide-y divide-slate-100">
              {ALERTS.map((a, i) => (
                <Link key={i} href={a.href}>
                  <div className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50 cursor-pointer">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: a.sev === "high" ? "#dc2626" : a.sev === "medium" ? "#d97706" : "#64748b" }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] text-slate-800 leading-snug">{a.text}</p>
                      <span className="text-[10.5px] font-bold mt-1 inline-flex items-center gap-1" style={{ color: VIOLET }}>
                        {a.action} <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <Card title="Recruitment pipeline · top requisitions" subtitle="Live view across all clients"
          action={<Link href="/admin/recruitment"><button className="text-[11.5px] font-bold text-violet-700 hover:text-violet-900 flex items-center gap-1">View board <ArrowRight className="w-3 h-3" /></button></Link>}>
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Client</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Role</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Stage</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Due</th>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PIPELINE.map((p, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-900">{p.client}</td>
                  <td className="px-3 py-3 text-slate-700">{p.role}</td>
                  <td className="px-3 py-3">
                    <Pill color={p.stage === "Offer" ? "emerald" : p.stage.includes("Client") ? "violet" : p.stage === "Sourcing" ? "amber" : "indigo"}>{p.stage}</Pill>
                  </td>
                  <td className="px-3 py-3 text-slate-700 font-medium">{p.due}</td>
                  <td className="px-5 py-3 text-slate-600">{p.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${NAVY_DK} 0%, ${VIOLET} 100%)` }}>
          <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full opacity-30" style={{ background: `radial-gradient(circle, ${MAGENTA}, transparent 70%)` }} />
          <div className="relative flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5" style={{ color: GOLD }} />
              <div>
                <div className="font-black text-[15px]">Q1 FY26 business reviews start next week</div>
                <div className="text-[12px] text-white/75 mt-0.5">14 client reviews scheduled · prep packs auto-generated · hand-off to CSMs by EOD Friday</div>
              </div>
            </div>
            <Link href="/admin/reports">
              <button className="px-4 py-2 rounded-lg text-[12px] font-bold text-white border border-white/25 bg-white/10 hover:bg-white/20">Open reports</button>
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
