import { useState } from "react";
import { useParams, Link } from "wouter";
import { getCourseById } from "@/lib/courseData";
import { Star, Clock, Users, BookOpen, CheckCircle2, Play, Award } from "lucide-react";
import DetailScaffold, { FormCard, PrimarySubmitBtn, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const SYLLABUS_FALLBACK = [
  { module: "Module 1", title: "Foundations & key concepts", lessons: 5, duration: "45 min" },
  { module: "Module 2", title: "Core techniques",            lessons: 7, duration: "1 hr 10 min" },
  { module: "Module 3", title: "Practical application",     lessons: 6, duration: "1 hr 30 min" },
  { module: "Module 4", title: "Advanced patterns",          lessons: 8, duration: "2 hr" },
  { module: "Module 5", title: "Capstone project",           lessons: 3, duration: "2 hr" },
];

export default function CourseDetail() {
  const params = useParams();
  const { toast } = useToast();
  const idNum = Number(params.id);
  const idValid = Number.isFinite(idNum) && idNum > 0;
  const course = idValid ? getCourseById(idNum) : undefined;
  const [enrolled, setEnrolled] = useState(false);

  if (!idValid || !course) {
    return (
      <DetailScaffold
        title="Course not in the catalogue"
        subtitle="This learning module may have been retired or replaced by a newer edition"
        image={IMGS.courses}
        badge={{ label: "Learning Hub", color: B.coral }}
        backHref="/courses"
        backLabel="Back to course catalogue"
      >
        <NotFoundState
          kindLabel="Course"
          identifier={params.id ? `COURSE-${params.id}` : undefined}
          reason="Rudlyn's Learning Hub is curated quarterly with the L&D team. Some courses are retired when content goes stale or a new edition is released. Browse the active catalogue below, or request a course from your L&D partner."
          backHref="/courses"
          backLabel="View full catalogue"
          searchHref="/search?q=courses"
          helpline={{ label: "Request a course", href: "/helpdesk/new" }}
          suggestions={[
            { label: "AI for Marketers — Practical Foundations", href: "/courses/1", meta: "6 hrs · Self-paced · 4.7★" },
            { label: "Advanced SQL for Analysts", href: "/courses/2", meta: "8 hrs · Hands-on labs · 4.8★" },
            { label: "Manager Effectiveness 101", href: "/courses/3", meta: "5 hrs · Live cohort · 4.6★" },
            { label: "Browse Learning Hub", href: "/learning", meta: "All paths, courses & certifications" },
          ]}
        />
      </DetailScaffold>
    );
  }

  const courseTitle = course?.title ?? "Course";
  const provider = course?.provider ?? "Curated by Rudlyn Learning";
  const credits = course?.creditHours ?? 6;
  const completion = course?.completionPercent ?? 0;

  return (
    <DetailScaffold title={courseTitle} subtitle={`${provider} · ${credits} credit hours · Self-paced`}
      image={IMGS.courses} badge={{ label: "Course" }} backHref="/courses" backLabel="Back to courses">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard>
            <div className="flex items-center gap-4 mb-4">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span className="text-[14px] font-bold text-slate-700">4.7</span>
              <span className="text-[12px] text-slate-400">(2,140 ratings)</span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1 text-[12px] text-slate-500"><Users className="w-3.5 h-3.5" />8,920 learners</span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1 text-[12px] text-slate-500"><Clock className="w-3.5 h-3.5" />{credits} hours</span>
            </div>
            <p className="text-[13px] text-slate-700 leading-relaxed">
              A comprehensive, hands-on course that takes you from fundamentals to production-grade proficiency. Designed for working professionals; learn at your pace, with practical exercises, real-world examples, and a capstone project.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              {[
                { label: "Modules",   value: "5" },
                { label: "Lessons",   value: "29" },
                { label: "Exercises", value: "12" },
                { label: "Projects",  value: "1" },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-3 text-center" style={{ backgroundColor: "#f8fafc" }}>
                  <p className="text-[18px] font-black text-slate-800">{s.value}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
          </FormCard>

          <FormCard title="Syllabus" data-modules-section>
            <div className="space-y-3">
              {SYLLABUS_FALLBACK.map((m, i) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 hover:shadow-sm transition-all">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black text-white"
                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{i + 1}</div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{m.module}</p>
                        <p className="text-[13px] font-bold text-slate-800">{m.title}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] font-bold text-slate-500">{m.lessons} lessons</p>
                      <p className="text-[10px] text-slate-400">{m.duration}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FormCard>

          <FormCard title="What you'll learn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                "Core concepts and best practices",
                "Hands-on exercises with real-world examples",
                "Production-grade design patterns",
                "Performance & cost optimisation",
                "Security & compliance considerations",
                "Capstone project to apply your learning",
              ].map(o => (
                <div key={o} className="flex gap-2 items-start text-[12px] text-slate-600">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#059669" }} />
                  <span>{o}</span>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title={enrolled ? "Continue Learning" : "Enroll"}>
            {enrolled || completion > 0 ? (
              <>
                <div className="text-center mb-4">
                  <p className="text-[28px] font-black" style={{ color: B.primary }}>{enrolled ? 0 : completion}%</p>
                  <p className="text-[11px] text-slate-400">Complete</p>
                  <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${enrolled ? 0 : completion}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                  </div>
                </div>
                <PrimarySubmitBtn onClick={() => {
                  try { localStorage.setItem(`rudlyn:course:${params.id}:lastOpened`, new Date().toISOString()); } catch {}
                  const el = document.querySelector('[data-modules-section]');
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  toast({ title: "Resuming where you left off", description: courseTitle + " — opening next module" });
                }}>
                  <span className="inline-flex items-center gap-1.5"><Play className="w-3.5 h-3.5" /> Continue Learning</span>
                </PrimarySubmitBtn>
              </>
            ) : (
              <>
                <p className="text-[12px] text-slate-500 mb-3">Free for all Rudlyn employees · Earn {credits} credit hours on completion</p>
                <PrimarySubmitBtn onClick={() => { setEnrolled(true); toast({ title: "Enrolled", description: courseTitle }); }}>
                  Enroll Now — Free
                </PrimarySubmitBtn>
              </>
            )}
          </FormCard>

          <FormCard title="What you'll earn">
            <div className="flex items-center gap-3 mb-3">
              <Award className="w-5 h-5" style={{ color: B.gold }} />
              <p className="text-[13px] font-bold text-slate-800">Course completion certificate</p>
            </div>
            <p className="text-[11px] text-slate-500">Add to your Rudlyn profile and LinkedIn. Auto-issued on 100% completion.</p>
            <Link href="/certifications">
              <button className="text-[11px] font-bold mt-3 hover:underline" style={{ color: B.primary }}>View your certifications →</button>
            </Link>
          </FormCard>

          <FormCard title="Course Info">
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between"><span className="text-slate-500">Provider</span><span className="font-bold text-slate-700">{provider}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Level</span><span className="font-bold text-slate-700">Intermediate</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Language</span><span className="font-bold text-slate-700">English</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-bold text-slate-700">{credits} hours</span></div>
            </div>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
