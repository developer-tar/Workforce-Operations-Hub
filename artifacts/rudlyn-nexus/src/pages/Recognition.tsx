import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Award, Send, Heart, Zap, Users, Star, Lightbulb, Shield,
  ThumbsUp, Globe, Lock, MessageSquare, ChevronDown, ChevronUp,
  TrendingUp, CheckCircle2, Bell, Search, Filter,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { ONBOARDED } from "@/lib/clientData";

// ── Recognition badge types ───────────────────────────────────────────────────
const BADGE_TYPES = [
  { key: "outstanding",  label: "Outstanding Work",       icon: Star,       color: B.gold,    bg: "#FEF3C7" },
  { key: "beyond",       label: "Above & Beyond",         icon: TrendingUp, color: "#059669", bg: "#D1FAE5" },
  { key: "innovation",   label: "Innovation Leader",      icon: Lightbulb,  color: "#7C3AED", bg: "#EDE9FE" },
  { key: "teamplayer",   label: "Team Player",            icon: Users,      color: B.primary, bg: "#DBEAFE" },
  { key: "champion",     label: "Customer Champion",      icon: Shield,     color: "#0891B2", bg: "#CFFAFE" },
  { key: "milestone",    label: "Milestone Achievement",  icon: Award,      color: "#DC2626", bg: "#FEE2E2" },
  { key: "mentor",       label: "Mentor of the Quarter",  icon: Heart,      color: "#E11D74", bg: "#FCE7F3" },
  { key: "energy",       label: "Positive Energy",        icon: Zap,        color: "#D97706", bg: "#FEF3C7" },
];

// ── Who can give recognition ──────────────────────────────────────────────────
const GIVERS = [
  { id: "client_sarah",  name: "Sarah Mitchell",   role: "Client Manager · Horizon Foods",  portal: "client"   },
  { id: "hr_neha",       name: "Neha Agarwal",     role: "HR Partner · Rudlyn",              portal: "hr"       },
  { id: "mgr_priya",     name: "Priya Menon",       role: "Delivery Manager · Rudlyn",        portal: "manager"  },
  { id: "emp_arjun",     name: "Arjun Patra",       role: "Sr. Marketing Manager",            portal: "employee" },
  { id: "emp_priya",     name: "Priya Sharma",      role: "Performance Marketing Lead",       portal: "employee" },
  { id: "emp_karan",     name: "Karan Mehta",       role: "Sr. UI/UX Designer",               portal: "employee" },
  { id: "emp_sneha",     name: "Sneha Reddy",       role: "Sr. Data Analyst",                 portal: "employee" },
];

// ── Seed recognitions (received by Arjun) ────────────────────────────────────
type RecognitionEntry = {
  id: string; giverId: string; giverName: string; giverRole: string; giverPortal: string;
  recipientId: string; recipientName: string;
  badge: string; message: string; visibility: "public" | "private";
  postedAt: string; replies: { author: string; role: string; text: string; at: string }[];
  likes: number; liked: boolean;
};

const SEED_RECOGNITIONS: RecognitionEntry[] = [
  {
    id: "R-001", giverId: "client_sarah", giverName: "Sarah Mitchell", giverRole: "Client Manager · Horizon Foods", giverPortal: "client",
    recipientId: "RUD-2024-0847", recipientName: "Arjun Patra",
    badge: "outstanding", message: "Arjun's leadership on the Horizon Foods Brand Refresh campaign was nothing short of outstanding. He delivered a cohesive brand strategy across 7 markets in just 6 weeks, coordinating creative, paid media, and analytics seamlessly. A true partner.",
    visibility: "public", postedAt: "2 days ago", likes: 12, liked: false,
    replies: [
      { author: "Neha Agarwal", role: "HR Partner", text: "Absolutely well-deserved, Arjun! This recognition has been added to your growth file.", at: "2 days ago" },
    ],
  },
  {
    id: "R-002", giverId: "hr_neha", giverName: "Neha Agarwal", giverRole: "HR Partner · Rudlyn", giverPortal: "hr",
    recipientId: "RUD-2024-0847", recipientName: "Arjun Patra",
    badge: "mentor", message: "Arjun has taken two junior team members under his wing this quarter — spending time after hours helping them develop their campaign strategy skills. This is exactly the Rudlyn spirit we love to see. Thank you for investing in our people.",
    visibility: "public", postedAt: "1 week ago", likes: 8, liked: true,
    replies: [],
  },
  {
    id: "R-003", giverId: "emp_priya", giverName: "Priya Sharma", giverRole: "Performance Marketing Lead", giverPortal: "employee",
    recipientId: "RUD-2024-0847", recipientName: "Arjun Patra",
    badge: "teamplayer", message: "When our paid media campaign hit a snag at 10 PM the night before launch, Arjun jumped in without being asked — helped realign the messaging and stayed until midnight to ensure everything was perfect. This is what a real team looks like.",
    visibility: "public", postedAt: "2 weeks ago", likes: 15, liked: false,
    replies: [
      { author: "Priya Menon", role: "Delivery Manager", text: "Brilliant team spirit Arjun — this is exactly the kind of ownership Rudlyn looks for at the L6 level.", at: "2 weeks ago" },
    ],
  },
  {
    id: "R-004", giverId: "client_sarah", giverName: "Sarah Mitchell", giverRole: "Client Manager · Horizon Foods", giverPortal: "client",
    recipientId: "RUD-2024-0847", recipientName: "Arjun Patra",
    badge: "champion", message: "Arjun proactively flagged a compliance risk in our UK campaign messaging before we had even noticed it. His attention to brand safety and regulatory nuance saved us from a potentially costly mistake. Truly above and beyond client service.",
    visibility: "private", postedAt: "3 weeks ago", likes: 5, liked: false,
    replies: [],
  },
];

// ── All-employee recognitions feed (for discovery) ───────────────────────────
const PUBLIC_FEED: RecognitionEntry[] = [
  {
    id: "F-001", giverId: "hr_neha", giverName: "Neha Agarwal", giverRole: "HR Partner · Rudlyn", giverPortal: "hr",
    recipientId: "RUD-2023-0512", recipientName: "Priya Sharma",
    badge: "beyond", message: "Priya's ROAS improvement from 3.4x to 5.5x this fiscal year is a landmark achievement. The paid media playbook she's built will be a reference model for all future Rudlyn accounts. Exceptional work.",
    visibility: "public", postedAt: "3 days ago", likes: 22, liked: false,
    replies: [],
  },
  {
    id: "F-002", giverId: "emp_arjun", giverName: "Arjun Patra", giverRole: "Sr. Marketing Manager", giverPortal: "employee",
    recipientId: "RUD-2024-1102", recipientName: "Karan Mehta",
    badge: "innovation", message: "Karan redesigned our entire creative system this quarter — a motion design library that cut production time by 60%. Every campaign now launches faster and looks better. Genuinely game-changing work.",
    visibility: "public", postedAt: "5 days ago", likes: 18, liked: false,
    replies: [],
  },
  {
    id: "F-003", giverId: "mgr_priya", giverName: "Priya Menon", giverRole: "Delivery Manager · Rudlyn", giverPortal: "manager",
    recipientId: "RUD-2025-0233", recipientName: "Sneha Reddy",
    badge: "outstanding", message: "Sneha's attribution model work has fundamentally changed how Horizon Foods measures marketing ROI. The executive team at the client now relies on her dashboard for every budget decision. Best-in-class analytics.",
    visibility: "public", postedAt: "1 week ago", likes: 14, liked: false,
    replies: [],
  },
];

function BadgeIcon({ badgeKey, size = 5 }: { badgeKey: string; size?: number }) {
  const b = BADGE_TYPES.find(x => x.key === badgeKey) || BADGE_TYPES[0];
  const Icon = b.icon;
  return (
    <div className={`w-${size + 4} h-${size + 4} rounded-xl flex items-center justify-center shrink-0`}
      style={{ backgroundColor: b.bg }}>
      <Icon className={`w-${size} h-${size}`} style={{ color: b.color }} />
    </div>
  );
}

function PortalBadge({ portal }: { portal: string }) {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    client:   { label: "Client",    color: "#059669", bg: "#D1FAE5" },
    hr:       { label: "HR",        color: "#7C3AED", bg: "#EDE9FE" },
    manager:  { label: "Manager",   color: "#D97706", bg: "#FEF3C7" },
    employee: { label: "Employee",  color: B.primary, bg: "#DBEAFE" },
  };
  const m = map[portal] || map.employee;
  return (
    <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider"
      style={{ backgroundColor: m.bg, color: m.color }}>
      {m.label}
    </span>
  );
}

function RecognitionCard({
  rec, isMine, onReply, onLike,
}: {
  rec: RecognitionEntry; isMine: boolean;
  onReply: (id: string, text: string) => void;
  onLike: (id: string) => void;
}) {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const badge = BADGE_TYPES.find(b => b.key === rec.badge) || BADGE_TYPES[0];

  const submitReply = () => {
    if (!replyText.trim()) return;
    onReply(rec.id, replyText.trim());
    setReplyText("");
    setShowReply(false);
  };

  return (
    <div className={`bg-white rounded-2xl border-2 shadow-sm transition-all ${isMine ? "border-[#0a579f]/30" : "border-slate-200"}`}>
      {/* Header */}
      <div className="p-5 pb-4">
        <div className="flex items-start gap-3 mb-3">
          <BadgeIcon badgeKey={rec.badge} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-[11.5px] font-black px-2 py-0.5 rounded-full"
                style={{ backgroundColor: badge.bg, color: badge.color }}>
                {badge.label}
              </span>
              {rec.visibility === "private" && (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" /> Private
                </span>
              )}
              {rec.visibility === "public" && (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-slate-50 text-slate-400 flex items-center gap-1">
                  <Globe className="w-2.5 h-2.5" /> Public
                </span>
              )}
              <span className="text-[10px] text-slate-400 ml-auto">{rec.postedAt}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-slate-600">
              <span className="font-black text-slate-800">{rec.giverName}</span>
              <span className="text-slate-400">recognized</span>
              <span className="font-black" style={{ color: B.primary }}>{rec.recipientName}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10.5px] text-slate-400">{rec.giverRole}</span>
              <PortalBadge portal={rec.giverPortal} />
            </div>
          </div>
        </div>

        <p className="text-[13px] text-slate-700 leading-relaxed">{rec.message}</p>

        {/* Actions */}
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100">
          <button onClick={() => onLike(rec.id)}
            className="flex items-center gap-1.5 text-[11.5px] font-bold transition-all hover:scale-105"
            style={{ color: rec.liked ? "#DC2626" : "#94a3b8" }}>
            <Heart className="w-4 h-4" fill={rec.liked ? "#DC2626" : "transparent"} style={{ color: rec.liked ? "#DC2626" : "#94a3b8" }} />
            {rec.likes}
          </button>
          <button onClick={() => setShowReply(v => !v)}
            className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-400 hover:text-slate-600 transition-all">
            <MessageSquare className="w-4 h-4" />
            {rec.replies.length > 0 ? `${rec.replies.length} replies` : "Reply"}
          </button>
          {isMine && (
            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0a579f]">
              Received by you
            </span>
          )}
        </div>
      </div>

      {/* Replies */}
      {(rec.replies.length > 0 || showReply) && (
        <div className="border-t border-slate-100 bg-slate-50 rounded-b-2xl px-5 py-4 space-y-3">
          {rec.replies.map((r, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[9.5px] font-bold text-white shrink-0"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                {r.author.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="flex-1 bg-white rounded-xl px-3 py-2 border border-slate-200">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[11.5px] font-black text-slate-800">{r.author}</span>
                  <span className="text-[10px] text-slate-400">{r.role}</span>
                  <span className="text-[10px] text-slate-300 ml-auto">{r.at}</span>
                </div>
                <p className="text-[12px] text-slate-600">{r.text}</p>
              </div>
            </div>
          ))}

          {/* Reply input — only shown to recipient (isMine) */}
          {showReply && isMine && (
            <div className="flex items-start gap-2.5 pt-1">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[9.5px] font-bold text-white shrink-0"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                AP
              </div>
              <div className="flex-1 space-y-2">
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  rows={2}
                  placeholder="Write a thank-you or response…"
                  className="w-full px-3 py-2 text-[12px] rounded-xl border border-slate-200 bg-white focus:bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors" />
                <div className="flex gap-2">
                  <button onClick={submitReply}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white hover:opacity-90 transition-all"
                    style={{ backgroundColor: B.primary }}>
                    <Send className="w-3 h-3" /> Send reply
                  </button>
                  <button onClick={() => { setShowReply(false); setReplyText(""); }}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 border border-slate-200 hover:border-slate-300 transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Show reply prompt even if not recipient (for public view) */}
          {showReply && !isMine && (
            <p className="text-[11.5px] text-slate-400 text-center py-1">Only the recognition recipient can reply.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Recognition() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"received" | "give" | "feed">("received");

  // Form state
  const [formRecipient, setFormRecipient] = useState("");
  const [formBadge, setFormBadge]         = useState("");
  const [formMessage, setFormMessage]     = useState("");
  const [formVis, setFormVis]             = useState<"public" | "private">("public");
  const [formGiver, setFormGiver]         = useState("emp_arjun");
  const [submitted, setSubmitted]         = useState(false);

  // Recognition data
  const [myRecs, setMyRecs]         = useState<RecognitionEntry[]>(SEED_RECOGNITIONS);
  const [feedRecs, setFeedRecs]     = useState<RecognitionEntry[]>(PUBLIC_FEED);

  const handleReply = (id: string, text: string) => {
    const giver = GIVERS.find(g => g.id === formGiver) || GIVERS[3];
    const newReply = { author: "Arjun Patra", role: "Sr. Marketing Manager", text, at: "Just now" };
    setMyRecs(recs => recs.map(r => r.id === id ? { ...r, replies: [...r.replies, newReply] } : r));
    toast({ title: "Reply sent", description: "Your reply has been posted." });
  };

  const handleLike = (id: string) => {
    setMyRecs(recs => recs.map(r => r.id === id ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 } : r));
    setFeedRecs(recs => recs.map(r => r.id === id ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 } : r));
  };

  const sendRecognition = () => {
    if (!formRecipient || !formBadge || !formMessage.trim()) {
      toast({ title: "Please fill in all fields" }); return;
    }
    const giver = GIVERS.find(g => g.id === formGiver) || GIVERS[3];
    const recipient = ONBOARDED.find(e => e.id === formRecipient);
    if (!recipient) return;
    const badge = BADGE_TYPES.find(b => b.key === formBadge)!;

    const newRec: RecognitionEntry = {
      id: `R-${Date.now()}`,
      giverId: giver.id, giverName: giver.name, giverRole: giver.role, giverPortal: giver.portal,
      recipientId: recipient.id, recipientName: recipient.name,
      badge: formBadge, message: formMessage, visibility: formVis,
      postedAt: "Just now", likes: 0, liked: false, replies: [],
    };

    if (formVis === "public") setFeedRecs(f => [newRec, ...f]);
    if (formRecipient === "RUD-2024-0847") setMyRecs(r => [newRec, ...r]);

    toast({
      title: `Recognition sent to ${recipient.name}`,
      description: `${badge.label} · ${recipient.name} has been notified.`,
    });
    setSubmitted(true);
    setFormRecipient(""); setFormBadge(""); setFormMessage("");
  };

  const totalReceived = myRecs.length;
  const publicCount   = myRecs.filter(r => r.visibility === "public").length;
  const replyPending  = myRecs.filter(r => r.replies.length === 0).length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Recognition Hub"
        subtitle="Give and receive recognition · Celebrate achievements across your team"
        image={IMGS.learning}
        badge={{ label: "Culture & Belonging" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Recognitions Received" value={totalReceived}               icon={Award}         color={B.gold}    sub="from clients, HR, peers" />
          <StatCard label="Public Recognitions"   value={publicCount}                 icon={Globe}         color={B.primary} sub="visible to all" />
          <StatCard label="Awaiting Reply"         value={replyPending}                icon={MessageSquare} color="#D97706"   sub="tap a card to reply" />
          <StatCard label="This Quarter"           value="4 recognitions"             icon={TrendingUp}    color="#059669"   sub="Q1 FY27 · highest ever" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {([
            ["received", "Received by Me"],
            ["give",     "Give Recognition"],
            ["feed",     "Team Feed"],
          ] as const).map(([k, l]) => (
            <button key={k} onClick={() => { setTab(k); setSubmitted(false); }}
              className="text-[12.5px] font-bold px-4 py-2 rounded-xl border-2 transition-all"
              style={tab === k
                ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                : { borderColor: "#e2e8f0", color: "#64748b", backgroundColor: "white" }}>
              {l}
              {k === "received" && <span className="ml-1.5 text-[10px] font-black px-1 py-0.5 rounded-full bg-white/20">{totalReceived}</span>}
            </button>
          ))}
        </div>

        {/* ── Received tab ── */}
        {tab === "received" && (
          <div className="space-y-4">
            {myRecs.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-[13px]">No recognitions yet — be the change!</div>
            )}
            {myRecs.map(rec => (
              <RecognitionCard key={rec.id} rec={rec} isMine={true} onReply={handleReply} onLike={handleLike} />
            ))}
          </div>
        )}

        {/* ── Give Recognition tab ── */}
        {tab === "give" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {submitted ? (
                <div className="bg-white rounded-2xl border-2 border-emerald-300 p-10 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-[18px] font-black text-slate-800 mb-2">Recognition Sent!</h3>
                  <p className="text-[13px] text-slate-500 mb-6">The employee has been notified and the recognition is live.</p>
                  <button onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: B.primary }}>
                    Give Another Recognition
                  </button>
                </div>
              ) : (
                <FormCard title="Give a Recognition">
                  <div className="space-y-5 p-5">
                    {/* Who is giving */}
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">
                        You are giving as
                      </label>
                      <select value={formGiver} onChange={e => setFormGiver(e.target.value)}
                        className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] text-slate-700">
                        {GIVERS.map(g => (
                          <option key={g.id} value={g.id}>{g.name} — {g.role}</option>
                        ))}
                      </select>
                    </div>

                    {/* Recipient */}
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">
                        Recognise employee <span className="text-rose-400">*</span>
                      </label>
                      <select value={formRecipient} onChange={e => setFormRecipient(e.target.value)}
                        className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0a579f] text-slate-700">
                        <option value="">Select employee…</option>
                        {ONBOARDED.map(e => (
                          <option key={e.id} value={e.id}>{e.name} — {e.role}</option>
                        ))}
                      </select>
                    </div>

                    {/* Badge type */}
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">
                        Recognition badge <span className="text-rose-400">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {BADGE_TYPES.map(b => {
                          const Icon = b.icon;
                          const active = formBadge === b.key;
                          return (
                            <button key={b.key} type="button" onClick={() => setFormBadge(b.key)}
                              className="flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all"
                              style={active
                                ? { borderColor: b.color, backgroundColor: b.bg }
                                : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: active ? b.color : "#f1f5f9" }}>
                                <Icon className="w-3.5 h-3.5" style={{ color: active ? "white" : b.color }} />
                              </div>
                              <span className="text-[11.5px] font-bold" style={{ color: active ? b.color : "#64748b" }}>{b.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">
                        Recognition message <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        value={formMessage}
                        onChange={e => setFormMessage(e.target.value)}
                        rows={5}
                        placeholder="Be specific — describe what the person did and why it made a difference. Great recognitions are personal, sincere, and impactful."
                        className="w-full px-3 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors" />
                      <p className="text-[10.5px] text-slate-400 mt-1 text-right">{formMessage.length} characters</p>
                    </div>

                    {/* Visibility */}
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">Visibility</label>
                      <div className="flex gap-3">
                        {(["public", "private"] as const).map(v => (
                          <button key={v} type="button" onClick={() => setFormVis(v)}
                            className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all"
                            style={formVis === v
                              ? { borderColor: B.primary, backgroundColor: B.primary + "08" }
                              : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                            {v === "public" ? <Globe className="w-4 h-4" style={{ color: formVis === v ? B.primary : "#94a3b8" }} />
                              : <Lock className="w-4 h-4" style={{ color: formVis === v ? B.primary : "#94a3b8" }} />}
                            <div className="text-left">
                              <p className="text-[12px] font-black capitalize" style={{ color: formVis === v ? B.primary : "#64748b" }}>{v}</p>
                              <p className="text-[10px] text-slate-400">{v === "public" ? "Visible to all employees" : "Only recipient & HR"}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Notify note */}
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-100">
                      <Bell className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <p className="text-[11.5px] text-blue-600">
                        The employee will be notified immediately. HR is always copied.
                        {formVis === "public" ? " This recognition will appear in the team feed." : " Only the employee and HR will see this."}
                      </p>
                    </div>

                    {/* Submit */}
                    <button onClick={sendRecognition}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[13.5px] font-black text-white transition-all hover:opacity-90 active:scale-[0.98]"
                      style={{ background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }}>
                      <Award className="w-4 h-4" /> Send Recognition
                    </button>
                  </div>
                </FormCard>
              )}
            </div>

            {/* Tips sidebar */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-4 h-4" style={{ color: B.gold }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Tips for great recognition</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { tip: "Be specific", detail: "Name the exact action or behaviour that stood out." },
                    { tip: "Be timely",   detail: "Recognise as close to the event as possible." },
                    { tip: "Be sincere",  detail: "Generic praise has less impact. Mean it." },
                    { tip: "Be public",   detail: "Public recognition multiplies its motivational effect." },
                  ].map(t => (
                    <div key={t.tip} className="flex gap-2.5">
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: B.gold }} />
                      <div>
                        <p className="text-[12px] font-black text-slate-800">{t.tip}</p>
                        <p className="text-[11px] text-slate-500">{t.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Why it matters</p>
                <p className="text-[12.5px] text-white/80 leading-relaxed">
                  Recognised employees are <strong className="text-white">37% more engaged</strong> and
                  <strong className="text-white"> 2.4× less likely</strong> to leave.
                  Every recognition you give strengthens your team's culture.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Team Feed tab ── */}
        {tab === "feed" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-[12px] text-slate-500 bg-white rounded-xl px-4 py-2.5 border border-slate-200 shadow-sm">
              <Globe className="w-4 h-4 text-slate-400" />
              <span>Showing all <strong className="text-slate-700">public</strong> recognitions across the Horizon Foods team</span>
            </div>
            {feedRecs.map(rec => (
              <RecognitionCard key={rec.id} rec={rec} isMine={rec.recipientId === "RUD-2024-0847"} onReply={handleReply} onLike={handleLike} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
