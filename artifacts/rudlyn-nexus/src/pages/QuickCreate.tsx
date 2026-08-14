import { Link } from "wouter";
import { CheckSquare, Calendar, Plus, Wallet, LifeBuoy, Target, FileText, Network, ArrowRight } from "lucide-react";
import DetailScaffold, { FormCard } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";

const ACTIONS = [
  { icon: CheckSquare, title: "New Task",          desc: "Capture work in your task board",      href: "/tasks/new",                  color: B.primary },
  { icon: Calendar,    title: "Apply for Leave",   desc: "Submit a leave request",                href: "/leave/new",                   color: "#7C3AED" },
  { icon: Wallet,      title: "New Reimbursement", desc: "Submit a travel/expense claim",        href: "/reimbursements/new",          color: "#059669" },
  { icon: LifeBuoy,    title: "Raise a Ticket",    desc: "IT, HR, Payroll, Facilities",          href: "/helpdesk/new",               color: "#DC2626" },
  { icon: Target,      title: "New Goal",          desc: "Set a SMART performance goal",         href: "/performance/goals/new",      color: B.gold },
  { icon: FileText,    title: "Request Document",  desc: "Salary cert, experience letter, etc.", href: "/documents/request",          color: "#0891B2" },
  { icon: Network,     title: "Refer a Friend",    desc: "Refer to an open role · ₹15k bonus",  href: "/jobs/refer",                  color: "#D97706" },
];

export default function QuickCreate() {
  return (
    <DetailScaffold title="Quick Create" subtitle="Common actions — start something new in one tap"
      image={IMGS.dashboard} badge={{ label: "Shortcuts" }} backHref="/dashboard" backLabel="Back">
      <FormCard>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACTIONS.map(a => (
            <Link key={a.href} href={a.href}>
              <div className="group rounded-2xl border-2 p-5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md"
                style={{ borderColor: a.color + "20", backgroundColor: a.color + "06" }}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: a.color + "18" }}>
                    <a.icon className="w-5 h-5" style={{ color: a.color }} />
                  </div>
                  <Plus className="w-4 h-4 ml-auto" style={{ color: a.color }} />
                </div>
                <p className="text-[14px] font-black text-slate-800 group-hover:text-[#0a579f] transition-colors">{a.title}</p>
                <p className="text-[12px] text-slate-500 mt-0.5">{a.desc}</p>
                <p className="text-[11px] font-bold flex items-center gap-1 mt-3 transition-all group-hover:gap-2" style={{ color: a.color }}>
                  Open <ArrowRight className="w-3 h-3" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </FormCard>
    </DetailScaffold>
  );
}
