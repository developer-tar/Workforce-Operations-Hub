import { useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  GraduationCap, BookOpen, Heart, Users, MapPin, Star,
  DollarSign, CheckCircle2, Sparkles, School, Award,
  Clock, Lightbulb, CalendarCheck, Mic, Laptop,
  ArrowRight, UserCheck, BookMarked, Presentation,
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";

const BANNER_IMG = "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1600&q=85&fit=crop";

// ── Teaching slots ────────────────────────────────────────────────────────────
type TeachSlot = {
  id: string; subject: string; school: string; state: string;
  date: string; duration: string; format: "Online" | "In-person" | "Hybrid";
  spotsTotal: number; spotsLeft: number;
};

const TEACH_SLOTS: TeachSlot[] = [
  { id: "ts1", subject: "Mathematics — Class 9–10",          school: "Govt. High School, Nalanda",         state: "Bihar",       date: "14 Jun 2026", duration: "90 min", format: "Online",     spotsTotal: 5, spotsLeft: 2 },
  { id: "ts2", subject: "Computer Basics & MS Office",       school: "Saraswati Govt. School, Bhopal",    state: "MP",          date: "21 Jun 2026", duration: "2 hrs",  format: "Online",     spotsTotal: 5, spotsLeft: 4 },
  { id: "ts3", subject: "English Communication",             school: "Govt. Girls School, Bikaner",        state: "Rajasthan",   date: "28 Jun 2026", duration: "60 min", format: "Online",     spotsTotal: 6, spotsLeft: 1 },
  { id: "ts4", subject: "Career Awareness & Goal Setting",   school: "Govt. Higher Secondary, Cuttack",   state: "Odisha",      date: "5 Jul 2026",  duration: "90 min", format: "Hybrid",     spotsTotal: 5, spotsLeft: 3 },
  { id: "ts5", subject: "Science — Class 7–8",               school: "Govt. Middle School, Hazaribagh",   state: "Jharkhand",   date: "12 Jul 2026", duration: "2 hrs",  format: "Online",     spotsTotal: 5, spotsLeft: 2 },
  { id: "ts6", subject: "Digital Literacy & Internet Safety", school: "Govt. School, Mysuru",             state: "Karnataka",   date: "19 Jul 2026", duration: "60 min", format: "Online",     spotsTotal: 6, spotsLeft: 5 },
];

const FORMAT_COLOR: Record<TeachSlot["format"], string> = {
  Online:     B.primary,
  "In-person": B.emerald,
  Hybrid:     B.violet,
};

// ── Expertise types ───────────────────────────────────────────────────────────
const EXPERTISE_TYPES = [
  { id: "career-talk",  icon: Mic,          color: B.magenta,  label: "Career Talk",     desc: "45–60 min live session sharing your career journey, industry insights and advice for students exploring their first steps." },
  { id: "workshop",     icon: Presentation, color: B.primary,  label: "Skills Workshop", desc: "2–3 hr hands-on workshop on a topic you know deeply — Excel, Python basics, design thinking, public speaking, finance." },
  { id: "mentorship",   icon: UserCheck,    color: B.violet,   label: "1:1 Mentorship",  desc: "Commit to monthly 30-min sessions with one assigned student for one academic year. The highest-impact thing you can do." },
  { id: "mock-intv",    icon: BookMarked,   color: B.gold,     label: "Mock Interviews", desc: "Run mock college or scholarship interviews over video. Students practice in a safe space; you give direct, honest feedback." },
];

// ── Impact stories ────────────────────────────────────────────────────────────
const IMPACT_STORIES = [
  { name: "Priya Kumari",  age: 16, state: "Bihar",     story: "Dropped out at 14 to help her family. Rudlyn Shiksha provided a scholarship, a laptop and a mentor. She cleared Class 12 with 91% and is now pursuing engineering.", sponsor: "Horizon Foods CSR Fund", initials: "PK", color: B.primary },
  { name: "Arjun Das",     age: 15, state: "Odisha",    story: "First in his village to use the internet. Rudlyn's digital learning kit gave him access to NCERT videos and coding basics. His school now has 40 enrolled on the programme.", sponsor: "Horizon Foods Scholarship", initials: "AD", color: B.violet },
  { name: "Sameera Bano",  age: 17, state: "Rajasthan", story: "Her parents wanted her to marry at 15. With Rudlyn Shiksha support and a female mentor, she stayed in school, won a state science competition and secured a scholarship to a Jaipur college.", sponsor: "Horizon Foods Girl-Child Fund", initials: "SB", color: B.magenta },
];

const PROGRAMMES = [
  { icon: Award,    label: "Merit Scholarship",   desc: "$143/yr per student · covers books, transport & exam fees",              color: B.gold },
  { icon: School,   label: "Digital Learning Kit", desc: "Tablet + data SIM + curated NCERT content · one per beneficiary school", color: B.primary },
  { icon: Users,    label: "Mentor Match",         desc: "One Rudlyn volunteer mentor per student · monthly 1:1 career guidance",  color: B.violet },
  { icon: BookOpen, label: "Infrastructure Grant", desc: "Library books, science equipment & furniture for under-resourced schools", color: B.emerald },
];

const AMOUNTS = [6, 12, 30, 60, 120];

type Tab = "money" | "time" | "expertise";

const TABS: { id: Tab; label: string; icon: typeof Heart; color: string; tagline: string }[] = [
  { id: "money",    label: "Contribute Money",   icon: DollarSign,  color: B.gold,    tagline: "Fund scholarships, kits & infrastructure — 80G eligible" },
  { id: "time",     label: "Volunteer to Teach", icon: Clock,       color: B.primary, tagline: "Give a class, run a session, show up in a classroom" },
  { id: "expertise",label: "Share Expertise",    icon: Lightbulb,   color: B.violet,  tagline: "Career talks, workshops, mentorship & mock interviews" },
];

export default function ClientCSREducation() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("money");

  // Money form state
  const [amount, setAmount] = useState<number | "">(30);
  const [custom, setCustom] = useState("");
  const [freq, setFreq] = useState<"one-time" | "monthly" | "quarterly">("monthly");
  const [mName, setMName] = useState("");
  const [dedication, setDedication] = useState("");
  const [submittingMoney, setSubmittingMoney] = useState(false);

  // Teach state
  const [signedUp, setSignedUp] = useState<Set<string>>(new Set());
  const [slotSpots, setSlotSpots] = useState<Record<string, number>>(
    Object.fromEntries(TEACH_SLOTS.map(s => [s.id, s.spotsLeft]))
  );

  // Expertise form state
  const [expType, setExpType] = useState("career-talk");
  const [expName, setExpName] = useState("");
  const [expRole, setExpRole] = useState("");
  const [expTopic, setExpTopic] = useState("");
  const [expAudience, setExpAudience] = useState("");
  const [expDates, setExpDates] = useState("");
  const [expFormat, setExpFormat] = useState<"Online" | "In-person" | "Either">("Online");
  const [submittingExp, setSubmittingExp] = useState(false);

  const finalAmount = custom ? Number(custom) : (amount as number);

  const submitMoney = (e: FormEvent) => {
    e.preventDefault();
    if (!finalAmount || finalAmount < 6) { toast({ title: "Minimum contribution is $6" }); return; }
    setSubmittingMoney(true);
    setTimeout(() => {
      setSubmittingMoney(false);
      toast({ title: "Contribution confirmed — thank you!", description: `$${finalAmount} · ${freq} · 80G certificate emailed within 7 days` });
      setMName(""); setDedication(""); setCustom(""); setAmount(30);
    }, 900);
  };

  const signUpToTeach = (slot: TeachSlot) => {
    if (signedUp.has(slot.id)) return;
    if (slotSpots[slot.id] <= 0) return;
    setSignedUp(s => new Set([...s, slot.id]));
    setSlotSpots(sp => ({ ...sp, [slot.id]: sp[slot.id] - 1 }));
    toast({
      title: "You're confirmed for this session!",
      description: `${slot.subject} · ${slot.school} · ${slot.date} · Rudlyn will email the session brief within 48 hrs`,
    });
  };

  const submitExpertise = (e: FormEvent) => {
    e.preventDefault();
    if (!expName.trim() || !expTopic.trim()) { toast({ title: "Please fill your name and session topic" }); return; }
    setSubmittingExp(true);
    setTimeout(() => {
      setSubmittingExp(false);
      toast({ title: "Proposal submitted!", description: `${expName} · ${EXPERTISE_TYPES.find(x => x.id === expType)?.label} · Shiksha team will reach out within 3 working days` });
      setExpName(""); setExpRole(""); setExpTopic(""); setExpAudience(""); setExpDates("");
    }, 900);
  };

  const mySessions = TEACH_SLOTS.filter(s => signedUp.has(s.id));

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Rudlyn Shiksha Initiative"
        subtitle="Give your money, your time, or your knowledge — every kind of contribution reaches a child who needs it"
        image={BANNER_IMG}
        badge={{ label: "CSR · Education · FY 2026–27" }}
        variant="executive"
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Students Supported"    value="2,400+"  icon={GraduationCap} color={B.primary}  sub="Across 8 Indian states" />
          <StatCard label="Partner Schools"        value="54"      icon={School}        color={B.gold}     sub="Verified govt. schools" />
          <StatCard label="Scholarships This Year" value="142"     icon={Award}         color={B.emerald}  sub="Merit + need-based" />
          <StatCard label="Volunteer Educators"    value="38"      icon={Users}         color={B.violet}   sub="Active this quarter" />
        </div>

        {/* Mission hero */}
        <div className="rounded-2xl p-6 text-white relative overflow-hidden"
          style={{ background: `linear-gradient(120deg, ${B.dk} 0%, ${B.md} 60%, #312e81 100%)` }}>
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none" aria-hidden
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #f4b740, transparent 70%)" }} />
          <div className="relative">
            <div className="text-[10.5px] font-black uppercase tracking-[0.22em] text-white/60 mb-2">Why Rudlyn Shiksha exists</div>
            <h3 className="text-[20px] md:text-[24px] font-black leading-tight max-w-3xl">
              In India, 15 crore children from low-income families complete primary school — fewer than half reach Class 12.
            </h3>
            <p className="mt-3 text-[13px] text-white/80 max-w-3xl leading-relaxed">
              The barrier is not aspiration. It is money — and the absence of a single adult who believes in them and shows them what a career looks like.
              You can close both gaps. A financial contribution removes the cost. An hour of your time plants a vision that stays for life.
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              {["Verified by Udyam · NGO Darpan", "80G certified contributions", "Quarterly impact reporting", "Named student tracking"].map(t => (
                <span key={t} className="inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white/90">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />{t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── THREE WAYS TO CONTRIBUTE intro ──────────────────────────────── */}
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">Three ways to make a difference</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="text-left p-5 rounded-2xl border-2 transition-all hover:shadow-md"
                style={tab === t.id
                  ? { borderColor: t.color, backgroundColor: t.color + "0e" }
                  : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: t.color + "18" }}>
                  <t.icon className="w-5 h-5" style={{ color: t.color }} />
                </div>
                <div className="text-[14px] font-black text-slate-900 mb-1">{t.label}</div>
                <div className="text-[11.5px] text-slate-500 leading-snug">{t.tagline}</div>
                {tab === t.id && (
                  <div className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-wider" style={{ color: t.color }}>
                    Selected <ArrowRight className="w-3 h-3" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── TAB: MONEY ───────────────────────────────────────────────────── */}
        {tab === "money" && (
          <>
            <SectionCard title="What your money funds">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROGRAMMES.map(p => (
                  <div key={p.label} className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: p.color + "18" }}>
                      <p.icon className="w-5 h-5" style={{ color: p.color }} />
                    </div>
                    <div>
                      <div className="text-[13px] font-black text-slate-900">{p.label}</div>
                      <div className="text-[11.5px] text-slate-600 mt-0.5">{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Make a financial contribution">
              <form onSubmit={submitMoney} className="space-y-5">
                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">Select amount ($)</label>
                  <div className="flex flex-wrap gap-2">
                    {AMOUNTS.map(a => (
                      <button key={a} type="button"
                        onClick={() => { setAmount(a); setCustom(""); }}
                        className="px-4 py-2 rounded-xl text-[12.5px] font-bold border-2 transition-all"
                        style={(!custom && amount === a)
                          ? { borderColor: B.gold, backgroundColor: B.gold + "12", color: "#92400e" }
                          : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                        ${a}
                      </button>
                    ))}
                    <input type="number" min="6" placeholder="Custom amount" value={custom}
                      onChange={e => { setCustom(e.target.value); setAmount(""); }}
                      className="px-3 py-2 rounded-xl text-[12.5px] border-2 border-slate-200 bg-slate-50 focus:border-yellow-400 focus:bg-white focus:outline-none w-36" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">Frequency</label>
                  <div className="flex gap-2">
                    {(["one-time", "monthly", "quarterly"] as const).map(f => (
                      <button key={f} type="button" onClick={() => setFreq(f)}
                        className="px-4 py-2 rounded-xl text-[12px] font-bold border-2 capitalize transition-all"
                        style={freq === f
                          ? { borderColor: B.emerald, backgroundColor: B.emerald + "12", color: B.emerald }
                          : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Contribution in the name of (optional)</label>
                    <input value={mName} onChange={e => setMName(e.target.value)} placeholder="e.g. Priya Sharma · Horizon Foods India team"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Dedication message (optional · printed on certificate)</label>
                    <input value={dedication} onChange={e => setDedication(e.target.value)} placeholder="e.g. In honour of every first-gen student"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  {finalAmount >= 6 && (
                    <div className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[12px] text-slate-700">
                      <span className="font-bold text-slate-900">${finalAmount}</span> · {freq} · 80G eligible · ~
                      <span className="font-bold text-slate-900">
                        {freq === "monthly" ? `$${(finalAmount * 12)}/yr`
                          : freq === "quarterly" ? `$${(finalAmount * 4)}/yr`
                          : "one-time"}
                      </span>
                    </div>
                  )}
                  <button type="submit" disabled={submittingMoney || !finalAmount || finalAmount < 6}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[12.5px] font-black text-white shadow-md hover:opacity-90 transition-all disabled:opacity-50"
                    style={{ background: `linear-gradient(135deg, ${B.gold}, ${B.magenta})` }}>
                    <Heart className="w-4 h-4" />
                    {submittingMoney ? "Processing…" : "Confirm contribution"}
                  </button>
                </div>
                <p className="text-[10.5px] text-slate-400">
                  Rudlyn Shiksha Fund is registered under Section 12A & 80G of the Income Tax Act. Certificate emailed within 7 working days. For bulk or multi-year commitments contact your PSM.
                </p>
              </form>
            </SectionCard>
          </>
        )}

        {/* ── TAB: TIME / TEACH ─────────────────────────────────────────────── */}
        {tab === "time" && (
          <>
            {/* My confirmed sessions */}
            {mySessions.length > 0 && (
              <SectionCard title="Your confirmed teaching sessions">
                <div className="space-y-3">
                  {mySessions.map(s => (
                    <div key={s.id} className="flex items-center gap-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
                      <CalendarCheck className="w-5 h-5 shrink-0 text-emerald-600" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-black text-slate-900">{s.subject}</div>
                        <div className="text-[11.5px] text-slate-600 mt-0.5">{s.school} · {s.state} · {s.date} · {s.duration}</div>
                      </div>
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">Confirmed</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-3">Session brief and student profile will be emailed 48 hrs before your session. Reach out to your PSM if you need to reschedule.</p>
              </SectionCard>
            )}

            {/* How teaching works */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: "01", icon: Laptop, color: B.primary, title: "Pick a slot", body: "Choose from live teaching slots at partner schools. All sessions are online unless marked hybrid. No travel needed." },
                { step: "02", icon: BookOpen, color: B.gold, title: "Get a brief", body: "48 hrs before, Rudlyn sends you the student profile, school context and a simple session guide — so you walk in prepared." },
                { step: "03", icon: Star, color: B.emerald, title: "Teach & inspire", body: "Run your session. We handle the logistics, recording consent and student feedback. You just show up and share." },
              ].map(s => (
                <div key={s.step} className="p-5 rounded-2xl border border-slate-200 bg-white relative overflow-hidden">
                  <div className="absolute top-3 right-3 text-[40px] font-black text-slate-100 leading-none select-none">{s.step}</div>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: s.color + "18" }}>
                    <s.icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <div className="text-[13px] font-black text-slate-900 mb-1">{s.title}</div>
                  <div className="text-[12px] text-slate-600 leading-relaxed">{s.body}</div>
                </div>
              ))}
            </div>

            {/* Available slots */}
            <SectionCard title={`Available teaching sessions — ${TEACH_SLOTS.filter(s => slotSpots[s.id] > 0).length} open slots`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TEACH_SLOTS.map(slot => {
                  const left = slotSpots[slot.id];
                  const isSignedUp = signedUp.has(slot.id);
                  const full = left <= 0;
                  const fmtColor = FORMAT_COLOR[slot.format];
                  return (
                    <div key={slot.id} className="p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-black text-slate-900 leading-tight">{slot.subject}</div>
                          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" />{slot.school} · {slot.state}
                          </div>
                        </div>
                        <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full shrink-0"
                          style={{ backgroundColor: fmtColor + "15", color: fmtColor }}>
                          {slot.format}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 mb-3">
                        <span className="flex items-center gap-1"><CalendarCheck className="w-3 h-3" />{slot.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{slot.duration}</span>
                        <span className="flex items-center gap-1" style={{ color: full ? B.coral : B.emerald }}>
                          <Users className="w-3 h-3" />
                          {full ? "Full" : `${left} of ${slot.spotsTotal} spots left`}
                        </span>
                      </div>

                      {/* Spots bar */}
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${((slot.spotsTotal - left) / slot.spotsTotal) * 100}%`, backgroundColor: full ? B.coral : B.primary }} />
                      </div>

                      <button
                        onClick={() => signUpToTeach(slot)}
                        disabled={isSignedUp || full}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[12px] font-black text-white transition-all disabled:opacity-60"
                        style={isSignedUp
                          ? { background: B.emerald }
                          : full
                          ? { background: "#94a3b8" }
                          : { background: `linear-gradient(135deg, ${B.primary}, ${B.violet})` }}>
                        {isSignedUp
                          ? <><CheckCircle2 className="w-3.5 h-3.5" /> You're signed up</>
                          : full
                          ? "Session full"
                          : <><CalendarCheck className="w-3.5 h-3.5" /> Sign up to teach</>}
                      </button>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 mt-4">
                Can't find a suitable slot? Propose your own session date — contact your PSM or email shiksha@rudlyn.com and we'll match you with a school.
              </p>
            </SectionCard>
          </>
        )}

        {/* ── TAB: EXPERTISE ───────────────────────────────────────────────── */}
        {tab === "expertise" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EXPERTISE_TYPES.map(ex => (
                <button key={ex.id} onClick={() => setExpType(ex.id)}
                  className="text-left p-5 rounded-2xl border-2 transition-all hover:shadow-md"
                  style={expType === ex.id
                    ? { borderColor: ex.color, backgroundColor: ex.color + "0e" }
                    : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: ex.color + "18" }}>
                      <ex.icon className="w-5 h-5" style={{ color: ex.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-black text-slate-900 mb-1">{ex.label}</div>
                      <div className="text-[11.5px] text-slate-600 leading-relaxed">{ex.desc}</div>
                    </div>
                  </div>
                  {expType === ex.id && (
                    <div className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-wider" style={{ color: ex.color }}>
                      Selected <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <SectionCard title={`Propose a ${EXPERTISE_TYPES.find(x => x.id === expType)?.label}`}>
              <form onSubmit={submitExpertise} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Your name *</label>
                    <input value={expName} onChange={e => setExpName(e.target.value)} required placeholder="e.g. Rohan Mehta"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Your role & company</label>
                    <input value={expRole} onChange={e => setExpRole(e.target.value)} placeholder="e.g. VP Marketing · Horizon Foods"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Session topic / title *</label>
                  <input value={expTopic} onChange={e => setExpTopic(e.target.value)} required
                    placeholder={expType === "career-talk" ? "e.g. From Class 10 in a small town to VP at a global company"
                      : expType === "workshop" ? "e.g. Excel basics every student needs before college"
                      : expType === "mentorship" ? "e.g. Engineering career guidance · 1 year commitment"
                      : "e.g. Mock engineering college interview — 45 min feedback session"}
                    className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Target audience (age / grade)</label>
                    <input value={expAudience} onChange={e => setExpAudience(e.target.value)} placeholder="e.g. Class 11–12 · 16–18 yr olds"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Preferred dates / availability</label>
                    <input value={expDates} onChange={e => setExpDates(e.target.value)} placeholder="e.g. Any weekend in July · weekday evenings from 6pm"
                      className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">Preferred format</label>
                  <div className="flex gap-2">
                    {(["Online", "In-person", "Either"] as const).map(f => (
                      <button key={f} type="button" onClick={() => setExpFormat(f)}
                        className="px-4 py-2 rounded-xl text-[12px] font-bold border-2 transition-all"
                        style={expFormat === f
                          ? { borderColor: B.violet, backgroundColor: B.violet + "12", color: B.violet }
                          : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  <button type="submit" disabled={submittingExp}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[12.5px] font-black text-white shadow-md hover:opacity-90 transition-all disabled:opacity-50"
                    style={{ background: `linear-gradient(135deg, ${B.violet}, ${B.primary})` }}>
                    <Sparkles className="w-4 h-4" />
                    {submittingExp ? "Submitting…" : "Submit proposal"}
                  </button>
                  <p className="text-[11px] text-slate-400">Rudlyn Shiksha team will confirm within 3 working days and match you with the right school and students.</p>
                </div>
              </form>
            </SectionCard>
          </>
        )}

        {/* Impact stories — always visible */}
        <SectionCard title="Real impact · Real students">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {IMPACT_STORIES.map(s => (
              <div key={s.name} className="p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[13px] font-black text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${s.color}, ${B.violet})` }}>{s.initials}</div>
                  <div>
                    <div className="text-[13px] font-black text-slate-900">{s.name}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{s.state} · Age {s.age}
                    </div>
                  </div>
                </div>
                <p className="text-[11.5px] text-slate-700 leading-relaxed italic">"{s.story}"</p>
                <div className="mt-3 text-[10.5px] font-bold text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" style={{ color: B.gold }} />Supported by {s.sponsor}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

      </div>
    </div>
  );
}
