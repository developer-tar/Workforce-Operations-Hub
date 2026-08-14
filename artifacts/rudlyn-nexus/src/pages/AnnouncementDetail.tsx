import { useState } from "react";
import { useParams, Link } from "wouter";
import { Calendar, Users, Bookmark, Share2, MessageSquare, Heart, ThumbsUp, Eye, Pin, ShieldAlert } from "lucide-react";
import DetailScaffold, { FormCard, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const ANNOUNCEMENTS_DATA: Record<string, any> = {
  "1": { title: "Q1 FY27 All-Hands Recap & Strategic Priorities",
    category: "Leadership", author: "Basanti Patra, CEO", date: "May 4, 2026", views: 2847,
    image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1400&q=80",
    body: [
      "Team — thank you for an outstanding Q1. We closed the quarter at 112% of revenue target and grew our enterprise customer base by 28% YoY. The All-Hands recording is available on RudlynTV.",
      "**Three priorities for Q2:**",
      "1. **AI-First Workforce OS.** Ship Nexus AI co-pilot across approvals, payroll, and helpdesk. Target: 60% of routine queries resolved without human intervention.",
      "2. **Customer Onboarding 2.0.** Reduce time-to-first-value from 8 weeks to 4 weeks. Cross-functional pod assembled under Anita Reddy.",
      "3. **Engineering Excellence.** Cut p95 latency on the platform tier by 40%. Migrate the last two services off the legacy stack.",
      "**What hasn't changed:** our commitment to customer obsession, ownership, and being a great place to do the best work of your career. If anything is getting in the way of either, talk to your manager or me directly.",
      "More to come on Q2 OKRs in the next All-Hands. Onward.",
    ],
  },
  "2": { title: "POSH Compliance Training — Mandatory for all employees",
    category: "Compliance", author: "People Office", date: "May 2, 2026", views: 1942,
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1400&q=80",
    body: [
      "All Rudlyn employees are required to complete the FY27 Prevention of Sexual Harassment (POSH) training by **June 30, 2026**.",
      "The training is a 45-minute interactive module on the Learning Hub. It covers definitions, your rights and responsibilities, the internal complaints process, and recent legal updates.",
      "Failure to complete by the deadline will result in restricted access to internal systems until completion. Please prioritise this.",
      "If you have questions or need accommodations, contact the Internal Complaints Committee chair at icc@rudlyn.com.",
    ],
  },
  "3": { title: "FY27 Holiday Calendar Published",
    category: "HR", author: "HR Operations", date: "Apr 28, 2026", views: 3104,
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1400&q=80",
    body: [
      "The FY27 holiday calendar is now live. **16 holidays** have been declared for the financial year, including 12 fixed and 4 flexible holidays you can elect.",
      "Highlights: Republic Day (Jan 26), Holi (Mar 6), Independence Day (Aug 15), Gandhi Jayanti (Oct 2), Diwali (Oct 28–30), and Christmas (Dec 25).",
      "Flexible holidays must be elected by April 15 each year. Contact HR Operations for any clarifications.",
    ],
  },
};

const REACTIONS = [
  { icon: "👏", label: "Clap", count: 142 },
  { icon: "💡", label: "Insightful", count: 89 },
  { icon: "❤️", label: "Love", count: 67 },
  { icon: "🚀", label: "Energising", count: 41 },
];

export default function AnnouncementDetail() {
  const params = useParams();
  const { toast } = useToast();
  const [bookmarked, setBookmarked] = useState(false);
  const [comment, setComment] = useState("");
  const [reactions, setReactions] = useState(REACTIONS);
  const [userReacted, setUserReacted] = useState<string | null>(null);

  const react = (label: string, icon: string) => {
    const wasActive = userReacted === label;
    setReactions(rs => rs.map(r => {
      if (r.label === label) return { ...r, count: r.count + (wasActive ? -1 : 1) };
      if (r.label === userReacted) return { ...r, count: r.count - 1 };
      return r;
    }));
    setUserReacted(wasActive ? null : label);
    if (!wasActive) toast({ title: `Reacted ${icon}`, description: `${label} reaction added` });
  };
  type Comment = { id: number; author: string; text: string; date: string; liked?: boolean; likes: number; replies: { id: number; author: string; text: string; date: string }[] };
  const [comments, setComments] = useState<Comment[]>([
    { id: 1, author: "Priya Sharma", text: "Great prioritisation. Excited about the AI-first push — happy to share what we've learned in pilots.", date: "2h ago", likes: 12, replies: [] },
    { id: 2, author: "Rohit Kumar",  text: "Thanks for the clarity on Q2 priorities. The onboarding focus will help our customer pods a lot.", date: "5h ago", likes: 8, replies: [] },
  ]);
  const [replyOpen, setReplyOpen] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const toggleLike = (id: number) => setComments(cs => cs.map(c => c.id === id ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) } : c));
  const submitReply = (id: number) => {
    const t = replyText.trim(); if (!t) return;
    setComments(cs => cs.map(c => c.id === id ? { ...c, replies: [...c.replies, { id: Date.now(), author: "Arjun Patra", text: t, date: "just now" }] } : c));
    setReplyText(""); setReplyOpen(null);
  };

  const ann = ANNOUNCEMENTS_DATA[params.id as string];

  if (!ann) {
    return (
      <DetailScaffold
        title="Announcement no longer available"
        subtitle="It may have been unpublished by the author or archived after its retention window"
        image={IMGS.dashboard}
        badge={{ label: "Newsroom", color: B.coral }}
        backHref="/announcements"
        backLabel="Back to all announcements"
      >
        <NotFoundState
          kindLabel="Announcement"
          identifier={params.id ? `POST-${params.id}` : undefined}
          reason="Internal announcements are retained for 180 days and may be unpublished earlier by the author. The current edition of the Rudlyn Newsroom is below — for older communications, check Documents → Communications archive."
          backHref="/announcements"
          backLabel="Open the Newsroom"
          searchHref="/search?q=announcements"
          helpline={{ label: "View archive", href: "/documents" }}
          suggestions={[
            { label: "Q1 FY27 All-Hands Recap & Strategic Priorities", href: "/announcements/1", meta: "Leadership · Basanti Patra · 2,847 views" },
            { label: "POSH Compliance Training — Mandatory", href: "/announcements/2", meta: "Compliance · Due Jun 30, 2026" },
            { label: "FY27 Holiday Calendar Published", href: "/announcements/3", meta: "HR · 16 holidays declared" },
            { label: "Subscribe to digest", href: "/notifications", meta: "Get the weekly Newsroom email" },
          ]}
        />
      </DetailScaffold>
    );
  }

  const addComment = () => {
    if (!comment.trim()) return;
    setComments(c => [{ id: Date.now(), author: "Arjun Patra", text: comment.trim(), date: "just now", likes: 0, replies: [] }, ...c]);
    setComment("");
    toast({ title: "Comment posted" });
  };

  return (
    <DetailScaffold title={ann.title} subtitle={`${ann.category} · By ${ann.author} · ${ann.date}`}
      image={ann.image} badge={{ label: ann.category, color: ann.category === "Compliance" ? "#DC2626" : undefined }}
      backHref="/announcements" backLabel="Back to announcements">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard>
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-50">
              <div className="w-11 h-11 rounded-full flex items-center justify-center text-white text-[12px] font-black"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                {ann.author.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
              </div>
              <div className="flex-1">
                <p className="text-[13px] font-bold text-slate-800">{ann.author}</p>
                <p className="text-[11px] text-slate-400 flex items-center gap-3">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{ann.date}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{ann.views.toLocaleString("en-IN")} views</span>
                  <span>· 4 min read</span>
                </p>
              </div>
              {ann.category === "Compliance" && (
                <ShieldAlert className="w-5 h-5" style={{ color: "#DC2626" }} />
              )}
              {ann.category === "Leadership" && (
                <Pin className="w-5 h-5" style={{ color: B.gold }} />
              )}
            </div>
            <article className="prose prose-sm max-w-none space-y-4">
              {ann.body.map((p: string, i: number) => (
                <p key={i} className="text-[14px] leading-relaxed text-slate-700"
                  dangerouslySetInnerHTML={{ __html: p.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>') }} />
              ))}
            </article>
            <div className="flex items-center gap-2 flex-wrap pt-5 mt-5 border-t border-slate-100">
              {reactions.map(r => (
                <button key={r.label} onClick={() => react(r.label, r.icon)}
                  className="flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border transition-all"
                  style={userReacted === r.label
                    ? { borderColor: "#0a579f", backgroundColor: "#0a579f15", color: "#0a579f" }
                    : { borderColor: "#e2e8f0", color: "#475569" }}>
                  <span>{r.icon}</span> <span>{r.label}</span> <span className="opacity-40">·</span> <span>{r.count}</span>
                </button>
              ))}
              <button onClick={() => setBookmarked(b => { toast({ title: !b ? "Bookmarked" : "Bookmark removed" }); return !b; })}
                className="ml-auto flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border transition-all"
                style={bookmarked ? { color: B.primary, borderColor: B.primary, backgroundColor: B.primary + "10" } : { color: "#64748b", borderColor: "#e2e8f0" }}>
                <Bookmark className="w-3.5 h-3.5" style={bookmarked ? { fill: B.primary } : undefined} /> {bookmarked ? "Saved" : "Save"}
              </button>
              <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast({ title: "Link copied" }); }}
                className="flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:border-[#0a579f]/40 hover:bg-blue-50 transition-all">
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            </div>
          </FormCard>

          <FormCard title={`Comments (${comments.length})`}>
            <div className="flex gap-3 mb-5">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>AP</div>
              <div className="flex-1">
                <textarea value={comment} onChange={e => setComment(e.target.value)} rows={2}
                  placeholder="Share your thoughts…"
                  className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors" />
                <button onClick={addComment} disabled={!comment.trim()}
                  className="mt-2 text-[12px] font-bold px-4 py-1.5 rounded-xl text-white transition-all disabled:opacity-40"
                  style={{ backgroundColor: B.primary }}>
                  Post Comment
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-50">
              {comments.map(c => (
                <div key={c.id} className="flex gap-3 py-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0"
                    style={{ background: `linear-gradient(135deg, #7C3AED, ${B.cyan})` }}>
                    {c.author.split(" ").map(n => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-slate-800">{c.author}</span>
                      <span className="text-[10px] text-slate-400">{c.date}</span>
                    </div>
                    <p className="text-[13px] text-slate-600 leading-relaxed mt-0.5">{c.text}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <button onClick={() => toggleLike(c.id)} className="text-[11px] flex items-center gap-1 transition-colors" style={c.liked ? { color: B.primary, fontWeight: 700 } : { color: "#94a3b8" }}>
                        <ThumbsUp className="w-3 h-3" style={c.liked ? { fill: B.primary } : undefined} /> {c.liked ? "Liked" : "Like"} · {c.likes}
                      </button>
                      <button onClick={() => { setReplyOpen(o => o === c.id ? null : c.id); setReplyText(""); }} className="text-[11px] text-slate-400 hover:text-[#0a579f] flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Reply{c.replies.length ? ` · ${c.replies.length}` : ""}</button>
                    </div>
                    {c.replies.map(r => (
                      <div key={r.id} className="mt-2 ml-4 pl-3 border-l-2 border-slate-100">
                        <div className="flex items-center gap-2"><span className="text-[12px] font-bold text-slate-800">{r.author}</span><span className="text-[10px] text-slate-400">{r.date}</span></div>
                        <p className="text-[12px] text-slate-600 leading-relaxed mt-0.5">{r.text}</p>
                      </div>
                    ))}
                    {replyOpen === c.id && (
                      <div className="mt-3 ml-4 pl-3 border-l-2 border-blue-100">
                        <textarea value={replyText} onChange={e => setReplyText(e.target.value)} rows={2} placeholder={`Reply to ${c.author}…`}
                          className="w-full px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#0a579f] transition-colors" autoFocus />
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => submitReply(c.id)} disabled={!replyText.trim()} className="text-[11px] font-bold px-3 py-1.5 rounded-lg text-white disabled:opacity-40" style={{ backgroundColor: B.primary }}>Post reply</button>
                          <button onClick={() => { setReplyOpen(null); setReplyText(""); }} className="text-[11px] font-bold px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-50">Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="About this post">
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between"><span className="text-slate-500">Category</span><span className="font-bold text-slate-700">{ann.category}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Posted</span><span className="font-bold text-slate-700">{ann.date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Author</span><span className="font-bold text-slate-700">{ann.author}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Views</span><span className="font-bold text-slate-700">{ann.views.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Comments</span><span className="font-bold text-slate-700">{comments.length}</span></div>
            </div>
          </FormCard>
          <FormCard title="Related">
            <div className="space-y-3">
              {[
                { id: 1, title: "Q1 FY27 All-Hands Recap" },
                { id: 2, title: "POSH Compliance Training" },
                { id: 3, title: "FY27 Holiday Calendar" },
              ].filter(x => String(x.id) !== params.id).map(x => (
                <Link key={x.id} href={`/announcements/${x.id}`}>
                  <p className="text-[12px] font-bold text-slate-700 hover:text-[#0a579f] cursor-pointer leading-snug transition-colors">→ {x.title}</p>
                </Link>
              ))}
            </div>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Heart className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Have feedback?</p>
            <p className="text-[11px] opacity-80 mb-3">Share your thoughts with leadership.</p>
            <Link href="/helpdesk"><button className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.cyan, color: B.dk }}>Open helpdesk →</button></Link>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
