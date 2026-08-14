import { useEffect, useRef, useState, FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Search, Bell, ChevronDown, Settings, LogOut, Menu, KeyRound, Users, Building2, ShieldAlert } from "lucide-react";
import { useAuth, adminCan, landingPathFor } from "@/lib/auth";
import { ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";
import AdminNavDrawer from "./AdminNavDrawer";

const NAVY_DK = "#1e1b4b";
const NAVY = "#3730a3";
const VIOLET = "#7c3aed";
const GOLD = "#f4b740";
const MAGENTA = "#e11d74";
const PINK = "#ec4899";

export default function AdminTopNav() {
  const { session, signOut } = useAuth();
  const [, navigate] = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (dropRef.current?.contains(e.target as Node)) return;
      if (ref.current && !ref.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const homeHref = session ? landingPathFor(session) : "/admin";

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/admin/search?q=${encodeURIComponent(q)}` : "/admin/search");
  };

  const handleSignOut = () => {
    setProfileOpen(false);
    navigate("/sign-out");
  };

  const initials = session?.initials ?? "A";
  const name = session?.name ?? "Admin";
  const adminRole = session?.adminRole ? ADMIN_ROLE_LABELS[session.adminRole] : "Admin";

  return (
    <header
      className="h-[56px] text-white flex items-center gap-4 px-5 flex-shrink-0 z-30 relative border-b border-white/10 shadow-lg"
      style={{ background: `linear-gradient(95deg, ${NAVY_DK} 0%, ${NAVY} 55%, #5b21b6 100%)` }}
    >
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent 5%, ${GOLD} 25%, ${VIOLET} 55%, ${MAGENTA} 85%, transparent 98%)` }} />

      <button onClick={() => setDrawerOpen(true)}
        className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/85 hover:text-white shrink-0"
        aria-label="Open menu">
        <Menu className="w-5 h-5" />
      </button>

      <AdminNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <Link href={homeHref}>
        <div className="flex items-center gap-2.5 cursor-pointer select-none shrink-0 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[14px] shadow-lg group-hover:scale-105 transition-transform"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY}, ${MAGENTA})` }}>R</div>
          <div className="leading-tight">
            <div>
              <span className="font-bold text-[15px] tracking-tight">RUDLYN</span>
              <span className="font-black text-[15px] ml-1" style={{ color: VIOLET }}>NEXUS</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] ml-2 px-1.5 py-0.5 rounded-md hidden lg:inline-block"
                style={{ backgroundColor: GOLD + "22", color: GOLD }}>Admin Console</span>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/55 hidden md:block">
              Operations · Workforce Governance
            </div>
          </div>
        </div>
      </Link>

      <form onSubmit={submitSearch} className="flex-1 max-w-xl mx-auto">
        <div className="flex items-center bg-white/10 border border-white/15 rounded-xl overflow-hidden focus-within:border-white/40 focus-within:bg-white/15 backdrop-blur-sm">
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search employees, clients, invoices, pages…"
            className="flex-1 bg-transparent text-white text-[13px] px-3.5 py-[10px] focus:outline-none placeholder:text-white/45" />
          <button type="submit" className="px-3.5 py-[10px] flex items-center justify-center hover:opacity-90"
            style={{ background: `linear-gradient(135deg, ${VIOLET}33, ${PINK}33)` }}>
            <Search className="w-3.5 h-3.5" style={{ color: VIOLET }} />
          </button>
        </div>
      </form>

      <div className="flex items-center gap-1 shrink-0">
        {adminCan(session, "employees") && (
          <Link href="/admin/employees">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Employees">
              <Users className="w-4 h-4" />
            </button>
          </Link>
        )}
        {adminCan(session, "clients") && (
          <Link href="/admin/clients">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Clients">
              <Building2 className="w-4 h-4" />
            </button>
          </Link>
        )}
        {adminCan(session, "compliance") && (
          <Link href="/admin/compliance">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Compliance">
              <ShieldAlert className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: GOLD }} />
            </button>
          </Link>
        )}
        {adminCan(session, "dashboard") && (
          <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Notifications">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: MAGENTA }} />
          </button>
        )}

        <div className="relative ml-1" ref={ref}>
          <button onClick={() => setProfileOpen(o => !o)}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/15 px-2 py-1 rounded-lg transition-colors">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY}, ${MAGENTA})` }}>{initials}</div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-[12px] text-white/90 font-semibold">{name}</div>
              <div className="text-[9.5px] flex items-center gap-1">
                <KeyRound className="w-2.5 h-2.5 text-white/55" />
                <span className="text-white/70 font-bold uppercase tracking-wider">{adminRole}</span>
              </div>
            </div>
            <ChevronDown className={`w-3 h-3 text-white/50 hidden sm:block transition-transform ${profileOpen ? "rotate-180" : ""}`} />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 bg-white z-50">
              <div className="p-4 border-b border-slate-100" style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${VIOLET})` }}>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold text-white shadow-md shrink-0"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>{initials}</div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white truncate">{name}</p>
                    <p className="text-[10.5px] text-white/70 truncate">{session?.designation}</p>
                    <p className="text-[10px] text-white/50 truncate font-mono">{session?.empId}</p>
                  </div>
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/10 text-[10px] font-bold uppercase tracking-wider text-white/85">
                  <KeyRound className="w-3 h-3" /> {adminRole}
                </div>
              </div>
              {[
                { icon: Users,    label: "Manage employees", href: "/admin/employees", color: NAVY,      section: "employees" },
                { icon: Building2,label: "Manage clients",   href: "/admin/clients",   color: "#0d9488", section: "clients" },
                { icon: KeyRound, label: "Admin users",      href: "/admin/users",     color: VIOLET,    section: "users" },
                { icon: Settings, label: "Settings",         href: "/admin/settings",  color: "#475569", section: "settings" },
              ].filter(item => adminCan(session, item.section)).map(item => (
                <Link key={item.href} href={item.href}>
                  <div onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors">
                    <item.icon className="w-4 h-4" style={{ color: item.color }} />
                    <span className="text-[12.5px] font-semibold text-slate-700">{item.label}</span>
                  </div>
                </Link>
              ))}
              <div className="border-t border-slate-100" />
              <button onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-rose-50 cursor-pointer transition-colors text-rose-600">
                <LogOut className="w-4 h-4" />
                <span className="text-[12.5px] font-semibold">Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
