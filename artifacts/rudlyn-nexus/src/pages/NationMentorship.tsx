import { useState } from "react";
import { Link } from "wouter";
import {
  GraduationCap, Users, Clock, Star, CheckCircle2, ChevronRight,
  MapPin, BookOpen, Award, MessageSquare, Calendar, Heart,
  ArrowRight, Lightbulb, Target, TrendingUp
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { PrimaryBtn, OutlineBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

const BANNER_IMG = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1400&q=80&fit=crop";

const STATS = [
  { label: "Active Mentors",    value: "128",  icon: Users,          color: B.gold,    sub: "Rudlyners volunteering" },
  { label: "Students Mentored", value: "340+", icon: GraduationCap,  color: B.primary, sub: "Across 3 cohorts" },
  { label: "Hours Pledged",     value: "2.1K", icon: Clock,          color: "#059669", sub: "This academic year" },
  { label: "Colleges",          value: "42",   icon: MapPin,         color: "#7C3AED", sub: "Tier-2 & Tier-3 India" },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Pledge your hours", desc: "Commit 4 hours per month. We match you with a student in MarTech, data or engineering.", icon: Clock, color: B.gold },
  { step: "02", title: "Get matched",       desc: "Our team pairs you with a mentee based on your expertise and their career goals. Usually within 5 days.", icon: Target, color: B.primary },
  { step: "03", title: "Meet monthly",      desc: "One structured 1-hour session per month + async check-ins via chat. We give you a conversation guide.", icon: MessageSquare, color: "#059669" },
  { step: "04", title: "Watch them grow",   desc: "Track your mentee's progress, celebrate wins. Top mentors get featured in Rudlyn's annual report.", icon: TrendingUp, color: "#7C3AED" },
];

const IMPACT_STORIES = [
  { name: "Riya Sharma",    college: "JNTU Hyderabad",   outcome: "Placed at WPP group",      year: "2024", avatar: "RS" },
  { name: "Arjun Nair",     college: "MIT Manipal",      outcome: "Joined Publicis Sapient",  year: "2024", avatar: "AN" },
  { name: "Pooja Mehta",    college: "SRM Chennai",      outcome: "Cleared Google interview", year: "2025", avatar: "PM" },
  { name: "Karthik Reddy",  college: "VIT Vellore",      outcome: "Rudlyn Nexus hire 2025",   year: "2025", avatar: "KR" },
];

const FOCUS_AREAS = [
  { label: "MarTech & Digital Marketing", color: B.gold,    count: "94 mentors" },
  { label: "Data Analytics & BI",         color: B.primary, count: "62 mentors" },
  { label: "Software Engineering",        color: "#059669", count: "88 mentors" },
  { label: "Product Management",          color: "#7C3AED", count: "38 mentors" },
  { label: "UX / Design",                color: "#0891B2", count: "24 mentors" },
  { label: "Cloud & DevOps",             color: "#DC2626", count: "29 mentors" },
];

export default function NationMentorship() {
  const { toast } = useToast();
  const [hours, setHours] = useState("4");
  const [area, setArea] = useState("MarTech & Digital Marketing");
  const [mode, setMode] = useState("Video call");
  const [pledged, setPledged] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setPledged(true);
    toast({ title: "Hours pledged!", description: "We'll match you with a mentee within 5 days. Thank you!" });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Building for the Nation"
        subtitle="Mentor a future Rudlyner · Tier-2 & Tier-3 colleges · 4 hours a month · Real impact on real careers"
        image={BANNER_IMG}
        badge={{ label: "Nation Programme", color: B.gold }}
        actions={
          <>
            <OutlineBtn icon={BookOpen}>How it works</OutlineBtn>
            <PrimaryBtn icon={GraduationCap}>Pledge hours</PrimaryBtn>
          </>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* How it works */}
        <div>
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">How it works</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map(s => (
              <div key={s.step} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                    <s.icon className="w-4 h-4" style={{ color: s.color }} />
                  </div>
                  <span className="text-[11px] font-black text-slate-300">STEP {s.step}</span>
                </div>
                <p className="text-[14px] font-black text-slate-800 mb-2">{s.title}</p>
                <p className="text-[12px] text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Pledge form */}
            {pledged ? (
              <div className="bg-white rounded-2xl border-2 shadow-sm p-8 text-center" style={{ borderColor: B.gold + "40" }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: B.gold + "15" }}>
                  <CheckCircle2 className="w-8 h-8" style={{ color: B.gold }} />
                </div>
                <p className="text-[20px] font-black text-slate-800 mb-2">You're pledged!</p>
                <p className="text-[13px] text-slate-500 mb-4">
                  You've committed <strong>{hours} hours/month</strong> for <strong>{area}</strong> mentorship.<br />
                  We'll match you with a student within 5 business days.
                </p>
                <button
                  onClick={() => setPledged(false)}
                  className="text-[12px] font-bold underline"
                  style={{ color: B.primary }}>Edit my pledge</button>
              </div>
            ) : (
              <FormCard title="Pledge your mentorship hours">
                <form onSubmit={submit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field label="Hours per month">
                      <select value={hours} onChange={e => setHours(e.target.value)} className={inputCls}>
                        {["2", "4", "6", "8"].map(h => <option key={h}>{h}</option>)}
                      </select>
                    </Field>
                    <Field label="Your expertise area">
                      <select value={area} onChange={e => setArea(e.target.value)} className={inputCls}>
                        {FOCUS_AREAS.map(f => <option key={f.label}>{f.label}</option>)}
                      </select>
                    </Field>
                    <Field label="Preferred meeting mode">
                      <select value={mode} onChange={e => setMode(e.target.value)} className={inputCls}>
                        {["Video call", "Phone call", "In-person (Hyderabad)", "Any"].map(m => <option key={m}>{m}</option>)}
                      </select>
                    </Field>
                    <Field label="Availability">
                      <select className={inputCls}>
                        {["Weekday evenings (6–9 PM)", "Weekend mornings (9–12 AM)", "Weekend afternoons", "Flexible"].map(a => <option key={a}>{a}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="What would you like to help students with? (optional)">
                    <textarea rows={3} placeholder="e.g. Resume reviews, mock interviews, career path advice, technical skills, industry exposure…" className={inputCls} />
                  </Field>
                  <div className="flex items-start gap-2 p-3 rounded-xl text-[11px]" style={{ backgroundColor: B.gold + "10" }}>
                    <Star className="w-4 h-4 shrink-0 mt-0.5" style={{ color: B.gold }} />
                    <span className="text-slate-600">Rudlyn matches your time — 1 hour of CSR leave per mentorship session. Top mentors earn a <strong>Rudlyn Nation Badge</strong> and are featured in the annual People Report.</span>
                  </div>
                  <PrimarySubmitBtn>
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" /> Pledge hours
                    </span>
                  </PrimarySubmitBtn>
                </form>
              </FormCard>
            )}

            {/* Impact stories */}
            <SectionCard title="Success Stories" icon={Award} iconColor={B.gold}>
              <div className="divide-y divide-slate-50">
                {IMPACT_STORIES.map(s => (
                  <div key={s.name} className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50/60 transition-colors group">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.gold}, ${B.primary})` }}>
                      {s.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-slate-800">{s.name}</p>
                      <p className="text-[11px] text-slate-400">{s.college}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[12px] font-bold text-emerald-600">{s.outcome}</p>
                      <p className="text-[10px] text-slate-400">{s.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Programme details */}
            <div className="rounded-2xl p-5 relative overflow-hidden shadow-lg"
              style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <GraduationCap className="w-5 h-5 mb-3" style={{ color: B.gold }} />
                <p className="text-[13px] font-black text-white mb-4">Programme Details</p>
                <div className="space-y-2.5 text-[11px]">
                  {[
                    ["Commitment",    "4 hrs / month minimum"],
                    ["Cohort size",   "1–2 mentees per mentor"],
                    ["Duration",      "6 months (Jun – Nov 2026)"],
                    ["CSR leave",     "1 hr credited per session"],
                    ["Recognition",  "Nation Badge + annual report"],
                    ["Support",       "Rudlyn L&D team guides you"],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-2">
                      <span className="text-white/50">{k}</span>
                      <span className="text-white font-bold text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Expertise areas */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Expertise Areas</span>
              </div>
              <div className="space-y-2.5">
                {FOCUS_AREAS.map(f => (
                  <div key={f.label} className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: f.color }} />
                      <span className="text-[12px] text-slate-700">{f.label}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 shrink-0">{f.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-[12px] font-bold mb-3" style={{ color: B.primary }}>Resources</p>
              <div className="space-y-2">
                {[
                  { label: "Mentorship handbook",    href: "/documents" },
                  { label: "Session guide template", href: "/documents" },
                  { label: "POSH awareness module",  href: "/wellness" },
                  { label: "CSR leave policy",       href: "/policies" },
                ].map(l => (
                  <Link key={l.label} href={l.href}>
                    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: B.primary }} />
                      <span className="text-[12px] text-slate-600 group-hover:text-[#0a579f]">{l.label}</span>
                      <ArrowRight className="w-3 h-3 ml-auto text-slate-300 group-hover:text-[#0a579f]" />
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
