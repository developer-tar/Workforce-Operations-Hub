import {
  ShieldCheck, Building2, FileCheck, AlertTriangle, Calendar, BadgeCheck,
  Lock, Scale
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { EOR_COMPLIANCE, ONBOARDED } from "@/lib/clientData";

const STATUS_META = {
  compliant:        { bg: "#d1fae5", fg: "#065f46", icon: BadgeCheck,    label: "Compliant" },
  "renewal-due":    { bg: "#fef3c7", fg: "#92400e", icon: Calendar,      label: "Renewal due" },
  "action-needed":  { bg: "#fee2e2", fg: "#991b1b", icon: AlertTriangle, label: "Action needed" },
} as const;

export default function ClientCompliance() {
  const items = EOR_COMPLIANCE.items;
  const compliantCount = items.filter(i => i.status === "compliant").length;
  const dueCount = items.filter(i => i.status === "renewal-due").length;
  const overall = Math.round(compliantCount / items.length * 100);
  const fteEorClean = ONBOARDED.filter(e => e.eorStatus === "compliant").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="GCC Compliance"
        subtitle="Rudlyn is your Global Employer Partner in India · All payroll, labour-law, data-protection and InfoSec is fully managed for your offshore team"
        image={IMGS.approvals}
        badge={{ label: `${overall}% compliant` }}
        variant="executive"
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Compliance Score" value={`${overall}%`} icon={ShieldCheck} color={B.emerald} sub={`${compliantCount}/${items.length} areas current`} />
          <StatCard label="Team Compliance" value={`${fteEorClean}/${ONBOARDED.length}`} icon={BadgeCheck} color={B.primary} sub="Payroll, global compliance, BGV" />
          <StatCard label="Renewals Due"     value={String(dueCount)} icon={Calendar} color={B.gold} sub="Tracked by PSM" />
          <StatCard label="Next Audit"       value={EOR_COMPLIANCE.nextAudit} icon={FileCheck} color={B.violet} sub={`Last audit ${EOR_COMPLIANCE.lastAudit}`} />
        </div>

        {/* Legal employer card */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Your Global Employer Partner</div>
              <div className="text-[18px] font-black mt-0.5">{EOR_COMPLIANCE.legalEmployer}</div>
              <div className="text-[12px] text-white/80 mt-1">{EOR_COMPLIANCE.jurisdiction}</div>
              <div className="flex flex-wrap gap-2 mt-3">
                <Pill icon={Lock} text="DPDP Act compliant" />
                <Pill icon={ShieldCheck} text="Compliance handled by Rudlyn" />
                <Pill icon={Scale} text="POSH Act compliant" />
                <Pill icon={BadgeCheck} text="Net 30 · GST registered" />
              </div>
            </div>
          </div>
        </div>

        {/* Compliance items grid */}
        <SectionCard title="Statutory & regulatory posture">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map(item => {
              const meta = STATUS_META[item.status as keyof typeof STATUS_META];
              const Ico = meta.icon;
              return (
                <div key={item.area} className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all bg-white">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="text-[13px] font-black text-slate-900">{item.area}</div>
                    <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1"
                      style={{ backgroundColor: meta.bg, color: meta.fg }}>
                      <Ico className="w-2.5 h-2.5" />{meta.label}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-slate-600 leading-relaxed">{item.detail}</div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    <Calendar className="w-3 h-3" /> Last filed: <span className="font-semibold text-slate-700">{item.lastFiled}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* What you avoid */}
        <SectionCard title="What Rudlyn handles · so you don't">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { t: "No Indian entity setup", d: "Skip the 12–18 month timeline and millions in capex required to incorporate a GCC." },
              { t: "No payroll team needed", d: "Salary, PF, ESI, gratuity, TDS, professional tax — Rudlyn People Ops files everything." },
              { t: "No labour-law exposure", d: "Shops & Establishment, POSH, LWF, contract labour — Rudlyn carries the legal liability." },
              { t: "No data-protection risk", d: "DPDP-aware processing under your DPA. Rudlyn handles your team's data with the care you'd expect from a long-term partner." },
              { t: "No HR back-office", d: "Onboarding, BGV, contracts, exits, F&F — handled invisibly inside Nexus." },
              { t: "No statutory chasing", d: "Returns, audits, renewals, inspections — your PSM keeps you informed, not involved." },
            ].map(card => (
              <div key={card.t} className="p-4 rounded-2xl border border-slate-200 bg-white">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: B.emerald + "18" }}>
                  <BadgeCheck className="w-4 h-4" style={{ color: B.emerald }} />
                </div>
                <div className="text-[12.5px] font-black text-slate-900">{card.t}</div>
                <div className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">{card.d}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function Pill({ icon: Icon, text }: { icon: typeof ShieldCheck; text: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white">
      <Icon className="w-3 h-3" />{text}
    </span>
  );
}
