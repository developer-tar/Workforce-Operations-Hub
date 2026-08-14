import { useEffect, useMemo, useState } from "react";
import { Lightbulb, Plus, ThumbsUp, MessageSquare, Trophy, Filter, Sparkles, Rocket, X } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import {
  type InnoIdea as Idea, type InnoStage as Stage,
  INNO_EVENT, initInnoSeed, getInnoIdeas, addInnoIdea, toggleInnoVote, addInnoComment,
} from "@/lib/miscStores";

const STAGE_COLOR: Record<Stage, string> = { Idea: "#94a3b8", Shortlisted: "#0891B2", "In Build": "#D97706", Launched: "#059669" };
const STAGES: Stage[] = ["Idea","Shortlisted","In Build","Launched"];

const SEED: Idea[] = [
  { id: 1, title: "AI Brief-to-Creative co-pilot", summary: "An LLM-assisted brief writer that auto-generates 3 creative concepts and platform-specific assets for review by creative leads.", author: "Sneha Nair", team: "Creative", stage: "In Build", votes: 142, tags: ["AI","Creative","Productivity"], comments: [{ author: "Priya Sharma", text: "Love this — please include WhatsApp formats too.", date: "2d ago" }] },
  { id: 2, title: "Real-time pacing alerts to WhatsApp", summary: "Push budget burn alerts to campaign owners on WhatsApp the moment a campaign hits 80% spend in any 24h window.", author: "Rohit Kumar", team: "Performance", stage: "Shortlisted", votes: 98, tags: ["Ops","Alerts","Performance"], comments: [] },
  { id: 3, title: "Carbon-aware media buying", summary: "Bias programmatic buys toward lower-CO₂ ad tech vendors and renewable-powered DCs. Report quarterly to ESG.", author: "Anita Reddy", team: "Strategy", stage: "Idea", votes: 64, tags: ["ESG","Programmatic"], comments: [] },
  { id: 4, title: "Unified consent ledger (DPDP-ready)", summary: "Single consent registry across CDP, CRM and ads — auditable, point-in-time queryable, with right-to-be-forgotten automation.", author: "Karthik Iyer", team: "Data", stage: "Launched", votes: 218, tags: ["Privacy","DPDP","Data"], comments: [{ author: "Vivek Rao", text: "Great work — already a differentiator in our HDFC RFP.", date: "1w ago" }] },
  { id: 5, title: "Creator marketplace on Nexus", summary: "Internal marketplace for vetted micro-creators with rate cards, briefs and IFRS-compliant invoicing baked in.", author: "Arjun Patra", team: "Marketing", stage: "Idea", votes: 41, tags: ["Creator","Marketplace"], comments: [] },
];

export default function Innovation() {
  const { toast } = useToast();
  const [items, setItems] = useState<Idea[]>(() => initInnoSeed(SEED));
  useEffect(() => {
    const sync = () => setItems(getInnoIdeas());
    window.addEventListener(INNO_EVENT, sync);
    return () => window.removeEventListener(INNO_EVENT, sync);
  }, []);
  const [stage, setStage] = useState<Stage | "All">("All");
  const [submitOpen, setSubmitOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", summary: "", team: "Marketing", tags: "" });
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [commentDraft, setCommentDraft] = useState<Record<number, string>>({});

  const filtered = useMemo(() => items.filter(i => stage === "All" || i.stage === stage).sort((a,b) => b.votes - a.votes), [items, stage]);
  const top3 = useMemo(() => [...items].sort((a,b) => b.votes - a.votes).slice(0,3), [items]);

  const vote = (id: number) => { toggleInnoVote(id); setItems(getInnoIdeas()); };
  const submitIdea = () => {
    if (!draft.title || !draft.summary) { toast({ title: "Add a title and a short summary" }); return; }
    const id = items.length + 1;
    addInnoIdea({ id, title: draft.title, summary: draft.summary, author: "Arjun Patra", team: draft.team, stage: "Idea", votes: 1, voted: true, tags: draft.tags ? draft.tags.split(",").map(s => s.trim()).filter(Boolean) : [], comments: [] });
    setItems(getInnoIdeas());
    setDraft({ title: "", summary: "", team: "Marketing", tags: "" }); setSubmitOpen(false);
    toast({ title: "Idea submitted", description: "Your idea is in the public board. Voting opens immediately." });
  };
  const submitComment = (id: number) => {
    const t = (commentDraft[id] || "").trim(); if (!t) return;
    addInnoComment(id, { author: "Arjun Patra", text: t, date: "just now" });
    setItems(getInnoIdeas());
    setCommentDraft(d => ({ ...d, [id]: "" }));
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Innovation Hub" subtitle="Submit ideas, vote with your peers, and ship what changes how Rudlyn works"
        image={IMGS.ai} variant="intelligence" badge={{ label: "Quarterly · Innovation Sprint", color: B.gold }}
        actions={<PrimaryBtn icon={Plus} onClick={() => setSubmitOpen(true)}>Submit an Idea</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Open Ideas"     value={items.filter(i => i.stage !== "Launched").length} icon={Lightbulb} color={B.primary} sub="Across the company" />
          <StatCard label="In Build"       value={items.filter(i => i.stage === "In Build").length} icon={Rocket}    color="#D97706"   sub="Funded sprints" />
          <StatCard label="Launched · YTD" value={items.filter(i => i.stage === "Launched").length} icon={Sparkles}  color="#059669"   sub="Shipped to production" />
          <StatCard label="Your Votes"     value={items.filter(i => i.voted).length}                icon={ThumbsUp}  color={B.gold}    sub="This quarter" />
        </div>

        {submitOpen && (
          <FormCard title="Submit a new idea">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Title" required><input className={inputCls} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="One crisp line" /></Field>
              <Field label="Your team">
                <select className={inputCls} value={draft.team} onChange={e => setDraft({ ...draft, team: e.target.value })}>{["Engineering","Creative","Performance","Strategy","Data","Operations","People"].map(t => <option key={t}>{t}</option>)}</select>
              </Field>
              <div className="md:col-span-2">
                <Field label="Summary" required><textarea rows={4} className={inputCls} value={draft.summary} onChange={e => setDraft({ ...draft, summary: e.target.value })} placeholder="What problem does this solve, and what would v1 look like?" /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Tags (comma separated)"><input className={inputCls} value={draft.tags} onChange={e => setDraft({ ...draft, tags: e.target.value })} placeholder="AI, Productivity, Privacy…" /></Field>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50">
              <SecondaryBtn onClick={() => setSubmitOpen(false)}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submitIdea}>Submit idea</PrimarySubmitBtn>
            </div>
          </FormCard>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              {(["All", ...STAGES] as const).map(s => (
                <button key={s} onClick={() => setStage(s as any)} className="text-[11px] font-bold px-3 py-1.5 rounded-full border" style={stage === s ? { background: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#475569" }}>{s}</button>
              ))}
            </div>
            {filtered.map(i => (
              <div key={i.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:border-[#0a579f]/40 transition-colors">
                <div className="flex items-start gap-4">
                  <button onClick={() => vote(i.id)} className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl border-2 transition-all" style={i.voted ? { borderColor: B.primary, background: B.primary + "10", color: B.primary } : { borderColor: "#e2e8f0", color: "#475569" }}>
                    <ThumbsUp className="w-4 h-4" style={i.voted ? { fill: B.primary } : undefined} />
                    <span className="text-[12px] font-black">{i.votes}</span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[14px] font-black text-slate-800">{i.title}</h3>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: STAGE_COLOR[i.stage] + "18", color: STAGE_COLOR[i.stage] }}>{i.stage}</span>
                    </div>
                    <p className="text-[12px] text-slate-500 mt-1">By {i.author} · {i.team}</p>
                    <p className="text-[13px] text-slate-700 leading-relaxed mt-2">{i.summary}</p>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {i.tags.map(t => <span key={t} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">#{t}</span>)}
                    </div>
                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50">
                      <button onClick={() => setOpenComments(o => ({ ...o, [i.id]: !o[i.id] }))} className="text-[11px] font-bold text-slate-500 hover:text-[#0a579f] flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Comments · {i.comments.length}</button>
                    </div>
                    {openComments[i.id] && (
                      <div className="mt-3 space-y-2">
                        {i.comments.map((c, k) => (
                          <div key={k} className="text-[12px] bg-slate-50 rounded-xl p-3"><span className="font-bold text-slate-700">{c.author}</span> <span className="text-slate-400 text-[10px]">· {c.date}</span><p className="text-slate-600 mt-0.5">{c.text}</p></div>
                        ))}
                        <div className="flex gap-2">
                          <input value={commentDraft[i.id] || ""} onChange={e => setCommentDraft(d => ({ ...d, [i.id]: e.target.value }))} placeholder="Add a comment…" className="flex-1 px-3 py-2 text-[12px] border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#0a579f]" />
                          <button onClick={() => submitComment(i.id)} className="text-[11px] font-bold px-3 py-2 rounded-xl text-white" style={{ background: B.primary }}>Post</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-5">
            <FormCard title="Top voted · this quarter">
              <ol className="space-y-2">
                {top3.map((i, k) => (
                  <li key={i.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                    <Trophy className="w-4 h-4 shrink-0" style={{ color: k === 0 ? B.gold : k === 1 ? "#94a3b8" : "#cd7f32" }} />
                    <div className="min-w-0 flex-1"><p className="text-[12px] font-black text-slate-800 truncate">{i.title}</p><p className="text-[10px] text-slate-500">{i.votes} votes · {i.team}</p></div>
                  </li>
                ))}
              </ol>
            </FormCard>
            <FormCard title="How it works">
              <ol className="text-[12px] text-slate-600 space-y-1.5 list-decimal pl-4">
                <li>Submit an idea — short and clear works best</li>
                <li>Peers vote and comment</li>
                <li>Top-voted ideas reviewed monthly by the Innovation Council</li>
                <li>Funded ideas get a 6-week sprint and a launch budget up to ₹15L</li>
              </ol>
            </FormCard>
            <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.violet})` }}>
              <Sparkles className="w-5 h-5 mb-2" style={{ color: B.gold }} />
              <p className="text-[12px] font-bold mb-1">Innovation Sprint · Q2</p>
              <p className="text-[11px] opacity-80 mb-3">Council shortlist on May 28. Launched ideas earn the Innovator badge on your profile.</p>
              <button onClick={() => { try { localStorage.setItem("rudlyn:innovation:notify", "1"); } catch {} ; toast({ title: "Reminder set", description: "We'll notify you 1 day before the council shortlist" }); }} className="text-[11px] font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: B.cyan, color: B.dk }}>Notify me →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
