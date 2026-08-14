import { useEffect, useRef, useState, FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "wouter";
import { Search, Bell, ChevronDown, Building2, FileText, Receipt, LogOut, Settings, ClipboardCheck, Plus, Menu, Scale } from "lucide-react";
import { useAuth } from "@/lib/auth";
import ClientNavDrawer from "./ClientNavDrawer";

const NAVY_DK = "#061a3c";
const NAVY = "#0a579f";
const EMERALD = "#10b981";
const GOLD = "#f4b740";
const MAGENTA = "#e11d74";

export default function ClientTopNav() {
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

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/client/search?q=${encodeURIComponent(q)}` : "/client/search");
  };

  const handleSignOut = () => {
    setProfileOpen(false);
    navigate("/sign-out");
  };

  const initials = session?.initials ?? "P";
  const name = session?.name ?? "Partner";
  const org = session?.org ?? "";

  return (
    <header
      className="h-[56px] text-white flex items-center gap-4 px-5 flex-shrink-0 z-30 relative border-b border-white/10 shadow-lg"
      style={{ background: `linear-gradient(95deg, ${NAVY_DK} 0%, ${NAVY} 55%, #0b6b5e 100%)` }}
    >
      {/* Premium accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent 5%, ${GOLD} 25%, ${EMERALD} 55%, ${MAGENTA} 85%, transparent 98%)` }} />

      {/* Hamburger menu */}
      <button
        onClick={() => setDrawerOpen(true)}
        className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/85 hover:text-white shrink-0"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <ClientNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Logo */}
      <Link href="/client">
        <div className="flex items-center gap-2.5 cursor-pointer select-none shrink-0 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[14px] shadow-lg group-hover:scale-105 transition-transform"
            style={{ background: `linear-gradient(135deg, ${EMERALD}, ${NAVY}, ${MAGENTA})` }}>R</div>
          <div className="leading-tight">
            <div>
              <span className="font-bold text-[15px] tracking-tight">RUDLYN</span>
              <span className="font-black text-[15px] ml-1" style={{ color: EMERALD }}>NEXUS</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] ml-2 px-1.5 py-0.5 rounded-md hidden lg:inline-block"
                style={{ backgroundColor: GOLD + "22", color: GOLD }}>Partner Hub</span>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/55 hidden md:block">
              Virtual GCC · {org.split(" · ")[0] || "Your Brand"} · India
            </div>
          </div>
        </div>
      </Link>

      {/* Search */}
      <form onSubmit={submitSearch} className="flex-1 max-w-xl mx-auto">
        <div className="flex items-center bg-white/10 border border-white/15 rounded-xl overflow-hidden transition-all focus-within:border-white/40 focus-within:bg-white/15 backdrop-blur-sm">
          <input
            type="search" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search team, invoices, contracts, services, reports…"
            className="flex-1 bg-transparent text-white text-[13px] px-3.5 py-[10px] focus:outline-none placeholder:text-white/45"
          />
          <button type="submit" className="px-3.5 py-[10px] flex items-center justify-center transition-colors hover:opacity-90"
            style={{ background: `linear-gradient(135deg, ${EMERALD}33, ${MAGENTA}33)` }}>
            <Search className="w-3.5 h-3.5" style={{ color: EMERALD }} />
          </button>
        </div>
      </form>

      {/* Right cluster */}
      <div className="flex items-center gap-1 shrink-0">
        <Link href="/client/approvals">
          <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Pending approvals">
            <ClipboardCheck className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: GOLD }} />
          </button>
        </Link>
        <Link href="/client/billing">
          <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Billing & invoices">
            <Receipt className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: EMERALD }} />
          </button>
        </Link>
        <Link href="/client/notifications">
          <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/80 hover:text-white relative" title="Notifications">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: MAGENTA }} />
          </button>
        </Link>
        <Link href="/client/talent-requests">
          <button className="p-1.5 ml-1 rounded-lg transition-all hover:scale-105 shadow-md" title="Raise a new role"
            style={{ background: `linear-gradient(135deg, ${EMERALD}, ${NAVY})` }}>
            <Plus className="w-3.5 h-3.5 text-white" />
          </button>
        </Link>

        {/* Profile menu */}
        <div className="relative ml-1" ref={ref}>
          <button onClick={() => setProfileOpen(o => !o)}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/15 px-2 py-1 rounded-lg transition-colors">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${EMERALD}, ${NAVY}, ${MAGENTA})` }}>{initials}</div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-[12px] text-white/90 font-semibold">{name}</div>
              <div className="text-[9.5px] text-white/55 truncate max-w-[140px]">{session?.designation}</div>
            </div>
            <ChevronDown className={`w-3 h-3 text-white/50 hidden sm:block transition-transform ${profileOpen ? "rotate-180" : ""}`} />
          </button>

          {profileOpen && createPortal(
            <div ref={dropRef} className="fixed right-4 top-[60px] w-72 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 bg-white z-[9999]">
              <div className="p-4 border-b border-slate-100" style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY})` }}>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold text-white shadow-md shrink-0"
                    style={{ background: `linear-gradient(135deg, ${EMERALD}, ${MAGENTA})` }}>{initials}</div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white truncate">{name}</p>
                    <p className="text-[10.5px] text-white/70 truncate">{session?.designation}</p>
                    <p className="text-[10px] text-white/50 truncate">{org}</p>
                  </div>
                </div>
                {session?.clientCode && (
                  <div className="mt-3 flex items-center gap-2 text-[10px] font-mono text-white/60">
                    <Building2 className="w-3 h-3" /> {session.clientCode}
                    <span className="ml-1 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-400">· Virtual GCC</span>
                  </div>
                )}
              </div>
              {[
                { icon: Building2, label: "Partnership Profile",  href: "/client/profile",   color: NAVY },
                { icon: FileText,  label: "Contracts & SOWs",     href: "/client/contracts",  color: "#7c3aed" },
                { icon: Receipt,   label: "Billing & Invoices",   href: "/client/billing",    color: EMERALD },
                { icon: Scale,     label: "Legal & Privacy",      href: "/client/legal",      color: "#64748b" },
                { icon: Settings,  label: "Workspace Settings",   href: "/client/settings",   color: "#475569" },
              ].map(item => (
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
            </div>,
            document.body
          )}
        </div>
      </div>
    </header>
  );
}
