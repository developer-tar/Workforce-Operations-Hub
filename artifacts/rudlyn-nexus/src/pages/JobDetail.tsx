import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { Briefcase, MapPin, Clock, Users, Star, CheckCircle2, ArrowRight, BookOpen, Mail } from "lucide-react";
import DetailScaffold, { FormCard, PrimarySubmitBtn, SecondaryBtn, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const JOBS_DATA: Record<string, any> = {
  "1": { title: "Senior Engineering Manager", dept: "Technology", level: "L6", location: "Bangalore", posted: "2 days ago", applicants: 14, match: 92, featured: true,
    summary: "Lead a team of 8–10 engineers building Rudlyn's core workforce platform. Own delivery, hiring, mentorship, and quality.",
    skills: ["People Management", "System Design", "AWS", "Agile", "TypeScript"], reportsTo: "VP Engineering", openings: 1,
    responsibilities: [
      "Lead 8–10 backend & full-stack engineers across multiple workstreams",
      "Own delivery against quarterly OKRs and on-time release commitments",
      "Coach engineers; run growth conversations, calibration, and IDPs",
      "Partner with PM/Design on roadmap, scope, and trade-offs",
      "Drive engineering excellence — code quality, observability, on-call",
      "Hire and onboard senior individual contributors",
    ],
    requirements: [
      "8+ years engineering experience including 2+ years managing engineers",
      "Strong system design background; comfortable in code reviews",
      "Track record of delivering enterprise SaaS at scale",
      "Excellent verbal & written communication across cross-functional partners",
    ],
    perks: ["ESOP grant", "Annual bonus 20–35%", "Family health cover", "Sabbatical eligibility after 5 years"],
  },
  "2": { title: "Staff Software Engineer — Platform", dept: "Technology", level: "L6", location: "Bangalore / Remote", posted: "1 week ago", applicants: 28, match: 88, featured: false,
    summary: "Architect the next generation of Rudlyn's platform services — auth, multi-tenancy, and identity.",
    skills: ["Distributed Systems", "Go", "Kubernetes", "Postgres"], reportsTo: "Director of Engineering", openings: 2,
    responsibilities: ["Design and build platform services for 1M+ employees", "Mentor senior engineers and influence org-wide standards", "Own SLOs for critical infrastructure"],
    requirements: ["10+ years building distributed systems at scale", "Deep expertise in at least one cloud provider (AWS preferred)", "Strong written communication"],
    perks: ["ESOP grant", "Annual bonus 25–40%", "Family health cover"],
  },
  "3": { title: "Product Manager — HR Suite", dept: "Product", level: "L5", location: "Bangalore", posted: "3 days ago", applicants: 9, match: 76, featured: false,
    summary: "Own the HR product suite — leave, attendance, performance, payroll integrations.",
    skills: ["Product Strategy", "User Research", "SQL", "B2B SaaS"], reportsTo: "Head of Product", openings: 1,
    responsibilities: ["Set roadmap and KPIs for the HR Suite", "Run discovery with HR leaders at customer companies", "Partner with design and engineering through delivery"],
    requirements: ["5+ years PM experience in B2B SaaS", "Prior HR Tech or workforce domain experience preferred"],
    perks: ["ESOP grant", "Annual bonus 18–30%", "Family health cover"],
  },
};

export default function JobDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [applied, setApplied] = useState(false);
  const [coverNote, setCoverNote] = useState("");

  const job = JOBS_DATA[params.id as string];

  if (!job) {
    return (
      <DetailScaffold
        title="Role no longer open"
        subtitle="This requisition may have been filled, paused, or moved to a private hiring pipeline"
        image={IMGS.orgchart}
        badge={{ label: "Internal Jobs", color: B.coral }}
        backHref="/jobs"
        backLabel="Back to all jobs"
      >
        <NotFoundState
          kindLabel="Role"
          identifier={params.id ? `JOB-${params.id}` : undefined}
          reason="This internal role isn't on the active board right now. Active requisitions are reviewed weekly by the Talent Acquisition team — explore openings below or refer a candidate for an upcoming role."
          backHref="/jobs"
          backLabel="View all open roles"
          searchHref="/search?q=jobs"
          helpline={{ label: "Refer a candidate", href: "/jobs/refer" }}
          suggestions={[
            { label: "Senior Engineering Manager", href: "/jobs/1", meta: "Technology · L6 · Bangalore · 92% match" },
            { label: "Staff Software Engineer — Platform", href: "/jobs/2", meta: "Technology · L6 · Bangalore / Remote" },
            { label: "Product Manager — HR Suite", href: "/jobs/3", meta: "Product · L5 · Bangalore" },
            { label: "Refer someone for ₹15,000 bonus", href: "/jobs/refer", meta: "Earn referral rewards" },
          ]}
        />
      </DetailScaffold>
    );
  }

  const matchColor = job.match >= 85 ? "#059669" : job.match >= 70 ? "#D97706" : "#DC2626";

  return (
    <DetailScaffold title={job.title} subtitle={`${job.dept} · ${job.location} · ${job.level} · Posted ${job.posted}`}
      image={IMGS.profile} badge={{ label: job.featured ? "Featured Role" : "Open Role", color: job.featured ? B.gold : undefined }}
      backHref="/jobs" backLabel="Back to all jobs">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-[20px] font-black text-slate-800">{job.title}</h2>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                  <span className="flex items-center gap-1 text-[12px] text-slate-500"><Briefcase className="w-3.5 h-3.5" />{job.dept}</span>
                  <span className="flex items-center gap-1 text-[12px] text-slate-500"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                  <span className="flex items-center gap-1 text-[12px] text-slate-500"><Clock className="w-3.5 h-3.5" />{job.posted}</span>
                  <span className="flex items-center gap-1 text-[12px] text-slate-500"><Users className="w-3.5 h-3.5" />{job.applicants} applied</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[24px] font-black" style={{ color: matchColor }}>{job.match}%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Match</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 leading-relaxed">{job.summary}</p>
            <div className="flex flex-wrap gap-1.5 mt-4">
              {job.skills.map((s: string) => (
                <span key={s} className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: B.primary + "12", color: B.primary }}>{s}</span>
              ))}
            </div>
          </FormCard>

          <FormCard title="Responsibilities">
            <ul className="space-y-2">
              {job.responsibilities.map((r: string, i: number) => (
                <li key={i} className="flex gap-3 items-start text-[13px] text-slate-600">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: B.primary }} />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </FormCard>

          <FormCard title="Requirements">
            <ul className="space-y-2">
              {job.requirements.map((r: string, i: number) => (
                <li key={i} className="flex gap-3 items-start text-[13px] text-slate-600">
                  <Star className="w-4 h-4 mt-0.5 shrink-0" style={{ color: B.gold }} />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </FormCard>

          <FormCard title="Perks & Benefits">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {job.perks.map((p: string) => (
                <div key={p} className="flex items-center gap-2 text-[13px] text-slate-600 px-3 py-2 rounded-xl" style={{ backgroundColor: "#05966908" }}>
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#059669" }} />
                  {p}
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title={applied ? "Application Submitted" : "Apply for this role"}>
            {applied ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3" style={{ color: "#059669" }} />
                <p className="text-[13px] font-bold text-slate-800 mb-1">You're under review</p>
                <p className="text-[11px] text-slate-500">Talent Acquisition will reach out within 5 business days.</p>
              </div>
            ) : (
              <>
                <p className="text-[12px] text-slate-500 mb-3">Add a short note to the hiring manager (optional)</p>
                <textarea value={coverNote} onChange={e => setCoverNote(e.target.value)}
                  rows={5} placeholder="Why are you interested in this role?"
                  className="w-full px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors mb-3" />
                <PrimarySubmitBtn onClick={() => { setApplied(true); toast({ title: "Application submitted", description: job.title }); }}>
                  Apply Now
                </PrimarySubmitBtn>
              </>
            )}
          </FormCard>

          <FormCard title="Role Details">
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between"><span className="text-slate-500">Reports to</span><span className="font-bold text-slate-700">{job.reportsTo}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Openings</span><span className="font-bold text-slate-700">{job.openings}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Level</span><span className="font-bold text-slate-700">{job.level}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-bold text-slate-700">Full-time</span></div>
            </div>
          </FormCard>

          <FormCard title="Recruiter">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[12px] font-black"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>RM</div>
              <div>
                <p className="text-[13px] font-bold text-slate-800">Riya Mehta</p>
                <p className="text-[11px] text-slate-400">Talent Partner · Internal Mobility</p>
              </div>
            </div>
            <a href="mailto:riya.mehta@rudlyn.com" className="flex items-center gap-2 text-[12px] font-bold hover:underline" style={{ color: B.primary }}>
              <Mail className="w-3.5 h-3.5" /> riya.mehta@rudlyn.com
            </a>
          </FormCard>

          <Link href="/jobs/refer">
            <button className="w-full text-[12px] font-bold py-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 transition-all hover:opacity-80"
              style={{ borderColor: B.primary + "40", color: B.primary, backgroundColor: B.primary + "06" }}>
              <BookOpen className="w-3.5 h-3.5" /> Know someone? Refer a friend <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Link>
          <SecondaryBtn onClick={() => { setLocation("/jobs"); toast({ title: "Saved", description: job.title }); }}>★ Save for later</SecondaryBtn>
        </div>
      </div>
    </DetailScaffold>
  );
}
