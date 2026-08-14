import { Link, useLocation } from "wouter";
import { useState } from "react";
import { AlertTriangle, Home, Search, ArrowRight, LayoutDashboard, Briefcase, Calendar, FileText, Users, BookOpen, MessageSquare, Sparkles, Building2, Receipt, ClipboardCheck, Megaphone, UserPlus, IndianRupee, BarChart3 } from "lucide-react";
import { B } from "@/components/ui/PageBanner";
import { useAuth } from "@/lib/auth";

type PortalRole = "employee" | "client" | "admin";
type Suggestion = { icon: typeof Home; label: string; href: string; tint: string; sub: string };
type Quick = { label: string; href: string };

const EMPLOYEE_SUGGESTIONS: Suggestion[] = [
  { icon: Home,            label: "App Center",        href: "/",              tint: B.primary, sub: "All your apps & quick actions" },
  { icon: LayoutDashboard, label: "Dashboard",          href: "/dashboard",     tint: B.cyan,    sub: "Today's snapshot & meetings" },
  { icon: Calendar,        label: "Approvals",          href: "/approvals",     tint: B.gold,    sub: "Pending workflow decisions" },
  { icon: FileText,        label: "Documents",          href: "/documents",     tint: B.violet,  sub: "Letters, slips & policies" },
  { icon: Briefcase,       label: "Internal Jobs",      href: "/jobs",          tint: B.emerald, sub: "Open roles across Rudlyn" },
  { icon: BookOpen,        label: "Learning Hub",       href: "/learning",      tint: B.magenta, sub: "Courses, paths & credits" },
  { icon: Users,           label: "Org Chart",          href: "/org-chart",     tint: B.coral,   sub: "Find anyone, instantly" },
  { icon: Sparkles,        label: "Nexus AI",           href: "/ai-workspace",  tint: B.violet,  sub: "Ask anything · powered by AI" },
];

const EMPLOYEE_POPULAR: Quick[] = [
  { label: "Apply Leave",    href: "/leave" },
  { label: "Raise a Ticket", href: "/helpdesk/new" },
  { label: "View Payslips",  href: "/payslips" },
  { label: "My Profile",     href: "/profile" },
  { label: "Announcements",  href: "/announcements" },
  { label: "Performance",    href: "/performance" },
  { label: "Wellness",       href: "/wellness" },
  { label: "Notifications",  href: "/notifications" },
];

const CLIENT_SUGGESTIONS: Suggestion[] = [
  { icon: Home,      label: "Client Home",        href: "/client",                 tint: B.primary, sub: "Your engagement overview" },
  { icon: Users,     label: "My Team",             href: "/client/team",            tint: B.cyan,    sub: "Your dedicated Rudlyn talent" },
  { icon: Receipt,   label: "Billing & Invoices",  href: "/client/billing",         tint: B.gold,    sub: "Statements & payment history" },
  { icon: ClipboardCheck, label: "Approvals",       href: "/client/approvals",       tint: B.violet,  sub: "Pending workflow decisions" },
  { icon: Megaphone, label: "Talent Sourcing",     href: "/client/talent-requests", tint: B.emerald, sub: "Raise new talent requests" },
];

const CLIENT_POPULAR: Quick[] = [
  { label: "My Team",             href: "/client/team" },
  { label: "Billing & Invoices",  href: "/client/billing" },
  { label: "Approvals",           href: "/client/approvals" },
  { label: "Talent Sourcing",     href: "/client/talent-requests" },
];

const ADMIN_SUGGESTIONS: Suggestion[] = [
  { icon: Home,        label: "Admin Home",     href: "/admin",           tint: B.primary, sub: "Console overview & activity" },
  { icon: Users,       label: "Employees",       href: "/admin/employees", tint: B.cyan,    sub: "Workforce directory & records" },
  { icon: IndianRupee, label: "Payroll Runs",    href: "/admin/payroll",   tint: B.gold,    sub: "Run & review payroll cycles" },
  { icon: BarChart3,   label: "Reports",         href: "/admin/reports",   tint: B.violet,  sub: "Reports & analytics" },
];

const ADMIN_POPULAR: Quick[] = [
  { label: "Admin Home",   href: "/admin" },
  { label: "Employees",    href: "/admin/employees" },
  { label: "Payroll Runs", href: "/admin/payroll" },
  { label: "Reports",      href: "/admin/reports" },
];

function resolveRole(session: { role?: PortalRole } | null, location: string): PortalRole {
  if (location.startsWith("/client")) return "client";
  if (location.startsWith("/admin")) return "admin";
  if (session?.role === "client" || session?.role === "admin") return session.role;
  return "employee";
}

export default function NotFound() {
  const [location] = useLocation();
  const [q, setQ] = useState("");
  const [, navigate] = useLocation();
  const { session } = useAuth();

  const role = resolveRole(session, location);
  const SUGGESTIONS = role === "client" ? CLIENT_SUGGESTIONS : role === "admin" ? ADMIN_SUGGESTIONS : EMPLOYEE_SUGGESTIONS;
  const POPULAR = role === "client" ? CLIENT_POPULAR : role === "admin" ? ADMIN_POPULAR : EMPLOYEE_POPULAR;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Premium hero */}
      <div className="relative overflow-hidden text-white"
        style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 45%, ${B.violet} 100%)` }}>
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: B.cyan + "55" }} />
          <div className="absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full blur-3xl" style={{ backgroundColor: B.magenta + "44" }} />
          <div className="absolute top-1/3 right-1/4 w-72 h-72 rounded-full blur-3xl" style={{ backgroundColor: B.gold + "30" }} />
        </div>
        <div className="absolute inset-x-0 top-0 h-[3px] flex">
          <div className="flex-1" style={{ backgroundColor: B.gold }} />
          <div className="flex-1" style={{ backgroundColor: B.cyan }} />
          <div className="flex-1" style={{ backgroundColor: B.magenta }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black tracking-[0.2em] uppercase mb-5"
            style={{ backgroundColor: "rgba(255,255,255,0.10)", border: `1px solid ${B.gold}55`, color: B.gold }}>
            <AlertTriangle className="w-3 h-3" /> 404 · Page Not Found
          </div>
          <h1 className="text-[44px] md:text-[56px] font-black leading-[1.05] mb-3 tracking-tight">
            That route isn't on the map.
          </h1>
          <p className="text-[15px] text-white/70 max-w-2xl leading-relaxed mb-2">
            We couldn't find <span className="font-mono px-1.5 py-0.5 rounded bg-white/10 text-white/90 text-[13px]">{location}</span> on Rudlyn Nexus. It may have moved, been retired, or never existed. Use the search below or jump to a popular destination.
          </p>

          {/* Search */}
          <form onSubmit={submit} className="mt-6 max-w-xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/60" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                autoFocus
                placeholder="Search people, campaigns, policies, documents…"
                className="w-full pl-11 pr-4 py-3 rounded-xl text-[14px] text-white placeholder-white/40 backdrop-blur-sm focus:outline-none border border-white/25 focus:border-white/50 transition-colors"
                style={{ backgroundColor: "rgba(255,255,255,0.10)" }}
              />
            </div>
            <button type="submit"
              className="px-5 py-3 rounded-xl text-[13px] font-bold flex items-center gap-1.5 shadow-lg transition-all hover:scale-[1.02]"
              style={{ background: `linear-gradient(135deg, ${B.gold}, ${B.coral})`, color: "#1a0e00" }}>
              Search <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-[11px] text-white/50 mr-1 self-center">Popular:</span>
            {POPULAR.map(p => (
              <Link key={p.href} href={p.href}>
                <span className="text-[11px] font-semibold px-3 py-1.5 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white/50 hover:bg-white/10 transition-all cursor-pointer">
                  {p.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Suggestion grid */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="w-4 h-4" style={{ color: B.primary }} />
          <h2 className="text-[14px] font-black tracking-widest uppercase" style={{ color: B.primary }}>Where would you like to go?</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUGGESTIONS.map(s => (
            <Link key={s.href} href={s.href}>
              <div className="group bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 transition-all"
                  style={{ background: `linear-gradient(90deg, ${s.tint}, ${s.tint}55)` }} />
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: s.tint + "15" }}>
                  <s.icon className="w-5 h-5" style={{ color: s.tint }} />
                </div>
                <p className="text-[14px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{s.label}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{s.sub}</p>
                <ArrowRight className="w-4 h-4 absolute bottom-4 right-4 text-slate-300 group-hover:text-[#0a579f] group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))}
        </div>

        {/* Help footer */}
        <div className="mt-10 p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{ background: `linear-gradient(135deg, ${B.primary}08, ${B.cyan}08)`, borderColor: B.primary + "20" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: B.primary + "15" }}>
              <MessageSquare className="w-5 h-5" style={{ color: B.primary }} />
            </div>
            <div>
              <p className="text-[14px] font-bold text-slate-800">Still can't find what you need?</p>
              <p className="text-[12px] text-slate-500">Raise a quick ticket — IT, HR, Payroll, Facilities, and more.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={role === "client" ? "/client/support" : role === "admin" ? "/admin/helpdesk" : "/helpdesk/new"}>
              <button className="px-4 py-2 text-[12px] font-bold rounded-xl text-white shadow-md hover:shadow-lg transition-all"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.md})` }}>
                Raise a Ticket
              </button>
            </Link>
            <Link href={role === "client" ? "/client" : role === "admin" ? "/admin" : "/ai-workspace"}>
              <button className="px-4 py-2 text-[12px] font-bold rounded-xl border-2 transition-all hover:bg-white"
                style={{ borderColor: B.primary + "30", color: B.primary }}>
                {role === "employee" ? "Ask Nexus AI" : "Back to Home"}
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
