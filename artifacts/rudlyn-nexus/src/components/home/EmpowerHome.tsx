import { useEffect, useState, ComponentType, SVGProps } from "react";
import { useLocation, Link } from "wouter";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, ChevronsRight, ArrowUpRight, TrendingUp, Radio, Calendar, Quote } from "lucide-react";
import heroBg from "@assets/image_1778779982822.png";

export type Tile = {
  title: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  href: string;
  subtitle: string;
  desc: string;
  accent?: string;
};

export type Slide = {
  eyebrow?: string;
  title: string;
  subtitle: string;
  partner?: string;
  partnerSub?: string;
  caption?: string;
  bg?: string;          // optional hero photo for the right panel
  href?: string;        // optional CTA destination
  cta?: string;         // optional CTA label e.g. "View my team"
};

export type PulseFacet = {
  value: string;
  delta?: string;
  hint?: string;
};

export type Pulse = {
  label: string;
  value: string;
  delta?: string;
  hint?: string;
  tone?: "cyan" | "gold" | "magenta" | "emerald" | "violet";
  /** Optional rotating facets — when provided, the card cycles through them. */
  values?: PulseFacet[];
  /** Optional destination — when set, the entire card becomes clickable. */
  href?: string;
};

export type NewsKind = "townhall" | "news" | "leadership" | "thought";
export type NewsItem = {
  kind: NewsKind;
  date: string;        // e.g. "12 May 2026"
  title: string;
  snippet: string;
  author?: string;     // speaker / writer name
  authorRole?: string; // e.g. "CEO" / "Head of Engineering"
  href?: string;
  featured?: boolean;
  image?: string;      // optional photo for the featured card
};

export type Campaign = {
  tag: string;          // small pill on top, e.g. "Talent" / "Nation" / "Community"
  title: string;
  pitch: string;
  note?: string;        // small supporting line, e.g. "Open to all Rudlyners"
  cta: string;          // button label e.g. "Refer now"
  href?: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  image?: string;       // optional photo for the banner
  tone?: "cyan" | "gold" | "magenta" | "emerald" | "violet";
};

const ACCENTS = [
  "linear-gradient(135deg, #061a3c 0%, #0a579f 100%)",
  "linear-gradient(135deg, #0a579f 0%, #22d3ee 100%)",
  "linear-gradient(135deg, #061a3c 0%, #1e40af 60%, #10b981 100%)",
  "linear-gradient(135deg, #0a579f 0%, #061a3c 100%)",
  "linear-gradient(135deg, #1e1b4b 0%, #7c3aed 60%, #e11d74 100%)",
  "linear-gradient(135deg, #0a579f 0%, #10b981 100%)",
];

const TONE_BG: Record<NonNullable<Pulse["tone"]>, string> = {
  cyan:    "linear-gradient(135deg, #0a579f 0%, #22d3ee 100%)",
  gold:    "linear-gradient(135deg, #b8860b 0%, #f4b740 100%)",
  magenta: "linear-gradient(135deg, #7c2d52 0%, #e11d74 100%)",
  emerald: "linear-gradient(135deg, #065f46 0%, #10b981 100%)",
  violet:  "linear-gradient(135deg, #312e81 0%, #7c3aed 100%)",
};

const TONE_TEXT: Record<NonNullable<Pulse["tone"]>, string> = {
  cyan:    "#0a579f",
  gold:    "#b8860b",
  magenta: "#be185d",
  emerald: "#047857",
  violet:  "#5b21b6",
};

export default function EmpowerHome({
  appCenterTitle,
  slides,
  tiles,
  initiallyShown = 14,
  pulses,
  news,
  campaigns,
  newsHeading = "Latest from Rudlyn",
  newsKicker = "Town halls · News · What we're thinking",
  campaignsHeading = "Campaigns at Rudlyn",
  campaignsKicker = "Be part of something bigger",
}: {
  appCenterTitle: string;
  slides: Slide[];
  tiles: Tile[];
  initiallyShown?: number;
  pulses?: Pulse[];
  news?: NewsItem[];
  campaigns?: Campaign[];
  newsHeading?: string;
  newsKicker?: string;
  campaignsHeading?: string;
  campaignsKicker?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => setIdx(i => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const visible = showAll ? tiles : tiles.slice(0, initiallyShown);
  const current = slides[Math.min(idx, slides.length - 1)];

  return (
    <div className="bg-[#F4F6FA] min-h-full pb-12">
      {/* ── inline animations ───────────────────────────────────────── */}
      <style>{`
        @keyframes rn-fade-up { 0% { opacity: 0; transform: translateY(16px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes rn-marquee-x { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes rn-pulse-soft { 0%,100% { opacity: .55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.18); } }
        @keyframes rn-orb { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(20px,-22px) scale(1.08); } }
        @keyframes rn-shine-h { 0% { transform: translateX(-120%) skewX(-18deg); } 100% { transform: translateX(220%) skewX(-18deg); } }
        @keyframes rn-rotate-slow { to { transform: rotate(360deg); } }
        @keyframes rn-hero-zoom { 0% { transform: scale(1.08); } 100% { transform: scale(1.0); } }
        @keyframes rn-progress { 0% { width: 0%; } 100% { width: 100%; } }
        @keyframes rn-facet-in { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes rn-tick { 0% { transform: translateY(100%); opacity: 0; } 12% { transform: translateY(0); opacity: 1; } 88% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-100%); opacity: 0; } }
        .rn-up-1 { animation: rn-fade-up .7s ease-out .05s both; }
        .rn-up-2 { animation: rn-fade-up .7s ease-out .15s both; }
        .rn-up-3 { animation: rn-fade-up .7s ease-out .25s both; }
        .rn-up-4 { animation: rn-fade-up .7s ease-out .35s both; }
        .rn-up-5 { animation: rn-fade-up .7s ease-out .45s both; }
        .rn-shine::after {
          content:""; position:absolute; inset:0; pointer-events:none;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent);
          width: 35%; transform: translateX(-120%) skewX(-18deg);
          animation: rn-shine-h 6s ease-in-out infinite;
        }
      `}</style>

      {/* ── Hero Carousel — full-bleed premium image ─────────────────── */}
      <div className="px-6 md:px-8 pt-6">
        <div className="rn-up-1 relative max-w-[1400px] mx-auto rounded-2xl shadow-xl border border-slate-900/10 overflow-hidden min-h-[300px] md:min-h-[360px]"
          style={{ background: "linear-gradient(135deg, #061a3c 0%, #0a579f 55%, #1e1b4b 100%)" }}>
          {/* full-bleed photo */}
          <div
            key={current.bg ?? "fallback"}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-[900ms] ease-out"
            style={{
              backgroundImage: `url(${current.bg ?? heroBg})`,
              opacity: current.bg ? 0.92 : 0.30,
              animation: "rn-hero-zoom 18s ease-out both",
            }}
            aria-hidden
          />
          {/* brand-color wash — navy left → cyan/violet right, plus bottom gradient for legibility */}
          <div className="absolute inset-0" aria-hidden
            style={{ background: "linear-gradient(95deg, rgba(6,26,60,0.92) 0%, rgba(6,26,60,0.78) 32%, rgba(10,87,159,0.55) 60%, rgba(124,58,237,0.40) 100%)" }} />
          <div className="absolute inset-0" aria-hidden
            style={{ background: "linear-gradient(180deg, transparent 50%, rgba(6,26,60,0.55) 100%)" }} />
          {/* subtle grid */}
          <div className="absolute inset-0 opacity-[0.08] pointer-events-none" aria-hidden
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at 70% 40%, black 30%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at 70% 40%, black 30%, transparent 75%)",
            }} />
          {/* drifting brand orbs */}
          <div className="absolute -top-20 -right-16 w-80 h-80 rounded-full opacity-40 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #22d3ee, transparent 70%)", animation: "rn-orb 14s ease-in-out infinite" }} />
          <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full opacity-30 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #e11d74, transparent 70%)", animation: "rn-orb 18s ease-in-out infinite reverse" }} />
          <div className="absolute top-1/2 left-1/3 w-56 h-56 rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #f4b740, transparent 70%)", animation: "rn-orb 22s ease-in-out infinite" }} />

          {/* CONTENT — text left, partner badge right */}
          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] gap-6 p-7 md:p-10 lg:p-12 min-h-[300px] md:min-h-[360px]">
            {/* LEFT — text */}
            <div key={`txt-${idx}`} className="relative z-10 flex flex-col justify-center" style={{ animation: "rn-fade-up .7s ease-out both" }}>
              {current.eyebrow && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 self-start mb-4">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inset-0 rounded-full bg-[#22d3ee]" style={{ animation: "rn-pulse-soft 2.2s ease-in-out infinite" }} />
                    <span className="absolute inset-0 rounded-full bg-[#22d3ee] opacity-60 blur-[3px]" />
                  </span>
                  <span className="text-[10.5px] font-black uppercase tracking-[0.22em] text-white/90">{current.eyebrow}</span>
                </div>
              )}
              <h2 className="text-[24px] md:text-[34px] lg:text-[38px] font-black leading-[1.1] tracking-tight text-white max-w-2xl drop-shadow-[0_2px_18px_rgba(6,26,60,0.6)]">
                {current.title}
              </h2>
              <p className="mt-3.5 text-[13.5px] md:text-[15px] text-white/85 max-w-2xl leading-relaxed">{current.subtitle}</p>
              {current.caption && (
                <div className="mt-5 inline-flex items-center gap-2 self-start">
                  <span className="h-px w-8" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740)" }} />
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{current.caption}</span>
                </div>
              )}
              {current.cta && current.href && (
                <div className="mt-4 self-start">
                  <Link href={current.href}>
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[12px] font-black text-white shadow-lg hover:scale-[1.04] active:scale-[0.98] transition-transform cursor-pointer border border-white/25 backdrop-blur-md"
                      style={{ background: "rgba(255,255,255,0.15)" }}>
                      {current.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* RIGHT — premium partner badge */}
            {(current.partner || current.partnerSub) && (
              <div key={`prt-${idx}`} className="hidden md:flex items-center justify-center relative z-10" style={{ animation: "rn-fade-up .7s ease-out .15s both" }}>
                <div className="relative w-full max-w-[280px] rounded-2xl overflow-hidden border border-white/15 backdrop-blur-md shadow-2xl"
                  style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 100%)" }}>
                  {/* gradient ring */}
                  <div className="absolute inset-0 rounded-2xl pointer-events-none" aria-hidden
                    style={{ background: "linear-gradient(135deg, #22d3ee, transparent 40%, transparent 60%, #e11d74) border-box",
                             WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                             WebkitMaskComposite: "xor", maskComposite: "exclude", padding: "1px" }} />
                  <div className="p-6 text-center relative">
                    <div className="text-[10px] font-black uppercase tracking-[0.28em] text-[#22d3ee] mb-2">Rudlyn</div>
                    {current.partner && (
                      <div className="text-[26px] md:text-[28px] font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                        {current.partner}
                      </div>
                    )}
                    {current.partnerSub && (
                      <div className="text-[10.5px] mt-2 font-semibold uppercase tracking-[0.16em] text-white/75">
                        {current.partnerSub}
                      </div>
                    )}
                    <div className="mt-4 mx-auto h-px w-12" style={{ background: "linear-gradient(90deg, transparent, #f4b740, transparent)" }} />
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
                      <span className="w-1 h-1 rounded-full bg-emerald-400" style={{ animation: "rn-pulse-soft 2s ease-in-out infinite" }} />
                      Hyderabad · India
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* prev/next over the image */}
          <button onClick={() => setIdx(i => (i - 1 + slides.length) % slides.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition-all hover:scale-110"
            aria-label="Previous">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => setIdx(i => (i + 1) % slides.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition-all hover:scale-110"
            aria-label="Next">
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"}`} />
            ))}
          </div>
          <button onClick={() => setPaused(p => !p)}
            className="absolute bottom-3.5 right-3 w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 flex items-center justify-center text-white/90 transition-colors z-10"
            aria-label={paused ? "Play" : "Pause"}>
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          </button>
          {/* autoplay progress bar */}
          {!paused && slides.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 z-10" aria-hidden>
              <div key={`p-${idx}`} className="h-full" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740, #e11d74)", animation: "rn-progress 6s linear forwards" }} />
            </div>
          )}
        </div>
      </div>

      {/* ── Pulse metrics ribbon — premium, rotating ─────────────────── */}
      {pulses && pulses.length > 0 && (
        <div className="px-6 md:px-8 pt-6 max-w-[1400px] mx-auto">
          <div className="rn-up-2 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {pulses.slice(0, 4).map((p, i) => {
              const tone = p.tone ?? (["cyan","gold","emerald","violet"][i % 4] as NonNullable<Pulse["tone"]>);
              return (
                <PulseCard key={p.label} pulse={p} tone={tone} delay={i * 700} />
              );
            })}
          </div>
        </div>
      )}

      {/* ── App Center ─────────────────────────────────────────────── */}
      <div className="px-6 md:px-8 pt-8 max-w-[1400px] mx-auto">
        <div className="rn-up-3 flex items-center gap-2 mb-5">
          <Sparkles className="w-4 h-4 text-[#0a579f]" />
          <h3 className="text-[16px] font-bold text-slate-900">{appCenterTitle}</h3>
          <div className="flex-1 h-px bg-slate-200 ml-3" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4">
          {visible.map((t, i) => {
            const accent = t.accent ?? ACCENTS[i % ACCENTS.length];
            return (
              <a key={t.title} href={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${t.href}`} className="no-underline text-inherit block h-full" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); setLocation(t.href); }}>
                <div className="group rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all overflow-hidden cursor-pointer h-full flex flex-col">
                  <div className="relative h-[112px] p-4 text-white overflow-hidden" style={{ background: accent }}>
                    <div className="absolute inset-0 opacity-60 pointer-events-none"
                      style={{ background: "radial-gradient(circle at 90% 10%, rgba(34,211,238,0.55), transparent 55%)" }} />
                    <div className="absolute -right-7 -bottom-8 w-24 h-24 rounded-2xl rotate-12 opacity-30"
                      style={{ background: "linear-gradient(135deg, #22d3ee, #10b981)" }} />
                    <div className="relative flex items-start justify-between">
                      <div className="text-[15px] font-black leading-tight pr-2 drop-shadow-sm">{t.title}</div>
                      <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/30 transition-colors shrink-0">
                        <t.icon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col">
                    <div className="text-[12px] font-bold text-slate-800 mb-1 leading-tight">{t.subtitle}</div>
                    <div className="text-[10.5px] text-slate-500 leading-snug">{t.desc}</div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {!showAll && tiles.length > initiallyShown && (
          <div className="flex justify-end mt-6">
            <button onClick={() => setShowAll(true)}
              className="px-5 py-2 rounded-full text-white text-[12px] font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all flex items-center gap-1.5"
              style={{ background: "linear-gradient(135deg, #0a579f, #22d3ee)" }}>
              See more <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ── Latest from Rudlyn (Town hall · News · Thought) ────────── */}
      {news && news.length > 0 && (() => {
        const featured = news.find(n => n.featured) ?? news[0];
        const rest = news.filter(n => n !== featured).slice(0, 3);
        const KIND_META: Record<NewsKind, { label: string; tone: NonNullable<Pulse["tone"]>; icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
          townhall:   { label: "Town Hall",     tone: "cyan",    icon: Radio },
          news:       { label: "News",          tone: "gold",    icon: Sparkles },
          leadership: { label: "Leadership",    tone: "violet",  icon: Quote },
          thought:    { label: "What we think", tone: "magenta", icon: Quote },
        };

        return (
          <div className="px-6 md:px-8 pt-12 max-w-[1400px] mx-auto">
            <div className="rn-up-4 flex items-end justify-between mb-5 gap-4 flex-wrap">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#0a579f] mb-1.5">{newsKicker}</div>
                <h3 className="text-[22px] md:text-[26px] font-black tracking-tight text-slate-900">{newsHeading}</h3>
              </div>
              <div className="hidden md:block flex-1 max-w-[200px] h-[2px] rounded-full" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740, #e11d74)" }} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
              {/* FEATURED card */}
              {(() => {
                const meta = KIND_META[featured.kind];
                const inner = (
                  <div className="group relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all h-full text-white"
                    style={{ background: "linear-gradient(135deg, #061a3c 0%, #0a579f 55%, #1e1b4b 100%)" }}>
                    {/* photo backdrop (if provided) */}
                    {featured.image && (
                      <>
                        <div className="absolute inset-0 bg-cover bg-center scale-105 group-hover:scale-110 transition-transform duration-[1200ms] ease-out"
                          style={{ backgroundImage: `url(${featured.image})` }} aria-hidden />
                        <div className="absolute inset-0"
                          style={{ background: "linear-gradient(120deg, rgba(6,26,60,0.92) 0%, rgba(6,26,60,0.78) 45%, rgba(30,27,75,0.45) 100%)" }} />
                      </>
                    )}
                    <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full opacity-30 blur-3xl"
                      style={{ background: `radial-gradient(circle, #22d3ee, transparent 70%)`, animation: "rn-orb 14s ease-in-out infinite" }} />
                    <div className="absolute -bottom-20 -left-12 w-72 h-72 rounded-full opacity-20 blur-3xl"
                      style={{ background: `radial-gradient(circle, #e11d74, transparent 70%)`, animation: "rn-orb 18s ease-in-out infinite reverse" }} />
                    <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
                      style={{
                        backgroundImage: "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
                        backgroundSize: "36px 36px",
                      }} />
                    <div className="relative p-6 md:p-8 h-full flex flex-col">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.18em]"
                          style={{ background: TONE_BG[meta.tone], color: "#fff" }}>
                          <meta.icon className="w-3 h-3" /> {meta.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/65">
                          <Calendar className="w-3 h-3" /> {featured.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border border-white/15 text-white/70">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inset-0 rounded-full bg-emerald-400" style={{ animation: "rn-pulse-soft 1.8s ease-in-out infinite" }} />
                          </span>
                          Live now
                        </span>
                      </div>
                      <h4 className="mt-5 text-[24px] md:text-[28px] font-black leading-[1.15] tracking-tight max-w-2xl">
                        {featured.title}
                      </h4>
                      <p className="mt-3 text-[13.5px] text-white/75 leading-relaxed max-w-2xl">{featured.snippet}</p>
                      <div className="mt-auto pt-6 flex items-center justify-between gap-4 flex-wrap">
                        {(featured.author || featured.authorRole) && (
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-[13px] text-white shadow-md ring-1 ring-white/15"
                              style={{ background: TONE_BG[meta.tone] }}>
                              {featured.author ? featured.author.split(" ").map(p => p[0]).slice(0, 2).join("") : "R"}
                            </div>
                            <div className="leading-tight">
                              {featured.author && <div className="text-[12.5px] font-bold">{featured.author}</div>}
                              {featured.authorRole && <div className="text-[10.5px] uppercase tracking-wider text-white/55 font-semibold">{featured.authorRole}</div>}
                            </div>
                          </div>
                        )}
                        {featured.href && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors">
                            Join the room <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
                return featured.href ? <a href={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${featured.href}`} className="no-underline text-inherit block" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); setLocation(featured.href!); }}>{inner}</a> : inner;
              })()}

              {/* SIDE feed — smaller items */}
              <div className="flex flex-col gap-4">
                {rest.map((n, i) => {
                  const meta = KIND_META[n.kind];
                  const inner = (
                    <div className="group relative rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden">
                      <div className="absolute top-0 left-0 w-[3px] h-full" style={{ background: TONE_BG[meta.tone] }} />
                      <div className="p-4 md:p-5 pl-5 md:pl-6">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase tracking-[0.18em]" style={{ color: TONE_TEXT[meta.tone] }}>
                            <meta.icon className="w-3 h-3" /> {meta.label}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-[10.5px] font-semibold text-slate-500">{n.date}</span>
                        </div>
                        <div className="mt-1.5 text-[14.5px] font-black leading-tight text-slate-900 group-hover:text-[#0a579f] transition-colors">{n.title}</div>
                        <div className="mt-1.5 text-[12px] text-slate-600 leading-relaxed line-clamp-2">{n.snippet}</div>
                        {(n.author || n.href) && (
                          <div className="mt-3 flex items-center justify-between text-[11px]">
                            {n.author ? (
                              <span className="text-slate-500 font-semibold">— {n.author}{n.authorRole ? `, ${n.authorRole}` : ""}</span>
                            ) : <span />}
                            {n.href && (
                              <span className="inline-flex items-center gap-0.5 font-bold opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: TONE_TEXT[meta.tone] }}>
                                Read <ArrowUpRight className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                  return n.href
                    ? <a key={i} href={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${n.href}`} className="no-underline text-inherit" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); setLocation(n.href!); }}>{inner}</a>
                    : <div key={i}>{inner}</div>;
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Campaigns ───────────────────────────────────────────────── */}
      {campaigns && campaigns.length > 0 && (
        <div className="px-6 md:px-8 pt-12 max-w-[1400px] mx-auto">
          <div className="rn-up-5 flex items-end justify-between mb-5 gap-4 flex-wrap">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#0a579f] mb-1.5">{campaignsKicker}</div>
              <h3 className="text-[22px] md:text-[26px] font-black tracking-tight text-slate-900">{campaignsHeading}</h3>
            </div>
            <div className="hidden md:block flex-1 max-w-[200px] h-[2px] rounded-full" style={{ background: "linear-gradient(90deg, #22d3ee, #f4b740, #e11d74)" }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaigns.slice(0, 3).map((c, i) => {
              const tone = c.tone ?? (["cyan","gold","magenta","violet","emerald"][i % 5] as NonNullable<Campaign["tone"]>);
              const Icon = c.icon;
              const inner = (
                <article className="group relative rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden h-full flex flex-col cursor-pointer">
                  {/* brand-coloured "picture" banner */}
                  <div className="relative h-[180px] overflow-hidden text-white" style={{ background: TONE_BG[tone] }}>
                    {/* photo backdrop (if provided) */}
                    {c.image && (
                      <>
                        <div className="absolute inset-0 bg-cover bg-center scale-105 group-hover:scale-110 transition-transform duration-[1200ms] ease-out"
                          style={{ backgroundImage: `url(${c.image})` }} aria-hidden />
                        <div className="absolute inset-0 mix-blend-multiply opacity-80" style={{ background: TONE_BG[tone] }} />
                        <div className="absolute inset-0"
                          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.0) 35%, rgba(0,0,0,0.35) 100%)" }} />
                      </>
                    )}
                    {/* drifting orbs */}
                    <div className="absolute -top-12 -right-10 w-48 h-48 rounded-full opacity-35 blur-3xl bg-white"
                      style={{ animation: "rn-orb 14s ease-in-out infinite" }} />
                    <div className="absolute -bottom-16 -left-12 w-44 h-44 rounded-full opacity-25 blur-3xl bg-white"
                      style={{ animation: "rn-orb 18s ease-in-out infinite reverse" }} />
                    {/* subtle grid */}
                    <div className="absolute inset-0 opacity-[0.10] pointer-events-none"
                      style={{
                        backgroundImage: "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
                        backgroundSize: "28px 28px",
                      }} />
                    {/* sparkle dots */}
                    <div className="absolute top-6 right-12 w-1.5 h-1.5 rounded-full bg-white/70" style={{ animation: "rn-pulse-soft 2.4s ease-in-out infinite" }} />
                    <div className="absolute top-14 right-6 w-1 h-1 rounded-full bg-white/60" style={{ animation: "rn-pulse-soft 3s ease-in-out infinite 0.6s" }} />
                    <div className="absolute bottom-8 left-10 w-1 h-1 rounded-full bg-white/60" style={{ animation: "rn-pulse-soft 2.7s ease-in-out infinite 1.1s" }} />

                    {/* big illustrative icon — softer when a photo is present */}
                    <div className={`absolute -right-4 -bottom-4 group-hover:scale-110 transition-all duration-500 ${c.image ? "opacity-15 group-hover:opacity-25" : "opacity-25 group-hover:opacity-40"}`}>
                      <Icon className="w-[150px] h-[150px]" strokeWidth={1.25} />
                    </div>
                    {!c.image && (
                      <div className="absolute right-8 top-6 opacity-20">
                        <Icon className="w-12 h-12" strokeWidth={1.5} />
                      </div>
                    )}

                    {/* tag pill */}
                    <div className="relative p-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9.5px] font-black uppercase tracking-[0.2em] bg-white/95 text-slate-800 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: TONE_TEXT[tone] }} />
                        {c.tag}
                      </span>
                    </div>
                  </div>

                  {/* body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h4 className="text-[16px] md:text-[17px] font-black leading-tight tracking-tight text-slate-900 group-hover:text-[#0a579f] transition-colors">
                      {c.title}
                    </h4>
                    <p className="mt-2 text-[12.5px] text-slate-600 leading-relaxed">{c.pitch}</p>

                    {c.note && (
                      <div className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider" style={{ color: TONE_TEXT[tone] }}>
                        <span className="w-1 h-1 rounded-full" style={{ background: TONE_TEXT[tone] }} />
                        {c.note}
                      </div>
                    )}

                    <div className="mt-auto pt-5">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11.5px] font-black uppercase tracking-wider text-white shadow-md group-hover:shadow-lg group-hover:scale-[1.03] transition-all"
                        style={{ background: TONE_BG[tone] }}>
                        {c.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
              return c.href ? <a key={i} href={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${c.href}`} className="no-underline text-inherit" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); setLocation(c.href!); }}>{inner}</a> : <div key={i}>{inner}</div>;
            })}
          </div>
        </div>
      )}

      {/* ── footer ──────────────────────────────────────────────────── */}
      <div className="mt-12 max-w-[1400px] mx-auto px-6 md:px-8">
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] text-slate-500 flex-wrap gap-2">
          <span className="font-semibold">© {new Date().getFullYear()} Rudlyn Technology Pvt. Ltd. · Hyderabad · India</span>
          <div className="flex items-center gap-3">
            <span className="hover:text-[#0a579f] cursor-pointer" onClick={() => setLocation("/client/legal")}>Privacy Policy</span>
            <span className="text-slate-300">·</span>
            <span className="hover:text-[#0a579f] cursor-pointer" onClick={() => setLocation("/client/legal")}>Global Workforce Privacy Statement</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Premium rotating pulse card ──────────────────────────────────────
function PulseCard({ pulse, tone, delay }: { pulse: Pulse; tone: NonNullable<Pulse["tone"]>; delay: number }) {
  const [, navigate] = useLocation();
  const facets: PulseFacet[] = pulse.values && pulse.values.length > 0
    ? pulse.values
    : [{ value: pulse.value, delta: pulse.delta, hint: pulse.hint }];
  const [fi, setFi] = useState(0);
  useEffect(() => {
    if (facets.length <= 1) return;
    let intervalId: ReturnType<typeof setInterval> | undefined;
    const startId = setTimeout(() => {
      intervalId = setInterval(() => setFi(i => (i + 1) % facets.length), 7000);
    }, delay);
    return () => {
      clearTimeout(startId);
      if (intervalId !== undefined) clearInterval(intervalId);
    };
  }, [facets.length, delay]);
  const f = facets[fi];
  const baseClass = "relative group rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden h-full";

  const cardBody = (
    <>
      {/* decorative — pointer-events-none so they never intercept clicks */}
      <div className="absolute top-0 left-0 right-0 h-[3px] pointer-events-none" style={{ background: TONE_BG[tone] }} />
      <div className="absolute -right-10 -top-10 w-28 h-28 rounded-full opacity-[0.12] blur-2xl pointer-events-none" style={{ background: TONE_BG[tone] }} />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rn-shine" />

      <div className="p-4 md:p-5 relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10.5px] font-black uppercase tracking-[0.16em] text-slate-500 truncate">{pulse.label}</div>
          {facets.length > 1 && (
            <span className="relative flex h-1.5 w-1.5 shrink-0 pointer-events-none" aria-hidden>
              <span className="absolute inset-0 rounded-full" style={{ background: TONE_TEXT[tone], animation: "rn-pulse-soft 1.6s ease-in-out infinite" }} />
            </span>
          )}
        </div>

        <div className="mt-1.5 relative pointer-events-none" style={{ minHeight: 64 }}>
          <div key={`v-${fi}`} className="absolute inset-0" style={{ animation: "rn-facet-in .55s ease-out both" }}>
            <div className="flex items-baseline gap-2 flex-wrap">
              <div className="text-[22px] md:text-[26px] font-black tracking-tight text-slate-900 leading-tight">{f.value}</div>
              {f.delta && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold" style={{ color: TONE_TEXT[tone] }}>
                  <TrendingUp className="w-3 h-3" /> {f.delta}
                </span>
              )}
            </div>
            {f.hint && <div className="mt-1 text-[11px] text-slate-500 leading-snug">{f.hint}</div>}
          </div>
        </div>

        {(facets.length > 1 || pulse.href) && (
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5 pointer-events-none">
            {facets.length > 1 && (
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-[3px] bg-slate-100 rounded-full overflow-hidden">
                  <div key={`bar-${fi}`} className="h-full rounded-full" style={{ background: TONE_BG[tone], animation: "rn-progress 7s linear forwards" }} />
                </div>
                <div className="flex items-center gap-0.5">
                  {facets.map((_, k) => (
                    <span key={k} className="rounded-full transition-all"
                      style={{ width: k === fi ? 10 : 4, height: 4, background: k === fi ? TONE_TEXT[tone] : "#cbd5e1" }} />
                  ))}
                </div>
              </div>
            )}
            {pulse.href && (
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 group-hover:text-slate-700 transition-colors">Read our promise</span>
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full transition-all group-hover:scale-110 shrink-0" style={{ background: TONE_BG[tone] }}>
                  <ArrowUpRight className="w-3 h-3 text-white" />
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );

  if (pulse.href) {
    const dest = pulse.href;
    return (
      <a
        href={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${dest}`}
        data-testid={`pulse-card-${dest.split("/").filter(Boolean).pop()}`}
        className={`${baseClass} block cursor-pointer`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          navigate(dest);
        }}
      >
        {cardBody}
      </a>
    );
  }
  return <div className={baseClass}>{cardBody}</div>;
}
