import { useState, useRef, useEffect, FormEvent } from "react";
import { Search, Bell, ChevronDown, BrainCircuit, ClipboardCheck, Plus, User, Settings, LogOut, FileText, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import NavDrawer from "./NavDrawer";

export default function TopNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <>
      <NavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <header
        className="h-[54px] text-white flex items-center gap-4 px-4 flex-shrink-0 z-30 relative border-b border-white/10 shadow-md"
        style={{ background: "linear-gradient(90deg, #061a3c 0%, #0a579f 60%, #0f3d7e 100%)" }}
      >
        {/* Premium top accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: "linear-gradient(90deg, transparent 5%, #f4b740 25%, #22d3ee 55%, #e11d74 85%, transparent 98%)" }}
        />

        {/* Hamburger */}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col gap-[5px] p-1.5 rounded-lg hover:bg-white/15 transition-colors shrink-0"
          aria-label="Open navigation"
        >
          <span className="block w-[18px] h-[2px] bg-white rounded" />
          <span className="block w-[18px] h-[2px] bg-white rounded" />
          <span className="block w-[18px] h-[2px] bg-white rounded" />
        </button>

        {/* Logo + tagline */}
        <Link href="/">
          <div className="flex items-center gap-2.5 cursor-pointer select-none shrink-0 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[13px] shadow-lg group-hover:scale-105 transition-transform"
              style={{ background: "linear-gradient(135deg, #22d3ee 0%, #0a579f 50%, #e11d74 100%)" }}
            >R</div>
            <div className="leading-tight">
              <div>
                <span className="font-bold text-[15px] tracking-tight">RUDLYN</span>
                <span className="font-black text-[15px] ml-1" style={{ color: "#22d3ee" }}>NEXUS</span>
              </div>
              <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/55 hidden md:block">
                Workforce OS
              </div>
            </div>
          </div>
        </Link>

        {/* Search */}
        <form onSubmit={submitSearch} className="flex-1 max-w-xl mx-auto">
          <div className="flex items-center bg-white/10 border border-white/15 rounded-xl overflow-hidden transition-all focus-within:border-white/40 focus-within:bg-white/15 backdrop-blur-sm">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pages, payslips, policies, documents…"
              className="flex-1 bg-transparent text-white text-[13px] px-3.5 py-[9px] focus:outline-none placeholder:text-white/45"
            />
            <button
              type="submit"
              className="px-3.5 py-[9px] flex items-center justify-center transition-colors hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #22d3ee33, #e11d7433)" }}
            >
              <Search className="w-3.5 h-3.5" style={{ color: "#22d3ee" }} />
            </button>
          </div>
        </form>

        {/* Right icons */}
        <div className="flex items-center gap-1 shrink-0">
          <Link href="/ai-workspace">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors" title="Nexus AI Copilot" style={{ color: "#22d3ee" }}>
              <BrainCircuit className="w-4 h-4" />
            </button>
          </Link>
          <Link href="/approvals">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/75 hover:text-white relative" title="Approvals">
              <ClipboardCheck className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#f4b740" }} />
            </button>
          </Link>
          <Link href="/notifications">
            <button className="p-2 rounded-lg hover:bg-white/15 transition-colors text-white/75 hover:text-white relative" title="Notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#e11d74" }} />
            </button>
          </Link>
          <Link href="/create">
            <button
              className="p-1.5 ml-1 rounded-lg transition-all hover:scale-105 shadow-md"
              title="Quick create"
              style={{ background: "linear-gradient(135deg, #22d3ee, #0a579f)" }}
            >
              <Plus className="w-3.5 h-3.5 text-white" />
            </button>
          </Link>

          {/* Profile menu */}
          <div className="relative ml-1" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(o => !o)}
              className="flex items-center gap-2 cursor-pointer hover:bg-white/15 px-2 py-1 rounded-lg transition-colors"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-md"
                style={{ background: "linear-gradient(135deg, #22d3ee 0%, #0a579f 50%, #e11d74 100%)" }}
              >AS</div>
              <span className="text-[13px] text-white/85 hidden sm:block font-medium">Arjun Patra</span>
              <ChevronDown className={`w-3 h-3 text-white/50 hidden sm:block transition-transform ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 bg-white z-50"
                style={{ animation: "fadeIn 0.15s ease-out" }}
              >
                {/* Profile header */}
                <div className="p-4 border-b border-slate-100" style={{ background: "linear-gradient(135deg, #061a3c, #0a579f)" }}>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold text-white shadow-md shrink-0"
                      style={{ background: "linear-gradient(135deg, #22d3ee, #e11d74)" }}
                    >AP</div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-white truncate">Arjun Patra</p>
                      <p className="text-[10px] text-white/65 truncate">Sr. Marketing Manager · MarTech</p>
                      <p className="text-[9px] font-mono text-white/40 mt-0.5">RUD-2024-0847</p>
                    </div>
                  </div>
                </div>
                {/* Menu items */}
                {[
                  { icon: User,     label: "My Profile",      href: "/profile",       color: "#0a579f" },
                  { icon: FileText, label: "My Documents",    href: "/documents",     color: "#7c3aed" },
                  { icon: Award,    label: "My Achievements", href: "/certifications",color: "#f4b740" },
                  { icon: Settings, label: "Settings",        href: "/settings",      color: "#475569" },
                ].map(item => (
                  <Link key={item.href} href={item.href}>
                    <div
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <item.icon className="w-4 h-4" style={{ color: item.color }} />
                      <span className="text-[12.5px] font-semibold text-slate-700">{item.label}</span>
                    </div>
                  </Link>
                ))}
                <div className="border-t border-slate-100" />
                <Link href="/sign-out">
                  <div
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-rose-50 cursor-pointer transition-colors text-rose-600"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-[12.5px] font-semibold">Sign out</span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
