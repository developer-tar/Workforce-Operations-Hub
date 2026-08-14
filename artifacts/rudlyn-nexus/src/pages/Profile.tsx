import { Link } from "wouter";
import { LOCAL_PROFILE } from "@/lib/localData";
import { User, MapPin, Briefcase, Mail, Phone, Award, Shield, Star, TrendingUp, Calendar, Edit3, Globe, Target, Zap, Clock, BookOpen, Users, FileText, Download, ChevronRight, Lock } from "lucide-react";
import { fmtDate } from "@/lib/dateUtils";
import { B, IMGS } from "@/components/ui/PageBanner";
import { SectionCard, StatusPill } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const SKILLS_TECH = ["Adobe Experience Cloud", "Google Analytics 4", "Salesforce Marketing Cloud", "Meta Ads", "Marketo", "HubSpot", "Tableau", "Python", "SQL", "AWS"];
const SKILLS_SOFT = ["Brand Strategy", "Client Communication", "Campaign Planning", "Mentoring", "Stakeholder Management"];

const TIMELINE = [
  { role: "Sr. Marketing Manager",        company: "Rudlyn Technology",  from: "Jan 2023", to: "Present",  current: true },
  { role: "Marketing Manager",            company: "Rudlyn Technology",  from: "Jun 2021", to: "Dec 2022", current: false },
  { role: "Senior Marketing Specialist",  company: "TechCorp Solutions",  from: "Jul 2019", to: "May 2021", current: false },
  { role: "Marketing Analyst",            company: "InnoSoft Labs",       from: "Jun 2018", to: "Jun 2019", current: false },
];

const ENDORSEMENTS = [
  { name: "Priya Menon",    role: "Sr. Delivery Manager", skill: "Client Management", count: 12 },
  { name: "Sarah Mitchell", role: "VP Marketing",        skill: "Campaign Strategy",  count: 9  },
  { name: "Marcus Torres",  role: "VP Delivery",         skill: "Stakeholder Mgmt",   count: 7  },
  { name: "Aisha Patel",    role: "Product Manager",     skill: "Brand Strategy",     count: 6  },
];

const ACTIVITY_LOG = [
  { action: "Submitted Sprint 13 timesheet",          time: "2h ago",   icon: Clock, color: B.primary },
  { action: "Completed Cybersecurity awareness training", time: "Yesterday", icon: Shield, color: "#059669" },
  { action: "Added goal: Achieve AWS Security cert",   time: "May 10",   icon: Target, color: "#7C3AED" },
  { action: "Recognition received from Priya Menon",   time: "May 09",   icon: Award,  color: B.gold },
  { action: "Updated profile photo",                  time: "May 05",   icon: User,   color: "#64748b" },
];

const DOCS = [
  { label: "Offer Letter",         date: "Jun 2021", type: "HR" },
  { label: "Promotion Letter",     date: "Jan 2023", type: "HR" },
  { label: "Appraisal Letter FY24",date: "Nov 2024", type: "Payroll" },
  { label: "Experience Certificate",date: "Available", type: "HR" },
];

const GOALS_PREVIEW = [
  { title: "Earn Salesforce Marketing Cloud Cert",  pct: 20, color: B.primary },
  { title: "Lead 2 client delivery reviews",        pct: 100, color: "#059669" },
  { title: "Mentor 2 junior marketers",             pct: 50, color: "#7C3AED" },
];

export default function Profile() {
  const { toast } = useToast();
  const emp = LOCAL_PROFILE;
  const displayName = `${emp.firstName} ${emp.lastName}`;
  const initials = displayName.split(" ").map(n => n[0]).slice(0,2).join("").toUpperCase();

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      {/* Cover + avatar */}
      <div className="relative h-48 overflow-hidden"
        style={{ backgroundImage: `url(${IMGS.profile})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(105deg, ${B.dk}f0 0%, ${B.primary}e0 50%, transparent 100%)` }} />
        <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
        <div className="absolute bottom-0 left-0 right-0 h-[1px]" style={{ background: `linear-gradient(90deg, transparent, ${B.cyan}40, transparent)` }} />
        <Link href="/profile/edit"><button
          className="absolute top-4 right-4 flex items-center gap-1.5 text-[11px] font-bold text-white/70 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all backdrop-blur-sm">
          <Edit3 className="w-3 h-3" /> Edit Profile
        </button></Link>
      </div>

      <div className="px-8 max-w-[1400px] mx-auto">
        {/* Profile header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm -mt-16 mb-6 px-6 pt-6 pb-5 relative">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-[26px] font-black border-4 border-white shadow-xl shrink-0 -mt-14"
              style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-[24px] font-black text-slate-900 leading-tight">{displayName}</h1>
              <p className="text-[14px] font-semibold text-slate-600 mt-0.5">{emp?.designation ?? "Sr. Marketing Manager"}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2.5 text-[12px] text-slate-500">
                <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{emp?.department ?? "Brand & Performance Marketing"}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{emp?.location ?? "Mumbai, India"}</span>
                <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />IST · UTC+5:30</span>
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />Client: Horizon Foods Ltd.</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />MarTech Transformation 2026</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a href={`mailto:${emp?.email ?? "arjun.patra@rudlyn.com"}`} className="flex items-center gap-1.5 text-[12px] font-bold px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0a579f] hover:border-[#0a579f]/30 transition-all">
                <Mail className="w-3.5 h-3.5" />{emp?.email ?? "arjun.patra@rudlyn.com"}
              </a>
              <a href={`tel:${(emp?.phone ?? "+91 98765 43210").replace(/\s/g, "")}`} className="flex items-center gap-1.5 text-[12px] font-bold px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0a579f] hover:border-[#0a579f]/30 transition-all">
                <Phone className="w-3.5 h-3.5" />{emp?.phone ?? "+91 98765 43210"}
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-10">
          {/* Left main */}
          <div className="lg:col-span-2 space-y-5">
            {/* About */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-[14px] font-bold mb-3" style={{ color: B.primary }}>Professional Summary</h3>
              <p className="text-[13px] text-slate-600 leading-relaxed">
                Sr. Marketing Manager at Rudlyn Technology with 6+ years of experience driving brand strategy and performance marketing for enterprise clients. Specialist in integrated MarTech platforms, campaign orchestration, and audience-led growth. Passionate about data-driven marketing, mentoring junior marketers, and delivering measurable impact for clients like Horizon Foods.
              </p>
              <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-slate-100">
                {[
                  { label: "Years Experience", value: "6+",  color: B.primary },
                  { label: "Projects Delivered", value: "24", color: "#059669" },
                  { label: "Team Size (Current)", value: "8",  color: "#7C3AED" },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <p className="text-[28px] font-black" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Career timeline */}
            <SectionCard title="Career Timeline" icon={TrendingUp}>
              <div className="p-5 relative">
                <div className="absolute left-9 top-5 bottom-5 w-0.5 bg-slate-100" />
                <div className="space-y-5">
                  {TIMELINE.map((t, i) => (
                    <div key={i} className="flex gap-4 items-start relative">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 z-10 ${t.current ? "shadow-md" : ""}`}
                        style={{ background: t.current ? `linear-gradient(135deg, ${B.primary}, ${B.cyan})` : "#F1F5F9" }}>
                        <Briefcase className="w-4 h-4" style={{ color: t.current ? "white" : "#94A3B8" }} />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[14px] font-black text-slate-800">{t.role}</p>
                            <p className="text-[12px] text-slate-500">{t.company}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: t.current ? B.primary + "12" : "#F1F5F9", color: t.current ? B.primary : "#94A3B8" }}>
                              {t.from} – {t.to}
                            </span>
                            {t.current && <p className="text-[9px] font-black text-emerald-600 mt-0.5">CURRENT</p>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>

            {/* Skills */}
            <SectionCard title="Skills & Expertise" icon={Zap} iconColor="#D97706">
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Technical Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS_TECH.map(s => (
                      <span key={s} className="text-[11px] font-bold px-3 py-1.5 rounded-full border border-blue-200 text-[#0a579f] bg-blue-50 hover:bg-blue-100 transition-all cursor-pointer">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Leadership & Soft Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS_SOFT.map(s => (
                      <span key={s} className="text-[11px] font-bold px-3 py-1.5 rounded-full border border-purple-200 text-purple-600 bg-purple-50 hover:bg-purple-100 transition-all cursor-pointer">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Goals preview */}
            <SectionCard title="Active Goals" icon={Target} iconColor="#7C3AED"
              action={<Link href="/performance"><span className="text-[10px] font-bold px-2.5 py-1 rounded-lg cursor-pointer hover:opacity-80 transition-opacity" style={{ backgroundColor: B.primary + "12", color: B.primary }}>View All →</span></Link>}>
              <div className="divide-y divide-slate-50">
                {GOALS_PREVIEW.map(g => (
                  <div key={g.title} className="px-5 py-3.5 hover:bg-slate-50/60 transition-colors">
                    <div className="flex justify-between text-[12px] font-semibold mb-1.5">
                      <span className="text-slate-700">{g.title}</span>
                      <span style={{ color: g.color }}>{g.pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${g.pct}%`, backgroundColor: g.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Right sidebar */}
          <div className="space-y-5">
            {/* Allocation dark card */}
            <div className="rounded-2xl p-5 relative overflow-hidden shadow-lg"
              style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">Current Engagement</p>
                <div className="space-y-2.5 text-[12px] mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-white/90 font-bold">MarTech Transformation 2026</span>
                      <p className="text-white/40 text-[10px] mt-0.5">Horizon Foods Ltd. · Full-time</p>
                    </div>
                    <span className="font-black text-[15px]" style={{ color: B.cyan }}>100%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">Phase 2 · Data & Personalisation</span>
                    <span className="text-white/50">On Track</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: "100%", backgroundColor: B.cyan }} />
                </div>
                <p className="text-[10px] text-white/40 mt-2">Client Manager: Sarah Mitchell · VP Marketing</p>
              </div>
            </div>

            {/* Endorsements */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Peer Endorsements</span>
              </div>
              <div className="space-y-3">
                {ENDORSEMENTS.map(e => (
                  <div key={e.name} className="flex items-center gap-3 hover:bg-slate-50 p-2 rounded-xl transition-colors">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                      {e.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-bold text-slate-800">{e.name}</p>
                      <p className="text-[10px] text-slate-400">{e.role} endorsed for <b className="text-slate-600">{e.skill}</b></p>
                    </div>
                    <span className="text-[11px] font-black shrink-0" style={{ color: B.gold }}>+{e.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity log */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Recent Activity</span>
              </div>
              <div className="space-y-3">
                {ACTIVITY_LOG.map((a, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: a.color + "15" }}>
                      <a.icon className="w-3.5 h-3.5" style={{ color: a.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-slate-700 leading-snug">{a.action}</p>
                      <p className="text-[10px] text-slate-400">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>My Documents</span>
              </div>
              <div className="space-y-2">
                {DOCS.map(d => (
                  <Link key={d.label} href="/documents">
                    <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer group">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                        <Lock className="w-3.5 h-3.5" style={{ color: B.primary }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-bold text-slate-700 group-hover:text-[#0a579f] transition-colors">{d.label}</p>
                        <p className="text-[10px] text-slate-400">{d.type} · {d.date}</p>
                      </div>
                      <Download className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0a579f] transition-colors shrink-0" />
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
