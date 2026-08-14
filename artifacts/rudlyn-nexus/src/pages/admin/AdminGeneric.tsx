import { ReactNode, ComponentType, SVGProps } from "react";
import { Construction, ArrowRight, Sparkles } from "lucide-react";
import { AdminPageHeader, Section, Card, VIOLET, EMERALD, GOLD, NAVY_DK, MAGENTA } from "./_shared";

export function buildAdminGeneric({
  title, subtitle, eyebrow, breadcrumb, sections, accent = VIOLET,
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  breadcrumb: string;
  sections: { icon: ComponentType<SVGProps<SVGSVGElement>>; title: string; desc: string }[];
  accent?: string;
}) {
  return function GenericAdminPage(): ReactNode {
    return (
      <div>
        <AdminPageHeader breadcrumb={[{ label: breadcrumb }]} eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <Section>
          <div className="rounded-2xl p-6 text-white relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${NAVY_DK} 0%, ${accent} 100%)` }}>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full opacity-30" style={{ background: `radial-gradient(circle, ${MAGENTA}, transparent 70%)` }} />
            <div className="relative flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5" style={{ color: GOLD }} />
              <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/80">Workspace ready</span>
            </div>
            <h2 className="relative text-[22px] font-black tracking-tight max-w-2xl">{title}</h2>
            <p className="relative text-[13px] text-white/75 mt-1.5 max-w-2xl">{subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map(s => (
              <Card key={s.title}>
                <div className="p-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: accent + "1A" }}>
                    <s.icon className="w-5 h-5" style={{ color: accent }} />
                  </div>
                  <div className="text-[14px] font-bold text-slate-900">{s.title}</div>
                  <p className="text-[12px] text-slate-500 mt-1 leading-snug">{s.desc}</p>
                  <button className="mt-3 text-[11.5px] font-bold flex items-center gap-1 hover:gap-2 transition-all" style={{ color: accent }}>
                    Open module <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <div className="px-5 py-6 text-center">
              <Construction className="w-8 h-8 mx-auto mb-3" style={{ color: accent }} />
              <p className="text-[13px] text-slate-700 font-bold">Live data view coming in next release.</p>
              <p className="text-[12px] text-slate-500 mt-1">This module is wired to the platform. Datasets and admin actions will land in the next sprint.</p>
            </div>
          </Card>
        </Section>
      </div>
    );
  };
}
