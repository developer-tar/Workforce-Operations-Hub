import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

// ── Premium MNC MarTech palette ──────────────────────────────────────────────
// Inspired by Adobe Experience Cloud · Salesforce · Accenture Song · Deloitte Digital
export const B = {
  // Core navy spectrum (kept backward-compatible with existing pages)
  primary:   "#0a579f",   // signature blue
  dk:        "#061a3c",   // deeper midnight (was #07305a)
  md:        "#0f3d7e",   // deeper royal (was #083d7a)
  bg:        "#f4f7fb",   // workspace canvas

  // Accent spectrum
  cyan:      "#22d3ee",   // electric cyan (was #4fd1ff — richer)
  gold:      "#f4b740",   // champagne gold (was #e8c46a — bolder)
  magenta:   "#e11d74",   // martech magenta — campaign / creative
  violet:    "#7c3aed",   // intelligence / AI / experiences
  emerald:   "#10b981",   // performance / live
  coral:     "#ff6b5b",   // alert / urgency

  // Premium surfaces
  charcoal:  "#0b1a33",   // executive dark
  platinum:  "#e6ecf5",   // platinum light surface
  ink:       "#1e293b",   // body ink
};

export const IMGS = {
  // MarTech-leaning imagery (cinematic, premium)
  dashboard:    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=85&fit=crop",
  profile:      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1600&q=85&fit=crop",
  projects:     "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=85&fit=crop",
  tasks:        "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1600&q=85&fit=crop",
  timesheet:    "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1600&q=85&fit=crop",
  leave:        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=85&fit=crop",
  payroll:      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1600&q=85&fit=crop",
  payslips:     "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=1600&q=85&fit=crop",
  reimbursements:"https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1600&q=85&fit=crop",
  learning:     "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=85&fit=crop",
  courses:      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1600&q=85&fit=crop",
  certs:        "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=1600&q=85&fit=crop",
  performance:  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=85&fit=crop",
  reviews:      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1600&q=85&fit=crop",
  approvals:    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1600&q=85&fit=crop",
  helpdesk:     "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1600&q=85&fit=crop",
  orgchart:     "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1600&q=85&fit=crop",
  announcements:"https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&q=85&fit=crop",
  ai:           "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1600&q=85&fit=crop",
  // MarTech-specific
  campaigns:    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&q=85&fit=crop",
  audiences:    "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1600&q=85&fit=crop",
  creative:     "https://images.unsplash.com/photo-1561070791-2526d30994b8?w=1600&q=85&fit=crop",
  cdp:          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=85&fit=crop",
  attribution:  "https://images.unsplash.com/photo-1543286386-713bdd548da4?w=1600&q=85&fit=crop",
};

interface PageBannerProps {
  title: string;
  subtitle: string;
  image?: string;
  actions?: React.ReactNode;
  badge?: { label: string; color?: string };
  back?: boolean;
  /** Premium gradient variant — defaults to navy. */
  variant?: "navy" | "executive" | "martech" | "intelligence";
}

const VARIANT_GRADIENTS: Record<NonNullable<PageBannerProps["variant"]>, string> = {
  navy:         `linear-gradient(110deg, ${B.dk} 0%, ${B.md} 45%, ${B.primary} 100%)`,
  executive:    `linear-gradient(120deg, ${B.charcoal} 0%, ${B.dk} 40%, ${B.md} 90%)`,
  martech:      `linear-gradient(115deg, ${B.dk} 0%, #2d1170 35%, ${B.magenta}cc 100%)`,
  intelligence: `linear-gradient(120deg, ${B.charcoal} 0%, ${B.dk} 40%, ${B.violet} 100%)`,
};

export default function PageBanner({ title, subtitle, image, actions, badge, back, variant = "navy" }: PageBannerProps) {
  const overlay = image
    ? `linear-gradient(110deg, ${B.dk}f5 0%, ${B.md}e6 40%, ${B.primary}aa 80%, ${B.magenta}33 100%)`
    : VARIANT_GRADIENTS[variant];

  return (
    <div className="rn-banner relative overflow-hidden" style={{ minHeight: 140 }}>
      {/* Background image */}
      {image && (
        <div
          className="absolute inset-0 transition-transform duration-700"
          style={{
            backgroundImage: `url(${image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0" style={{ background: overlay }} />

      {/* Subtle premium grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* Floating orbs for depth */}
      <div className="rn-orb rn-orb-float-1 absolute w-44 h-44 top-[-30px] right-[10%]"
        style={{ backgroundColor: B.cyan, filter: "blur(30px)", opacity: 0.45 }} />
      <div className="rn-orb rn-orb-float-2 absolute w-32 h-32 bottom-[-25px] right-[28%]"
        style={{ backgroundColor: B.magenta, filter: "blur(28px)", opacity: 0.35 }} />
      <div className="rn-orb rn-orb-float-3 absolute w-24 h-24 top-[20px] right-[44%]"
        style={{ backgroundColor: B.gold, filter: "blur(22px)", opacity: 0.35 }} />

      {/* Premium top accent — gold → cyan → magenta gradient */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent 2%, ${B.gold} 25%, ${B.cyan} 55%, ${B.magenta} 85%, transparent 98%)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 px-8 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {back && (
            <Link href="/">
              <div className="rn-btn w-9 h-9 rounded-xl border border-white/25 flex items-center justify-center cursor-pointer hover:bg-white/15 hover:border-white/40 transition-all backdrop-blur-sm">
                <ArrowLeft className="w-4 h-4 text-white" />
              </div>
            </Link>
          )}
          <div>
            {badge && (
              <span
                className="rn-badge text-[9px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-2 inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: (badge.color ?? B.cyan) + "22",
                  color: badge.color ?? B.cyan,
                  border: `1px solid ${(badge.color ?? B.cyan)}50`,
                  backdropFilter: "blur(8px)",
                }}
              >
                <span className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: badge.color ?? B.cyan }} />
                {badge.label}
              </span>
            )}
            <h1 className="rn-fade-up rn-d0 text-[26px] font-black text-white leading-tight tracking-tight" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.25)" }}>
              {title}
            </h1>
            <p className="rn-fade-up rn-d1 text-[13px] text-white/65 mt-1 font-medium">{subtitle}</p>
          </div>
        </div>
        {actions && (
          <div className="rn-fade-up rn-d2 flex items-center gap-3 shrink-0">{actions}</div>
        )}
      </div>

      {/* Bottom shimmer line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{ background: `linear-gradient(90deg, transparent, ${B.cyan}50, ${B.magenta}40, transparent)` }} />
    </div>
  );
}

export function PrimaryBtn({
  children, onClick, icon: Icon, small,
}: {
  children: React.ReactNode; onClick?: () => void; icon?: any; small?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rn-btn flex items-center gap-2 font-semibold text-white rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 ${small ? "text-[11px] px-3 py-1.5" : "text-[13px] px-5 py-2.5"}`}
      style={{
        background: `linear-gradient(135deg, ${B.primary} 0%, ${B.md} 100%)`,
        boxShadow: `0 4px 14px ${B.primary}40`,
      }}
    >
      {Icon && <Icon className={small ? "w-3 h-3" : "w-4 h-4"} />}
      {children}
    </button>
  );
}

export function OutlineBtn({
  children, onClick, icon: Icon,
}: {
  children: React.ReactNode; onClick?: () => void; icon?: any;
}) {
  return (
    <button
      onClick={onClick}
      className="rn-btn flex items-center gap-2 text-[13px] font-semibold text-white/85 hover:text-white rounded-xl px-5 py-2.5 border border-white/25 hover:border-white/50 backdrop-blur-md transition-all hover:-translate-y-0.5"
      style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}

export function StatCard({
  label, value, icon: Icon, color = "#0a579f", sub, trend, delay = 0,
}: {
  label: string; value: React.ReactNode; icon?: any; color?: string;
  sub?: string; trend?: string; delay?: number;
}) {
  const delayClass = `rn-d${Math.min(delay, 10)}`;
  return (
    <div
      className={`rn-card rn-fade-up ${delayClass} bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg p-5 flex items-start gap-4 cursor-pointer transition-all hover:-translate-y-0.5 relative overflow-hidden group`}
    >
      {/* Premium gradient stripe */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(90deg, ${color}, ${color}40)` }}
      />
      {Icon && (
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
          style={{ background: `linear-gradient(135deg, ${color}18, ${color}08)`, border: `1px solid ${color}20` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.18em] mb-0.5">{label}</p>
        <p className={`rn-stat-value text-[26px] font-black leading-none rn-d${Math.min(delay + 1, 10)} tracking-tight`} style={{ color }}>
          {value ?? "—"}
        </p>
        {sub   && <p className="text-[11px] text-slate-400 mt-1 font-medium">{sub}</p>}
        {trend && (
          <span className="rn-badge text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-full mt-1 inline-block">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export function SectionCard({
  title, icon: Icon, iconColor = "#0a579f", children, action, delay = 0,
}: {
  title: string; icon?: any; iconColor?: string;
  children: React.ReactNode; action?: React.ReactNode; delay?: number;
}) {
  const delayClass = `rn-d${Math.min(delay, 10)}`;
  return (
    <div className={`rn-card rn-fade-up ${delayClass} bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden`}>
      <div className="rn-section-header flex items-center justify-between px-5 py-3.5 border-b border-slate-100" style={{ background: `linear-gradient(90deg, ${iconColor}05 0%, transparent 100%)` }}>
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-transform duration-300 hover:rotate-6 hover:scale-110"
              style={{ background: `linear-gradient(135deg, ${iconColor}18, ${iconColor}08)`, border: `1px solid ${iconColor}20` }}
            >
              <Icon className="w-3.5 h-3.5" style={{ color: iconColor }} />
            </div>
          )}
          <span className="text-[13px] font-black tracking-tight" style={{ color: B.dk }}>{title}</span>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Approved:      "bg-emerald-50 text-emerald-700 border-emerald-200",
    Active:        "bg-emerald-50 text-emerald-700 border-emerald-200",
    Completed:     "bg-emerald-50 text-emerald-700 border-emerald-200",
    Resolved:      "bg-emerald-50 text-emerald-700 border-emerald-200",
    Closed:        "bg-slate-50 text-slate-600 border-slate-200",
    Pending:       "bg-amber-50 text-amber-700 border-amber-200",
    Draft:         "bg-amber-50 text-amber-700 border-amber-200",
    Rejected:      "bg-rose-50 text-rose-700 border-rose-200",
    Expired:       "bg-rose-50 text-rose-700 border-rose-200",
    Published:     "bg-emerald-50 text-emerald-700 border-emerald-200",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
    "On Track":    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "At Risk":     "bg-amber-50 text-amber-700 border-amber-200",
    Submitted:     "bg-blue-50 text-blue-700 border-blue-200",
    GREEN:         "bg-emerald-50 text-emerald-700 border-emerald-200",
    AMBER:         "bg-amber-50 text-amber-700 border-amber-200",
    RED:           "bg-rose-50 text-rose-700 border-rose-200",
  };
  const cls = map[status] ?? "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span className={`rn-pill text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${cls}`}>
      {status}
    </span>
  );
}

/** MarTech-themed badge for executive context */
export function MartechBadge({ label, color = B.magenta }: { label: string; color?: string }) {
  return (
    <span
      className="text-[9px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
      style={{ backgroundColor: color + "12", color, border: `1px solid ${color}30` }}
    >
      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
