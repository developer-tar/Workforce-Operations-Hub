import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Briefcase, MapPin, Clock, Users, Search, Filter, Star, ArrowRight, BookOpen, TrendingUp, CheckCircle2, Rocket } from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { getSavedJobIds, setSavedJobIds } from "@/pages/SavedJobs";

const BANNER_IMG = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1400&q=80&fit=crop";

export type Job = {
  id: number;
  title: string;
  dept: string;
  location: string;
  type: string;
  level: string;
  posted: string;
  applicants: number;
  skills: string[];
  match: number;
  featured?: boolean;
};

export const JOBS: Job[] = [
  {
    id: 1, featured: true,
    title: "Senior MarTech Architect",                dept: "Technology",   location: "Bangalore / Remote",  type: "Full-time", level: "Senior",
    posted: "2d ago", applicants: 8,  match: 92,
    skills: ["Adobe Experience Platform", "CDP", "System Design", "Node.js"],
  },
  {
    id: 2,
    title: "Campaign Operations Lead",               dept: "Delivery",     location: "Mumbai",               type: "Full-time", level: "Lead",
    posted: "4d ago", applicants: 12, match: 78,
    skills: ["Salesforce Marketing Cloud", "Automation", "Client Management"],
  },
  {
    id: 3,
    title: "Data Engineer — MarTech",               dept: "Technology",   location: "Bangalore",            type: "Full-time", level: "Mid",
    posted: "1w ago", applicants: 15, match: 71,
    skills: ["Python", "Apache Spark", "Google BigQuery", "Databricks"],
  },
  {
    id: 4,
    title: "Solution Consultant — MarTech",         dept: "Pre-Sales",    location: "Remote",               type: "Full-time", level: "Senior",
    posted: "1w ago", applicants: 6,  match: 65,
    skills: ["MarTech Consulting", "RFP / Solutioning", "Client Presentations"],
  },
  {
    id: 5,
    title: "Delivery Manager — Global Accounts",   dept: "Delivery",     location: "Hyderabad",            type: "Full-time", level: "Manager",
    posted: "2w ago", applicants: 4,  match: 60,
    skills: ["Project Management", "Stakeholder Management", "P&L", "Agile"],
  },
  {
    id: 6,
    title: "Analytics Consultant — CDP & BI",      dept: "Analytics",    location: "Bangalore / Remote",   type: "Full-time", level: "Mid",
    posted: "2w ago", applicants: 19, match: 55,
    skills: ["Tableau", "Looker", "CDP Analytics", "SQL"],
  },
  {
    id: 7,
    title: "QA Engineer — MarTech Platforms",      dept: "Quality",      location: "Pune",                 type: "Full-time", level: "Mid",
    posted: "3w ago", applicants: 22, match: 48,
    skills: ["Test Automation", "Selenium", "API Testing", "MarTech QA"],
  },
];

const DEPARTMENTS = ["All", "Technology", "Delivery", "Analytics", "Pre-Sales", "Quality", "HR"];
const LEVELS = ["All", "Junior", "Mid", "Senior", "Lead", "Manager"];

const MATCH_COLOR = (m: number) => m >= 80 ? "#059669" : m >= 60 ? "#D97706" : "#94a3b8";

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");
  const [level, setLevel] = useState("All");
  const [applied, setApplied] = useState<number[]>([]);
  const [saved, setSaved] = useState<number[]>([]);
  useEffect(() => { setSaved(getSavedJobIds()); }, []);
  const { toast } = useToast();
  const persistSaved = (next: number[]) => { setSaved(next); setSavedJobIds(next); };

  const filtered = JOBS.filter(j =>
    (dept === "All" || j.dept === dept) &&
    (level === "All" || j.level === level) &&
    (!search || j.title.toLowerCase().includes(search.toLowerCase()) || j.skills.some(s => s.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Internal Jobs & Mobility"
        subtitle="Explore open positions · Grow your career within Rudlyn"
        image={BANNER_IMG}
        badge={{ label: "Internal Mobility" }}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/jobs/saved"><button className="text-[11px] font-bold px-3 py-2 rounded-xl border border-white/30 text-white hover:bg-white/10 flex items-center gap-1.5"><Star className="w-3.5 h-3.5" style={{ fill: saved.length ? B.gold : undefined, color: saved.length ? B.gold : undefined }} /> Saved · {saved.length}</button></Link>
            <Link href="/jobs/refer"><PrimaryBtn icon={Rocket}>Refer · Set Alerts</PrimaryBtn></Link>
          </div>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Open Positions" value={String(JOBS.length)}  icon={Briefcase}   color={B.primary} sub="Across all departments" />
          <StatCard label="Best Match"     value={`${JOBS[0].match}%`}  icon={Star}        color="#059669"   sub="For your profile" />
          <StatCard label="Your Dept"      value="Technology"            icon={Users}       color="#7C3AED"   sub="Your current track" />
          <StatCard label="Applied"        value={String(applied.length)}icon={CheckCircle2}color="#D97706"   sub="Pending review" />
        </div>

        {/* Info bar */}
        <div className="rounded-2xl p-4 border flex items-start gap-4" style={{ backgroundColor: B.primary + "06", borderColor: B.primary + "20" }}>
          <TrendingUp className="w-5 h-5 mt-0.5 shrink-0" style={{ color: B.primary }} />
          <div>
            <p className="text-[13px] font-bold text-slate-800">Internal mobility is encouraged at Rudlyn.</p>
            <p className="text-[12px] text-slate-500 mt-0.5">Employees who have completed <strong>12 months</strong> in their current role can apply for internal positions. A brief referral from your manager is required. All applications are confidential.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Search + filters */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search by title or skill…"
                  className="w-full pl-9 pr-4 py-2.5 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors" />
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dept:</span>
                {DEPARTMENTS.map(d => (
                  <button key={d} onClick={() => setDept(d)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all"
                    style={dept === d ? { backgroundColor: B.primary, color: "white", borderColor: B.primary } : { backgroundColor: "white", color: "#64748b", borderColor: "#E2E8F0" }}>
                    {d}
                  </button>
                ))}
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-2">Level:</span>
                {LEVELS.map(l => (
                  <button key={l} onClick={() => setLevel(l)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all"
                    style={level === l ? { backgroundColor: "#7C3AED", color: "white", borderColor: "#7C3AED" } : { backgroundColor: "white", color: "#64748b", borderColor: "#E2E8F0" }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Job cards */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-16 text-center">
                <Briefcase className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-[13px] text-slate-400">No positions match your filters</p>
              </div>
            ) : filtered.map(job => (
              <div key={job.id} className={`bg-white rounded-2xl border shadow-sm p-5 hover:shadow-md transition-all ${job.featured ? "border-[#0a579f]/30" : "border-slate-100"}`}>
                {job.featured && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <Star className="w-3.5 h-3.5" style={{ color: B.gold }} />
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: B.gold }}>Featured — Best Match for You</span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-black text-slate-800">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                      <span className="flex items-center gap-1 text-[11px] text-slate-500"><Briefcase className="w-3 h-3" />{job.dept}</span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500"><MapPin className="w-3 h-3" />{job.location}</span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="w-3 h-3" />{job.posted}</span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500"><Users className="w-3 h-3" />{job.applicants} applied</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.skills.map(s => (
                        <span key={s} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 justify-end mb-1">
                      <span className="text-[11px] font-bold" style={{ color: MATCH_COLOR(job.match) }}>{job.match}% match</span>
                    </div>
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                      <div className="h-full rounded-full" style={{ width: `${job.match}%`, backgroundColor: MATCH_COLOR(job.match) }} />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "12", color: B.primary }}>{job.level}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-50">
                  {applied.includes(job.id) ? (
                    <span className="flex items-center gap-1.5 text-[12px] font-bold" style={{ color: "#059669" }}>
                      <CheckCircle2 className="w-4 h-4" /> Applied — Under Review
                    </span>
                  ) : (
                    <button onClick={() => setApplied(a => [...a, job.id])}
                      className="text-[12px] font-bold px-4 py-2 rounded-xl text-white transition-all hover:opacity-90 flex items-center gap-1.5"
                      style={{ backgroundColor: B.primary }}>
                      Apply Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <Link href={`/jobs/${job.id}`}>
                    <button className="text-[12px] font-semibold px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                      View Details
                    </button>
                  </Link>
                  <button onClick={() => {
                    const isSaved = saved.includes(job.id);
                    persistSaved(isSaved ? saved.filter(id => id !== job.id) : [...saved, job.id]);
                    toast({ title: isSaved ? "Removed from saved" : "Saved", description: job.title });
                  }}
                    className="ml-auto text-[11px] text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors">
                    <Star className="w-3.5 h-3.5" style={saved.includes(job.id) ? { fill: B.gold, color: B.gold } : undefined} /> {saved.includes(job.id) ? "Saved" : "Save"}
                  </button>
                </div>
              </div>
            ))}

          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Career tips */}
            <SectionCard title="Career Development Tips" icon={BookOpen} iconColor="#7C3AED">
              <div className="p-4 space-y-3">
                {[
                  "Update your profile skills — recruiters use it to match you with openings.",
                  "Complete certifications to improve your match score for senior roles.",
                  "Speak to your manager about career interests before applying.",
                  "Internal candidates get priority screening for all open roles.",
                ].map((tip, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[9px] font-black text-white mt-0.5" style={{ backgroundColor: "#7C3AED" }}>{i + 1}</div>
                    <p className="text-[11px] text-slate-600 leading-snug">{tip}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Referrals */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4" style={{ color: B.cyan }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Refer a Friend</span>
              </div>
              <p className="text-[12px] text-slate-500 mb-3">Know someone great? Refer them to Rudlyn and earn a referral bonus if they join.</p>
              <Link href="/jobs/refer">
                <button
                  className="w-full text-[12px] font-bold py-2.5 rounded-xl text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: B.primary }}>
                  Submit a Referral
                </button>
              </Link>
            </div>

            {/* HR contact */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-[12px] font-bold mb-2" style={{ color: B.primary }}>Questions?</p>
              <p className="text-[11px] text-slate-500">Reach our Talent team at <span className="font-bold text-slate-700">careers@rudlyn.com</span> or raise a helpdesk ticket for internal mobility queries.</p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
