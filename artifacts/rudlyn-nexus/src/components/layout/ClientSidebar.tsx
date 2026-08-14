import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, ClipboardCheck, DollarSign, Receipt, FileText,
  Briefcase, BarChart3, TrendingUp, Star, Award, Bell, Building2, Settings,
  LifeBuoy, UserPlus, GraduationCap, ShieldCheck, CreditCard, Scale, Handshake, Leaf
} from "lucide-react";

const NAV_GROUPS = [
  {
    items: [
      { label: "Executive Dashboard", icon: LayoutDashboard, href: "/client" },
    ],
  },
  {
    title: "Virtual GCC",
    items: [
      { label: "My Team",         icon: Users,           href: "/client/team" },
      { label: "Talent Sourcing", icon: UserPlus,        href: "/client/talent-requests" },
      { label: "Approvals",       icon: ClipboardCheck,  href: "/client/approvals" },
      { label: "Salaries & CTC",  icon: DollarSign,      href: "/client/salaries" },
      { label: "Promotions",      icon: Award,           href: "/client/promotions" },
      { label: "Ratings",         icon: Star,            href: "/client/ratings" },
    ],
  },
  {
    title: "Partnership",
    items: [
      { label: "GCC Services",       icon: Briefcase,     href: "/client/services" },
      { label: "Development & L&D",  icon: GraduationCap, href: "/client/development" },
      { label: "EOR & Compliance",   icon: ShieldCheck,   href: "/client/compliance" },
      { label: "Contracts & SOWs",   icon: FileText,      href: "/client/contracts" },
      { label: "Billing & Invoices", icon: Receipt,       href: "/client/billing" },
      { label: "Payment Method",     icon: CreditCard,    href: "/client/payment-method" },
      { label: "Referral Program",   icon: Handshake,     href: "/client/referral" },
      { label: "CSR · Education",    icon: Leaf,          href: "/client/csr/education" },
      { label: "CSR · Donations",    icon: Leaf,          href: "/client/csr/donations" },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Workforce Reports", icon: BarChart3,  href: "/client/reports" },
      { label: "GCC Growth",        icon: TrendingUp, href: "/client/growth" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Notifications",       icon: Bell,      href: "/client/notifications" },
      { label: "Partnership Profile", icon: Building2, href: "/client/profile" },
      { label: "Partner Success",     icon: LifeBuoy,  href: "/client/support" },
      { label: "Legal & Privacy",     icon: Scale,     href: "/client/legal" },
      { label: "Settings",            icon: Settings,  href: "/client/settings" },
    ],
  },
];

const ACTIVE_BG = "#ECFDF5";
const ACTIVE_FG = "#059669";

export default function ClientSidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-[212px] bg-white border-r border-slate-200 h-full flex flex-col flex-shrink-0 overflow-y-auto hidden md:flex">
      <nav className="flex-1 px-2 py-3">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-4" : ""}>
            {group.title && (
              <p className="px-3 mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{group.title}</p>
            )}
            {group.items.map(item => {
              const active = location === item.href || (item.href !== "/client" && location.startsWith(item.href));
              return (
                <Link key={item.href} href={item.href}>
                  <div className={`flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] cursor-pointer transition-all mb-0.5 ${
                    active ? "font-semibold" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                    style={active ? { backgroundColor: ACTIVE_BG, color: ACTIVE_FG } : {}}>
                    <item.icon className="w-3.5 h-3.5 shrink-0" style={{ color: active ? ACTIVE_FG : "#94a3b8" }} />
                    <span className="truncate">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="px-3 py-4 mt-auto border-t border-slate-100">
        <div className="rounded-xl p-3" style={{ background: "linear-gradient(135deg, #0a579f, #0b6b5e)" }}>
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">Partner Success</div>
          <div className="text-[12.5px] font-bold text-white mt-1">Ishaan Verma</div>
          <div className="text-[10.5px] text-white/75">Sr. PSM · Available</div>
          <div className="text-[10px] font-mono text-white/55 mt-1.5">+91 98200 41872</div>
        </div>
      </div>
    </aside>
  );
}
