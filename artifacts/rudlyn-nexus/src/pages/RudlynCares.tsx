import { useState } from "react";
import { Link } from "wouter";
import {
  Heart, HeartHandshake, Users, Clock, Star, CheckCircle2,
  Leaf, BookOpen, Globe, Shield, ArrowRight, Zap,
  IndianRupee, Calendar, MapPin, Award, ChevronRight
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { PrimaryBtn, OutlineBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

const BANNER_IMG = "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1400&q=80&fit=crop";
const MAGENTA = "#C026D3";

const STATS = [
  { label: "Causes Supported",   value: "18",   icon: Heart,         color: MAGENTA,   sub: "NGOs active this year" },
  { label: "Rudlyners Giving",   value: "214",  icon: Users,         color: B.primary, sub: "Participating this cycle" },
  { label: "Volunteer Hours",    value: "1,840",icon: Clock,         color: "#059669", sub: "Collectively logged" },
  { label: "Company Matching",   value: "₹6L",  icon: IndianRupee,  color: B.gold,    sub: "Matched this FY" },
];

const CAUSES = [
  {
    id: "education",
    tag: "Education",
    icon: BookOpen,
    color: B.primary,
    title: "Teach & Transform",
    desc: "Support digital literacy programmes for school-going girls in rural Telangana and Andhra Pradesh.",
    ngo: "Pratham Foundation",
    impact: "1 child · ₹500/month",
    participants: 68,
    rudlynMatch: "1:1 match",
  },
  {
    id: "environment",
    tag: "Environment",
    icon: Leaf,
    color: "#059669",
    title: "Green Hyderabad",
    desc: "Tree plantation drives and lake clean-up events. 2 Saturdays per quarter near our Hyderabad office.",
    ngo: "Haritha Haram Trust",
    impact: "2 hrs/quarter",
    participants: 42,
    rudlynMatch: "1 hr CSR leave",
  },
  {
    id: "wellbeing",
    tag: "Wellbeing",
    icon: Heart,
    color: MAGENTA,
    title: "Old Age Companion",
    desc: "Weekly virtual conversations with senior citizens at partner care homes. 1 hour per week — profoundly meaningful.",
    ngo: "Silver Innings Foundation",
    impact: "1 hr / week",
    participants: 31,
    rudlynMatch: "1 hr CSR leave",
  },
  {
    id: "hunger",
    tag: "Hunger",
    icon: Globe,
    color: "#D97706",
    title: "Feed a Family",
    desc: "Monthly contribution to dry-ration kits distributed to daily-wage families in Hyderabad slums.",
    ngo: "Robin Hood Army",
    impact: "₹250 / family / month",
    participants: 89,
    rudlynMatch: "1:1 match",
  },
];

const MY_PLEDGES = [
  { cause: "Teach & Transform",   ngo: "Pratham",          amount: "₹500/mo", since: "Jan 2026", status: "Active" },
  { cause: "Green Hyderabad",     ngo: "Haritha Haram",    amount: "4 hrs",   since: "Mar 2026", status: "Active" },
];

const EVENTS = [
  { title: "Lake Hussain Sagar Clean-up Drive",   date: "Sat, 29 Aug",   type: "In-person",     spots: 12 },
  { title: "Teach & Transform — Tutor Onboarding",date: "Wed, 2 Sep",    type: "Virtual",       spots: 8  },
  { title: "Robin Hood Army — Food Run",           date: "Sun, 6 Sep",    type: "In-person",     spots: 20 },
  { title: "Silver Innings — Companion Call",      date: "Sat, 12 Sep",   type: "Virtual",       spots: 5  },
];

export default function RudlynCares() {
  const { toast } = useToast();
  const [selectedCause, setSelectedCause] = useState<string | null>(null);
  const [amount, setAmount] = useState("500");
  const [mode, setMode] = useState("Monthly donation");
  const [joined, setJoined] = useState<string | null>(null);

  const joinCause = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCause) {
      toast({ title: "Pick a cause first", description: "Select one of the four cause areas above.", variant: "destructive" });
      return;
    }
    setJoined(selectedCause);
    toast({ title: "You're in!", description: "Your pledge has been registered. Rudlyn matches your contribution." });
  };

  const joinEvent = (title: string) => {
    toast({ title: "Registered!", description: `You're signed up for "${title}". Check your calendar for details.` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Rudlyn Cares"
        subtitle="Give back where you live · Education · Environment · Wellbeing · Rudlyn matches your time & money"
        image={BANNER_IMG}
        badge={{ label: "Community Impact", color: MAGENTA }}
        actions={
          <>
            <OutlineBtn icon={Calendar}>Volunteer events</OutlineBtn>
            <PrimaryBtn icon={Heart}>Join a cause</PrimaryBtn>
          </>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Company matching banner */}
        <div className="rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-5"
          style={{ background: `linear-gradient(135deg, ${B.dk}f5, ${MAGENTA}cc)` }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-black text-white mb-1">Rudlyn matches your contribution — every time</p>
            <p className="text-[12px] text-white/70">Every rupee you donate to an education or hunger cause is matched 1:1 by Rudlyn. Volunteer time earns 1 hour of CSR leave per session logged.</p>
          </div>
          <div className="shrink-0">
            <Link href="/policies">
              <button className="text-[11px] font-bold px-4 py-2 rounded-xl border border-white/30 text-white hover:bg-white/10 transition-all">
                Read CSR policy →
              </button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Causes grid */}
            <div>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Choose your cause</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CAUSES.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCause(c.id === selectedCause ? null : c.id)}
                    className="text-left bg-white rounded-2xl border-2 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
                    style={{ borderColor: c.id === selectedCause ? c.color : "transparent", boxShadow: c.id === selectedCause ? `0 0 0 2px ${c.color}30` : undefined }}>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: c.color + "15" }}>
                        <c.icon className="w-5 h-5" style={{ color: c.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full inline-block mb-1"
                          style={{ backgroundColor: c.color + "15", color: c.color }}>{c.tag}</span>
                        <p className="text-[14px] font-black text-slate-800 leading-tight">{c.title}</p>
                        <p className="text-[11px] font-semibold mt-0.5" style={{ color: c.color }}>{c.ngo}</p>
                      </div>
                      {c.id === selectedCause && <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: c.color }} />}
                    </div>
                    <p className="text-[12px] text-slate-500 leading-relaxed mb-3">{c.desc}</p>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {c.impact}
                      </span>
                      <span className="text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3" /> {c.participants} Rudlyners
                      </span>
                      <span className="font-bold px-2 py-0.5 rounded-full text-[9px]"
                        style={{ backgroundColor: c.color + "15", color: c.color }}>
                        Rudlyn: {c.rudlynMatch}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pledge form */}
            {joined ? (
              <div className="bg-white rounded-2xl border-2 shadow-sm p-8 text-center" style={{ borderColor: MAGENTA + "40" }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: MAGENTA + "15" }}>
                  <Heart className="w-8 h-8" style={{ color: MAGENTA }} />
                </div>
                <p className="text-[20px] font-black text-slate-800 mb-2">You're making a difference!</p>
                <p className="text-[13px] text-slate-500 mb-4">
                  Your pledge for <strong>{CAUSES.find(c => c.id === joined)?.title}</strong> is confirmed.<br />
                  Rudlyn will match your contribution automatically every month.
                </p>
                <button onClick={() => setJoined(null)} className="text-[12px] font-bold underline" style={{ color: B.primary }}>
                  Update my pledge
                </button>
              </div>
            ) : (
              <FormCard title="Register your pledge">
                <form onSubmit={joinCause} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field label="Contribution type">
                      <select value={mode} onChange={e => setMode(e.target.value)} className={inputCls}>
                        {["Monthly donation", "One-time donation", "Volunteer hours", "Both"].map(m => <option key={m}>{m}</option>)}
                      </select>
                    </Field>
                    {mode.includes("donation") && (
                      <Field label="Amount (₹/month or one-time)">
                        <select value={amount} onChange={e => setAmount(e.target.value)} className={inputCls}>
                          {["250", "500", "1000", "2000", "5000"].map(a => <option key={a}>₹{a}</option>)}
                        </select>
                      </Field>
                    )}
                    {mode.includes("hours") && (
                      <Field label="Hours per month">
                        <select className={inputCls}>
                          {["1", "2", "4", "8"].map(h => <option key={h}>{h} hrs</option>)}
                        </select>
                      </Field>
                    )}
                  </div>
                  {!selectedCause && (
                    <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5" /> Select a cause above before pledging
                    </p>
                  )}
                  <div className="flex items-start gap-2 p-3 rounded-xl text-[11px]" style={{ backgroundColor: MAGENTA + "08" }}>
                    <HeartHandshake className="w-4 h-4 shrink-0 mt-0.5" style={{ color: MAGENTA }} />
                    <span className="text-slate-600">Donations are deducted from your salary and you receive an <strong>80G tax receipt</strong>. Rudlyn matches eligible contributions and credits CSR leave for volunteering sessions.</span>
                  </div>
                  <PrimarySubmitBtn>
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" /> Join the cause
                    </span>
                  </PrimarySubmitBtn>
                </form>
              </FormCard>
            )}

            {/* My pledges */}
            {MY_PLEDGES.length > 0 && (
              <SectionCard title="My Active Pledges" icon={Award} iconColor={MAGENTA}>
                <div className="divide-y divide-slate-50">
                  {MY_PLEDGES.map(p => (
                    <div key={p.cause} className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50/60 transition-colors">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: MAGENTA + "15" }}>
                        <Heart className="w-4 h-4" style={{ color: MAGENTA }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-slate-800">{p.cause}</p>
                        <p className="text-[11px] text-slate-400">{p.ngo} · Since {p.since}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[12px] font-bold" style={{ color: MAGENTA }}>{p.amount}</p>
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "#05966915", color: "#059669" }}>{p.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Upcoming events */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4" style={{ color: MAGENTA }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Upcoming Events</span>
              </div>
              <div className="space-y-3">
                {EVENTS.map(ev => (
                  <div key={ev.title} className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all">
                    <p className="text-[12px] font-bold text-slate-800 leading-snug mb-1.5">{ev.title}</p>
                    <div className="flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>{ev.date}</span>
                        <span className="px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: B.primary + "12", color: B.primary }}>{ev.type}</span>
                      </div>
                      <span className="text-slate-400">{ev.spots} spots left</span>
                    </div>
                    <button
                      onClick={() => joinEvent(ev.title)}
                      className="mt-2 w-full text-[11px] font-bold py-1.5 rounded-lg border transition-all hover:text-white"
                      style={{ borderColor: MAGENTA + "40", color: MAGENTA }}
                      onMouseEnter={e => { (e.target as HTMLElement).style.backgroundColor = MAGENTA; (e.target as HTMLElement).style.color = "white"; }}
                      onMouseLeave={e => { (e.target as HTMLElement).style.backgroundColor = "transparent"; (e.target as HTMLElement).style.color = MAGENTA; }}>
                      Register →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Impact summary */}
            <div className="rounded-2xl p-5 relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${B.dk}, ${MAGENTA}bb)` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <HeartHandshake className="w-5 h-5 mb-3" style={{ color: B.gold }} />
                <p className="text-[12px] font-black text-white mb-3">CSR Benefits for You</p>
                <div className="space-y-2 text-[11px]">
                  {[
                    ["80G tax receipt",   "All donations"],
                    ["CSR leave credit",  "1 hr per session"],
                    ["Company matching",  "Upto ₹5,000/yr"],
                    ["Cares Badge",       "After 10 hrs/yr"],
                    ["Annual report",     "Top contributors"],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-2">
                      <span className="text-white/50">{k}</span>
                      <span className="text-white font-bold text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* NGO partners */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-[12px] font-bold mb-3" style={{ color: B.primary }}>Our NGO Partners</p>
              <div className="space-y-2">
                {[
                  { name: "Pratham Foundation",       focus: "Education", color: B.primary },
                  { name: "Robin Hood Army",           focus: "Hunger",    color: "#D97706" },
                  { name: "Haritha Haram Trust",       focus: "Environment", color: "#059669" },
                  { name: "Silver Innings Foundation", focus: "Elderly",   color: MAGENTA },
                ].map(n => (
                  <div key={n.name} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: n.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-slate-700 truncate">{n.name}</p>
                      <p className="text-[10px] text-slate-400">{n.focus}</p>
                    </div>
                    <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
