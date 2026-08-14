import { useState } from "react";
import { Link } from "wouter";
import { ShieldCheck, AlertTriangle, CheckCircle2, Clock, Award, BookOpen, Download, Calendar, TrendingUp } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard, PrimarySubmitBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV, downloadPolicyPDF } from "@/lib/download";

type Course = { id: number; title: string; cat: string; required: boolean; due: string; mins: number; status: "Completed" | "In Progress" | "Not Started" | "Overdue"; progress: number };

const SEED: Course[] = [
  { id: 1, title: "Code of Conduct & Ethics 2026",         cat: "Ethics",         required: true,  due: "Jun 30, 2026", mins: 30, status: "Completed",   progress: 100 },
  { id: 2, title: "POSH Awareness — Annual Refresh",       cat: "Workplace Safety", required: true, due: "Jun 15, 2026", mins: 45, status: "In Progress", progress: 60 },
  { id: 3, title: "Information Security Essentials",        cat: "InfoSec",        required: true,  due: "May 31, 2026", mins: 40, status: "Overdue",     progress: 25 },
  { id: 4, title: "DPDP Act 2023 & Data Privacy",           cat: "Privacy",        required: true,  due: "Jul 15, 2026", mins: 35, status: "Not Started", progress: 0 },
  { id: 5, title: "Anti-Bribery & Corruption (FCPA)",      cat: "Ethics",         required: true,  due: "Aug 30, 2026", mins: 25, status: "Not Started", progress: 0 },
  { id: 6, title: "Insider Trading & MNPI",                 cat: "Securities",     required: false, due: "Sep 30, 2026", mins: 20, status: "Not Started", progress: 0 },
  { id: 7, title: "Diversity, Equity & Inclusion",         cat: "Culture",        required: true,  due: "Oct 31, 2026", mins: 30, status: "Not Started", progress: 0 },
  { id: 8, title: "Health, Safety & Environment",          cat: "HSE",            required: true,  due: "Dec 31, 2026", mins: 25, status: "Not Started", progress: 0 },
];

const STATUS_STYLE: Record<Course["status"], { bg: string; color: string }> = {
  "Completed":    { bg: "#05966915", color: "#059669" },
  "In Progress":  { bg: B.primary + "15", color: B.primary },
  "Not Started":  { bg: "#cbd5e120", color: "#64748b" },
  "Overdue":      { bg: "#DC262615", color: "#DC2626" },
};

export default function Compliance() {
  const { toast } = useToast();
  const [items, setItems] = useState<Course[]>(SEED);
  const [filter, setFilter] = useState<"All" | Course["status"]>("All");

  const filtered = items.filter(i => filter === "All" || i.status === filter);
  const completed = items.filter(i => i.status === "Completed").length;
  const overdue = items.filter(i => i.status === "Overdue").length;
  const completionPct = Math.round((completed / items.length) * 100);

  const start = (id: number) => {
    let label = "Course started";
    setItems(xs => xs.map(i => {
      if (i.id !== id) return i;
      const wasNotStarted = i.status === "Not Started";
      const wasOverdue = i.status === "Overdue";
      const nextProgress = Math.min(100, Math.max(i.progress, 5) + (wasNotStarted ? 0 : 15));
      const nextStatus: Course["status"] = nextProgress >= 100 ? "Completed" : (wasNotStarted || wasOverdue ? "In Progress" : i.status);
      label = wasNotStarted ? "Course started" : wasOverdue ? "Resumed — moved out of Overdue" : nextProgress >= 100 ? "Course completed" : `Progress saved — ${nextProgress}%`;
      return { ...i, status: nextStatus, progress: nextProgress };
    }));
    toast({ title: label, description: "Continue from your dashboard anytime" });
  };
  const complete = (id: number) => {
    setItems(xs => xs.map(i => i.id === id ? { ...i, status: "Completed", progress: 100 } : i));
    toast({ title: "Marked complete", description: "Certificate available in your wallet" });
  };
  const downloadCert = (i: Course) => {
    downloadPolicyPDF(`Certificate — ${i.title}`, `This certifies that\n\nArjun Patra\n\nhas successfully completed the mandatory compliance training:\n\n${i.title}\n\nCategory: ${i.cat}\nDuration: ${i.mins} mins\nIssued: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}\nValid until: ${i.due}\n\nAuthorised by: Rudlyn Compliance Office\nCertificate ID: COMP-${i.id}-${Date.now().toString(36).toUpperCase()}`);
    toast({ title: "Certificate downloaded" });
  };

  const stats = [
    { label: "My Completion",    value: completionPct + "%",                      icon: TrendingUp,  color: B.primary },
    { label: "Completed",        value: completed,                                 icon: CheckCircle2, color: "#059669" },
    { label: "Overdue",          value: overdue,                                   icon: AlertTriangle, color: "#DC2626" },
    { label: "Hours This Year",  value: items.filter(i => i.status === "Completed").reduce((a,b)=>a+b.mins,0) + " min", icon: Clock, color: B.gold },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Compliance & Mandatory Training" subtitle="Stay compliant with all regulatory and ethics training. Annual refreshers · India-specific (POSH, DPDP) + global (FCPA)."
        image={IMGS.payslips} badge={{ label: "Compliance Office" }}
        actions={<button onClick={() => { downloadCSV("Rudlyn-MyCompliance.csv", [["Course","Category","Required","Due","Status","Progress %"], ...items.map(i => [i.title, i.cat, i.required ? "Yes" : "No", i.due, i.status, i.progress])]); toast({ title: "Compliance log exported" }); }} className="text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/30 text-white hover:bg-white/10 flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export</button>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-4 gap-4">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>

        <FormCard>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] font-black text-slate-800">Overall completion</p>
            <p className="text-[14px] font-black" style={{ color: completionPct === 100 ? "#059669" : completionPct >= 50 ? B.primary : "#DC2626" }}>{completionPct}%</p>
          </div>
          <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{ width: completionPct + "%", background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Target: 100% by year-end. Overdue items affect annual review eligibility.</p>
        </FormCard>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <FormCard title="My compliance courses">
              <div className="flex gap-2 mb-4 flex-wrap">
                {(["All", "Overdue", "In Progress", "Not Started", "Completed"] as const).map(f => (
                  <button key={f} onClick={() => setFilter(f)} className="text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all"
                    style={filter === f ? { backgroundColor: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>{f}</button>
                ))}
              </div>
              <div className="divide-y divide-slate-100">
                {filtered.map(i => {
                  const ss = STATUS_STYLE[i.status];
                  return (
                    <div key={i.id} className="py-4">
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: ss.bg }}><BookOpen className="w-4 h-4" style={{ color: ss.color }} /></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <p className="text-[13px] font-black text-slate-800">{i.title}</p>
                            {i.required && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#DC262615", color: "#DC2626" }}>MANDATORY</span>}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: ss.bg, color: ss.color }}>{i.status}</span>
                          </div>
                          <p className="text-[11px] text-slate-500">{i.cat} · {i.mins} mins · Due <span className={i.status === "Overdue" ? "font-bold text-rose-600" : ""}>{i.due}</span></p>
                        </div>
                        <div className="flex gap-2">
                          {i.status === "Completed" && <button onClick={() => downloadCert(i)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 flex items-center gap-1.5"><Award className="w-3 h-3" /> Certificate</button>}
                          {i.status !== "Completed" && i.progress > 0 && <button onClick={() => complete(i.id)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.primary, color: "white" }}>Mark complete</button>}
                          {i.status === "Not Started" && <button onClick={() => start(i.id)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.primary, color: "white" }}>Start</button>}
                          {i.status === "In Progress" && <button onClick={() => start(i.id)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-[#0a579f] text-[#0a579f] hover:bg-blue-50">Resume</button>}
                          {i.status === "Overdue" && <button onClick={() => start(i.id)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: "#DC2626", color: "white" }}>Take now</button>}
                        </div>
                      </div>
                      {i.progress > 0 && i.status !== "Completed" && (
                        <div className="ml-12 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: i.progress + "%", background: `linear-gradient(90deg, ${ss.color}, ${B.cyan})` }} />
                        </div>
                      )}
                    </div>
                  );
                })}
                {filtered.length === 0 && <p className="text-center py-6 text-[12px] text-slate-400">No courses in this state. Nice work staying ahead!</p>}
              </div>
            </FormCard>
          </div>

          <div className="space-y-5">
            <FormCard title="Why compliance matters">
              <ul className="space-y-2 text-[12px] text-slate-700">
                <li className="flex gap-2"><ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#059669" }} /> Required by SEBI, MCA, RBI for listed entities and clients.</li>
                <li className="flex gap-2"><ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#059669" }} /> POSH Act 2013 compliance protects every employee.</li>
                <li className="flex gap-2"><ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#059669" }} /> DPDP Act 2023 mandates data-handler certification.</li>
                <li className="flex gap-2"><ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#059669" }} /> Affects annual review and bonus eligibility.</li>
              </ul>
            </FormCard>
            <FormCard title="Reading material">
              <div className="space-y-2">
                <Link href="/policies"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">Code of Conduct →</button></Link>
                <Link href="/policies"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">POSH Policy →</button></Link>
                <Link href="/policies"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">Information Security Policy →</button></Link>
                <Link href="/policies"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">DPDP &amp; Privacy Notice →</button></Link>
              </div>
            </FormCard>
            <div className="rounded-2xl p-4 text-white text-[12px]" style={{ background: `linear-gradient(135deg, #DC2626, #92400e)` }}>
              <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4" /><p className="font-bold">Important</p></div>
              <p className="opacity-90">Failure to complete mandatory training by due dates is a policy violation. Reach out to compliance@rudlyn.com for extensions.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
