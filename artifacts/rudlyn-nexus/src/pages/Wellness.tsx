import { Heart, HeartPulse, Stethoscope, Brain, Dumbbell, Apple, Phone, Star, CalendarDays, CheckCircle2, ArrowRight, Shield, Leaf, Sun, Music } from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { PrimaryBtn, OutlineBtn } from "@/components/ui/PageBanner";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const BANNER_IMG = "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1400&q=80&fit=crop";

const WELLNESS_STATS = [
  { label: "EAP Sessions Left",    value: "6",    icon: HeartPulse, color: "#059669", sub: "Free per year" },
  { label: "Wellness Points",      value: "240",  icon: Star,       color: "#7C3AED", sub: "↑ 40 this month" },
  { label: "Gym Reimb. Left",      value: "₹800", icon: Dumbbell,   color: B.primary, sub: "of ₹1,200 annual" },
  { label: "Health Check",         value: "Due",  icon: Stethoscope,color: "#D97706", sub: "Annual checkup" },
];

const EAP_SERVICES = [
  { icon: Brain,     label: "Mental Health Counselling", desc: "Confidential 1:1 sessions with certified counsellors. 6 free sessions per year.", color: "#7C3AED", cta: "Book Session" },
  { icon: Phone,     label: "24×7 Helpline",             desc: "Round-the-clock emotional support line. Speak to a trained listener anytime.", color: "#059669", cta: "Call Now" },
  { icon: Apple,     label: "Nutrition Guidance",        desc: "Connect with a registered dietitian for personalised nutrition advice.", color: "#D97706", cta: "Schedule" },
  { icon: Dumbbell,  label: "Fitness Coaching",          desc: "Virtual personal training sessions available 3× per month.", color: B.primary, cta: "Get Started" },
];

const BENEFITS_SUMMARY = [
  { label: "Group Health Insurance",  value: "₹5,00,000",  sub: "Self + family cover", color: "#059669" },
  { label: "Group Term Life",         value: "₹50,00,000", sub: "3× annual CTC", color: B.primary },
  { label: "Gym Reimbursement",       value: "₹1,200/yr",  sub: "Submit via Reimbursements", color: "#7C3AED" },
  { label: "Annual Health Check",     value: "Full body",  sub: "Empanelled hospitals", color: "#D97706" },
];

const WELLNESS_PROGRAMS = [
  { icon: Sun,   id: "morning-mindfulness", title: "Morning Mindfulness", schedule: "Mon–Fri · 8:00 AM", type: "Virtual", enrolled: true },
  { icon: Music, id: "stress-relief", title: "Stress Relief Workshop", schedule: "May 20 · 4:00 PM", type: "Virtual", enrolled: false },
  { icon: Leaf,  id: "digital-detox", title: "Digital Detox Challenge", schedule: "Ongoing — May 31", type: "Self-paced", enrolled: true },
  { icon: Heart, id: "heart-health", title: "Heart Health Awareness Week", schedule: "Jun 1–7", type: "In-person + Virtual", enrolled: false },
];

const UPCOMING_EVENTS = [
  { title: "Annual Health Check — Booking Window Open", date: "May 25", urgency: "high" },
  { title: "POSH Awareness Training (Mandatory)", date: "Jun 30", urgency: "high" },
  { title: "Stress Management Webinar", date: "May 22", urgency: "medium" },
  { title: "Fitness Challenge — Team Registration", date: "Jun 1", urgency: "low" },
];

export default function Wellness() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Health & Wellbeing"
        subtitle="EAP · Mental Health · Fitness · Insurance · Wellness Programmes"
        image={BANNER_IMG}
        badge={{ label: "Wellbeing Portal", color: "#059669" }}
        actions={
          <>
            <Link href="/wellness/eap"><OutlineBtn icon={Phone}>EAP Helpline</OutlineBtn></Link>
            <Link href="/wellness/health-check"><PrimaryBtn icon={CalendarDays}>Book Health Check</PrimaryBtn></Link>
          </>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {WELLNESS_STATS.map(s => (
            <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} color={s.color} sub={s.sub} />
          ))}
        </div>

        {/* Insurance coverage highlight */}
        <div className="rounded-2xl p-6 relative overflow-hidden shadow-lg"
          style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full border-[24px] border-white/5" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5" style={{ color: B.cyan }} />
              <span className="text-[14px] font-bold text-white">Your Insurance Coverage</span>
              <span className="ml-auto text-[11px] font-semibold px-3 py-1 rounded-full border border-white/20 text-white/60">Policy Year: Apr 2026 – Mar 2027</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {BENEFITS_SUMMARY.map(b => (
                <div key={b.label} className="bg-white/10 rounded-xl p-4 border border-white/10">
                  <p className="text-[20px] font-black text-white">{b.value}</p>
                  <p className="text-[12px] font-semibold text-white/80 mt-1">{b.label}</p>
                  <p className="text-[10px] text-white/45 mt-0.5">{b.sub}</p>
                  <div className="mt-2 h-1 rounded-full" style={{ backgroundColor: b.color + "60" }}>
                    <div className="h-full rounded-full w-full" style={{ backgroundColor: b.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* EAP Services */}
            <SectionCard title="Employee Assistance Programme (EAP)" icon={HeartPulse} iconColor="#DC2626"
              action={<span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: "#05966912", color: "#059669" }}>Confidential · Free</span>}>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {EAP_SERVICES.map(s => (
                  <div key={s.label} className="rounded-xl border border-slate-100 p-4 hover:shadow-md transition-all group cursor-pointer" style={{ backgroundColor: s.color + "06" }}
                    onClick={e => { if ((e.target as Element).closest("button, a")) return; navigate("/wellness/eap"); }}>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "18" }}>
                        <s.icon className="w-4.5 h-4.5" style={{ color: s.color, width: 18, height: 18 }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-slate-800">{s.label}</p>
                        <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{s.desc}</p>
                      </div>
                    </div>
                    <Link href="/wellness/eap">
                      <button
                        className="w-full text-[11px] font-bold py-2 rounded-lg border transition-all hover:opacity-80 flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: s.color + "12", color: s.color, borderColor: s.color + "30" }}>
                        {s.cta} <ArrowRight className="w-3 h-3" />
                      </button>
                    </Link>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Wellness programmes */}
            <SectionCard title="Wellness Programmes" icon={Leaf} iconColor="#059669">
              <div className="divide-y divide-slate-50">
                {WELLNESS_PROGRAMS.map(p => (
                  <div key={p.title} className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50/60 transition-colors">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "#05966915" }}>
                      <p.icon className="w-4 h-4" style={{ color: "#059669" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-slate-800">{p.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.schedule} · {p.type}</p>
                    </div>
                    {p.enrolled ? (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1" style={{ backgroundColor: "#05966912", color: "#059669" }}>
                        <CheckCircle2 className="w-3 h-3" /> Enrolled
                      </span>
                    ) : (
                      <Link href={`/wellness/programs/${p.id}`}>
                        <button className="text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all hover:opacity-80" style={{ color: B.primary, borderColor: B.primary + "40", backgroundColor: B.primary + "08" }}>
                          Register
                        </button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>

          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Wellness Points */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Wellness Points</span>
              </div>
              <div className="text-center py-3">
                <p className="text-[42px] font-black" style={{ color: "#7C3AED" }}>240</p>
                <p className="text-[11px] text-slate-400 font-medium">Points earned this quarter</p>
                <div className="my-3 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: "60%", background: "linear-gradient(90deg, #7C3AED, #A855F7)" }} />
                </div>
                <p className="text-[10px] text-slate-400">160 pts to next reward tier</p>
              </div>
              <div className="space-y-2 border-t border-slate-50 pt-3">
                {[
                  { activity: "Logged 5,000 steps", pts: "+20", date: "Today" },
                  { activity: "Attended mindfulness session", pts: "+30", date: "Yesterday" },
                  { activity: "Completed nutrition quiz", pts: "+10", date: "May 11" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 truncate pr-2">{item.activity}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold" style={{ color: "#7C3AED" }}>{item.pts}</span>
                      <span className="text-slate-300">{item.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming events */}
            <SectionCard title="Upcoming Events" icon={CalendarDays}>
              <div className="divide-y divide-slate-50">
                {UPCOMING_EVENTS.map((e, i) => {
                  const col = e.urgency === "high" ? "#DC2626" : e.urgency === "medium" ? "#D97706" : "#059669";
                  return (
                    <div key={i} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-50/60 transition-colors">
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: col }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-slate-800 leading-snug">{e.title}</p>
                        <p className="text-[10px] font-bold mt-0.5" style={{ color: col }}>{e.date}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            {/* Quick links */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-[12px] font-bold mb-3" style={{ color: B.primary }}>Quick Links</p>
              <div className="space-y-2">
                {[
                  { label: "Empanelled Hospitals List",    href: "/documents" },
                  { label: "Insurance Policy Document",   href: "/documents" },
                  { label: "Claim Reimbursement",         href: "/reimbursements" },
                  { label: "Book Annual Health Check",    href: "/wellness" },
                ].map(l => (
                  <Link key={l.label} href={l.href}>
                    <div className="flex items-center gap-2 text-[12px] text-slate-600 hover:text-[#0a579f] cursor-pointer py-1.5 transition-colors group">
                      <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#0a579f]" />
                      {l.label}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
