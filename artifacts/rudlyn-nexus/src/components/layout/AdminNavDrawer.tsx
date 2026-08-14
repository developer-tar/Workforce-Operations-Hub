import { Link, useLocation } from "wouter";
import {
  X, Home, Users, Building2, UserPlus, GraduationCap, ShieldCheck,
  IndianRupee, Receipt, Wallet, FileText, BarChart3, ClipboardCheck, Bell,
  Settings, LogOut, KeyRound, ChevronRight, BookOpen, Megaphone, ShieldAlert, Briefcase,
  CreditCard, Send, Landmark, TrendingUp, LifeBuoy, Database,
  HeartPulse, Plane, LogOut as ExitIcon,
} from "lucide-react";
import { useAuth, adminCan } from "@/lib/auth";
import { ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";

const B = { primary: "#3730a3", violet: "#7c3aed", gold: "#e8c46a", dk: "#1e1b4b", magenta: "#e11d74" };

type NavItem = { icon: typeof Home; label: string; href: string; section: string };
type NavSection = { label: string; items: NavItem[] };

const NAV_SECTIONS: NavSection[] = [
  {
    label: "OVERVIEW",
    items: [
      { icon: Home,            label: "Admin Home",         href: "/admin",                section: "dashboard" },
      { icon: Bell,            label: "Notifications",      href: "/admin/notifications",  section: "dashboard" },
    ],
  },
  {
    label: "WORKFORCE",
    items: [
      { icon: Users,         label: "Employees",        href: "/admin/employees",    section: "employees" },
      { icon: UserPlus,      label: "Recruitment",      href: "/admin/recruitment",  section: "recruitment" },
      { icon: ClipboardCheck,label: "Onboarding",       href: "/admin/onboarding",   section: "onboarding" },
      { icon: GraduationCap, label: "Performance & L&D",  href: "/admin/performance",   section: "performance" },
      { icon: TrendingUp,    label: "Promotions",          href: "/admin/hr-promotions",   section: "hr-promotions" },
      { icon: BookOpen,      label: "Leave & Attendance",  href: "/admin/leave",           section: "leave" },
      { icon: ClipboardCheck,label: "Timesheet Approvals", href: "/admin/timesheet",       section: "timesheet" },
      { icon: LifeBuoy,      label: "Helpdesk",            href: "/admin/helpdesk",        section: "helpdesk" },
      { icon: HeartPulse,    label: "HR Service Requests", href: "/admin/hr-requests",     section: "hr-requests" },
      { icon: FileText,      label: "Document Requests",   href: "/admin/document-requests", section: "document-requests" },
      { icon: Plane,         label: "Travel Requests",     href: "/admin/travel-requests", section: "travel-requests" },
      { icon: ExitIcon,      label: "Exit Management",     href: "/admin/exit-management", section: "exit-management" },
    ],
  },
  {
    label: "CLIENTS",
    items: [
      { icon: Building2,    label: "Clients",            href: "/admin/clients",      section: "clients" },
      { icon: Briefcase,    label: "Contracts & SOWs",   href: "/admin/contracts",    section: "clients" },
      { icon: Megaphone,    label: "Talent Requests",    href: "/admin/talent-requests", section: "recruitment" },
    ],
  },
  {
    label: "FINANCE",
    items: [
      { icon: IndianRupee, label: "Payroll Runs",         href: "/admin/payroll",            section: "payroll" },
      { icon: Wallet,      label: "Salary Roster",        href: "/admin/salaries",           section: "salaries" },
      { icon: Receipt,     label: "Billing & Invoices",   href: "/admin/billing",            section: "billing" },
      { icon: FileText,    label: "Statements",           href: "/admin/invoices",           section: "invoices" },
      { icon: Send,        label: "Payment Requests",     href: "/admin/payment-requests",   section: "payment-requests" },
      { icon: CreditCard,  label: "Payment Methods",      href: "/admin/payment-methods",    section: "payment-methods" },
      { icon: Landmark,    label: "Salary Accounts",      href: "/admin/bank-accounts",      section: "bank-accounts" },
      { icon: Receipt,     label: "Reimbursements",       href: "/admin/reimbursements",     section: "reimbursements" },
    ],
  },
  {
    label: "GOVERNANCE",
    items: [
      { icon: ShieldAlert,  label: "Statutory Compliance", href: "/admin/compliance", section: "compliance" },
      { icon: ShieldCheck,  label: "Policies",             href: "/admin/policies",   section: "policies" },
      { icon: BarChart3,    label: "Reports & Analytics",  href: "/admin/reports",    section: "reports" },
    ],
  },
  {
    label: "ADMINISTRATION",
    items: [
      { icon: Database, label: "Records Hub",          href: "/admin/records",  section: "records" },
      { icon: KeyRound, label: "Admin Users & Roles",  href: "/admin/users",    section: "users" },
      { icon: Settings, label: "Workspace Settings",   href: "/admin/settings", section: "settings" },
    ],
  },
];

interface Props { open: boolean; onClose: () => void; }

export default function AdminNavDrawer({ open, onClose }: Props) {
  const [location, navigate] = useLocation();
  const { session, signOut } = useAuth();

  const initials = session?.initials ?? "A";
  const name     = session?.name ?? "Admin";
  const adminRoleLabel = session?.adminRole ? ADMIN_ROLE_LABELS[session.adminRole] : "Admin";

  const handleSignOut = () => { onClose(); signOut(); navigate("/login"); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />}
      <div
        className="fixed top-0 left-0 h-screen max-h-screen w-72 text-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${B.dk} 0%, ${B.primary} 100%)`,
          transform: open ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shadow-md"
              style={{ background: `linear-gradient(135deg, ${B.violet}, ${B.magenta})` }}>R</div>
            <div className="leading-tight">
              <div>
                <span className="font-bold text-[14px] tracking-tight">RUDLYN</span>
                <span className="font-black text-[14px] ml-1" style={{ color: B.violet }}>NEXUS</span>
              </div>
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/55">
                Admin Console · {adminRoleLabel}
              </div>
            </div>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors text-white/60 hover:text-white"
            aria-label="Close menu">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="h-[1px] mx-5" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}60, transparent)` }} />

        <div className="flex-1 overflow-y-auto py-2">
          {NAV_SECTIONS.map(section => {
            const items = section.items.filter(i => adminCan(session, i.section));
            if (items.length === 0) return null;
            return (
              <div key={section.label} className="mb-1">
                <p className="px-5 pt-3 pb-1 text-[9px] font-bold text-white/30 tracking-[0.15em]">
                  {section.label}
                </p>
                {items.map(item => {
                  const active = location === item.href;
                  return (
                    <Link key={`${item.label}-${item.href}`} href={item.href}>
                      <div onClick={onClose}
                        className="flex items-center gap-3 mx-3 px-3 py-2 rounded-xl cursor-pointer transition-all group"
                        style={active
                          ? { backgroundColor: "rgba(255,255,255,0.15)", borderLeft: `3px solid ${B.violet}` }
                          : { borderLeft: "3px solid transparent" }}
                      >
                        <item.icon className="w-4 h-4 shrink-0 transition-colors"
                          style={{ color: active ? B.violet : "rgba(255,255,255,0.55)" }} />
                        <span className="text-[13px] font-medium transition-colors"
                          style={{ color: active ? "white" : "rgba(255,255,255,0.65)" }}>
                          {item.label}
                        </span>
                        {active && <ChevronRight className="w-3 h-3 ml-auto" style={{ color: B.violet }} />}
                      </div>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-white/10 px-5 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${B.violet} 0%, ${B.magenta} 100%)` }}>{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">{name}</p>
              <p className="text-[10px] text-white/40 truncate">{session?.designation} · {adminRoleLabel}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/settings">
              <button onClick={onClose} className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-white py-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <Settings className="w-3.5 h-3.5" /> Settings
              </button>
            </Link>
            <button onClick={handleSignOut} aria-label="Sign out" className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-rose-400 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
