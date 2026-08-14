import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Sparkles, Quote } from "lucide-react";
import { getPromise, TONE_BG, TONE_TEXT, type PromiseDef } from "@/lib/promiseData";

function NotFoundCard({ backHref }: { backHref: string }) {
  return (
    <div className="min-h-full bg-[#F4F6FA] p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
        <h2 className="text-[20px] font-black text-slate-900">Promise not found</h2>
        <p className="mt-2 text-[13px] text-slate-500">The page you were looking for is no longer available.</p>
        <Link href={backHref}>
          <span className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-bold text-white shadow-md cursor-pointer"
            style={{ background: "linear-gradient(135deg, #0a579f, #22d3ee)" }}>
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </span>
        </Link>
      </div>
    </div>
  );
}

function Page({ def, backHref }: { def: PromiseDef; backHref: string }) {
  return (
    <div className="bg-[#F4F6FA] min-h-full pb-16">
      <style>{`
        @keyframes pp-fade-up { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes pp-orb { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(18px,-22px) scale(1.08); } }
        @keyframes pp-pulse-soft { 0%,100% { opacity: .55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.18); } }
        .pp-up-1 { animation: pp-fade-up .7s ease-out .05s both; }
        .pp-up-2 { animation: pp-fade-up .7s ease-out .15s both; }
        .pp-up-3 { animation: pp-fade-up .7s ease-out .25s both; }
        .pp-up-4 { animation: pp-fade-up .7s ease-out .35s both; }
      `}</style>

      {/* Breadcrumb */}
      <div className="px-6 md:px-8 pt-6 max-w-[1200px] mx-auto">
        <Link href={backHref}>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to workspace
          </span>
        </Link>
      </div>

      {/* HERO */}
      <div className="px-6 md:px-8 pt-4 max-w-[1200px] mx-auto">
        <div className="pp-up-1 relative rounded-2xl overflow-hidden border border-slate-900/10 shadow-xl text-white"
          style={{ background: "linear-gradient(135deg, #061a3c 0%, #0a579f 55%, #1e1b4b 100%)" }}>
          <div className="absolute inset-0 opacity-90 mix-blend-soft-light" style={{ background: TONE_BG[def.tone] }} aria-hidden />
          <div className="absolute inset-0" aria-hidden
            style={{ background: "linear-gradient(135deg, rgba(6,26,60,0.65) 0%, rgba(6,26,60,0.40) 60%, rgba(6,26,60,0.75) 100%)" }} />
          {/* drifting orbs */}
          <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full opacity-40 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #22d3ee, transparent 70%)", animation: "pp-orb 14s ease-in-out infinite" }} />
          <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full opacity-30 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #f4b740, transparent 70%)", animation: "pp-orb 18s ease-in-out infinite reverse" }} />
          {/* grid */}
          <div className="absolute inset-0 opacity-[0.08] pointer-events-none" aria-hidden
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at 70% 40%, black 30%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at 70% 40%, black 30%, transparent 75%)",
            }} />

          <div className="relative p-8 md:p-12 lg:p-14">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 rounded-full bg-[#22d3ee]" style={{ animation: "pp-pulse-soft 2.2s ease-in-out infinite" }} />
              </span>
              <span className="text-[10.5px] font-black uppercase tracking-[0.22em] text-white/90">{def.eyebrow}</span>
            </div>
            <h1 className="text-[28px] md:text-[40px] lg:text-[44px] font-black leading-[1.1] tracking-tight max-w-3xl drop-shadow-[0_2px_18px_rgba(6,26,60,0.6)]">
              {def.title}
            </h1>
            <p className="mt-4 text-[14px] md:text-[16px] text-white/85 max-w-3xl leading-relaxed">{def.subtitle}</p>
            <div className="mt-6 inline-flex items-center gap-2">
              <span className="h-px w-10" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740)" }} />
              <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/70">{def.metaLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* INTRO + sections */}
      <div className="px-6 md:px-8 pt-10 max-w-[1200px] mx-auto">
        <div className="pp-up-2 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 lg:gap-12">
          {/* Side note */}
          <aside className="lg:sticky lg:top-6 self-start">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <div className="text-[10px] font-black uppercase tracking-[0.22em] mb-2" style={{ color: TONE_TEXT[def.tone] }}>What this means</div>
              <p className="text-[12.5px] text-slate-600 leading-relaxed">
                A short, written promise — held to in every review, every conversation, every renewal.
              </p>
              <div className="mt-4 h-px w-full" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740, #e11d74)" }} />
              <div className="mt-4 inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-500">
                <Sparkles className="w-3.5 h-3.5" style={{ color: TONE_TEXT[def.tone] }} />
                Rudlyn · Hyderabad
              </div>
            </div>
          </aside>

          {/* Main column */}
          <div>
            <p className="text-[15px] md:text-[16px] text-slate-700 leading-relaxed max-w-3xl">{def.intro}</p>

            <div className="mt-8 space-y-4">
              {def.sections.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={s.title} className="pp-up-3 group rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden"
                    style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
                    <div className="absolute" />
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr]">
                      <div className="relative p-5 md:p-6 flex md:flex-col items-center md:items-start gap-3 md:gap-4 text-white overflow-hidden"
                        style={{ background: TONE_BG[def.tone] }}>
                        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/15 blur-xl pointer-events-none" />
                        <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="text-[11px] font-black uppercase tracking-[0.16em] opacity-90">0{i + 1}</div>
                      </div>
                      <div className="p-5 md:p-6">
                        <h3 className="text-[18px] md:text-[20px] font-black tracking-tight text-slate-900">{s.title}</h3>
                        <p className="mt-1.5 text-[13.5px] text-slate-600 leading-relaxed">{s.body}</p>
                        {s.bullets && s.bullets.length > 0 && (
                          <ul className="mt-3 space-y-1.5">
                            {s.bullets.map(b => (
                              <li key={b} className="flex items-start gap-2 text-[12.5px] text-slate-700">
                                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: TONE_TEXT[def.tone] }} />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Signed by */}
            <div className="pp-up-4 mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 p-6 md:p-7">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
                    style={{ background: TONE_BG[def.tone] }}>
                    <Quote className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10.5px] font-black uppercase tracking-[0.2em]" style={{ color: TONE_TEXT[def.tone] }}>Signed</div>
                    <div className="mt-0.5 text-[15px] font-black tracking-tight text-slate-900">{def.signedBy.name}</div>
                    <div className="text-[11.5px] font-semibold text-slate-500 uppercase tracking-wider">{def.signedBy.role}</div>
                  </div>
                </div>
                <div className="flex items-center md:justify-end">
                  <Link href={def.cta.href}>
                    <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-white text-[12px] font-black uppercase tracking-wider shadow-md hover:shadow-lg hover:scale-[1.03] transition-all cursor-pointer"
                      style={{ background: TONE_BG[def.tone] }}>
                      {def.cta.label} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-6 text-[11px] text-slate-400">
              © {new Date().getFullYear()} Rudlyn Technology Pvt. Ltd. · Hyderabad · India
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmployeePromise() {
  const params = useParams<{ slug: string }>();
  const def = getPromise("employee", params.slug);
  if (!def) return <NotFoundCard backHref="/dashboard" />;
  return <Page def={def} backHref="/dashboard" />;
}

export function ClientPromise() {
  const params = useParams<{ slug: string }>();
  const def = getPromise("client", params.slug);
  if (!def) return <NotFoundCard backHref="/client" />;
  return <Page def={def} backHref="/client" />;
}
