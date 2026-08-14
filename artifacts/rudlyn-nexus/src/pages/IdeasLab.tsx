import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Lightbulb, ThumbsUp, MessageSquare, Trophy, Rocket, Sparkles, Send, Filter, Tag } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import {
  type LabIdea as Idea,
  IDEAS_EVENT, initIdeasSeed, getIdeas, getIdeaVotes, addIdea, toggleIdeaVote,
} from "@/lib/miscStores";

const SEED: Idea[] = [
  { id: 1, title: "AI-powered campaign brief generator",            body: "Auto-generate first-draft creative briefs from PRDs and campaign goals using internal LLMs.", author: "Priya M",      dept: "Engineering", tag: "AI", votes: 142, comments: 18, status: "Funded",      date: "Apr 28, 2026" },
  { id: 2, title: "Carbon-neutral office commute programme",       body: "Subsidised metro passes + EV-pool for late nights to reduce Scope 3 commute emissions by 30%.", author: "Ravi K",        dept: "People & Culture", tag: "Sustainability", votes: 96, comments: 24, status: "Shortlisted", date: "May 02, 2026" },
  { id: 3, title: "Friday short-form learning capsules",            body: "10-min snackable videos on niche martech topics — drives 3x completion vs hour-long courses.", author: "Aisha P",       dept: "L&D",          tag: "Learning",     votes: 78, comments: 11, status: "Open",       date: "May 06, 2026" },
  { id: 4, title: "Customer-data-platform self-serve segments",    body: "Empower brand managers to ship audience cuts without engineering tickets.",                  author: "Anonymous",    dept: "Tech",         tag: "Tooling",      votes: 64, comments: 9,  status: "Open",       date: "May 09, 2026" },
  { id: 5, title: "Quarterly cross-brand creative jam",            body: "48-hour cross-functional jam with prizes; winners get to pitch to leadership.",              author: "Karthik R",    dept: "Creative",     tag: "Culture",      votes: 51, comments: 14, status: "Live",        date: "Apr 14, 2026" },
];

const TAGS = ["All", "AI", "Sustainability", "Learning", "Tooling", "Culture", "Wellbeing", "DEI"];

export default function IdeasLab() {
  const { toast } = useToast();
  const [items, setItems] = useState<Idea[]>(() => initIdeasSeed(SEED));
  const [voted, setVoted] = useState<Record<number, boolean>>(() => getIdeaVotes());
  useEffect(() => {
    const sync = () => { setItems(getIdeas()); setVoted(getIdeaVotes()); };
    window.addEventListener(IDEAS_EVENT, sync);
    return () => window.removeEventListener(IDEAS_EVENT, sync);
  }, []);
  const [tag, setTag] = useState("All");
  const [sort, setSort] = useState<"top" | "new">("top");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [newTag, setNewTag] = useState("AI");
  const [anonymous, setAnonymous] = useState(false);

  const filtered = items
    .filter(i => tag === "All" || i.tag === tag)
    .sort((a, b) => sort === "top" ? b.votes - a.votes : b.id - a.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) { toast({ title: "Add a title and description" }); return; }
    addIdea({ id: Date.now(), title, body, author: anonymous ? "Anonymous" : "Arjun Patra", dept: "Marketing", tag: newTag, votes: 1, comments: 0, status: "Open", date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) });
    setItems(getIdeas());
    setTitle(""); setBody(""); setNewTag("AI"); setAnonymous(false); setOpen(false);
    toast({ title: "Idea submitted!", description: "Council reviews submissions every Friday" });
  };

  const vote = (id: number) => {
    toggleIdeaVote(id);
    setItems(getIdeas());
    setVoted(getIdeaVotes());
  };

  const stats = [
    { label: "Total Ideas",    value: items.length,                              icon: Lightbulb, color: B.gold },
    { label: "Shortlisted",    value: items.filter(i => i.status !== "Open").length, icon: Trophy, color: "#7C3AED" },
    { label: "Funded & Live",  value: items.filter(i => i.status === "Funded" || i.status === "Live").length, icon: Rocket, color: B.primary },
    { label: "My Votes",       value: Object.values(voted).filter(Boolean).length, icon: ThumbsUp, color: "#059669" },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Ideas Lab" subtitle="Submit ideas · Upvote what matters · Watch the best ones get funded and shipped" image={IMGS.profile} badge={{ label: "Innovation" }}
        actions={<button onClick={() => setOpen(true)} className="text-[11px] font-bold px-3 py-1.5 rounded-xl text-white hover:opacity-90 flex items-center gap-1.5" style={{ backgroundColor: B.gold, color: B.dk }}><Sparkles className="w-3.5 h-3.5" /> Submit Idea</button>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-4 gap-4">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <FormCard>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500"><Filter className="w-3.5 h-3.5" /> Topic:</div>
                {TAGS.map(t => (
                  <button key={t} onClick={() => setTag(t)} className="text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all"
                    style={tag === t ? { backgroundColor: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>{t}</button>
                ))}
                <div className="ml-auto flex items-center gap-2 text-[11px] font-bold text-slate-500">Sort:
                  <button onClick={() => setSort("top")} className="px-2 py-1 rounded-lg" style={sort === "top" ? { backgroundColor: B.primary, color: "white" } : { backgroundColor: "#f1f5f9", color: "#64748b" }}>Top</button>
                  <button onClick={() => setSort("new")} className="px-2 py-1 rounded-lg" style={sort === "new" ? { backgroundColor: B.primary, color: "white" } : { backgroundColor: "#f1f5f9", color: "#64748b" }}>New</button>
                </div>
              </div>
            </FormCard>

            {filtered.map(i => (
              <FormCard key={i.id}>
                <div className="flex gap-4">
                  <button onClick={() => vote(i.id)} className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl border-2 transition-all shrink-0"
                    style={voted[i.id] ? { borderColor: B.primary, backgroundColor: B.primary + "10" } : { borderColor: "#e2e8f0" }}>
                    <ThumbsUp className="w-4 h-4" style={{ color: voted[i.id] ? B.primary : "#94a3b8" }} fill={voted[i.id] ? B.primary : "none"} />
                    <span className="text-[13px] font-black" style={{ color: voted[i.id] ? B.primary : "#475569" }}>{i.votes}</span>
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: B.gold + "20", color: "#92400e" }}>{i.tag}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={i.status === "Live" ? { backgroundColor: "#05966915", color: "#059669" }
                             : i.status === "Funded" ? { backgroundColor: B.primary + "15", color: B.primary }
                             : i.status === "Shortlisted" ? { backgroundColor: "#7C3AED20", color: "#7C3AED" }
                             : { backgroundColor: "#cbd5e120", color: "#64748b" }}>{i.status}</span>
                      <span className="text-[10px] text-slate-400 ml-auto">{i.date}</span>
                    </div>
                    <h3 className="text-[15px] font-black text-slate-800 mb-1">{i.title}</h3>
                    <p className="text-[12px] text-slate-600 leading-relaxed mb-2">{i.body}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span className="font-bold">{i.author}</span><span>·</span><span>{i.dept}</span>
                      <span className="ml-auto inline-flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {i.comments}</span>
                    </div>
                  </div>
                </div>
              </FormCard>
            ))}
            {filtered.length === 0 && <FormCard><p className="text-center text-[12px] text-slate-400 py-6">No ideas in this topic yet. Be the first to submit one!</p></FormCard>}
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.violet})` }}>
              <Sparkles className="w-5 h-5 mb-2" style={{ color: B.gold }} />
              <p className="text-[14px] font-black mb-1">Innovation Sprint Q2</p>
              <p className="text-[11px] opacity-85 mb-3">Top 5 ideas pitched to the leadership council on May 28. Winners get funding + dedicated build week.</p>
              <button onClick={() => setOpen(true)} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.gold, color: B.dk }}>Submit your idea →</button>
            </div>
            <FormCard title="How Ideas Lab works">
              <ol className="space-y-2 text-[12px] text-slate-700">
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>1.</span>Anyone can submit ideas (open or anonymous).</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>2.</span>Colleagues upvote what resonates.</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>3.</span>Top vote-getters reviewed by the Council.</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>4.</span>Funded ideas get budget, sponsor, and a build week.</li>
              </ol>
            </FormCard>
            <FormCard title="Top contributors this quarter">
              <div className="space-y-2">
                {[{ name: "Priya M", count: 8 }, { name: "Ravi K", count: 6 }, { name: "Aisha P", count: 5 }].map((c, i) => (
                  <div key={c.name} className="flex items-center gap-3 text-[12px]">
                    <span className="w-6 h-6 rounded-full text-white font-bold flex items-center justify-center" style={{ backgroundColor: i === 0 ? B.gold : i === 1 ? "#94a3b8" : "#cd7f32", color: i === 0 ? B.dk : "white" }}>{i + 1}</span>
                    <span className="font-bold text-slate-700 flex-1">{c.name}</span>
                    <span className="text-slate-500">{c.count} ideas</span>
                  </div>
                ))}
              </div>
            </FormCard>
            <Link href="/innovation"><button className="w-full text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50">Visit Innovation Hub →</button></Link>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0" style={{ background: `linear-gradient(135deg, ${B.gold}, #d97706)` }}><Lightbulb className="w-5 h-5" /></div>
              <div className="flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Submit an idea</p>
                <h2 className="text-[18px] font-black text-slate-800">What if we…</h2>
              </div>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700 text-[20px] font-light leading-none">×</button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              <Field label="Title" required><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Short, punchy headline" className={inputCls} /></Field>
              <Field label="Describe your idea" required><textarea value={body} onChange={e => setBody(e.target.value)} rows={5} placeholder="What problem does it solve? Who benefits? What would it take to build?" className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Topic">
                  <select value={newTag} onChange={e => setNewTag(e.target.value)} className={inputCls}>{TAGS.filter(t => t !== "All").map(t => <option key={t}>{t}</option>)}</select>
                </Field>
                <Field label="Visibility">
                  <select value={anonymous ? "anon" : "open"} onChange={e => setAnonymous(e.target.value === "anon")} className={inputCls}>
                    <option value="open">Public (with my name)</option>
                    <option value="anon">Anonymous</option>
                  </select>
                </Field>
              </div>
              <div className="flex gap-3 pt-2">
                <PrimarySubmitBtn><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit idea</span></PrimarySubmitBtn>
                <SecondaryBtn type="button" onClick={() => setOpen(false)}>Cancel</SecondaryBtn>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
