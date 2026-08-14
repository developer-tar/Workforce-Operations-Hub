import { FormEvent, useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth, landingPathFor } from "@/lib/auth";
import { DEMO_ACCOUNTS, ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";
import { Mail, Lock, ArrowRight, Sparkles, AlertCircle, ChevronRight, User, Building2, KeyRound } from "lucide-react";
import loginHero from "@assets/stock_images/rn_login_culture.png";

const NAVY_DK = "#061a3c";
const NAVY = "#0a579f";
const CYAN = "#22d3ee";
const GOLD = "#f4b740";
const MAGENTA = "#e11d74";
const EMERALD = "#10b981";
const VIOLET = "#7c3aed";

type DemoTab = "employees" | "clients" | "admins";

const TAB_META: Record<DemoTab, { label: string; sub: string; icon: typeof User; accent: string }> = {
  employees: { label: "Employee", sub: "Rudlyn team",       icon: User,     accent: CYAN },
  clients:   { label: "Client",   sub: "Brand workspace",   icon: Building2, accent: EMERALD },
  admins:    { label: "Admin",    sub: "Operations & ops",  icon: KeyRound,  accent: VIOLET },
};

export default function Login() {
  const { signIn } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoTab, setDemoTab] = useState<DemoTab>("employees");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (!result.ok) { setError(result.error); return; }
    navigate(landingPathFor(result.session));
  };

  const fillDemo = (e: string) => { setEmail(e); setPassword(DEMO_ACCOUNTS.password); setError(null); };

  return (
    <div className="min-h-screen w-full flex bg-slate-950 text-white">
      {/* ── animations (inline keyframes) ──────────────────────────────────── */}
      <style>{`
        @keyframes rn-float-a { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-40px) scale(1.08); } }
        @keyframes rn-float-b { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-40px,30px) scale(1.1); } }
        @keyframes rn-float-c { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(20px,20px) scale(1.05); } }
        @keyframes rn-shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes rn-shine { 0% { transform: translateX(-110%) skewX(-18deg); } 100% { transform: translateX(220%) skewX(-18deg); } }
        @keyframes rn-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes rn-rise-in { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes rn-pulse-dot { 0%,100% { opacity:.35; transform:scale(1); } 50% { opacity:1; transform:scale(1.3); } }
        @keyframes rn-grid-drift { 0% { background-position: 0 0; } 100% { background-position: 44px 44px; } }
        .rn-shimmer-text {
          background: linear-gradient(90deg, #f4b740 0%, #22d3ee 25%, #ffffff 45%, #e11d74 65%, #f4b740 90%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: rn-shimmer 7s linear infinite;
        }
        .rn-shine-overlay::after {
          content:""; position:absolute; inset:0; pointer-events:none;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
          width: 30%; transform: translateX(-110%) skewX(-18deg);
          animation: rn-shine 5.5s ease-in-out infinite;
        }
        .rn-rise-1 { animation: rn-rise-in .9s ease-out .05s both; }
        .rn-rise-2 { animation: rn-rise-in .9s ease-out .25s both; }
        .rn-rise-3 { animation: rn-rise-in .9s ease-out .45s both; }
        .rn-rise-4 { animation: rn-rise-in .9s ease-out .65s both; }
      `}</style>

      {/* ── LEFT — brand stage ─────────────────────────────────────────────── */}
      <div
        className="hidden lg:flex flex-col w-[44%] xl:w-[48%] relative overflow-hidden p-10 xl:p-14"
        style={{ background: `radial-gradient(circle at 18% 8%, ${NAVY} 0%, ${NAVY_DK} 55%, #020617 100%)` }}
      >
        {/* photo backdrop — Indian + global working culture, washed for text legibility */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${loginHero})`, opacity: 0.55 }}
          aria-hidden
        />
        {/* horizontal wash: keep the text column dark, let the photo breathe on the right */}
        <div className="absolute inset-0"
          style={{ background: `linear-gradient(90deg, ${NAVY_DK} 0%, rgba(6,26,60,0.88) 35%, rgba(10,87,159,0.45) 70%, rgba(2,6,23,0.55) 100%)` }} />
        {/* bottom scrim so the partner/footer row stays crisp on the photo */}
        <div className="absolute inset-x-0 bottom-0 h-44"
          style={{ background: `linear-gradient(180deg, transparent 0%, rgba(2,6,23,0.8) 100%)` }} aria-hidden />

        {/* signature top accent */}
        <div className="absolute top-0 left-0 right-0 h-[3px] z-10"
          style={{ background: `linear-gradient(90deg, transparent 5%, ${GOLD} 25%, ${CYAN} 55%, ${MAGENTA} 85%, transparent 98%)` }} />

        {/* ambient glows — animated */}
        <div className="absolute -top-40 -right-32 w-[460px] h-[460px] rounded-full opacity-25 blur-3xl"
          style={{ background: `radial-gradient(circle, ${CYAN}, transparent 70%)`, animation: "rn-float-a 14s ease-in-out infinite" }} />
        <div className="absolute -bottom-44 -left-32 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl"
          style={{ background: `radial-gradient(circle, ${MAGENTA}, transparent 70%)`, animation: "rn-float-b 18s ease-in-out infinite" }} />
        <div className="absolute top-1/3 left-1/2 w-[380px] h-[380px] rounded-full opacity-15 blur-3xl"
          style={{ background: `radial-gradient(circle, ${GOLD}, transparent 70%)`, animation: "rn-float-c 22s ease-in-out infinite" }} />

        {/* faint grid texture — slowly drifting */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse at center, black 35%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 35%, transparent 75%)",
            animation: "rn-grid-drift 18s linear infinite",
          }} />

        {/* brand mark */}
        <div className="relative flex items-center gap-3 z-10">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-[18px] shadow-lg ring-1 ring-white/10"
            style={{ background: `linear-gradient(135deg, ${CYAN} 0%, ${NAVY} 50%, ${MAGENTA} 100%)` }}>R</div>
          <div className="leading-tight">
            <div>
              <span className="font-bold text-[18px] tracking-tight">RUDLYN</span>
              <span className="font-black text-[18px] ml-1.5" style={{ color: CYAN }}>NEXUS</span>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-[0.22em]">
              <span style={{ color: GOLD }}>Powering Brands.</span>
              <span className="text-white/55"> Empowering People.</span>
            </div>
          </div>
        </div>

        {/* hero — motto led, motion rich */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-xl">
          {/* eyebrow */}
          <div className="rn-rise-1 flex items-center gap-3 mb-6">
            <span className="h-[1px] w-10" style={{ background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.24em]" style={{ color: GOLD }}>
              Our promise
            </span>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 rounded-full" style={{ backgroundColor: CYAN, animation: "rn-pulse-dot 2.4s ease-in-out infinite" }} />
            </span>
          </div>

          {/* headline — motto, animated shimmer */}
          <h1 className="rn-rise-2 text-[54px] xl:text-[72px] font-black leading-[0.98] tracking-[-0.025em]">
            <span className="rn-shimmer-text">Rise</span>{" "}
            <span className="text-white/95">Without</span>{" "}
            <span className="rn-shimmer-text">Limits.</span>
          </h1>

          <div className="rn-rise-2 mt-6 h-[2px] w-20 relative overflow-hidden rounded-full"
            style={{ background: `linear-gradient(90deg, ${CYAN}, ${GOLD}, ${MAGENTA})` }}>
            <span className="absolute inset-0" style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
              animation: "rn-shine 3.5s ease-in-out infinite",
            }} />
          </div>

          <p className="rn-rise-3 mt-7 text-[17px] xl:text-[19px] text-white/85 max-w-lg leading-[1.5] font-light">
            We grow when our people grow, when our clients grow, when the
            <span className="font-semibold" style={{ color: CYAN }}> technology </span>
            we craft advances every career forward.
          </p>
          <p className="rn-rise-3 mt-3 text-[13.5px] xl:text-[14px] text-white/55 max-w-lg leading-[1.6]">
            One team. One ambition. Building the people platform that lifts every employee,
            every client team and every career it serves.
          </p>

          {/* live counters — gentle motion */}
          <div className="rn-rise-4 mt-10 flex items-center gap-8 max-w-lg">
            {[
              { k: "Global",     v: "Talent network" },
              { k: "People-first", v: "Built-in DNA" },
              { k: "Together",   v: "How we win" },
            ].map((m, i) => (
              <div key={m.k} className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="block h-1.5 w-1.5 rounded-full" style={{
                    backgroundColor: [CYAN, GOLD, MAGENTA][i],
                    animation: `rn-pulse-dot ${2.4 + i * 0.4}s ease-in-out infinite`,
                  }} />
                  <span className="text-[14px] font-black tracking-tight text-white">{m.k}</span>
                </div>
                <div className="text-[10.5px] text-white/45 mt-1 uppercase tracking-[0.14em] font-semibold">{m.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform capability ticker — continuous scroll */}
        <div className="relative z-10 mt-8 -mx-10 xl:-mx-14 overflow-hidden border-y border-white/10 bg-white/[0.02]">
          <div className="absolute inset-y-0 left-0 w-16 z-10 pointer-events-none"
            style={{ background: `linear-gradient(90deg, ${NAVY_DK}, transparent)` }} />
          <div className="absolute inset-y-0 right-0 w-16 z-10 pointer-events-none"
            style={{ background: `linear-gradient(270deg, #020617, transparent)` }} />
          <div className="flex whitespace-nowrap py-2.5" style={{ animation: "rn-marquee 38s linear infinite", width: "max-content" }}>
            {[...Array(2)].map((_, dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8 text-[10.5px] font-bold uppercase tracking-[0.24em] text-white/40">
                {[
                  "Payroll", "Leave Management", "Onboarding", "Performance Reviews",
                  "Learning & Development", "Compliance", "Reimbursements", "Benefits",
                  "Recognition", "HR Services", "Certifications", "Workforce Analytics",
                  "Helpdesk", "Talent Requests", "Exit Management",
                ].map(t => (
                  <span key={`${dup}-${t}`} className="flex items-center gap-8">
                    {t}
                    <span style={{ color: GOLD + "55" }}>◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* bottom signature */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[10.5px] text-white/40">
          <span className="font-semibold tracking-wide">© {new Date().getFullYear()} Rudlyn Technology Pvt. Ltd.</span>
          <span className="font-bold uppercase tracking-[0.18em]">Hyderabad · India</span>
        </div>
      </div>

      {/* ── RIGHT — login form ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col bg-white text-slate-900 relative">
        <div className="absolute top-0 left-0 right-0 h-[3px] lg:hidden"
          style={{ background: `linear-gradient(90deg, transparent 5%, ${GOLD} 25%, ${CYAN} 55%, ${MAGENTA} 85%, transparent 98%)` }} />
        <div className="lg:hidden flex items-center gap-3 px-6 pt-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[16px] text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${CYAN}, ${NAVY}, ${MAGENTA})` }}>R</div>
          <div>
            <div><span className="font-bold text-[16px]">RUDLYN</span><span className="font-black text-[16px] ml-1" style={{ color: NAVY }}>NEXUS</span></div>
            <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-slate-500">Workforce OS</div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-10 lg:py-12">
          <div className="w-full max-w-md">
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-[13.5px] text-slate-500 mt-1.5">
              Sign in and we'll take you straight to your workspace.
            </p>

            {/* Form */}
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Official email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@rudlyn.com or you@yourcompany.com"
                    className="w-full pl-10 pr-4 py-3 text-[13.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                    autoComplete="email" required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500">Password</label>
                  <span className="text-[11px] font-semibold text-slate-400">SSO coming soon</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password" value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-[13.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                    autoComplete="current-password" required
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border" style={{ borderColor: "#fecaca", backgroundColor: "#fef2f2" }}>
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                  <span className="text-[12.5px] text-rose-700 font-medium">{error}</span>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 text-[13.5px] font-bold py-3 rounded-xl text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY}, ${CYAN})` }}>
                {loading ? "Signing you in…" : <>Sign in <ArrowRight className="w-4 h-4" /></>}
              </button>

              <div className="flex items-center justify-between text-[12px]">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded border-slate-300" />
                  Keep me signed in for 7 days
                </label>
                <Link href="/forgot-password" className="font-semibold text-slate-500 hover:text-slate-700 transition-colors">Forgot password?</Link>
              </div>
            </form>

            {/* Demo accounts */}
            <div className="mt-7 p-4 rounded-2xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ backgroundColor: GOLD + "22" }}>
                  <Sparkles className="w-3 h-3" style={{ color: "#92400e" }} />
                </div>
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-slate-700">
                  Demo accounts · password <code className="font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">{DEMO_ACCOUNTS.password}</code>
                </div>
              </div>

              {/* Tab selector */}
              <div className="grid grid-cols-3 gap-1.5 mb-3 p-1 rounded-xl bg-white border border-slate-200">
                {(Object.keys(TAB_META) as DemoTab[]).map(t => {
                  const meta = TAB_META[t];
                  const active = demoTab === t;
                  const Icon = meta.icon;
                  return (
                    <button key={t} type="button" onClick={() => setDemoTab(t)}
                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        active ? "text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                      }`}
                      style={active ? { background: `linear-gradient(135deg, ${NAVY}, ${meta.accent})` } : undefined}>
                      <Icon className="w-3 h-3" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                {DEMO_ACCOUNTS[demoTab].map(a => (
                  <button key={a.email} type="button" onClick={() => fillDemo(a.email)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-400 transition-colors text-left">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${NAVY}, ${TAB_META[demoTab].accent})` }}>
                      {a.name.split(" ").map(p => p[0]).join("").slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-bold text-slate-900 truncate flex items-center gap-2">
                        {a.name}
                        {"adminRole" in a && a.adminRole && (
                          <span className="text-[9.5px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide"
                            style={{ background: VIOLET + "18", color: VIOLET }}>
                            {ADMIN_ROLE_LABELS[a.adminRole]}
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] text-slate-500 truncate">{a.org}</div>
                    </div>
                    <div className="text-right hidden sm:block">
                      <div className="text-[10.5px] font-mono text-slate-500 truncate max-w-[160px]">{a.email}</div>
                      <div className="text-[9.5px] text-slate-400">{a.designation}</div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
