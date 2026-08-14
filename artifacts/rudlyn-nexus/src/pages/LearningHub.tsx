import { useState } from "react";
import { COURSES, getCoursesInProgress } from "@/lib/courseData";
import { BookOpen, GraduationCap, Award, PlayCircle, Clock, CheckCircle, Sparkles, ArrowRight, Flame, Trophy, Target, Users, Zap, Star } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const COURSE_IMAGES = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&q=80",
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&q=80",
  "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=80",
];

const LEADERBOARD = [
  { rank: 1,  name: "Aisha Patel",   dept: "Product",     pts: 1840, badge: "🏆", streak: 22 },
  { rank: 2,  name: "Ravi Kumar",    dept: "Engineering", pts: 1720, badge: "🥈", streak: 18 },
  { rank: 3,  name: "Meera Singh",   dept: "Design",      pts: 1595, badge: "🥉", streak: 15 },
  { rank: 4,  name: "James Wilson",  dept: "Delivery",    pts: 1480, badge: "⭐", streak: 12 },
  { rank: 5,  name: "You (Arjun)",   dept: "Marketing",   pts: 1310, badge: "🔥", streak: 9, self: true },
];

const DAILY_CHALLENGE = {
  question: "In Agile, what is the primary goal of a Sprint Retrospective?",
  options: ["Plan the next sprint", "Review product increment", "Improve team process", "Assign story points"],
  correct: 2,
};

const PEER_ACTIVITY = [
  { name: "Priya M",  action: "completed",  course: "AWS Solutions Architect",  time: "2h ago" },
  { name: "Vikram P", action: "enrolled in", course: "Enterprise Agile Delivery",time: "4h ago" },
  { name: "Deepa K",  action: "earned badge","course": "Data Privacy Champion",  time: "Yesterday" },
  { name: "Kiran R",  action: "completed",  course: "Cybersecurity Fundamentals",time: "Yesterday" },
];

const PATHS = [
  { title: "Cloud Engineering Track", courses: 6, done: 3, color: B.primary },
  { title: "Agile Delivery Master",   courses: 4, done: 1, color: "#7C3AED" },
  { title: "Leadership Essentials",   courses: 5, done: 0, color: B.gold },
];

const SKILL_GAPS = [
  { skill: "Marketing Analytics (GA4)", level: 55, target: 90, color: "#DC2626" },
  { skill: "Marketing Automation",      level: 60, target: 85, color: "#D97706" },
  { skill: "Programmatic / Paid Media", level: 70, target: 90, color: B.primary },
  { skill: "Brand Storytelling",        level: 80, target: 90, color: "#059669" },
];

export default function LearningHub() {
  const courses = getCoursesInProgress();
  // Derive stats from the actual catalog so the header always matches the list.
  // A course is "in progress" when partially complete (0 < % < 100).
  const learning = {
    totalCourses: COURSES.length,
    inProgress: COURSES.filter(c => c.completionPercent > 0 && c.completionPercent < 100).length,
    mandatoryPending: COURSES.filter(c => c.mandatory && c.completionPercent < 100).length,
    completed: COURSES.filter(c => c.completionPercent === 100).length,
  };
  const isLoading = false;
  const [chosen, setChosen] = useState<number | null>(null);
  const { toast } = useToast();

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Learning Hub"
        subtitle="Corporate Academy · Skill tracks · Leaderboard · Daily challenges · Peer learning"
        image={IMGS.learning}
        badge={{ label: "Corporate Academy", color: B.gold }}
        actions={
          <Link href="/courses">
            <PrimaryBtn icon={BookOpen}>Browse Catalog</PrimaryBtn>
          </Link>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Courses" value={learning?.totalCourses ?? "—"} icon={BookOpen} color={B.primary} />
          <StatCard label="In Progress" value={learning?.inProgress ?? "—"} icon={PlayCircle} color="#0891B2" />
          <StatCard label="Mandatory Pending" value={learning?.mandatoryPending ?? "—"} icon={Clock} color="#DC2626" />
          <StatCard label="Completed" value={learning?.completed ?? "—"} icon={CheckCircle} color="#059669" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: courses + skill gaps */}
          <div className="lg:col-span-2 space-y-5">
            {/* Continue learning */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-4 h-4" style={{ color: B.primary }} />
                  <span className="text-[14px] font-bold" style={{ color: B.primary }}>Continue Learning</span>
                </div>
                <Link href="/courses"><button className="text-[11px] font-bold hover:underline" style={{ color: B.primary }}>Browse All →</button></Link>
              </div>
              {isLoading ? (
                <div className="space-y-4">{[1,2].map(i => <div key={i} className="h-36 bg-white rounded-2xl animate-pulse" />)}</div>
              ) : (courses ?? []).length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-slate-400 shadow-sm">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No courses in progress. Start learning today!</p>
                  <Link href="/courses"><button className="mt-3 text-[12px] font-bold px-4 py-2 rounded-xl text-white" style={{ backgroundColor: B.primary }}>Browse Catalog</button></Link>
                </div>
              ) : (
                (courses ?? []).map((course, i) => (
                  <Link key={course.id} href="/courses">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex gap-0 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group mb-4">
                    <div className="w-36 shrink-0 relative overflow-hidden"
                      style={{ backgroundImage: `url(${COURSE_IMAGES[i % COURSE_IMAGES.length]})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                          <PlayCircle className="w-6 h-6" style={{ color: B.primary }} />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 p-5">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold bg-slate-50 border border-slate-100 text-slate-500 px-2 py-0.5 rounded-md uppercase">{course.category}</span>
                          {course.mandatory && <span className="text-[9px] font-bold bg-rose-50 text-rose-600 border border-rose-200 px-1.5 py-0.5 rounded-full">MANDATORY</span>}
                        </div>
                        <span className="text-[11px] text-slate-400">{course.duration} {course.durationUnit}</span>
                      </div>
                      <h3 className="text-[14px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors mb-1">{course.title}</h3>
                      <p className="text-[11px] text-slate-400 mb-3">{course.provider}</p>
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold mb-1.5">
                          <span style={{ color: B.primary }}>{course.completionPercent}% complete</span>
                          <span className="text-slate-400">{course.creditHours} credits</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${course.completionPercent}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                        </div>
                      </div>
                    </div>
                    </div>
                  </Link>
                ))
              )}
            </div>

            {/* Skill gap analysis */}
            <SectionCard title="Skill Gap Analysis" icon={Target} iconColor="#DC2626">
              <div className="p-5 space-y-4">
                {SKILL_GAPS.map(sg => (
                  <div key={sg.skill}>
                    <div className="flex justify-between text-[12px] font-semibold mb-1.5">
                      <span className="text-slate-700">{sg.skill}</span>
                      <span className="text-slate-400">Current: <b style={{ color: sg.color }}>{sg.level}%</b> · Target: <b className="text-slate-600">{sg.target}%</b></span>
                    </div>
                    <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${sg.level}%`, backgroundColor: sg.color }} />
                      <div className="absolute top-0 h-full border-r-2 border-dashed border-slate-400" style={{ left: `${sg.target}%` }} />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Gap: {sg.target - sg.level} points · Suggested: 2 courses</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Learning paths */}
            <SectionCard title="My Learning Paths" icon={GraduationCap}>
              <div className="p-5 space-y-4">
                {PATHS.map(path => (
                  <div key={path.title} className="p-4 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-[14px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{path.title}</h4>
                      <span className="text-[11px] font-bold" style={{ color: path.color }}>{path.done}/{path.courses}</span>
                    </div>
                    <div className="flex gap-1.5">
                      {Array.from({ length: path.courses }).map((_, i) => (
                        <div key={i} className="flex-1 h-2 rounded-full" style={{ backgroundColor: i < path.done ? path.color : path.color + "25" }} />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2">{path.courses - path.done} courses remaining</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Daily challenge */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${B.primary}10, ${B.cyan}10)` }}>
                <Zap className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Daily Challenge</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-auto" style={{ background: B.gold + "20", color: B.gold }}>+50 XP</span>
              </div>
              <div className="p-5">
                <p className="text-[13px] font-bold text-slate-800 leading-snug mb-4">{DAILY_CHALLENGE.question}</p>
                <div className="space-y-2">
                  {DAILY_CHALLENGE.options.map((opt, i) => {
                    const isChosen = chosen === i;
                    const isCorrect = i === DAILY_CHALLENGE.correct;
                    const showState = chosen !== null && (isChosen || isCorrect);
                    return (
                      <button key={i} onClick={() => {
                        setChosen(i);
                        toast(i === DAILY_CHALLENGE.correct
                          ? { title: "Correct! +50 XP", description: "Great work — see you tomorrow." }
                          : { title: "Not quite", description: `Correct answer: ${DAILY_CHALLENGE.options[DAILY_CHALLENGE.correct]}` });
                      }}
                        disabled={chosen !== null}
                        className="w-full text-left text-[12px] font-semibold px-4 py-2.5 rounded-xl border transition-all hover:border-[#0a579f]/40 hover:bg-blue-50 disabled:cursor-not-allowed"
                        style={showState
                          ? isCorrect
                            ? { borderColor: "#059669", backgroundColor: "#05966915", color: "#047857" }
                            : { borderColor: "#DC2626", backgroundColor: "#DC262615", color: "#B91C1C" }
                          : { borderColor: "#E2E8F0", color: "#475569" }}>
                        <span className="font-black mr-2" style={{ color: showState ? (isCorrect ? "#059669" : "#DC2626") : B.primary }}>{String.fromCharCode(65+i)}.</span>{opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Team Leaderboard</span>
              </div>
              <div className="space-y-2.5">
                {LEADERBOARD.map(l => (
                  <div key={l.rank} className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${l.self ? "border-[#0a579f]/30 bg-blue-50" : "border-transparent hover:bg-slate-50"}`}>
                    <span className="text-[16px] shrink-0">{l.badge}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[12px] font-bold ${l.self ? "text-[#0a579f]" : "text-slate-800"}`}>{l.name}</p>
                      <p className="text-[10px] text-slate-400">{l.dept} · {l.streak}wk streak 🔥</p>
                    </div>
                    <span className="text-[12px] font-black shrink-0" style={{ color: l.self ? B.primary : "#64748b" }}>{l.pts.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Peer activity */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Colleagues Learning</span>
              </div>
              <div className="space-y-3">
                {PEER_ACTIVITY.map((p, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                      {p.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-slate-700 leading-snug">
                        <b>{p.name}</b> <span className="text-slate-400">{p.action}</span> <span className="font-semibold">{p.course}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>AI Picks For You</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { title: "Advanced Performance Marketing", reason: "Based on your campaign roles", hours: "8h" },
                  { title: "Marketing Analytics with GA4", reason: "Popular in Marketing dept", hours: "6h" },
                  { title: "AI-Powered Ad Creative", reason: "Relevant to your MarTech stack", hours: "4h" },
                ].map(rec => (
                  <Link key={rec.title} href="/courses">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer hover:bg-blue-50 hover:border-[#0a579f]/20 transition-colors group flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "15" }}>
                        <BookOpen className="w-4 h-4" style={{ color: B.primary }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors leading-snug">{rec.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{rec.reason} · {rec.hours}</p>
                      </div>
                      <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#0a579f] shrink-0 mt-0.5 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Streak card */}
            <div className="rounded-2xl p-5 text-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <Flame className="w-8 h-8 mx-auto mb-2 text-orange-400" />
              <p className="text-[28px] font-black text-white">9</p>
              <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest">Week Learning Streak</p>
              <p className="text-[11px] text-white/40 mt-2">Don't break the chain!</p>
              <div className="flex justify-center gap-1 mt-3">
                {Array.from({ length: 9 }).map((_, i) => <div key={i} className="w-2.5 h-2.5 rounded-full bg-orange-400" />)}
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/20" />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
