import { useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Handshake, Users, Star, Send, CheckCircle2, Globe2, ArrowRight,
  Building2, Mail, Phone, Sparkles, Award, TrendingUp, ShieldCheck,
  Zap, Target, Crown
} from "lucide-react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { SUBSCRIPTION } from "@/lib/clientData";

const REFERRALS = [
  { id: "REF-2026-001", brand: "Myntra · Flipkart Group", contact: "Kezia Thomas", tier: "Strategic Referral Partner", status: "intro-made",  date: "2026-04-12" },
  { id: "REF-2026-002", brand: "Nykaa Beauty",            contact: "Preethi Nair",  tier: "Growth Referral Partner",    status: "meeting-set", date: "2026-05-01" },
];

const STATUS_META: Record<string, { label: string; bg: string; fg: string }> = {
  "intro-made":  { label: "Intro made",  bg: "#dbeafe", fg: "#1e40af" },
  "meeting-set": { label: "Meeting set", bg: "#fef3c7", fg: "#92400e" },
  "engaged":     { label: "Engaged",     bg: "#d1fae5", fg: "#065f46" },
  "converted":   { label: "Converted",   bg: "#ede9fe", fg: "#5b21b6" },
};

type Tier = {
  id: string;
  icon: typeof TrendingUp;
  badge: string;
  name: string;
  headline: string;
  employees: string;
  credit: string;
  creditINR: string;
  gradient: string;
  tone: string;
  toneBg: string;
  toneFg: string;
  creditUsable: string[];
  extras: { icon: typeof Sparkles; text: string }[];
  tagline: string;
};

const TIERS: Tier[] = [
  {
    id: "growth",
    icon: TrendingUp,
    badge: "Tier 1",
    name: "Growth Referral Partner",
    headline: "Strategic Growth Credit",
    employees: "3–10 employees onboarded",
    credit: "$750–$1,500",
    creditINR: "≈ ₹63,000–₹1,26,000",
    gradient: `linear-gradient(135deg, #1e40af 0%, ${B.primary} 100%)`,
    tone: B.primary,
    toneBg: "#dbeafe",
    toneFg: "#1e40af",
    creditUsable: [
      "HR operations process review",
      "Payroll & statutory advisory",
      "Employee onboarding optimisation",
      "Workforce analytics dashboard",
      "HR technology consultation",
    ],
    extras: [
      { icon: Sparkles, text: "1 free GCC operations audit" },
    ],
    tagline: "As a Growth Referral Partner, you receive Rudlyn Strategic Growth Credits to strengthen your workforce operations and people management capabilities.",
  },
  {
    id: "strategic",
    icon: Target,
    badge: "Tier 2",
    name: "Strategic Referral Partner",
    headline: "Strategic Growth Credit",
    employees: "10–30 employees onboarded",
    credit: "$3,000–$7,500",
    creditINR: "≈ ₹2,52,000–₹6,30,000",
    gradient: `linear-gradient(135deg, #065f46 0%, ${B.emerald} 100%)`,
    tone: B.emerald,
    toneBg: "#d1fae5",
    toneFg: "#065f46",
    creditUsable: [
      "Priority talent sourcing for open roles",
      "Workforce expansion planning",
      "Compliance & regulatory advisory",
      "GCC operating model consulting",
      "People analytics & reporting setup",
    ],
    extras: [
      { icon: Award,      text: "2 free executive advisory sessions" },
      { icon: Zap,        text: "Priority talent access · 6 months" },
    ],
    tagline: "Strategic Referral Partners receive service credits, priority access to Rudlyn's talent network, and executive advisory support for workforce scale.",
  },
  {
    id: "enterprise",
    icon: Crown,
    badge: "Tier 3",
    name: "Enterprise Ecosystem Partner",
    headline: "Strategic Partnership Credit",
    employees: "30+ employees onboarded",
    credit: "$10,000–$20,000",
    creditINR: "≈ ₹8,40,000–₹16,80,000",
    gradient: `linear-gradient(135deg, #78350f 0%, ${B.gold} 100%)`,
    tone: B.gold,
    toneBg: "#fef3c7",
    toneFg: "#78350f",
    creditUsable: [
      "Priority hiring & onboarding support",
      "GCC workforce expansion programme",
      "Preferred pricing on future headcount",
      "Global workforce mobility consulting",
      "Executive HR strategy advisory",
    ],
    extras: [
      { icon: ShieldCheck, text: "Quarterly executive advisory · 12 months" },
      { icon: Star,        text: "Preferred pricing on future expansion" },
      { icon: Handshake,   text: "Optional: joint case study, webinar or strategic partnership announcement" },
    ],
    tagline: "Enterprise Ecosystem Partners receive exclusive commercial, advisory, and workforce expansion benefits designed for long-term global growth.",
  },
];

export default function ClientReferral() {
  const { toast } = useToast();
  const [brand, setBrand]     = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail]     = useState("");
  const [note, setNote]       = useState("");
  const [items, setItems]     = useState(REFERRALS);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!brand.trim() || !contact.trim() || !email.trim()) {
      toast({ title: "Please fill in all required fields" });
      return;
    }
    const id = `REF-2026-${String(items.length + 3).padStart(3, "0")}`;
    setItems(prev => [{ id, brand: brand.trim(), contact: contact.trim(), tier: "Growth Referral Partner", status: "intro-made", date: new Date().toISOString().slice(0, 10) }, ...prev]);
    setBrand(""); setContact(""); setEmail(""); setNote("");
    toast({ title: "Introduction submitted", description: `${id} · Your PSM will reach out to ${contact.trim()} within 48 hours` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Rudlyn Strategic Referral Program"
        subtitle="Introduce a brand to Rudlyn's Virtual GCC model · Earn Strategic Growth Credits and priority benefits — scaled to the size of the engagement"
        image={IMGS.orgchart}
        badge={{ label: "Growth Partnership Benefits · FY27" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Partner tiers"      value="3 tiers"    icon={Crown}     color={B.gold}    sub="Growth · Strategic · Enterprise" />
          <StatCard label="Introductions made" value={String(items.length)} icon={Handshake} color={B.primary} sub="From your network" />
          <StatCard label="Meetings set"       value={String(items.filter(r => r.status === "meeting-set" || r.status === "engaged" || r.status === "converted").length)} icon={Users} color={B.emerald} sub="Progressing" />
          <StatCard label="Response SLA"       value="48 hrs"     icon={Star}      color={B.violet}  sub="First PSM outreach" />
        </div>

        {/* Programme overview banner */}
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, ${B.primary} 100%)` }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/60">Rudlyn Growth Partnership Benefits</div>
              <div className="text-[18px] font-black mt-0.5">You introduce. We do the rest. You grow.</div>
              <p className="text-[12px] text-white/80 mt-1.5 max-w-3xl leading-relaxed">
                Know a brand — or a growth/marketing leader — who could benefit from a Rudlyn Virtual GCC?
                Submit an introduction below. Your PSM reaches out warmly within 48 hours, owns the entire
                conversation, and keeps you informed. The <span className="font-bold text-white">Strategic Growth Credits</span> and
                priority benefits you earn are scaled to the number of employees onboarded — the more you help
                us grow, the more you receive.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {["Warm intro only — no cold outreach", "Full progress visibility", "Credits credited within 30 days of conversion"].map(p => (
                  <span key={p} className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white">
                    <CheckCircle2 className="w-3 h-3" />{p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ─── Tier cards ────────────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[16px] font-black text-slate-900">Growth Partnership Benefits · by tier</div>
              <div className="text-[11.5px] text-slate-500 mt-0.5">Benefits scale with the number of employees onboarded via your introduction</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {TIERS.map(tier => {
              const Icon = tier.icon;
              return (
                <div key={tier.id} className="rounded-2xl border overflow-hidden flex flex-col" style={{ borderColor: tier.tone + "30" }}>

                  {/* Header */}
                  <div className="p-5 text-white" style={{ background: tier.gradient }}>
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/15">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-[0.18em] px-2 py-0.5 rounded-full bg-white/20 text-white">
                        {tier.badge}
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="text-[15px] font-black text-white leading-snug">{tier.name}</div>
                      <div className="text-[10.5px] font-bold text-white/70 mt-0.5">{tier.employees}</div>
                    </div>
                    <div className="mt-4 p-3 rounded-xl bg-white/10">
                      <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/60">{tier.headline}</div>
                      <div className="text-[20px] font-black text-white mt-0.5">{tier.credit}</div>
                      <div className="text-[10px] text-white/55 font-mono mt-0.5">{tier.creditINR}</div>
                    </div>
                  </div>

                  {/* Credit usable for */}
                  <div className="p-4 bg-white border-b border-slate-100 flex-1">
                    <div className="text-[9.5px] font-bold uppercase tracking-widest text-slate-400 mb-2">Credits usable for</div>
                    <div className="space-y-1.5">
                      {tier.creditUsable.map(u => (
                        <div key={u} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: tier.tone }} />
                          <span className="text-[11.5px] text-slate-700">{u}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extras */}
                  <div className="p-4 bg-white">
                    <div className="text-[9.5px] font-bold uppercase tracking-widest text-slate-400 mb-2">Additional benefits</div>
                    <div className="space-y-2">
                      {tier.extras.map(ex => {
                        const ExIcon = ex.icon;
                        return (
                          <div key={ex.text} className="flex items-start gap-2">
                            <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                              style={{ backgroundColor: tier.toneBg }}>
                              <ExIcon className="w-3 h-3" style={{ color: tier.toneFg }} />
                            </div>
                            <span className="text-[11.5px] text-slate-700 leading-snug">{ex.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tagline */}
                  <div className="px-4 pb-4 bg-white">
                    <div className="p-3 rounded-xl text-[10.5px] italic leading-relaxed"
                      style={{ backgroundColor: tier.toneBg, color: tier.toneFg }}>
                      "{tier.tagline}"
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 px-1 text-[10.5px] text-slate-400 italic">
            Strategic Growth Credits are not cash, commission, affiliate rewards or cashback.
            Credits are applied to Rudlyn service invoices or redeemed as scoped service hours — confirmed in writing by your PSM at conversion.
            "Employees onboarded" refers to Rudlyn FTEs placed with the referred brand under an active engagement.
          </div>
        </div>

        {/* Simple comparison table */}
        <SectionCard title="Tier comparison at a glance">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pb-2 pr-4">Referral size</th>
                  <th className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pb-2 pr-4">Partner tier</th>
                  <th className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pb-2 pr-4">Main benefit</th>
                  <th className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pb-2">Additional</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    size: "3–10 employees",
                    tier: "Growth Referral Partner",
                    toneC: "#1e40af",
                    toneBg: "#dbeafe",
                    main: "$750–$1,500 credit + free audit",
                    extra: "HR ops audit + workforce advisory",
                  },
                  {
                    size: "10–30 employees",
                    tier: "Strategic Referral Partner",
                    toneC: "#065f46",
                    toneBg: "#d1fae5",
                    main: "$3,000–$7,500 credit + advisory",
                    extra: "Priority talent access · 6 months",
                  },
                  {
                    size: "30+ employees",
                    tier: "Enterprise Ecosystem Partner",
                    toneC: "#78350f",
                    toneBg: "#fef3c7",
                    main: "$10,000–$20,000 credit + exec advisory",
                    extra: "Preferred pricing + partnership announcement",
                  },
                ].map((row, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <span className="text-[12px] font-bold text-slate-900">{row.size}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-block text-[10.5px] font-bold px-2 py-0.5 rounded"
                        style={{ backgroundColor: row.toneBg, color: row.toneC }}>
                        {row.tier}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-[12px] text-slate-700">{row.main}</span>
                    </td>
                    <td className="py-3">
                      <span className="text-[11.5px] text-slate-500">{row.extra}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* Form + PSM */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3">
            <SectionCard title="Make an introduction">
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Brand / Company *</label>
                    <input value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g. Nykaa · FSN E-Commerce" required
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Contact name *</label>
                    <input value={contact} onChange={e => setContact(e.target.value)} placeholder="Full name of the contact" required
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Contact email *</label>
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="contact@brand.com" required
                    className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Context / how you know them</label>
                  <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                    placeholder="Their workforce challenges, team size, current HR setup, why you think they'd benefit from a Rudlyn Virtual GCC…"
                    className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400 resize-none" />
                </div>
                <button type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12.5px] font-bold text-white shadow-md hover:opacity-90 transition-opacity"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                  <Send className="w-3.5 h-3.5" /> Submit introduction
                </button>
              </form>
            </SectionCard>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <SectionCard title="Your Partner Success Manager">
              <div className="text-center">
                <div className="relative inline-block mx-auto">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[18px] font-bold text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>IV</div>
                  <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
                </div>
                <div className="text-[14px] font-black text-slate-900 mt-2">{SUBSCRIPTION.csm.name}</div>
                <div className="text-[11px] text-slate-500">{SUBSCRIPTION.csm.role}</div>
                <div className="mt-3 space-y-2 text-left">
                  <a href={`mailto:${SUBSCRIPTION.csm.email}`} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50">
                    <Mail className="w-3.5 h-3.5" style={{ color: B.primary }} />
                    <span className="text-[11.5px] text-slate-700">{SUBSCRIPTION.csm.email}</span>
                  </a>
                  <a href={`tel:${SUBSCRIPTION.csm.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50">
                    <Phone className="w-3.5 h-3.5" style={{ color: B.emerald }} />
                    <span className="text-[11.5px] font-mono text-slate-700">{SUBSCRIPTION.csm.phone}</span>
                  </a>
                </div>
              </div>
            </SectionCard>

            <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
              <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500">What happens next</div>
              {[
                { step: "01", text: "You submit the introduction form" },
                { step: "02", text: "PSM reaches out within 48 hrs" },
                { step: "03", text: "Rudlyn owns the full conversation" },
                { step: "04", text: "You receive progress updates" },
                { step: "05", text: "Credits confirmed at onboarding" },
              ].map(s => (
                <div key={s.step} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>{s.step}</div>
                  <div className="text-[12px] text-slate-700">{s.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Referral tracker */}
        <SectionCard title="Your introductions · all time">
          {items.length === 0 ? (
            <div className="text-center py-10 text-[13px] text-slate-400">No introductions yet — submit your first one above.</div>
          ) : (
            <div className="space-y-2.5">
              {items.map(r => {
                const meta = STATUS_META[r.status] ?? STATUS_META["intro-made"];
                return (
                  <div key={r.id} className="flex items-center gap-4 p-3.5 rounded-xl border border-slate-200 bg-white hover:shadow-sm transition-all flex-wrap">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                      <Building2 className="w-4 h-4" style={{ color: B.primary }} />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <div className="text-[13px] font-black text-slate-900">{r.brand}</div>
                      <div className="text-[10.5px] text-slate-500">{r.id} · {r.contact} · {r.date}</div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 italic">{r.tier}</span>
                    <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded" style={{ backgroundColor: meta.bg, color: meta.fg }}>{meta.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        <div className="flex items-center justify-center pt-2">
          <Link href="/client/support">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer">
              Questions? Talk to your PSM <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
