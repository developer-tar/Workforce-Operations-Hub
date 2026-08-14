import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Star, Briefcase, MapPin, Clock, ArrowRight, Search } from "lucide-react";
import DetailScaffold, { FormCard, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { JOBS as ALL_JOBS } from "@/pages/Jobs";

const STORAGE_KEY = "rudlyn:savedJobs";

export function getSavedJobIds(): number[] {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) as number[] : []; } catch { return []; }
}
export function setSavedJobIds(ids: number[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); } catch { /* ignore */ }
}

export default function SavedJobs() {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => { setIds(getSavedJobIds()); }, []);
  const jobs = ALL_JOBS.filter(j => ids.includes(j.id));
  const remove = (id: number) => { const next = ids.filter(x => x !== id); setIds(next); setSavedJobIds(next); };

  if (jobs.length === 0) {
    return (
      <DetailScaffold
        title="No saved roles yet"
        subtitle="Star roles you're interested in to track them here"
        image={IMGS.orgchart}
        badge={{ label: "Talent Marketplace", color: B.gold }}
        backHref="/jobs"
        backLabel="Back to all jobs"
      >
        <NotFoundState
          kindLabel="Saved Job"
          reason="Saved roles appear here so you can compare, share with mentors, or apply when ready. Saving is private — your manager is not notified until you formally apply. Tap the star on any role in the catalogue to add it here."
          backHref="/jobs"
          backLabel="Browse open roles"
          searchHref="/search?q=jobs"
          helpline={{ label: "Refer a friend", href: "/jobs/refer" }}
          suggestions={ALL_JOBS.slice(0, 4).map(j => ({ label: j.title, href: `/jobs/${j.id}`, meta: `${j.dept} · ${j.location} · ${j.level}` }))}
        />
      </DetailScaffold>
    );
  }

  return (
    <DetailScaffold title="Saved Roles" subtitle={`${jobs.length} role${jobs.length === 1 ? "" : "s"} saved for review`}
      image={IMGS.orgchart} badge={{ label: "Talent Marketplace", color: B.gold }} backHref="/jobs" backLabel="Back to all jobs">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#0a579f] hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: B.primary + "10", color: B.primary }}>{job.dept}</span>
                    <span className="text-[10px] font-bold text-slate-400">{job.level}</span>
                  </div>
                  <Link href={`/jobs/${job.id}`}><h3 className="text-[15px] font-black text-slate-800 hover:text-[#0a579f] cursor-pointer">{job.title}</h3></Link>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {job.type}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {job.posted}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => remove(job.id)} className="text-[11px] font-bold flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-slate-50 text-slate-500" title="Remove from saved">
                    <Star className="w-3.5 h-3.5" style={{ fill: B.gold, color: B.gold }} /> Saved
                  </button>
                  <Link href={`/jobs/${job.id}`}>
                    <button className="text-[11px] font-bold flex items-center gap-1 px-3 py-1.5 rounded-lg text-white" style={{ background: B.primary }}>
                      View role <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <FormCard title="Quick actions">
            <div className="space-y-2">
              <Link href="/jobs"><div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer"><span className="text-[12px] font-bold text-slate-700 flex items-center gap-2"><Search className="w-3.5 h-3.5 text-slate-400" /> Browse all roles</span><ArrowRight className="w-3.5 h-3.5 text-slate-400" /></div></Link>
              <Link href="/jobs/refer"><div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer"><span className="text-[12px] font-bold text-slate-700">Refer a friend (₹15,000)</span><ArrowRight className="w-3.5 h-3.5 text-slate-400" /></div></Link>
            </div>
          </FormCard>
          <FormCard title="Why save?">
            <p className="text-[12px] text-slate-600">Saved roles let you revisit, compare, and share with mentors before deciding. Your manager isn't notified — only when you formally apply.</p>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
