import { Link, useLocation } from "wouter";
import {
  X, Home, LayoutDashboard, Users, ClipboardCheck, Receipt, FileText,
  Briefcase, BarChart3, TrendingUp, Star, Award, Bell, Building2, Settings,
  LifeBuoy, UserPlus, GraduationCap, ShieldCheck, Wallet, ChevronRight,
  ListChecks, Megaphone, Mail, LogOut, CreditCard, Scale, Handshake, Leaf,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation as useWouterLocation } from "wouter";

const B = { primary: "#0a579f", cyan: "#4fd1ff", gold: "#e8c46a", dk: "#07305a", emerald: "#10b981" };

const NAV_SECTIONS = [
  {
    label: "OVERVIEW",
    items: [
      { icon: Home,            label: "Home",                  href: "/client" },
      { icon: LayoutDashboard, label: "Workforce Reports",     href: "/client/reports" },
      { icon: Building2,       label: "Partnership Profile",   href: "/client/profile" },
      { icon: Bell,            label: "Notifications",         href: "/client/notifications" },
    ],
  },
  {
    label: "VIRTUAL GCC",
    items: [
      { icon: Users,          label: "My Team",            href: "/client/team" },
      { icon: UserPlus,       label: "Talent Sourcing",    href: "/client/talent-requests" },
      { icon: ClipboardCheck, label: "Approvals",          href: "/client/approvals" },
      { icon: Wallet,         label: "Salary Roster",      href: "/client/salaries" },
      { icon: Award,          label: "Promotions",         href: "/client/promotions" },
      { icon: Star,           label: "Ratings",            href: "/client/ratings" },
    ],
  },
  {
    label: "PARTNERSHIP",
    items: [
      { icon: Briefcase,     label: "Services Active",      href: "/client/services" },
      { icon: GraduationCap, label: "Development & L&D",    href: "/client/development" },
      { icon: ShieldCheck,   label: "GCC Compliance",        href: "/client/compliance" },
      { icon: FileText,      label: "Contracts & SOWs",     href: "/client/contracts" },
      { icon: Receipt,       label: "Billing & Invoices",   href: "/client/billing" },
      { icon: CreditCard,    label: "Payment Method",       href: "/client/payment-method" },
      { icon: Handshake,     label: "Referral Program",     href: "/client/referral" },
      { icon: Leaf,          label: "CSR · Education",      href: "/client/csr/education" },
      { icon: Leaf,          label: "CSR · Donations",      href: "/client/csr/donations" },
    ],
  },
  {
    label: "INSIGHTS",
    items: [
      { icon: BarChart3,  label: "Performance Reports", href: "/client/reports" },
      { icon: TrendingUp, label: "Growth & Trends",     href: "/client/growth" },
      { icon: ListChecks, label: "Action Items",        href: "/client/approvals" },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      { icon: LifeBuoy,  label: "Partner Success",   href: "/client/support" },
      { icon: Mail,      label: "Contact PSM",        href: "/client/support" },
      { icon: Megaphone, label: "Announcements",      href: "/client/notifications" },
      { icon: Scale,     label: "Legal & Privacy",    href: "/client/legal" },
      { icon: Settings,  label: "Settings",           href: "/client/settings" },
    ],
  },
];

interface ClientNavDrawerProps { open: boolean; onClose: () => void; }

export default function ClientNavDrawer({ open, onClose }: ClientNavDrawerProps) {
  const [location] = useLocation();
  const [, navigate] = useWouterLocation();
  const { session, signOut } = useAuth();

  const initials = session?.initials ?? "P";
  const name     = session?.name ?? "Partner";
  const role     = session?.designation ?? "";

  const handleSignOut = () => {
    onClose();
    signOut();
    navigate("/login");
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />
      )}
      <div
        className="fixed top-0 left-0 h-full w-72 text-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out"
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
              style={{ background: `linear-gradient(135deg, ${B.emerald}, ${B.primary})` }}
            >R</div>
            <div className="leading-tight">
              <div>
                <span className="font-bold text-[14px] tracking-tight">RUDLYN</span>
                <span className="font-black text-[14px] ml-1" style={{ color: B.emerald }}>NEXUS</span>
              </div>
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/55">
                Partner Hub · Virtual GCC
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors text-white/60 hover:text-white"
            aria-label="Close menu"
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
                        ? { backgroundColor: "rgba(255,255,255,0.15)", borderLeft: `3px solid ${B.emerald}` }
                        : { borderLeft: "3px solid transparent" }
                      }
                    >
                      <item.icon
                        className="w-4 h-4 shrink-0 transition-colors"
                        style={{ color: active ? B.emerald : "rgba(255,255,255,0.55)" }}
                      />
                      <span
                        className="text-[13px] font-medium transition-colors"
                        style={{ color: active ? "white" : "rgba(255,255,255,0.65)" }}
                      >
                        {item.label}
                      </span>
                      {active && <ChevronRight className="w-3 h-3 ml-auto" style={{ color: B.emerald }} />}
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
              style={{ background: `linear-gradient(135deg, ${B.emerald} 0%, ${B.primary} 100%)` }}
            >{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">{name}</p>
              <p className="text-[10px] text-white/40 truncate">{role}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/client/settings">
              <button onClick={onClose} className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-white py-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <Settings className="w-3.5 h-3.5" /> Settings
              </button>
            </Link>
            <button onClick={handleSignOut} className="w-full flex-1 flex items-center justify-center gap-1.5 text-[11px] text-white/60 hover:text-rose-400 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
