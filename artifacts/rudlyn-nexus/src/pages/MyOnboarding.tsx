// ── Employee Onboarding Page ───────────────────────────────────────────────
// New joiners see a personalised checklist with tasks, links, and progress.

import { useState } from "react";
import { Link } from "wouter";
import {
  ClipboardCheck, CheckCircle2, Circle, ChevronRight, User, Laptop,
  Shield, BookOpen, CreditCard, Users, Calendar, FileText, Star,
  Sparkles, Building2, Phone, Mail,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";

interface CheckItem {
  id: string;
  section: string;
  title: string;
  desc: string;
  dueDay: number;
  href?: string;
  linkLabel?: string;
  required: boolean;
}

const CHECKLIST: CheckItem[] = [
  // Day 1
  { id: "c01", section: "Day 1",  title: "Complete your profile",     desc: "Add photo, bio, skills, and emergency contacts.",               dueDay: 1,  href: "/profile/edit",     linkLabel: "Edit profile",      required: true },
  { id: "c02", section: "Day 1",  title: "Acknowledge offer letter",  desc: "Sign and acknowledge your offer letter in Documents.",          dueDay: 1,  href: "/documents",        linkLabel: "Go to Documents",   required: true },
  { id: "c03", section: "Day 1",  title: "Set up Rudlyn Nexus login", desc: "Change your default password and set security preferences.",    dueDay: 1,  href: "/settings/security/password", linkLabel: "Change password", required: true },
  { id: "c04", section: "Day 1",  title: "Meet your HR partner",      desc: "Neha Agarwal will reach out for your orientation call.",        dueDay: 1,  required: false },
  // Week 1
  { id: "c05", section: "Week 1", title: "Add bank account details",  desc: "Submit your salary account so payroll is set up before Day 15.",dueDay: 5,  href: "/salary-account",   linkLabel: "Add bank account",  required: true },
  { id: "c06", section: "Week 1", title: "Review your assignment",    desc: "Read through Project Nexus Alpha brief from Priya Menon.",      dueDay: 5,  href: "/projects",         linkLabel: "View projects",     required: true },
  { id: "c07", section: "Week 1", title: "IT equipment check",        desc: "Confirm receipt of laptop, badge, and peripherals via Helpdesk.",dueDay: 5, href: "/helpdesk/new",     linkLabel: "Raise IT ticket",   required: false },
  { id: "c08", section: "Week 1", title: "Attend buddy intro call",   desc: "Your assigned buddy will contact you for a 30-minute call.",    dueDay: 7,  required: false },
  // Week 2
  { id: "c09", section: "Week 2", title: "Complete compliance modules",desc:"Complete Code of Conduct, POSH, and IT security modules.",       dueDay: 10, href: "/compliance",       linkLabel: "Go to Compliance",  required: true },
  { id: "c10", section: "Week 2", title: "Review benefits package",   desc: "Explore health insurance, wellness, and EAP benefits.",         dueDay: 10, href: "/benefits",         linkLabel: "View Benefits",     required: false },
  { id: "c11", section: "Week 2", title: "Explore Learning Hub",      desc: "Browse recommended courses for your role and level.",           dueDay: 14, href: "/learning",         linkLabel: "Open Learning Hub", required: false },
  { id: "c12", section: "Week 2", title: "Set first OKRs",            desc: "Work with Priya Menon to set your first quarter goals.",        dueDay: 14, href: "/performance/goals/new", linkLabel: "Set goals",    required: true },
  // Month 1
  { id: "c13", section: "Month 1",title: "Log your first timesheet",  desc: "Submit your first weekly timesheet for client approval.",        dueDay: 21, href: "/timesheet",        linkLabel: "Open Timesheet",    required: true },
  { id: "c14", section: "Month 1",title: "Schedule 30-day HR check-in",desc:"Book a 30-day check-in with Neha Agarwal via HR Services.",      dueDay: 30, href: "/hr-services",      linkLabel: "HR Services",       required: false },
  { id: "c15", section: "Month 1",title: "Enrol in the Wellness programme",desc:"Sign up for health check, EAP, or fitness benefit.",         dueDay: 30, href: "/wellness",         linkLabel: "Wellness Hub",      required: false },
];

const SECTIONS = ["Day 1", "Week 1", "Week 2", "Month 1"];

const SECTION_ICON: Record<string, typeof Circle> = {
  "Day 1":   User,
  "Week 1":  Laptop,
  "Week 2":  Shield,
  "Month 1": Star,
};

const SECTION_COLOR: Record<string, string> = {
  "Day 1":   B.primary,
  "Week 1":  "#7C3AED",
  "Week 2":  "#059669",
  "Month 1": B.gold,
};

export default function MyOnboarding() {
  const total     = CHECKLIST.length;
  const required  = CHECKLIST.filter(c => c.required).length;

  const [done, setDone] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem("rudlyn:onboarding:done");
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set<string>();
    } catch { return new Set<string>(); }
  });

  const toggle = (id: string) => {
    setDone(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try { localStorage.setItem("rudlyn:onboarding:done", JSON.stringify([...next])); } catch { /* noop */ }
      return next;
    });
  };

  const completedCount  = done.size;
  const requiredDone    = CHECKLIST.filter(c => c.required && done.has(c.id)).length;
  const pct             = Math.round((completedCount / total) * 100);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Onboarding"
        subtitle="Welcome to Rudlyn — your first 30-day checklist to get set up and hit the ground running"
        image={IMGS.projects}
        badge={{ label: "New Joiner" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Progress hero */}
        <div className="bg-white rounded-2xl border-2 shadow-sm overflow-hidden"
          style={{ borderColor: B.primary + "30" }}>
          <div className="relative px-7 py-6 text-white overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
            <div className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: `linear-gradient(90deg, ${B.gold}, ${B.cyan}, ${B.gold})` }} />
            <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-white/50 mb-1">Onboarding Progress</p>
                <h2 className="text-[22px] font-black text-white">{pct}% Complete</h2>
                <p className="text-[13px] text-white/70 mt-1">
                  {completedCount} of {total} tasks done · {requiredDone}/{required} required items complete
                </p>
              </div>
              <div className="flex-1 max-w-xs">
                <div className="w-full h-3 rounded-full bg-white/20 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${B.gold}, ${B.cyan})` }} />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100 px-0">
            {[
              { label: "Total Tasks",    value: total,         color: B.primary },
              { label: "Completed",      value: completedCount,color: "#059669" },
              { label: "Required Done",  value: `${requiredDone}/${required}`, color: B.gold },
              { label: "Remaining",      value: total - completedCount,        color: "#e11d74" },
            ].map(s => (
              <div key={s.label} className="px-6 py-4 text-center">
                <p className="text-[22px] font-black" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {SECTIONS.map(section => {
              const items   = CHECKLIST.filter(c => c.section === section);
              const secDone = items.filter(c => done.has(c.id)).length;
              const Icon    = SECTION_ICON[section];
              const color   = SECTION_COLOR[section];
              const allDone = secDone === items.length;

              return (
                <div key={section} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Section header */}
                  <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: color + "18" }}>
                      <Icon className="w-4 h-4" style={{ color }} />
                    </div>
                    <span className="text-[14px] font-black text-slate-800">{section}</span>
                    <span className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full"
                      style={allDone
                        ? { backgroundColor: "#05966915", color: "#059669" }
                        : { backgroundColor: color + "15", color }}>
                      {secDone}/{items.length}
                    </span>
                  </div>
                  <div className="px-6 pb-2">
                  <div className="divide-y divide-slate-50">
                    {items.map(item => {
                      const isD = done.has(item.id);
                      return (
                        <div key={item.id} className="py-3 flex items-start gap-3">
                          <button onClick={() => toggle(item.id)} className="mt-0.5 shrink-0 transition-transform hover:scale-110">
                            {isD
                              ? <CheckCircle2 className="w-5 h-5" style={{ color: "#059669" }} />
                              : <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />}
                          </button>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className={`text-[13px] font-bold ${isD ? "line-through text-slate-400" : "text-slate-800"}`}>
                                {item.title}
                              </p>
                              {item.required && !isD && (
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider"
                                  style={{ backgroundColor: "#e11d7415", color: "#e11d74" }}>Required</span>
                              )}
                              {isD && (
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider"
                                  style={{ backgroundColor: "#05966915", color: "#059669" }}>Done</span>
                              )}
                            </div>
                            <p className={`text-[11.5px] mt-0.5 ${isD ? "text-slate-300" : "text-slate-500"}`}>{item.desc}</p>
                            {item.href && !isD && (
                              <Link href={item.href}>
                                <button className="mt-1.5 text-[11px] font-bold flex items-center gap-1 transition-colors hover:opacity-70"
                                  style={{ color }}>
                                  {item.linkLabel} <ChevronRight className="w-3 h-3" />
                                </button>
                              </Link>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] text-slate-400 font-medium">Day {item.dueDay}</span>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Your onboarding team */}
            <FormCard title="Your onboarding team">
              <div className="space-y-3">
                {[
                  { initials: "NA", name: "Neha Agarwal",  role: "HR Partner",        email: "neha.agarwal@rudlyn.com",  color: "#7C3AED" },
                  { initials: "PM", name: "Priya Menon",   role: "Delivery Manager",  email: "priya.menon@rudlyn.com",   color: B.primary },
                  { initials: "IT", name: "IT Helpdesk",   role: "IT Support · Ext 1100", email: "it@rudlyn.com",         color: "#059669" },
                ].map(p => (
                  <div key={p.name} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${p.color}, ${B.dk})` }}>{p.initials}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-bold text-slate-800 truncate">{p.name}</p>
                      <p className="text-[10.5px] text-slate-400 truncate">{p.role}</p>
                    </div>
                    <a href={`mailto:${p.email}`}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-80 transition-opacity"
                      style={{ backgroundColor: p.color + "15" }}>
                      <Mail className="w-3.5 h-3.5" style={{ color: p.color }} />
                    </a>
                  </div>
                ))}
              </div>
            </FormCard>

            {/* Quick links */}
            <FormCard title="Quick setup links">
              <div className="space-y-1.5">
                {[
                  { icon: User,        label: "Complete your profile",  href: "/profile/edit",     color: B.primary },
                  { icon: CreditCard,  label: "Add bank account",       href: "/salary-account",   color: "#059669" },
                  { icon: Shield,      label: "Compliance modules",     href: "/compliance",       color: "#DC2626" },
                  { icon: BookOpen,    label: "Learning Hub",           href: "/learning",         color: "#7C3AED" },
                  { icon: FileText,    label: "Company policies",       href: "/policies",         color: B.gold },
                  { icon: Phone,       label: "Raise IT ticket",        href: "/helpdesk/new",     color: "#0891B2" },
                ].map(l => (
                  <Link key={l.href} href={l.href}>
                    <button className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: l.color + "15" }}>
                        <l.icon className="w-3.5 h-3.5" style={{ color: l.color }} />
                      </div>
                      <span className="text-[12.5px] font-semibold text-slate-700">{l.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 ml-auto" />
                    </button>
                  </Link>
                ))}
              </div>
            </FormCard>

            {/* Tip card */}
            <div className="rounded-2xl p-5 text-white"
              style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4" style={{ color: B.gold }} />
                <p className="text-[12px] font-black uppercase tracking-wider">Pro tip</p>
              </div>
              <p className="text-[12.5px] text-white/80 leading-relaxed">
                Complete all <strong className="text-white">required</strong> tasks before Day 15 to ensure your first payslip is processed without delays. Bank account setup is the most critical step!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
