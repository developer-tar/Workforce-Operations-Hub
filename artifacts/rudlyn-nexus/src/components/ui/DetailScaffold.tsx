import { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft, AlertTriangle, ArrowRight, Search, Compass } from "lucide-react";
import PageBanner, { B } from "./PageBanner";

interface DetailScaffoldProps {
  title: string;
  subtitle: string;
  image?: string;
  badge?: { label: string; color?: string };
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export default function DetailScaffold({
  title, subtitle, image, badge, backHref = "/", backLabel = "Back", actions, children,
}: DetailScaffoldProps) {
  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title={title} subtitle={subtitle} image={image} badge={badge} actions={actions} />
      <div className="px-8 pt-4 max-w-[1400px] mx-auto">
        <Link href={backHref}>
          <button className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-[#0a579f] transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
          </button>
        </Link>
      </div>
      <div className="px-8 py-6 max-w-[1400px] mx-auto space-y-6">{children}</div>
    </div>
  );
}

export function FormCard({ title, children, ...rest }: { title?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6" {...rest}>
      {title && <h3 className="text-[14px] font-black text-slate-800 mb-4">{title}</h3>}
      {children}
    </div>
  );
}

export function Field({ label, children, hint, required }: { label: string; children: ReactNode; hint?: string; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {hint && <p className="text-[10px] text-slate-400">{hint}</p>}
    </div>
  );
}

export const inputCls = "w-full px-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors";

export function PrimarySubmitBtn({ children, onClick, type = "submit" }: { children: ReactNode; onClick?: () => void; type?: "button" | "submit" | "reset" }) {
  return (
    <button type={type} onClick={onClick} className="text-[12px] font-bold px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90"
      style={{ backgroundColor: B.primary }}>
      {children}
    </button>
  );
}

export function SecondaryBtn({ children, onClick, type = "button" }: { children: ReactNode; onClick?: () => void; type?: "button" | "submit" | "reset" }) {
  return (
    <button type={type} onClick={onClick} className="text-[12px] font-semibold px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
      {children}
    </button>
  );
}

interface NotFoundStateProps {
  kindLabel: string;
  identifier?: string;
  reason: string;
  backHref: string;
  backLabel: string;
  searchHref?: string;
  suggestions: { label: string; href: string; meta?: string }[];
  helpline?: { label: string; href: string };
}

export function NotFoundState({
  kindLabel, identifier, reason, backHref, backLabel, searchHref, suggestions, helpline,
}: NotFoundStateProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <FormCard>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${B.gold}25, ${B.coral}25)` }}>
              <AlertTriangle className="w-6 h-6" style={{ color: B.coral }} />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black tracking-[0.2em] uppercase mb-1" style={{ color: B.coral }}>
                {kindLabel} not found
              </p>
              <h2 className="text-[22px] font-black text-slate-800 leading-tight mb-2">
                We couldn't open this {kindLabel.toLowerCase()}.
              </h2>
              {identifier && (
                <p className="text-[12px] text-slate-500 mb-3">
                  Reference{" "}
                  <span className="font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[12px]">
                    {identifier}
                  </span>{" "}
                  did not match any record.
                </p>
              )}
              <p className="text-[13px] text-slate-600 leading-relaxed">{reason}</p>

              <div className="flex flex-wrap gap-2 mt-5">
                <Link href={backHref}>
                  <button className="text-[12px] font-bold px-4 py-2 rounded-xl text-white transition-all hover:opacity-90 flex items-center gap-1.5"
                    style={{ backgroundColor: B.primary }}>
                    <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
                  </button>
                </Link>
                {searchHref && (
                  <Link href={searchHref}>
                    <button className="text-[12px] font-semibold px-4 py-2 rounded-xl border-2 transition-all hover:bg-slate-50 flex items-center gap-1.5"
                      style={{ borderColor: B.primary + "30", color: B.primary }}>
                      <Search className="w-3.5 h-3.5" /> Search instead
                    </button>
                  </Link>
                )}
                {helpline && (
                  <Link href={helpline.href}>
                    <button className="text-[12px] font-semibold px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                      {helpline.label}
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </FormCard>

        <div className="mt-5">
          <FormCard title="Common reasons">
            <ul className="space-y-2.5 text-[13px] text-slate-600">
              <li className="flex gap-2"><span className="text-slate-300">•</span>The link is outdated and the record has been archived.</li>
              <li className="flex gap-2"><span className="text-slate-300">•</span>You may not have access — try signing in with the right role.</li>
              <li className="flex gap-2"><span className="text-slate-300">•</span>The reference ID was mistyped or copied incompletely.</li>
              <li className="flex gap-2"><span className="text-slate-300">•</span>The owner replaced it with a newer version under a different ID.</li>
            </ul>
          </FormCard>
        </div>
      </div>

      <div>
        <FormCard title={`Browse ${kindLabel.toLowerCase()}s`}>
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-3.5 h-3.5" style={{ color: B.primary }} />
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Currently available</p>
          </div>
          <div className="space-y-2">
            {suggestions.map(s => (
              <Link key={s.href} href={s.href}>
                <div className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 hover:border-[#0a579f]/30 hover:bg-slate-50 transition-all cursor-pointer">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold text-slate-700 group-hover:text-[#0a579f] transition-colors truncate">{s.label}</p>
                    {s.meta && <p className="text-[11px] text-slate-400 truncate">{s.meta}</p>}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0a579f] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </FormCard>
      </div>
    </div>
  );
}
