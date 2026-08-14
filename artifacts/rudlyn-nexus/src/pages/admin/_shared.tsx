import { ReactNode, ComponentType, SVGProps } from "react";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";

export const VIOLET = "#7c3aed";
export const NAVY = "#3730a3";
export const NAVY_DK = "#1e1b4b";
export const EMERALD = "#10b981";
export const GOLD = "#f4b740";
export const MAGENTA = "#e11d74";
export const ROSE = "#e11d48";

export function AdminPageHeader({
  title, subtitle, eyebrow, actions, breadcrumb,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  breadcrumb?: { label: string; href?: string }[];
}) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-5">
        {breadcrumb && (
          <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-2">
            <Link href="/admin"><span className="hover:text-violet-700 cursor-pointer">Admin</span></Link>
            {breadcrumb.map((b, i) => (
              <span key={i} className="flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-slate-300" />
                {b.href
                  ? <Link href={b.href}><span className="hover:text-violet-700 cursor-pointer">{b.label}</span></Link>
                  : <span className="text-slate-700 font-semibold">{b.label}</span>}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            {eyebrow && <div className="text-[10.5px] font-bold uppercase tracking-[0.18em]" style={{ color: VIOLET }}>{eyebrow}</div>}
            <h1 className="text-[24px] md:text-[26px] font-black tracking-tight text-slate-900">{title}</h1>
            {subtitle && <p className="text-[13px] text-slate-500 mt-1 max-w-2xl">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      </div>
    </div>
  );
}

export function KpiStrip({ items }: {
  items: { label: string; value: string; delta?: string; deltaTone?: "up" | "down" | "flat"; icon: ComponentType<SVGProps<SVGSVGElement>>; accent?: string }[];
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map(k => {
        const accent = k.accent ?? VIOLET;
        const deltaColor = k.deltaTone === "down" ? "#dc2626" : k.deltaTone === "flat" ? "#475569" : "#059669";
        return (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{k.label}</div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: accent + "1A" }}>
                <k.icon className="w-4 h-4" style={{ color: accent }} />
              </div>
            </div>
            <div className="text-[24px] font-black tracking-tight text-slate-900">{k.value}</div>
            {k.delta && <div className="text-[11px] font-semibold mt-1" style={{ color: deltaColor }}>{k.delta}</div>}
          </div>
        );
      })}
    </div>
  );
}

export function Card({ title, subtitle, action, children, className = "" }: {
  title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div>
            {title && <h3 className="text-[14px] font-bold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-[11.5px] text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function Pill({ children, color = "slate", className = "" }: { children: ReactNode; color?: "slate" | "emerald" | "amber" | "rose" | "violet" | "cyan" | "indigo"; className?: string }) {
  const palette: Record<string, string> = {
    slate:   "bg-slate-100 text-slate-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber:   "bg-amber-50 text-amber-700",
    rose:    "bg-rose-50 text-rose-700",
    violet:  "bg-violet-50 text-violet-700",
    cyan:    "bg-cyan-50 text-cyan-700",
    indigo:  "bg-indigo-50 text-indigo-700",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase tracking-wider ${palette[color]} ${className}`}>{children}</span>;
}

export function Avatar({ initials, accent = VIOLET, size = 32 }: { initials: string; accent?: string; size?: number }) {
  return (
    <div className="rounded-full flex items-center justify-center font-bold text-white shadow-sm shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${NAVY}, ${accent})` }}>
      {initials}
    </div>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-6 space-y-6">{children}</div>;
}
