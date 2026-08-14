import { Building2, Mail, MapPin, Phone, Globe, Shield, Calendar, Globe2, Handshake, ShieldCheck, TrendingUp, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { useAuth } from "@/lib/auth";
import { SUBSCRIPTION, ONBOARDED, INVOICES, fmtUSDK } from "@/lib/clientData";

export default function ClientProfile() {
  const { session } = useAuth();
  const ytd = INVOICES.reduce((s, i) => s + i.total, 0);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Partnership Profile"
        subtitle="Your Virtual GCC identity · Engagement details · Compliance posture & key contacts"
        image={IMGS.orgchart}
        badge={{ label: session?.clientCode ?? "Partner" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Virtual GCC identity hero */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Virtual GCC · Established in India</div>
              <div className="text-[20px] font-black mt-0.5">{session?.org}</div>
              <div className="text-[12px] text-white/70 mt-0.5 font-mono">{session?.clientCode}</div>
              <p className="text-[12px] text-white/80 mt-2 max-w-3xl leading-relaxed">
                You've built a global-grade offshore team in India — without incorporating an entity, hiring an HR team or handling any compliance yourself.
                That's your Virtual GCC, running on Rudlyn's global infrastructure.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  { icon: Globe2,      text: "Virtual GCC · India" },
                  { icon: ShieldCheck, text: "Rudlyn · Global Employer Partner" },
                  { icon: Handshake,   text: `Partnership since ${SUBSCRIPTION.startDate}` },
                  { icon: Shield,      text: "DPDP · ISO · SOC 2" },
                ].map(p => (
                  <span key={p.text} className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white">
                    <p.icon className="w-3 h-3" />{p.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Partnership"       value="25 mo"              icon={Calendar}  color={B.primary} sub={`Since ${SUBSCRIPTION.startDate}`} />
          <StatCard label="GCC Talent"        value={String(ONBOARDED.length)} icon={Building2} color={B.emerald} sub={`${ONBOARDED.filter(e => e.status === "active").length} active FTEs`} />
          <StatCard label="Lifetime Invested" value={fmtUSDK(ytd)}       icon={TrendingUp} color={B.gold}    sub="FY26 to date · USD" />
          <StatCard label="Compliance"        value="100%"               icon={ShieldCheck} color={B.violet}  sub="DPDP · ISO · SOC 2" />
        </div>

        {/* Organisation card */}
        <SectionCard title="Partnership details">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2 flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[20px] font-black text-white shadow-lg shrink-0"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                {(session?.org?.trim()?.[0] ?? "R").toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[20px] font-black text-slate-900">{session?.org}</div>
                <div className="text-[12px] text-slate-500 mt-1 font-mono">{session?.clientCode}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-[11.5px] text-slate-600">
                  <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {session?.email}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Mumbai · Bengaluru · Delhi NCR</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> +91 22 6649 0000</div>
                  <div className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-slate-400" /> Industry · Retail & Lifestyle</div>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200">
              <div className="text-[10.5px] uppercase font-bold tracking-widest text-slate-500">Primary partner contact</div>
              <div className="text-[14px] font-black text-slate-900 mt-2">{session?.name}</div>
              <div className="text-[11px] text-slate-500">{session?.designation}</div>
              <div className="text-[10.5px] font-mono text-slate-400 mt-1">{session?.email}</div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Compliance & legal"
          action={
            <Link href="/client/legal">
              <span className="flex items-center gap-1 text-[11px] font-bold cursor-pointer hover:opacity-80 transition-opacity" style={{ color: B.primary }}>
                Privacy & legal docs <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12px]">
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="text-[10px] uppercase font-bold text-slate-500">GST Number</div>
              <div className="text-[13px] font-mono font-bold mt-1">27AAACT1234M1Z9</div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="text-[10px] uppercase font-bold text-slate-500">PAN</div>
              <div className="text-[13px] font-mono font-bold mt-1">AAACT1234M</div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="text-[10px] uppercase font-bold text-slate-500">Rudlyn GSTIN</div>
              <div className="text-[13px] font-mono font-bold mt-1">{SUBSCRIPTION.gstNumber}</div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="text-[10px] uppercase font-bold text-slate-500">Rudlyn PAN</div>
              <div className="text-[13px] font-mono font-bold mt-1">{SUBSCRIPTION.panNumber}</div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
