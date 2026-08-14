import { Link } from "wouter";
import { useState } from "react";
import {
  Briefcase, Calendar, ArrowRight, ShieldCheck, Users, GraduationCap,
  Search, Activity, Globe2, PlusCircle, Send, CheckCircle2,
  Microscope, Plug, MessageSquare, BarChart3
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { SERVICES } from "@/lib/clientData";
import type { ClientService } from "@/lib/clientData";
import { useToast } from "@/hooks/use-toast";

const PILLAR_META = {
  "Workforce Operations": {
    color: B.primary,
    accent: B.emerald,
    tagline: "The full Rudlyn infrastructure layer — handled for you, end-to-end.",
    icon: ShieldCheck,
  },
} as const;

const CATEGORY_ICON: Record<string, typeof Users> = {
  "Embedded Team": Users,
  Compliance: ShieldCheck,
  Sourcing: Search,
  "L&D": GraduationCap,
  Governance: Activity,
};

const ADDITIONAL_SERVICES = [
  {
    id: "martech-audit",
    icon: Microscope,
    title: "MarTech Audit",
    description: "A comprehensive review of your current marketing technology stack — identifying gaps, redundancies, and optimisation opportunities. Delivered as a structured report with actionable recommendations.",
    deliverable: "Audit report · 3–4 weeks",
    color: B.primary,
  },
  {
    id: "martech-integration",
    icon: Plug,
    title: "MarTech Integration",
    description: "End-to-end integration of new or existing MarTech platforms into your ecosystem — CDP, CRM, email, analytics, and data pipelines. Scoped, documented, and delivered by certified specialists.",
    deliverable: "Integration project · Scoped per requirement",
    color: B.violet,
  },
  {
    id: "martech-consultation",
    icon: MessageSquare,
    title: "MarTech Consultation",
    description: "Strategic advisory from Rudlyn's senior MarTech specialists — platform selection, architecture review, vendor evaluation, or roadmap planning. Structured as workshop sessions or written recommendations.",
    deliverable: "Advisory engagement · Flexible format",
    color: B.cyan,
  },
  {
    id: "workforce-analytics",
    icon: BarChart3,
    title: "Custom Workforce Analytics",
    description: "Bespoke dashboards and analytics beyond the standard reporting suite — attrition modelling, capacity planning, skill gap analysis, or cross-team performance benchmarking.",
    deliverable: "Custom analytics build · 2–3 weeks",
    color: B.gold,
  },
];

export default function ClientServices() {
  const { toast } = useToast();
  const workforce = SERVICES.filter(s => s.pillar === "Workforce Operations");
  const [requested, setRequested] = useState<Set<string>>(() => new Set());

  const handleRequest = (id: string, title: string) => {
    setRequested(prev => new Set([...prev, id]));
    toast({ title: "Request submitted", description: `Your request for "${title}" has been sent to the Rudlyn admin team.` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Your GCC Services"
        subtitle="Workforce management infrastructure · Employment · Compliance · Talent · Governance"
        image={IMGS.projects}
        badge={{ label: `${workforce.length} active service lines` }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* KPI tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Workforce Streams"   value={String(workforce.length)} icon={ShieldCheck} color={B.primary} sub="Employment · Compliance · L&D · Gov." />
          <StatCard label="Partnership Tenure"  value="25 mo"                   icon={Calendar}    color={B.gold}    sub="Since Apr 2024 · MSA-bound" />
          <StatCard label="SLA Achievement"     value="97.4%"                   icon={Activity}    color={B.emerald} sub="12-month average" />
          <StatCard label="Compliance Score"    value="100%"                    icon={ShieldCheck} color={B.violet}  sub="Statutory · Labour law · DPDP" />
        </div>

        {/* Rudlyn model explainer */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Rudlyn · Global Workforce Infrastructure</div>
              <div className="text-[20px] font-black mt-1">Everything needed to run your India team — handled end-to-end</div>
              <p className="text-[12.5px] text-white/80 mt-1.5 max-w-3xl leading-relaxed">
                Rudlyn manages the complete workforce lifecycle for your dedicated India-based team —
                <span className="font-bold text-white"> sourcing, employment, payroll, compliance, development, and governance</span>.
                You retain full operational visibility through this platform, without the overhead of an entity setup.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Link href="/client/talent-requests"><span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-white text-slate-900 cursor-pointer hover:bg-white/90 inline-flex items-center gap-1">Grow your team <ArrowRight className="w-3 h-3" /></span></Link>
                <Link href="/client/development"><span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-white/10 text-white cursor-pointer hover:bg-white/20 inline-flex items-center gap-1">Team development <ArrowRight className="w-3 h-3" /></span></Link>
                <Link href="/client/compliance"><span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-white/10 text-white cursor-pointer hover:bg-white/20 inline-flex items-center gap-1">Compliance <ArrowRight className="w-3 h-3" /></span></Link>
              </div>
            </div>
          </div>
        </div>

        <PillarSection title="Workforce Operations" services={workforce} />

        {/* Additional Services — out-of-scope requests to Admin */}
        <SectionCard
          title={
            <span className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: B.gold + "18" }}>
                <PlusCircle className="w-3.5 h-3.5" style={{ color: B.gold }} />
              </span>
              <span>Additional Services</span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">· Request to Rudlyn admin</span>
            </span> as unknown as string
          }
        >
          <div className="px-5 pb-2 pt-1">
            <p className="text-[12.5px] text-slate-500 leading-relaxed mb-5">
              The following services fall outside your standard GCC management scope. Submit a request and your Rudlyn admin team will contact you within 2 business days to discuss scope, timeline, and commercial terms.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ADDITIONAL_SERVICES.map(svc => {
                const Icon = svc.icon;
                const done = requested.has(svc.id);
                return (
                  <div key={svc.id} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-white flex flex-col">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: svc.color + "12" }}>
                        <Icon className="w-4 h-4" style={{ color: svc.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-black text-slate-900 leading-tight">{svc.title}</div>
                        <div className="text-[10px] font-bold text-slate-400 mt-0.5">{svc.deliverable}</div>
                      </div>
                    </div>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed flex-1 mb-4">{svc.description}</p>
                    <button
                      onClick={() => handleRequest(svc.id, svc.title)}
                      disabled={done}
                      className="w-full py-2 rounded-xl text-[12px] font-bold flex items-center justify-center gap-2 transition-all"
                      style={done
                        ? { backgroundColor: "#d1fae5", color: "#065f46" }
                        : { backgroundColor: svc.color + "15", color: svc.color, border: `1px solid ${svc.color}30` }}
                    >
                      {done
                        ? <><CheckCircle2 className="w-3.5 h-3.5" /> Request submitted</>
                        : <><Send className="w-3.5 h-3.5" /> Request this service</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function PillarSection({ title, services }: {
  title: keyof typeof PILLAR_META;
  services: ClientService[];
}) {
  const meta = PILLAR_META[title];
  const Icon = meta.icon;
  return (
    <SectionCard
      title={
        <span className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: meta.color + "18" }}>
            <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
          </span>
          <span>{title}</span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">· {meta.tagline}</span>
        </span> as unknown as string
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {services.map(s => {
          const Ico = CATEGORY_ICON[s.category] ?? Briefcase;
          return (
            <div key={s.name} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-white flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: meta.color + "12" }}>
                    <Ico className="w-4 h-4" style={{ color: meta.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-black text-slate-900 leading-tight">{s.name}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: meta.accent }}>{s.category}</div>
                  </div>
                </div>
                <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0"
                  style={{ backgroundColor: "#d1fae5", color: "#065f46" }}>{s.status}</span>
              </div>

              <p className="text-[11.5px] text-slate-600 leading-relaxed mb-3 flex-1">{s.description}</p>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <div className="text-[9px] uppercase font-bold text-slate-500">Active since</div>
                  <div className="text-[12px] font-bold text-slate-800 flex items-center gap-1 mt-0.5"><Calendar className="w-3 h-3 text-slate-400" />{s.since}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase font-bold text-slate-500">SLA</div>
                  <div className="text-[11.5px] font-bold text-slate-700 mt-0.5">{s.sla}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 mb-2">
                <ShieldCheck className="w-3 h-3" style={{ color: meta.accent }} />
                <span className="font-semibold text-slate-700">Included in monthly retainer</span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="text-[10.5px] text-slate-500">Lead</div>
                <div className="text-[11.5px] font-bold text-slate-800">{s.lead}</div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
