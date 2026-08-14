import { useState } from "react";
import { Link } from "wouter";
import { COURSES } from "@/lib/courseData";
import { BookOpen, Search, PlayCircle, Clock, Star, Award, Filter, Users, TrendingUp, Zap, CheckCircle2, ArrowRight } from "lucide-react";
import PageBanner, { IMGS, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const COURSE_IMAGES = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&q=80",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=500&q=80",
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=500&q=80",
  "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&q=80",
  "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=500&q=80",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=500&q=80",
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=500&q=80",
  "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=500&q=80",
];

const CATS = ["All","Cloud","Agile","Security","Leadership","Data & AI","DevOps","Soft Skills"];

const TRENDING = [
  { title: "Generative AI for Professionals",  learners: 1240, rating: 4.9, duration: "6h", provider: "Rudlyn Academy" },
  { title: "K8s Certified Admin Prep",         learners: 890,  rating: 4.8, duration: "18h", provider: "Linux Foundation" },
  { title: "Executive Presence & Influence",   learners: 743,  rating: 4.7, duration: "4h",  provider: "Rudlyn Academy" },
];

const FEATURED_PATHS = [
  { title: "Cloud Architect Track",    courses: 6, hours: "42h", badge: "🏆", color: B.primary },
  { title: "Agile Delivery Master",    courses: 4, hours: "28h", badge: "🚀", color: "#7C3AED" },
  { title: "Security Champion",        courses: 5, hours: "35h", badge: "🛡️", color: "#DC2626" },
  { title: "Data Leadership Series",   courses: 3, hours: "18h", badge: "📊", color: "#059669" },
];

export default function Courses() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const courses = COURSES;
  const isLoading = false;
  const { toast } = useToast();

  const filtered = (courses ?? []).filter(c =>
    (activeFilter === "All" || c.category === activeFilter) &&
    (!search || c.title?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Course Catalog" subtitle="Browse all courses · Learning paths · Trending · Enrol & earn credits"
        image={IMGS.courses} badge={{ label: "Corporate Academy", color: B.gold }}
        actions={
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search courses…"
              className="pl-9 pr-4 py-2 rounded-xl text-[12px] text-white placeholder-white/40 border border-white/25 focus:outline-none backdrop-blur-sm"
              style={{ backgroundColor: "rgba(255,255,255,0.12)" }} />
          </div>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Courses",   value: courses?.length ?? "—", icon: BookOpen,    color: B.primary },
            { label: "Learners Active", value: "1,248",                icon: Users,       color: "#7C3AED" },
            { label: "Avg Rating",      value: "4.7★",                 icon: Star,        color: B.gold },
            { label: "Credits Available",value: "860",                  icon: Award,       color: "#059669" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                <p className="text-[20px] font-black" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Learning paths */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4" style={{ color: B.gold }} />
            <span className="text-[14px] font-bold" style={{ color: B.primary }}>Featured Learning Paths</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURED_PATHS.map(path => (
              <Link key={path.title} href={`/courses?path=${encodeURIComponent(path.title)}`}>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                  <div className="text-[28px] mb-3">{path.badge}</div>
                  <h3 className="text-[13px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors mb-2">{path.title}</h3>
                  <div className="flex gap-2 text-[11px] text-slate-400 mb-3">
                    <span>{path.courses} courses</span>
                    <span>·</span>
                    <span>{path.hours}</span>
                  </div>
                  <button
                    className="w-full text-[11px] font-bold py-2 rounded-xl border transition-all group-hover:text-white group-hover:border-transparent"
                    style={{ color: path.color, borderColor: path.color + "40" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = path.color; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}>
                    View Path →
                  </button>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Trending this week */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4" style={{ color: B.primary }} />
            <span className="text-[14px] font-bold" style={{ color: B.primary }}>Trending This Week</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TRENDING.map((t, i) => (
              <div key={t.title} className="flex gap-3 items-start p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <span className="text-[22px] font-black shrink-0" style={{ color: B.primary + "60" }}>#{i+1}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-800 leading-snug mb-1">{t.title}</h4>
                  <p className="text-[11px] text-slate-400 mb-2">{t.provider}</p>
                  <div className="flex gap-3 text-[11px]">
                    <span className="flex items-center gap-0.5 text-amber-500 font-semibold"><Star className="w-3 h-3 fill-current" />{t.rating}</span>
                    <span className="text-slate-400"><Users className="w-3 h-3 inline mr-0.5" />{t.learners.toLocaleString()}</span>
                    <span className="text-slate-400"><Clock className="w-3 h-3 inline mr-0.5" />{t.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters + grid */}
        <div>
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            {CATS.map(cat => (
              <button key={cat} onClick={() => setActiveFilter(cat)}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all hover:-translate-y-0.5"
                style={activeFilter === cat
                  ? { backgroundColor: B.primary, color: "white", borderColor: B.primary }
                  : { backgroundColor: "white", color: "#64748b", borderColor: "#E2E8F0" }}>
                {cat}
              </button>
            ))}
            <span className="text-[11px] text-slate-400 ml-auto">{filtered.length} courses</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-64 bg-white rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((course, i) => (
                <Link key={course.id} href={`/courses/${course.id}`}>
                <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all cursor-pointer group">
                  <div className="h-32 relative overflow-hidden"
                    style={{ backgroundImage: `url(${COURSE_IMAGES[i % COURSE_IMAGES.length]})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                    <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, ${B.dk}cc 100%)` }} />
                    {course.mandatory && (
                      <div className="absolute top-2 left-2">
                        <span className="text-[9px] font-black bg-rose-500 text-white px-1.5 py-0.5 rounded-full">MUST DO</span>
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <span className="text-[9px] font-bold bg-black/40 text-white px-1.5 py-0.5 rounded-full backdrop-blur-sm">{course.category}</span>
                    </div>
                    <div className="absolute bottom-2 left-0 right-0 px-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-white/80 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{course.duration} {course.durationUnit}</span>
                      <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <PlayCircle className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[13px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors leading-snug mb-1 line-clamp-2">{course.title}</h3>
                    <p className="text-[10px] text-slate-400 mb-3">{course.provider}</p>
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="text-[11px] font-bold text-slate-600">{(4.5 + ((course.id ?? i) % 5) * 0.1).toFixed(1)}</span>
                      <span className="text-[10px] text-slate-400">· {course.creditHours} credits</span>
                    </div>
                    {course.completionPercent != null && course.completionPercent > 0 ? (
                      <div>
                        <div className="flex justify-between text-[10px] font-semibold mb-1">
                          <span style={{ color: B.primary }}>{course.completionPercent}% done</span>
                          <span className="text-slate-400">{course.status}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${course.completionPercent}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                        </div>
                        <button
                            className="w-full mt-3 text-[11px] font-bold py-2 rounded-xl text-white transition-all hover:opacity-90"
                            style={{ backgroundColor: B.primary }}>Continue →</button>
                      </div>
                    ) : (
                      <button
                        className="w-full text-[11px] font-bold py-2 rounded-xl border transition-all hover:text-white group-hover:text-white group-hover:border-transparent"
                        style={{ color: B.primary, borderColor: B.primary + "40" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = B.primary; (e.currentTarget as HTMLElement).style.color = "white"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLElement).style.color = B.primary; }}>
                        Enrol Now
                      </button>
                    )}
                  </div>
                </div>
                </Link>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-4 text-center py-16 text-slate-400">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No courses match your filters.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
