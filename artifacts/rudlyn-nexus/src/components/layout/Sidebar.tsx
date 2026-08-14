import { Link, useLocation } from "wouter";
import {
  Home, LayoutDashboard, Briefcase, CheckSquare, ClipboardCheck,
  Clock, IndianRupee, FileText, Wallet, TrendingUp, GraduationCap,
  Award, User, CalendarDays, LifeBuoy, BrainCircuit, Network,
  Bell, BookOpen, Settings, LogOut, Star
} from "lucide-react";

const NAV_GROUPS = [
  {
    items: [
      { label: "App Center", icon: Home, href: "/apps" },
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    ],
  },
  {
    title: "Work",
    items: [
      { label: "Projects", icon: Briefcase, href: "/projects" },
      { label: "My Tasks", icon: CheckSquare, href: "/tasks" },
      { label: "Approvals", icon: ClipboardCheck, href: "/approvals" },
      { label: "Timesheet", icon: Clock, href: "/timesheet" },
    ],
  },
  {
    title: "Payroll",
    items: [
      { label: "Payroll", icon: IndianRupee, href: "/payroll" },
      { label: "Payslips", icon: FileText, href: "/payslips" },
      { label: "Reimbursements", icon: Wallet, href: "/reimbursements" },
    ],
  },
  {
    title: "Growth",
    items: [
      { label: "Performance", icon: TrendingUp, href: "/performance" },
      { label: "Reviews", icon: Star, href: "/reviews" },
      { label: "Learning Hub", icon: GraduationCap, href: "/learning" },
      { label: "Certifications", icon: Award, href: "/certifications" },
    ],
  },
  {
    title: "Self Service",
    items: [
      { label: "My Profile", icon: User, href: "/profile" },
      { label: "Leave", icon: CalendarDays, href: "/leave" },
      { label: "Announcements", icon: Bell, href: "/announcements" },
      { label: "My People", icon: Network, href: "/org-chart" },
    ],
  },
  {
    title: "Knowledge",
    items: [
      { label: "Helpdesk", icon: LifeBuoy, href: "/helpdesk" },
      { label: "AI Workspace", icon: BrainCircuit, href: "/ai-workspace" },
    ],
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-[196px] bg-white border-r border-slate-200 h-full flex flex-col flex-shrink-0 overflow-y-auto hidden md:flex">
      <nav className="flex-1 px-2 py-3">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-4" : ""}>
            {group.title && (
              <p className="px-3 mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const active = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] cursor-pointer transition-all mb-0.5 ${
                      active
                        ? "bg-[#EEF2FF] text-[#155EEF] font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <item.icon
                      className={`w-3.5 h-3.5 shrink-0 ${active ? "text-[#155EEF]" : "text-slate-400"}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="px-2 py-3 border-t border-slate-100">
        <Link href="/settings">
          <div className="flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors">
            <Settings className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>Settings</span>
          </div>
        </Link>
        <Link href="/sign-out">
          <div className="flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors">
            <LogOut className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>Log out</span>
          </div>
        </Link>
      </div>
    </aside>
  );
}
