import { useState } from "react";
import { Link } from "wouter";
import {
  Users, Mail, Phone, Calendar, Briefcase, Building2,
  MessageSquare, LifeBuoy, IndianRupee, HeartPulse,
  Shield, Clock, CheckCircle2, Zap, Star, ChevronDown,
  ChevronUp, ExternalLink, Network, Crown, ArrowDown
} from "lucide-react";
import PageBanner, { IMGS, B } from "@/components/ui/PageBanner";

/* ─── Hierarchy chain: CEO → Delivery Manager → Employee ─── */
const CHAIN = [
  {
    id: "ceo",
    name: "Basanti Patra",
    title: "Founder & CEO",
    company: "Rudlyn Technology Pvt. Ltd.",
    email: "basanti.patra@rudlyn.com",
    phone: "+91 40 6800 0001",
    initials: "BP",
    tag: "Founder & CEO",
    tagColor: B.gold,
    available: "By appointment",
    bio: "Founded Rudlyn in 2018 with a vision to build a global MarTech powerhouse from Hyderabad. Leads the company's growth, culture, and strategy.",
    linkedin: "https://linkedin.com",
    gradient: `linear-gradient(135deg, ${B.dk} 0%, #1a0a3e 50%, #2d1a5e 100%)`,
    border: B.gold,
    isCeo: true,
  },
  {
    id: "manager",
    name: "Priya Menon",
    title: "Sr. Delivery Manager",
    company: "Rudlyn Technology",
    email: "priya.menon@rudlyn.com",
    phone: "+91 98400 12345",
    initials: "PM",
    tag: "Your Dedicated Manager",
    tagColor: B.primary,
    available: "Mon–Fri · 9 AM – 7 PM IST",
    nextMeeting: "Tue, 20 May · 11:00 AM",
    bio: "Leads delivery for the Horizon Foods account. 10+ years in MarTech programme management. Your go-to for project issues, career guidance, and escalations.",
    gradient: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary}cc 100%)`,
    border: B.primary,
    isCeo: false,
  },
  {
    id: "employee",
    name: "Arjun Patra",
    title: "Sr. Marketing Manager",
    company: "Rudlyn Technology",
    email: "arjun.patra@rudlyn.com",
    phone: "+91 98765 43210",
    initials: "AP",
    tag: "You",
    tagColor: B.cyan,
    available: "Mon–Fri · 9 AM – 6 PM IST",
    bio: "Sr. Marketing Manager embedded at Horizon Foods for the MarTech Transformation 2026. Specialist in brand strategy, performance marketing, and marketing data platforms.",
    gradient: `linear-gradient(135deg, ${B.primary}22 0%, ${B.cyan}22 100%)`,
    border: B.cyan,
    isYou: true,
    isCeo: false,
  },
];

/* Client-side dotted-line relationship */
const CLIENT_MANAGER = {
  name: "Sarah Mitchell",
  title: "VP Marketing",
  company: "Horizon Foods Ltd.",
  email: "s.mitchell@horizonfoods.com",
  phone: "+91 11 4500 7890",
  initials: "SM",
  tag: "Client Manager",
  tagColor: B.gold,
  available: "Mon–Fri · 10 AM – 5 PM IST",
  nextMeeting: "Mon, 19 May · 3:00 PM",
  bio: "VP Marketing at Horizon Foods. Arjun's day-to-day stakeholder for the MarTech Transformation programme. Aligned on sprint goals and delivery milestones.",
};

/* ─── Key support contacts below the hierarchy ─── */
const SUPPORT_CONTACTS = [
  { name: "Neha Agarwal",       title: "HR Business Partner", company: "Rudlyn Technology", email: "neha.agarwal@rudlyn.com",  phone: "+91 98200 44567", color: "#7C3AED", initials: "NA", tag: "Your HR Partner",         available: "Mon–Fri · 10 AM – 6 PM IST" },
  { name: "Sunita Reddy",       title: "HR Manager",          company: "Rudlyn Technology", email: "sunita.reddy@rudlyn.com",  phone: "+91 98300 33456", color: "#059669", initials: "SR", tag: "HR Manager",              available: "Mon–Fri · 9 AM – 6 PM IST"  },
  { name: "Rudlyn IT Helpdesk", title: "IT Support Team",     company: "Rudlyn Technology", email: "itsupport@rudlyn.com",     phone: "Ext. 1100",       color: "#0891B2", initials: "IT", tag: "IT Support",              available: "Mon–Sat · 8 AM – 9 PM IST"  },
  { name: "Rashmi Gupta",       title: "Payroll Specialist",  company: "Rudlyn Technology", email: "payroll@rudlyn.com",       phone: "Ext. 1200",       color: "#D97706", initials: "RG", tag: "HR & Payroll Support",    available: "Mon–Fri · 10 AM – 5 PM IST" },
];

const ENGAGEMENT = {
  name: "Horizon Foods – MarTech Transformation 2026",
  client: "Horizon Foods Ltd.",
  startDate: "Jan 2025",
  phase: "Phase 2 – Data & Personalisation",
  deliverables: [
    { label: "CDP Integration & Data Mapping",   done: true  },
    { label: "Audience Segmentation Engine",     done: false, active: true },
    { label: "Email Automation — Phase 2",       done: false, active: true },
    { label: "Attribution Dashboard",            done: false },
    { label: "MarTech Stack Audit (Q3 2026)",    done: false },
  ],
};

/* ─── Sub-components ─── */
function HierarchyNode({ person, expanded, onToggle }: {
  person: typeof CHAIN[0];
  expanded: boolean;
  onToggle: () => void;
}) {
  const isYou = (person as any).isYou;
  return (
    <div className="relative">
      {/* Main card */}
      <button
        onClick={onToggle}
        className="w-full text-left rounded-2xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
        style={{ borderColor: expanded ? person.border : person.border + "44" }}>

        {/* Background gradient */}
        <div className="absolute inset-0" style={{ background: person.isCeo ? person.gradient : undefined, backgroundColor: person.isCeo ? undefined : "white" }} />

        <div className="relative z-10 p-5 flex items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-[20px] font-black shadow-lg"
              style={{ background: person.isCeo || isYou ? `linear-gradient(135deg, ${person.border}, ${person.border}88)` : `linear-gradient(135deg, ${person.border}, ${person.border}aa)` }}>
              {person.initials}
            </div>
            {person.isCeo && (
              <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: B.gold }}>
                <Crown className="w-3 h-3 text-white" />
              </div>
            )}
            {isYou && (
              <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white" style={{ backgroundColor: B.cyan }}>
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span
                className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: person.isCeo ? B.gold + "25" : person.tagColor + "20",
                  color: person.isCeo ? B.gold : person.tagColor,
                  border: `1px solid ${person.isCeo ? B.gold + "40" : person.tagColor + "30"}`,
                }}>
                {person.tag}
              </span>
              {isYou && (
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse" style={{ backgroundColor: B.cyan + "20", color: B.cyan }}>● Online</span>
              )}
            </div>
            <p className={`font-black leading-tight ${person.isCeo ? "text-white text-[20px]" : "text-slate-900 text-[18px]"}`}>{person.name}</p>
            <p className={`text-[13px] mt-0.5 ${person.isCeo ? "text-white/70" : "text-slate-500"}`}>{person.title}</p>
            <p className="text-[11px] font-semibold mt-0.5" style={{ color: person.isCeo ? B.gold : person.tagColor }}>{person.company}</p>
          </div>

          {/* Expand toggle */}
          <div className="shrink-0 flex flex-col items-end gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
              style={{ backgroundColor: expanded ? person.border : person.border + "15" }}>
              {expanded
                ? <ChevronUp className="w-4 h-4 text-white" />
                : <ChevronDown className="w-4 h-4" style={{ color: person.border }} />
              }
            </div>
            {!isYou && (
              <a href={`mailto:${person.email}`} onClick={e => e.stopPropagation()}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:scale-110 transition-transform"
                style={{ backgroundColor: person.border + "15" }}>
                <Mail className="w-4 h-4" style={{ color: person.border }} />
              </a>
            )}
          </div>
        </div>

        {/* Subtle top accent line */}
        {!person.isCeo && (
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${person.border}, transparent)` }} />
        )}
      </button>

      {/* Expanded detail panel */}
      {expanded && (
        <div className="mt-2 bg-white rounded-2xl border border-slate-100 shadow-md p-5 animate-[fadeIn_0.2s_ease]">
          {/* Bio */}
          <p className="text-[13px] text-slate-600 leading-relaxed mb-4 pb-4 border-b border-slate-100">{person.bio}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {/* Contact details */}
            <div className="space-y-2.5">
              <a href={`mailto:${person.email}`}
                className="flex items-center gap-2.5 text-[12px] text-slate-600 hover:text-[#0a579f] transition-colors group">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: person.border + "15" }}>
                  <Mail className="w-3.5 h-3.5" style={{ color: person.border }} />
                </div>
                <span className="font-medium">{person.email}</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              {!isYou && (
                <div className="flex items-center gap-2.5 text-[12px] text-slate-600">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: person.border + "15" }}>
                    <Phone className="w-3.5 h-3.5" style={{ color: person.border }} />
                  </div>
                  <span className="font-medium">{person.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-[12px] text-slate-500">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <span>{person.available}</span>
              </div>
              {(person as any).nextMeeting && (
                <div className="flex items-center gap-2.5 text-[12px] text-emerald-600 font-semibold">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-emerald-50">
                    <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <span>Next: {(person as any).nextMeeting}</span>
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="space-y-2">
              {!isYou && (
                <>
                  <a href={`mailto:${person.email}`}
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-[12px] font-bold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: person.border }}>
                    <Mail className="w-3.5 h-3.5" /> Send email
                  </a>
                  {!(person as any).isCeo && (
                    <Link href="/helpdesk/new">
                      <button className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-[12px] font-bold border transition-all hover:bg-slate-50"
                        style={{ borderColor: person.border + "40", color: person.border }}>
                        <MessageSquare className="w-3.5 h-3.5" /> Raise with manager
                      </button>
                    </Link>
                  )}
                </>
              )}
              {isYou && (
                <Link href="/profile">
                  <button className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-[12px] font-bold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: B.primary }}>
                    <ExternalLink className="w-3.5 h-3.5" /> View my full profile
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ClientCard() {
  const [open, setOpen] = useState(false);
  const c = CLIENT_MANAGER;
  return (
    <div className="rounded-2xl border-2 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden" style={{ borderColor: c.tagColor + "44", borderStyle: "dashed" }}>
      <button onClick={() => setOpen(o => !o)} className="w-full text-left p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-[14px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${c.tagColor}, ${c.tagColor}88)` }}>
            {c.initials}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full inline-block mb-1"
              style={{ backgroundColor: c.tagColor + "15", color: c.tagColor }}>{c.tag}</span>
            <p className="text-[14px] font-black text-slate-900 leading-tight">{c.name}</p>
            <p className="text-[11px] text-slate-500">{c.title}</p>
            <p className="text-[10px] font-semibold mt-0.5" style={{ color: c.tagColor }}>{c.company}</p>
          </div>
          <div className="shrink-0">
            {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>
        </div>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-slate-50 pt-3 animate-[fadeIn_0.2s_ease]">
          <p className="text-[12px] text-slate-500 leading-relaxed">{c.bio}</p>
          <a href={`mailto:${c.email}`} className="flex items-center gap-2 text-[12px] text-slate-500 hover:text-[#0a579f] transition-colors">
            <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: c.tagColor }} />{c.email}
          </a>
          <div className="flex items-center gap-2 text-[12px] text-slate-500">
            <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: c.tagColor }} />{c.phone}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-emerald-600 font-semibold">
            <Calendar className="w-3.5 h-3.5 shrink-0" />Next meeting: {c.nextMeeting}
          </div>
          <a href={`mailto:${c.email}`}
            className="flex items-center justify-center gap-1.5 w-full mt-2 py-2 rounded-xl text-[11px] font-bold text-white"
            style={{ backgroundColor: c.tagColor }}>
            <Mail className="w-3.5 h-3.5" /> Email {c.name.split(" ")[0]}
          </a>
        </div>
      )}
    </div>
  );
}

function SupportCard({ c }: { c: typeof SUPPORT_CONTACTS[0] }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
          style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}aa)` }}>
          {c.initials}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full inline-block mb-1"
            style={{ backgroundColor: c.color + "15", color: c.color }}>{c.tag}</span>
          <p className="text-[13px] font-black text-slate-900 leading-tight">{c.name}</p>
          <p className="text-[11px] text-slate-500">{c.title}</p>
        </div>
      </div>
      <div className="space-y-1.5 pt-3 border-t border-slate-50">
        <a href={`mailto:${c.email}`} className="flex items-center gap-2 text-[11px] text-slate-500 hover:text-[#0a579f] transition-colors">
          <Mail className="w-3 h-3 shrink-0" style={{ color: c.color }} /><span className="truncate">{c.email}</span>
        </a>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <Phone className="w-3 h-3 shrink-0" style={{ color: c.color }} />{c.phone}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <Clock className="w-3 h-3 shrink-0" />{c.available}
        </div>
      </div>
    </div>
  );
}

/* ─── Main page ─── */
export default function OrgChart() {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (id: string) => setExpanded(prev => prev === id ? null : id);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Reporting Structure"
        subtitle="Your chain from client engagement to Rudlyn's CEO — click any person to see contact details"
        image={IMGS.orgchart}
        badge={{ label: "Org Chart" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-8">

        {/* ── Main hierarchy + client ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT: vertical chain */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Reporting Chain · Rudlyn</p>

            <div className="space-y-0">
              {CHAIN.map((person, idx) => (
                <div key={person.id}>
                  <HierarchyNode
                    person={person}
                    expanded={expanded === person.id}
                    onToggle={() => toggle(person.id)}
                  />

                  {/* Connector between nodes */}
                  {idx < CHAIN.length - 1 && (
                    <div className="flex flex-col items-center py-1.5">
                      <div className="w-0.5 h-5 bg-gradient-to-b from-slate-300 to-slate-200" />
                      <ArrowDown className="w-4 h-4 text-slate-300 -mt-1" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-slate-400 font-semibold">
              <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-slate-300" /> Solid line = direct report</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 border-b-2 border-dashed border-slate-300" /> Dashed = client-side functional reporting</span>
            </div>
          </div>

          {/* RIGHT: client manager + engagement */}
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">
                Client-Side Reporting <span className="normal-case font-normal">(functional / day-to-day)</span>
              </p>
              <ClientCard />
            </div>

            {/* Engagement card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Current Engagement</span>
              </div>
              <div className="rounded-xl p-4 mb-4" style={{ background: `linear-gradient(135deg, ${B.dk}f0, ${B.primary})` }}>
                <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest mb-1">Engagement</p>
                <p className="text-[13px] font-black text-white leading-snug">{ENGAGEMENT.name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Building2 className="w-3 h-3 text-white/50" />
                  <span className="text-[11px] text-white/70">{ENGAGEMENT.client}</span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] text-white/50">Since {ENGAGEMENT.startDate}</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: "#05966930", color: "#6ee7b7" }}>● On Track</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mb-3">
                <Zap className="w-3.5 h-3.5" style={{ color: B.gold }} />
                <span className="text-[11px] font-bold text-slate-600">{ENGAGEMENT.phase}</span>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2.5">Deliverables</p>
              <div className="space-y-2">
                {ENGAGEMENT.deliverables.map(d => (
                  <div key={d.label} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${d.done ? "border-transparent" : d.active ? "border-[#0a579f]" : "border-dashed border-slate-200"}`}
                      style={d.done ? { backgroundColor: "#059669" } : {}}>
                      {d.done && <CheckCircle2 className="w-4 h-4 text-white" />}
                      {!d.done && d.active && <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: B.primary }} />}
                    </div>
                    <span className={`text-[11px] flex-1 ${d.done ? "line-through text-slate-400" : d.active ? "font-bold text-slate-700" : "text-slate-400"}`}>{d.label}</span>
                    {d.active && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "15", color: B.primary }}>Active</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Support contacts ── */}
        <div>
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Your Dedicated HR & Support Contacts</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUPPORT_CONTACTS.map(c => <SupportCard key={c.name} c={c} />)}
          </div>
        </div>

        {/* ── Quick actions ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-[13px] font-black mb-4" style={{ color: B.primary }}>Quick Actions</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Raise IT ticket",    icon: LifeBuoy,      color: "#0891B2", href: "/helpdesk/new" },
              { label: "Contact HR Partner", icon: HeartPulse,    color: "#7C3AED", href: "/hr-services"  },
              { label: "Apply for leave",    icon: Calendar,      color: B.primary, href: "/leave/new"    },
              { label: "Payroll query",      icon: IndianRupee,   color: "#059669", href: "/payroll"      },
              { label: "Read policies",      icon: Shield,        color: "#DC2626", href: "/policies"     },
              { label: "EAP counselling",    icon: MessageSquare, color: "#7C3AED", href: "/wellness/eap" },
            ].map(a => (
              <Link key={a.label} href={a.href}>
                <button className="w-full flex flex-col items-center gap-2 p-3 rounded-xl border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-center"
                  style={{ backgroundColor: a.color + "06" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: a.color + "15" }}>
                    <a.icon className="w-4 h-4" style={{ color: a.color }} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 leading-tight">{a.label}</span>
                </button>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Emergency contacts ── */}
        <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex items-center gap-3 shrink-0">
              <Shield className="w-6 h-6" style={{ color: B.gold }} />
              <p className="text-[13px] font-black text-white">Emergency & Escalation</p>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-[11px]">
              {[
                { label: "IT Emergency",  val: "Ext. 1100 · 24/7"      },
                { label: "HR Emergency",  val: "Ext. 1200"             },
                { label: "Ethics / POSH", val: "ethics@rudlyn.com"     },
                { label: "Security",      val: "security@rudlyn.com"   },
              ].map(e => (
                <div key={e.label} className="flex items-center gap-2">
                  <span className="text-white/50">{e.label}:</span>
                  <span className="text-white font-bold">{e.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
