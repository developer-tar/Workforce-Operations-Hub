import { Gift, Shield, CreditCard, Landmark, Coffee, Star, ChevronRight, CheckCircle2, ArrowRight, Plane, Smartphone, BookOpen, Heart } from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { OutlineBtn } from "@/components/ui/PageBanner";
import { Link } from "wouter";

const BANNER_IMG = "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1400&q=80&fit=crop";

const BENEFIT_STATS = [
  { label: "Insurance Cover",       value: "₹5L",    icon: Shield,    color: "#059669", sub: "Family floater" },
  { label: "Perks Value (Annual)",  value: "₹18,000", icon: Gift,      color: "#7C3AED", sub: "Total perks budget" },
  { label: "Perks Used (YTD)",      value: "₹6,400",  icon: CreditCard,color: B.primary, sub: "of annual budget" },
  { label: "Unclaimed Benefits",    value: "3",       icon: Star,      color: "#D97706", sub: "Claim before year-end" },
];

type Benefit = {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  value: string;
  desc: string;
  color: string;
  claimed?: boolean;
  claimedAmt?: string;
  totalAmt?: string;
  pct?: number;
  cta: string;
  href: string;
};

const BENEFITS: Benefit[] = [
  {
    icon: Shield, title: "Group Health Insurance", value: "₹5,00,000", color: "#059669",
    desc: "Comprehensive cashless health cover for you, spouse, children, and parents. Includes pre & post hospitalisation.",
    claimed: true, claimedAmt: "₹0", totalAmt: "₹5,00,000", pct: 0,
    cta: "View Policy", href: "/wellness",
  },
  {
    icon: Landmark, title: "Group Term Life Insurance", value: "₹50,00,000", color: B.primary,
    desc: "3× annual CTC term life cover provided by the company. Nominee details must be kept up to date.",
    claimed: true, claimedAmt: "Active", totalAmt: "₹50,00,000", pct: 100,
    cta: "Update Nominee", href: "/profile",
  },
  {
    icon: Coffee, title: "Cafeteria / Meal Benefit", value: "₹2,600/mo", color: "#D97706",
    desc: "Tax-exempt meal cards / cafeteria credit loaded monthly. Use at empanelled vendors and the office cafeteria.",
    claimed: false, claimedAmt: "₹1,800", totalAmt: "₹2,600", pct: 69,
    cta: "View Balance", href: "/payroll",
  },
  {
    icon: Plane, title: "LTA — Leave Travel Allowance", value: "₹25,000/yr", color: "#0891B2",
    desc: "Claim LTA for domestic travel expenses during annual or privilege leave. Submit bills within the policy window.",
    claimed: false, claimedAmt: "₹0", totalAmt: "₹25,000", pct: 0,
    cta: "Submit Claim", href: "/reimbursements",
  },
  {
    icon: BookOpen, title: "Learning & Certification Budget", value: "₹15,000/yr", color: "#7C3AED",
    desc: "Reimbursement for external courses, certifications, and professional books. Requires manager pre-approval.",
    claimed: false, claimedAmt: "₹4,600", totalAmt: "₹15,000", pct: 31,
    cta: "Submit Request", href: "/reimbursements",
  },
  {
    icon: Smartphone, title: "Mobile & Internet Allowance", value: "₹1,200/mo", color: "#059669",
    desc: "Monthly mobile and broadband reimbursement. Submit bills by 25th of each month to Payroll.",
    claimed: false, claimedAmt: "₹1,000", totalAmt: "₹1,200", pct: 83,
    cta: "Submit Bill", href: "/reimbursements",
  },
  {
    icon: Heart, title: "Gym & Wellness Reimbursement", value: "₹1,200/yr", color: "#DC2626",
    desc: "Annual reimbursement for gym membership or certified wellness app subscriptions.",
    claimed: false, claimedAmt: "₹400", totalAmt: "₹1,200", pct: 33,
    cta: "Claim Benefit", href: "/reimbursements",
  },
  {
    icon: Star, title: "ESOP — Employee Stock Options", value: "Band 4+", color: "#D97706",
    desc: "Eligible employees receive stock options as per the ESOP policy. Vesting schedule: 4-year cliff with quarterly vesting.",
    claimed: true, claimedAmt: "Granted", totalAmt: "See Policy", pct: 100,
    cta: "View ESOP Terms", href: "/policies",
  },
];

const PERKS = [
  { icon: "☕", title: "Office Cafeteria", desc: "Subsidised meals at all Rudlyn offices" },
  { icon: "🎓", title: "Udemy Business Access", desc: "Unlimited access to 20,000+ courses" },
  { icon: "🧘", title: "Headspace Premium", desc: "Free mindfulness & meditation app" },
  { icon: "📚", title: "O'Reilly Learning", desc: "Full access to tech books & videos" },
  { icon: "🚗", title: "Cab Allowance", desc: "Late-night office cab reimbursement" },
  { icon: "🎁", title: "Festival Gifting", desc: "Company gift on Diwali, Christmas & New Year" },
];

export default function Benefits() {
  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Benefits"
        subtitle="Insurance · Allowances · Perks · ESOP · Wellness benefits"
        image={BANNER_IMG}
        badge={{ label: "Benefits Portal" }}
        actions={
          <Link href="/reimbursements">
            <OutlineBtn icon={CreditCard}>Submit a Claim</OutlineBtn>
          </Link>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BENEFIT_STATS.map(s => (
            <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} color={s.color} sub={s.sub} />
          ))}
        </div>

        {/* Benefits grid */}
        <SectionCard title="Your Benefit Entitlements" icon={Gift}
          action={<span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: "#D9770612", color: "#D97706" }}>3 unclaimed benefits</span>}>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {BENEFITS.map(b => (
              <div key={b.title} className="rounded-xl border border-slate-100 p-4 hover:shadow-md transition-all group" style={{ backgroundColor: b.color + "04" }}>
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: b.color + "15" }}>
                    <b.icon className="w-5 h-5" style={{ color: b.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-bold text-slate-800">{b.title}</p>
                      <span className="text-[12px] font-black shrink-0" style={{ color: b.color }}>{b.value}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug mt-1">{b.desc}</p>
                  </div>
                </div>
                {b.pct !== undefined && typeof b.pct === "number" && b.claimedAmt !== "Active" && b.claimedAmt !== "Granted" && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Used: <span className="font-bold text-slate-600">{b.claimedAmt}</span></span>
                      <span>Limit: <span className="font-bold text-slate-600">{b.totalAmt}</span></span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${b.pct}%`, backgroundColor: b.pct > 80 ? "#DC2626" : b.color }} />
                    </div>
                  </div>
                )}
                {(b.claimedAmt === "Active" || b.claimedAmt === "Granted") && (
                  <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: "#059669" }}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> {b.claimedAmt}
                  </div>
                )}
                <Link href={b.href}>
                  <button className="w-full text-[11px] font-bold py-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all hover:opacity-80"
                    style={{ backgroundColor: b.color + "10", color: b.color, borderColor: b.color + "30" }}>
                    {b.cta} <ArrowRight className="w-3 h-3" />
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Perks & lifestyle */}
        <SectionCard title="Perks & Lifestyle Benefits" icon={Star}>
          <div className="p-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {PERKS.map(p => (
              <div key={p.title} className="rounded-xl border border-slate-100 p-4 text-center hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group">
                <span className="text-[28px] block mb-2">{p.icon}</span>
                <p className="text-[11px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{p.title}</p>
                <p className="text-[9px] text-slate-400 mt-1 leading-snug">{p.desc}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Footer info */}
        <div className="rounded-2xl p-5 border border-slate-100 bg-white flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
            <ChevronRight className="w-5 h-5" style={{ color: B.primary }} />
          </div>
          <div className="flex-1">
            <p className="text-[13px] font-bold text-slate-800">Need help with a benefit claim?</p>
            <p className="text-[11px] text-slate-500">Raise a reimbursement request or contact <span style={{ color: B.primary }}>benefits@rudlyn.com</span> for assistance.</p>
          </div>
          <Link href="/reimbursements">
            <button className="text-[12px] font-bold px-4 py-2 rounded-xl border transition-all hover:opacity-80 shrink-0"
              style={{ backgroundColor: B.primary + "10", color: B.primary, borderColor: B.primary + "30" }}>
              Go to Reimbursements →
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}
