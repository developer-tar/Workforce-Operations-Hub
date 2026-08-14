import { Link, useLocation } from "wouter";
import {
  X, Home, LayoutDashboard, User, Network, Bell,
  Briefcase, CheckSquare, ClipboardCheck, Clock,
  IndianRupee, Receipt, Wallet, FileText, Landmark,
  TrendingUp, Star, GraduationCap, BookOpen, Award, ArrowUp,
  CalendarDays, LifeBuoy, BrainCircuit, ChevronRight,
  Heart, Gift, ShieldCheck, Building2,
  Settings, LogOut, BarChart3, Users, Lightbulb,
} from "lucide-react";

const B = { primary: "#0a579f", cyan: "#4fd1ff", gold: "#e8c46a", dk: "#07305a" };

const NAV_SECTIONS = [
  {
    label: "OVERVIEW",
    items: [
      { icon: Home,          label: "App Center",    href: "/apps" },
      { icon: LayoutDashboard,label: "Dashboard",    href: "/dashboard" },
      { icon: User,          label: "My Profile",    href: "/profile" },
      { icon: Network,       label: "My People",     href: "/org-chart" },
      { icon: Bell,          label: "Announcements", href: "/announcements" },
    ],
  },
  {
    label: "MY WORK",
    items: [
      { icon: Briefcase,    label: "Projects",    href: "/projects" },
      { icon: CheckSquare,  label: "My Tasks",    href: "/tasks" },
      { icon: ClipboardCheck,label: "Approvals",  href: "/approvals" },
      { icon: Clock,        label: "Timesheet",   href: "/timesheet" },
    ],
  },
  {
    label: "PAYROLL & FINANCE",
    items: [
      { icon: IndianRupee, label: "Payroll Overview",  href: "/payroll" },
      { icon: Receipt,    label: "Payslips",           href: "/payslips" },
      { icon: Landmark,   label: "Salary Account",     href: "/salary-account" },
      { icon: Wallet,     label: "Reimbursements",     href: "/reimbursements" },
      { icon: Gift,       label: "Benefits",           href: "/benefits" },
      { icon: FileText,   label: "My Documents",       href: "/documents" },
    ],
  },
  {
    label: "GROWTH & TALENT",
    items: [
      { icon: TrendingUp,   label: "Performance",        href: "/performance" },
      { icon: Star,         label: "Reviews & Ratings",  href: "/reviews" },
      { icon: Star,         label: "My Client Ratings",  href: "/my-ratings" },
      { icon: Award,        label: "Recognition Hub",    href: "/recognition" },
      { icon: ArrowUp,      label: "My Promotion",       href: "/my-promotion" },
      { icon: GraduationCap,label: "Learning Hub",       href: "/learning" },
      { icon: BookOpen,     label: "Courses",             href: "/courses" },
      { icon: Award,        label: "Certifications",      href: "/certifications" },
    ],
  },
  {
    label: "HR & SERVICES",
    items: [
      { icon: CalendarDays, label: "Leave",           href: "/leave" },
      { icon: Heart,        label: "Wellness",         href: "/wellness" },
      { icon: ShieldCheck,  label: "Policies",         href: "/policies" },
      { icon: Building2,    label: "Internal Jobs",    href: "/jobs" },
      { icon: LogOut,       label: "Exit Management",  href: "/exit" },
    ],
  },
  {
    label: "IT & OPERATIONS",
    items: [
      { icon: LifeBuoy,    label: "Helpdesk",       href: "/helpdesk" },
      { icon: BrainCircuit,label: "AI Workspace",   href: "/ai-workspace" },
      { icon: Lightbulb,   label: "Innovation Hub", href: "/innovation" },
      { icon: Building2,   label: "eFACILITY",      href: "/facility" },
    ],
  },
  {
    label: "TRAVEL & MORE",
    items: [
      { icon: Briefcase,   label: "Travel & Visa",        href: "/travel" },
      { icon: IndianRupee, label: "Investments",          href: "/investments" },
      { icon: Users,       label: "Nation Mentorship",    href: "/nation" },
      { icon: Heart,       label: "Rudlyn Cares",         href: "/cares" },
      { icon: BarChart3,   label: "Workforce Analytics",  href: "/workforce-analytics" },
    ],
  },
];

interface NavDrawerProps { open: boolean; onClose: () => void; }

export default function NavDrawer({ open, onClose }: NavDrawerProps) {
  const [location] = useLocation();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />
      )}
      <div
        className={`fixed top-0 left-0 h-full w-72 text-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out`}
        style={{
          background: `linear-gradient(180deg, ${B.dk} 0%, ${B.primary} 100%)`,
          transform: open ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shadow-md"
              style={{ background: `linear-gradient(135deg, ${B.cyan}, ${B.primary})` }}
            >R</div>
            <div className="leading-tight">
              <div>
                <span className="font-bold text-[14px] tracking-tight">RUDLYN</span>
                <span className="font-black text-[14px] ml-1" style={{ color: B.cyan }}>NEXUS</span>
              </div>
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/55">
                Workforce OS
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors text-white/60 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gold accent line */}
        <div className="h-[1px] mx-5" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}60, transparent)` }} />

        {/* Nav items */}
        <div className="flex-1 overflow-y-auto py-2">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-1">
              <p className="px-5 pt-3 pb-1 text-[9px] font-bold text-white/30 tracking-[0.15em]">
                {section.label}
              </p>
              {section.items.map((item) => {
                const active = location === item.href;
                return (
                  <Link key={`${item.label}-${item.href}`} href={item.href}>
                    <div
                      onClick={onClose}
                      className="flex items-center gap-3 mx-3 px-3 py-2 rounded-xl cursor-pointer transition-all group"
                      style={active
                        ? { backgroundColor: "rgba(255,255,255,0.15)", borderLeft: `3px solid ${B.cyan}` }
                        : { borderLeft: "3px solid transparent" }
                      }
                    >
                      <item.icon
                        className="w-4 h-4 shrink-0 transition-colors"
                        style={{ color: active ? B.cyan : "rgba(255,255,255,0.55)" }}
                      />
                      <span
                        className="text-[13px] font-medium transition-colors"
                        style={{ color: active ? "white" : "rgba(255,255,255,0.65)" }}
                      >
                        {item.label}
                      </span>
                      {active && <ChevronRight className="w-3 h-3 ml-auto" style={{ color: B.cyan }} />}
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 px-5 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${B.cyan} 0%, ${B.primary} 100%)` }}
            >AP</div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">Arjun Patra</p>
              <p className="text-[10px] text-white/40 truncate">Sr. Marketing Manager · RUD-2024-0847</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/settings">
              <button onClick={onClose} className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-white py-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <Settings className="w-3.5 h-3.5" /> Settings
              </button>
            </Link>
            <Link href="/sign-out">
              <button onClick={onClose} className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-rose-400 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <LogOut className="w-3.5 h-3.5" /> Sign out
              </button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
