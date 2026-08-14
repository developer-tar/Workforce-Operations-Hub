import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LOCAL_ANNOUNCEMENTS } from "@/lib/localData";
import { fmtDate } from "@/lib/dateUtils";
import { Bell, ShieldAlert, Trophy, Pin, Search, Users, Calendar, Heart, ThumbsUp, MessageSquare, Bookmark, Share2, Zap, HeartPulse, Laptop, FileText, Newspaper, BookOpen, ClipboardList, BadgeAlert, HelpCircle, Star } from "lucide-react";
import PageBanner, { IMGS, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const ANN_IMAGES = [
  "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&q=80",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
  "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&q=80",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&q=80",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&q=80",
  "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&q=80",
];

const CAT_STYLES: Record<string, { bg: string; text: string; border: string; icon: typeof Bell }> = {
  "HR Policy":         { bg: "#EFF6FF", text: B.primary,  border: "#BFDBFE", icon: FileText },
  "Health & Wellbeing":{ bg: "#FDF4FF", text: "#7C3AED",  border: "#E9D5FF", icon: HeartPulse },
  "IT Updates":        { bg: "#F0FDFA", text: "#0891B2",  border: "#99F6E4", icon: Laptop },
  "Compliance":        { bg: "#FEF2F2", text: "#DC2626",  border: "#FECACA", icon: ShieldAlert },
  "Benefits":          { bg: "#F0FDF4", text: "#059669",  border: "#BBF7D0", icon: Star },
  "Company News":      { bg: "#FFFBEB", text: "#D97706",  border: "#FDE68A", icon: Newspaper },
  "HR":                { bg: "#F0FDF4", text: "#059669",  border: "#BBF7D0", icon: Users },
  "Regulation":        { bg: "#FEF2F2", text: "#DC2626",  border: "#FECACA", icon: BadgeAlert },
  "Learning":          { bg: "#FDF4FF", text: "#7C3AED",  border: "#E9D5FF", icon: BookOpen },
};

const TRENDING_TAGS = [
  "#WellnessWeek", "#NewHRPolicy", "#OpenEnrollment", "#ITMaintenance",
  "#CompanyHolidays", "#BenefitsUpdate", "#POSHAwareness", "#MentalHealth",
  "#LearningMonth", "#NewJoiners",
];

const COMPANY_CALENDAR = [
  { event: "All-Hands Town Hall",           date: "May 16", type: "company",   icon: Newspaper },
  { event: "Wellness Day — EAP Sessions",   date: "May 20", type: "wellbeing", icon: HeartPulse },
  { event: "POSH Awareness Workshop",       date: "May 22", type: "hr",        icon: ShieldAlert },
  { event: "Investment Declaration Closes", date: "May 31", type: "pay",       icon: ClipboardList },
  { event: "New HR Policy Effective Date",  date: "Jun 01", type: "hr",        icon: FileText },
  { event: "Annual Health Check — Drive 1", date: "Jun 10", type: "wellbeing", icon: Heart },
  { event: "Team Building & Culture Day",   date: "Jun 14", type: "company",   icon: Users },
  { event: "IT Infra Upgrade Window",       date: "May 18", type: "it",        icon: Laptop },
];

const SPOTLIGHTS = [
  { name: "Priya Menon",   dept: "Delivery",     achievement: "Completed 30-day fitness challenge and inspired 20 colleagues to join the wellness programme", badge: "💛" },
  { name: "Ravi Kumar",    dept: "HR Ops",       achievement: "Resolved 120+ employee queries in a single month with 100% satisfaction rating", badge: "🏆" },
  { name: "Aisha Patel",   dept: "L&D",          achievement: "Designed and delivered the POSH awareness training to 800+ employees company-wide", badge: "🎖️" },
];

const REACTIONS = [
  { icon: "👍", label: "Like", count: 84 },
  { icon: "❤️", label: "Love", count: 32 },
  { icon: "🎉", label: "Celebrate", count: 61 },
  { icon: "💡", label: "Insightful", count: 28 },
];

const HR_HELPLINES = [
  { label: "HR Helpdesk",        sub: "Payroll · Leave · Benefits", icon: HelpCircle,  color: B.primary, href: "/helpdesk" },
  { label: "IT Support",         sub: "Infra · Software · Access",  icon: Laptop,      color: "#0891B2", href: "/helpdesk" },
  { label: "POSH Committee",     sub: "Confidential channel",       icon: ShieldAlert, color: "#DC2626", href: "/helpdesk" },
  { label: "EAP (Counselling)",  sub: "24/7 · Free · Confidential", icon: HeartPulse,  color: "#7C3AED", href: "/wellness" },
];

function getIcon(category: string) {
  const entry = CAT_STYLES[category];
  if (entry) return entry.icon;
  if (category?.toLowerCase().includes("compliance") || category?.toLowerCase().includes("security")) return ShieldAlert;
  if (category?.toLowerCase().includes("hr")) return Users;
  return Bell;
}

export default function Announcements() {
  const { toast } = useToast();
  const announcements = LOCAL_ANNOUNCEMENTS;
  const isLoading = false;
  const [activeCat, setActiveCat] = useState("All");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tagWord = (t: string | null) => t ? t.replace(/^#/, "").toLowerCase() : "";
  const matchesCat = (a: any) => activeCat === "All" || a.category === activeCat;
  const matchesTag = (a: any) => !activeTag || ((a.title + " " + (a.content ?? "")).toLowerCase().includes(tagWord(activeTag)));
  const pinned = announcements?.filter(a => a.pinned && matchesCat(a) && matchesTag(a)) ?? [];
  const regular = announcements?.filter(a => !a.pinned && matchesCat(a) && matchesTag(a)) ?? [];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Company Communications"
        subtitle="HR policies · Wellbeing · IT updates · Compliance · Benefits · Company news"
        image={IMGS.announcements}
        badge={{ label: "Employee Portal" }}
        actions={
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input type="text" placeholder="Search announcements..." className="pl-9 pr-4 py-2 rounded-xl text-[12px] font-medium text-white placeholder-white/40 border border-white/20 focus:outline-none backdrop-blur-sm" style={{ backgroundColor: "rgba(255,255,255,0.12)" }} />
          </div>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto">
        {/* Stats strip */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Announcements", value: announcements?.length ?? "—", icon: Bell,          color: B.primary },
            { label: "This Month",          value: "12",                          icon: Calendar,      color: "#7C3AED" },
            { label: "Employees Reached",   value: "1.2K",                        icon: Users,         color: "#059669" },
            { label: "Pending Your Action", value: "3",                           icon: BadgeAlert,    color: "#DC2626" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main feed */}
          <div className="lg:col-span-2 space-y-5">
            {/* Category filter bar */}
            <div className="flex flex-wrap gap-2">
              {["All", ...Object.keys(CAT_STYLES)].map(cat => {
                const s = cat === "All" ? null : CAT_STYLES[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCat(cat)}
                    className="text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all hover:-translate-y-0.5"
                    style={activeCat === cat
                      ? { backgroundColor: s?.text ?? B.primary, color: "white", borderColor: s?.text ?? B.primary }
                      : { backgroundColor: s?.bg ?? "#F8FAFC", color: s?.text ?? "#64748b", borderColor: s?.border ?? "#E2E8F0" }
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {isLoading ? (
              <div className="space-y-4">{[1, 2, 3].map(i => <div key={i} className="h-52 bg-white rounded-2xl animate-pulse" />)}</div>
            ) : (
              <>
                {pinned.map((ann, i) => (
                  <AnnouncementCard key={ann.id} ann={ann} image={ANN_IMAGES[i % ANN_IMAGES.length]} featured reactions={REACTIONS} />
                ))}
                {regular.map((ann, i) => (
                  <AnnouncementCard key={ann.id} ann={ann} image={ANN_IMAGES[(pinned.length + i) % ANN_IMAGES.length]} reactions={REACTIONS.map(r => ({ ...r, count: Math.floor(r.count * 0.5) }))} />
                ))}
                {(announcements ?? []).length === 0 && (
                  <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400 shadow-sm">
                    <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-[14px]">No announcements at this time.</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* HR & Support Helplines */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Support Channels</span>
              </div>
              <div className="space-y-2.5">
                {HR_HELPLINES.map(h => (
                  <Link key={h.label} href={h.href}>
                    <button className="w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all hover:shadow-sm hover:-translate-y-0.5 text-left group"
                      style={{ backgroundColor: h.color + "08", borderColor: h.color + "25" }}>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: h.color + "18" }}>
                        <h.icon className="w-4 h-4" style={{ color: h.color }} />
                      </div>
                      <div>
                        <p className="text-[12px] font-bold group-hover:text-[#0a579f] transition-colors" style={{ color: h.color }}>{h.label}</p>
                        <p className="text-[10px] text-slate-400">{h.sub}</p>
                      </div>
                    </button>
                  </Link>
                ))}
              </div>
            </div>

            {/* Trending topics */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Trending Topics</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRENDING_TAGS.map(tag => {
                  const isActive = activeTag === tag;
                  return (
                    <button key={tag} onClick={() => { setActiveTag(isActive ? null : tag); toast({ title: isActive ? "Filter cleared" : `Filtering by ${tag}`, description: isActive ? "Showing all posts" : "Posts mentioning this topic" }); }}
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all"
                      style={isActive ? { backgroundColor: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
                      {tag}
                    </button>
                  );
                })}
                {activeTag && (
                  <button onClick={() => setActiveTag(null)} className="text-[10px] font-bold px-2 py-1 rounded-full text-slate-400 hover:text-slate-700">Clear ×</button>
                )}
              </div>
            </div>

            {/* Employee spotlights */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Employee Spotlights</span>
              </div>
              <div className="space-y-4">
                {SPOTLIGHTS.map(s => (
                  <div key={s.name} className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl hover:shadow-md transition-all">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-[13px]"
                        style={{ background: `linear-gradient(135deg, ${B.gold}, #F59E0B)` }}>
                        {s.name[0]}
                      </div>
                      <div>
                        <p className="text-[13px] font-black text-slate-800">{s.name} <span className="text-[16px]">{s.badge}</span></p>
                        <p className="text-[10px] text-slate-400">{s.dept}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">{s.achievement}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Company calendar — HR & wellbeing events only */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Upcoming Events</span>
              </div>
              <div className="space-y-2.5">
                {COMPANY_CALENDAR.map(ev => {
                  const tc = ev.type === "wellbeing" ? "#7C3AED" : ev.type === "hr" ? B.primary : ev.type === "pay" ? "#D97706" : ev.type === "it" ? "#0891B2" : ev.type === "company" ? "#059669" : "#64748b";
                  return (
                    <div key={ev.event} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 border" style={{ backgroundColor: tc + "12", borderColor: tc + "30" }}>
                        <p className="text-[10px] font-black leading-none" style={{ color: tc }}>{ev.date.split(" ")[1]}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase">{ev.date.split(" ")[0]}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-slate-800 leading-snug">{ev.event}</p>
                      </div>
                      <ev.icon className="w-4 h-4 shrink-0" style={{ color: tc }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnnouncementCard({ ann, image, featured, reactions }: { ann: any; image: string; featured?: boolean; reactions: typeof REACTIONS }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const Icon = getIcon(ann.category);
  const bookmarkKey = "rudlyn:bookmarks:announcements";
  const [bookmarked, setBookmarked] = useState<boolean>(() => {
    try { return JSON.parse(localStorage.getItem(bookmarkKey) || "[]").includes(ann.id); } catch { return false; }
  });
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>(() => Object.fromEntries(reactions.map(r => [r.label, r.count])));
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const toggleBookmark = () => {
    setBookmarked(b => {
      try {
        const list: number[] = JSON.parse(localStorage.getItem(bookmarkKey) || "[]");
        const next = b ? list.filter(x => x !== ann.id) : [...new Set([...list, ann.id])];
        localStorage.setItem(bookmarkKey, JSON.stringify(next));
      } catch {}
      toast({ title: !b ? "Bookmarked" : "Bookmark removed", description: ann.title });
      return !b;
    });
  };
  const react = (label: string) => {
    setReactionCounts(c => ({ ...c, [label]: (c[label] ?? 0) + (myReaction === label ? -1 : 1), ...(myReaction && myReaction !== label ? { [myReaction]: (c[myReaction] ?? 1) - 1 } : {}) }));
    setMyReaction(r => r === label ? null : label);
  };
  const catStyle = CAT_STYLES[ann.category] ?? { bg: "#F8FAFC", text: "#64748b", border: "#E2E8F0", icon: Bell };

  return (
    <div
      className={`cursor-pointer bg-white rounded-2xl border shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all group ${featured ? "border-amber-200" : "border-slate-100"}`}
      onClick={e => { if ((e.target as Element).closest("button, a")) return; navigate(`/announcements/${ann.id}`); }}
    >
      {featured && <div className="h-[2px]" style={{ background: `linear-gradient(90deg, ${B.gold}, ${B.cyan}, ${B.gold})` }} />}

      <div className="h-32 relative overflow-hidden"
        style={{ backgroundImage: `url(${image})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 30%, ${B.dk}cc 100%)` }} />
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{ backgroundColor: catStyle.bg + "CC", color: catStyle.text, border: `1px solid ${catStyle.border}` }}>
            {ann.category}
          </span>
          {ann.pinned && (
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
              style={{ background: B.gold + "CC", color: "white" }}>
              <Pin className="w-2.5 h-2.5" /> PINNED
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: catStyle.bg, border: `1px solid ${catStyle.border}` }}>
            <Icon className="w-5 h-5" style={{ color: catStyle.text }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-black text-slate-800 group-hover:text-[#0a579f] transition-colors leading-snug">{ann.title}</h2>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              {ann.author && (
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                    {ann.author[0]}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600">{ann.author}</span>
                </div>
              )}
              {ann.author && ann.publishedAt && <span className="text-[11px] text-slate-400">·</span>}
              {ann.publishedAt && <span className="text-[11px] text-slate-400">{fmtDate(ann.publishedAt, "MMM dd, yyyy")}</span>}
              {(ann.author || ann.publishedAt) && <span className="text-[11px] text-slate-400">·</span>}
              <span className="text-[11px] text-slate-400">3 min read</span>
            </div>
          </div>
        </div>

        <p className="text-[13px] text-slate-500 leading-relaxed mb-4 line-clamp-2">{ann.content}</p>

        <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-slate-100">
          {reactions.map(r => {
            const isMine = myReaction === r.label;
            return (
              <button key={r.label} onClick={() => react(r.label)} className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all"
                style={isMine ? { backgroundColor: B.primary + "12", borderColor: B.primary, color: B.primary } : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
                <span>{r.icon}</span> <span>{reactionCounts[r.label] ?? r.count}</span>
              </button>
            );
          })}
          <div className="ml-auto flex items-center gap-3">
            <Link href={`/announcements/${ann.id}#comments`}>
              <button className="text-slate-400 hover:text-[#0a579f] transition-colors" aria-label="Comments"><MessageSquare className="w-4 h-4" /></button>
            </Link>
            <button onClick={toggleBookmark} className="transition-colors" aria-label="Bookmark" style={{ color: bookmarked ? B.gold : "#94a3b8" }}>
              <Bookmark className="w-4 h-4" fill={bookmarked ? B.gold : "none"} />
            </button>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.origin + window.location.pathname.replace(/\/$/, "") + `/${ann.id}`); toast({ title: "Link copied", description: "Share link copied to clipboard" }); }} className="text-slate-400 hover:text-[#0a579f] transition-colors" aria-label="Share"><Share2 className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
