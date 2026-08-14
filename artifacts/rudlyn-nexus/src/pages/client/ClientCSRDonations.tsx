import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Heart, Globe, MapPin, CheckCircle2, DollarSign, Sparkles,
  Users, Leaf, BookOpen, Hospital, HandHeart, Baby
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";

const BANNER_IMG = "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1600&q=85&fit=crop";

type NGOCategory = "Education" | "Healthcare" | "Environment" | "Livelihood" | "Women & Children";

const CAT_ICON: Record<NGOCategory, typeof Heart> = {
  Education:        BookOpen,
  Healthcare:       Hospital,
  Environment:      Leaf,
  Livelihood:       Users,
  "Women & Children": Baby,
};

const CAT_COLOR: Record<NGOCategory, string> = {
  Education:        B.primary,
  Healthcare:       B.magenta,
  Environment:      B.emerald,
  Livelihood:       B.gold,
  "Women & Children": B.violet,
};

type NGO = {
  id: string;
  name: string;
  tagline: string;
  category: NGOCategory;
  state: string;
  fcra: boolean;
  impact: string;
  totalRaised: number;
  donors: number;
  minDonation: number;
};

const NGOS: NGO[] = [
  {
    id: "cry",
    name: "CRY — Child Rights and You",
    tagline: "Protecting the rights of underprivileged children across India",
    category: "Women & Children",
    state: "Pan-India",
    fcra: true,
    impact: "3.2 million children reached · 24 states",
    totalRaised: 14_762,
    donors: 47,
    minDonation: 6,
  },
  {
    id: "akshaya",
    name: "Akshaya Patra Foundation",
    tagline: "Mid-day meals for school children, eradicating classroom hunger",
    category: "Education",
    state: "Pan-India",
    fcra: true,
    impact: "20 lakh+ meals served daily · 22,000+ schools",
    totalRaised: 11_667,
    donors: 34,
    minDonation: 9,
  },
  {
    id: "goonj",
    name: "Goonj",
    tagline: "Turning urban surplus into rural resource — livelihood & dignity",
    category: "Livelihood",
    state: "Pan-India",
    fcra: true,
    impact: "Reaches 4,000+ villages · 29 states",
    totalRaised: 7_738,
    donors: 28,
    minDonation: 6,
  },
  {
    id: "helpage",
    name: "HelpAge India",
    tagline: "Healthcare and dignity for India's elderly, especially the vulnerable",
    category: "Healthcare",
    state: "Pan-India",
    fcra: true,
    impact: "50 lakh elderly reached · mobile medical units",
    totalRaised: 5_000,
    donors: 19,
    minDonation: 6,
  },
  {
    id: "seedsagency",
    name: "SEEDS — Sustainable Environment and Ecological Development",
    tagline: "Climate resilience, disaster response and green livelihoods",
    category: "Environment",
    state: "Delhi / Pan-India",
    fcra: true,
    impact: "2M+ lives touched · 18 states · climate resilience",
    totalRaised: 3_690,
    donors: 14,
    minDonation: 12,
  },
  {
    id: "smile",
    name: "Smile Foundation",
    tagline: "Education, healthcare and livelihood for underprivileged children & women",
    category: "Women & Children",
    state: "Pan-India",
    fcra: true,
    impact: "15 lakh beneficiaries yearly · 400+ projects",
    totalRaised: 6_905,
    donors: 22,
    minDonation: 6,
  },
];

const AMOUNTS = [6, 12, 30, 60];

function fmtUSD(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

export default function ClientCSRDonations() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<NGOCategory | "All">("All");
  const [donating, setDonating] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [custom, setCustom] = useState<Record<string, string>>({});
  const [raised, setRaised] = useState<Record<string, number>>(
    Object.fromEntries(NGOS.map(n => [n.id, n.totalRaised]))
  );
  const [donorCount, setDonorCount] = useState<Record<string, number>>(
    Object.fromEntries(NGOS.map(n => [n.id, n.donors]))
  );

  const visible = filter === "All" ? NGOS : NGOS.filter(n => n.category === filter);
  const totalRaisedAll = Object.values(raised).reduce((s, v) => s + v, 0);
  const totalDonorsAll = Object.values(donorCount).reduce((s, v) => s + v, 0);

  const getAmt = (id: string, minDonation: number) =>
    custom[id] ? Number(custom[id]) : (amounts[id] ?? minDonation);

  const donate = (ngo: NGO) => {
    const amt = getAmt(ngo.id, ngo.minDonation);
    if (!amt || amt < ngo.minDonation) {
      toast({ title: `Minimum donation for ${ngo.name} is $${ngo.minDonation}` });
      return;
    }
    setDonating(ngo.id);
    setTimeout(() => {
      setRaised(r => ({ ...r, [ngo.id]: r[ngo.id] + amt }));
      setDonorCount(d => ({ ...d, [ngo.id]: d[ngo.id] + 1 }));
      setDonating(null);
      toast({
        title: `Donation confirmed — thank you!`,
        description: `$${amt} → ${ngo.name} · 80G certificate emailed within 7 days`,
      });
      setAmounts(a => ({ ...a, [ngo.id]: ngo.minDonation }));
      setCustom(c => ({ ...c, [ngo.id]: "" }));
    }, 900);
  };

  const CATS: (NGOCategory | "All")[] = ["All", "Education", "Healthcare", "Environment", "Livelihood", "Women & Children"];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Give Forward — NGO Donation Drive"
        subtitle="Support FCRA-registered, Rudlyn-vetted NGOs doing real work across India · Every donation is 80G-eligible and CSR-certifiable"
        image={BANNER_IMG}
        badge={{ label: "CSR · Social Impact · FY 2026–27" }}
        variant="executive"
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Verified NGOs"         value="6"                         icon={CheckCircle2} color={B.primary}  sub="FCRA-registered & vetted" />
          <StatCard label="Total Donated"          value={fmtUSD(totalRaisedAll)}    icon={DollarSign}   color={B.emerald}  sub="By Rudlyn partner companies" />
          <StatCard label="Companies Participating" value={String(totalDonorsAll)}   icon={Users}        color={B.gold}     sub="Across our partner base" />
          <StatCard label="States Covered"         value="29+"                       icon={MapPin}       color={B.violet}   sub="Across all NGOs combined" />
        </div>

        {/* Trust banner */}
        <div className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: `linear-gradient(120deg, ${B.dk} 0%, #065f46 100%)` }}>
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none" aria-hidden
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="relative">
            <div className="text-[10.5px] font-black uppercase tracking-[0.22em] text-white/60 mb-2">How Rudlyn vets every NGO</div>
            <p className="text-[13px] text-white/85 max-w-3xl leading-relaxed">
              Every NGO on this platform holds active FCRA registration, Section 12A/80G income-tax exemptions, and has been independently assessed by Rudlyn's CSR team for financial transparency, programme effectiveness and governance.
              Your company's donation is processed through our CSR facilitation account, and an 80G certificate is issued in your company's name within 7 working days.
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              {["FCRA registered", "80G certified", "Annual audit reports verified", "CSR certificate in 7 days"].map(t => (
                <span key={t} className="inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white/90">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />{t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* NGO grid */}
        <SectionCard title="Featured NGOs — choose your cause">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-5">
            {CATS.map(c => {
              const Icon = c === "All" ? Globe : CAT_ICON[c];
              const col = c === "All" ? B.ink : CAT_COLOR[c];
              return (
                <button key={c} onClick={() => setFilter(c)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all"
                  style={filter === c
                    ? { borderColor: col, backgroundColor: col + "15", color: col }
                    : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                  <Icon className="w-3.5 h-3.5" />{c}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visible.map(ngo => {
              const CatIcon = CAT_ICON[ngo.category];
              const catColor = CAT_COLOR[ngo.category];
              const amt = getAmt(ngo.id, ngo.minDonation);

              return (
                <div key={ngo.id} className="p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-lg transition-all">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: catColor + "18" }}>
                      <CatIcon className="w-5 h-5" style={{ color: catColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-black text-slate-900 leading-tight">{ngo.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{ngo.tagline}</div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: catColor + "15", color: catColor }}>
                      <CatIcon className="w-3 h-3" />{ngo.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" />FCRA
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      <MapPin className="w-3 h-3" />{ngo.state}
                    </span>
                  </div>

                  {/* Impact */}
                  <div className="text-[11.5px] text-slate-600 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: B.gold }} />
                    {ngo.impact}
                  </div>

                  {/* Raised bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-[10.5px] mb-1.5">
                      <span className="text-slate-500 font-bold">Raised by Rudlyn partners</span>
                      <span className="font-black text-slate-900">{fmtUSD(raised[ngo.id])}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min((raised[ngo.id] / 25_000) * 100, 100)}%`, backgroundColor: catColor }} />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">{donorCount[ngo.id]} partner companies</div>
                  </div>

                  {/* Amount selector */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {AMOUNTS.filter(a => a >= ngo.minDonation).map(a => (
                      <button key={a} type="button"
                        onClick={() => { setAmounts(am => ({ ...am, [ngo.id]: a })); setCustom(c => ({ ...c, [ngo.id]: "" })); }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all"
                        style={(!custom[ngo.id] && (amounts[ngo.id] ?? ngo.minDonation) === a)
                          ? { borderColor: catColor, backgroundColor: catColor + "12", color: catColor }
                          : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                        ${a}
                      </button>
                    ))}
                    <input
                      type="number" min={ngo.minDonation}
                      placeholder={`$${ngo.minDonation}+`}
                      value={custom[ngo.id] ?? ""}
                      onChange={e => { setCustom(c => ({ ...c, [ngo.id]: e.target.value })); setAmounts(a => ({ ...a, [ngo.id]: 0 })); }}
                      className="px-2.5 py-1 rounded-lg text-[11px] border border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white focus:outline-none w-24"
                    />
                  </div>

                  {/* Donate button */}
                  <button
                    onClick={() => donate(ngo)}
                    disabled={donating === ngo.id}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12.5px] font-black text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
                    style={{ background: `linear-gradient(135deg, ${catColor}, ${B.dk})` }}>
                    <HandHeart className="w-4 h-4" />
                    {donating === ngo.id ? "Processing…" : `Donate $${amt}`}
                  </button>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Footer note */}
        <div className="rounded-xl p-4 bg-slate-100 border border-slate-200 text-[11.5px] text-slate-600 flex items-start gap-3">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
          <span>
            All donations are processed through <strong>Rudlyn Technology Pvt. Ltd. CSR Account</strong> and disbursed to the chosen NGO within 15 working days.
            An <strong>80G certificate</strong> in your company's name is issued within 7 days and is CSR-filing ready under the Companies Act, 2013.
            For bulk donations above $1,200 or multi-year pledges, contact your Partner Success Manager.
          </span>
        </div>

      </div>
    </div>
  );
}
