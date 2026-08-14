import { useState } from "react";
import { Link } from "wouter";
import { MessageSquare, ThumbsUp, Star, Send, Lightbulb, AlertTriangle, Heart, Users, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV } from "@/lib/download";

type Item = { id: number; cat: string; subject: string; body: string; rating: number; anonymous: boolean; status: "Submitted" | "Acknowledged" | "Closed"; date: string; channel: string };

const SEED: Item[] = [
  { id: 1, cat: "Workplace",   subject: "Better cafeteria meal options",   body: "Could we have more vegan & millet options?",                               rating: 4, anonymous: false, status: "Acknowledged", date: "May 09, 2026", channel: "Open" },
  { id: 2, cat: "Manager",     subject: "More 1:1 cadence with my lead",  body: "I would value bi-weekly 1:1s instead of monthly check-ins.",               rating: 3, anonymous: true,  status: "Submitted",    date: "May 11, 2026", channel: "Anonymous" },
  { id: 3, cat: "Tools",       subject: "JIRA license slow approvals",     body: "Took 9 days to get a license. Could ITSM auto-approve recurring tools?", rating: 2, anonymous: false, status: "Closed",       date: "Apr 22, 2026", channel: "Open" },
];

const CATS = [
  { id: "Workplace", icon: Heart,        color: "#DC2626", desc: "Office, cafeteria, facilities, hybrid policy" },
  { id: "Manager",   icon: Users,        color: B.primary, desc: "Manager support, 1:1s, growth conversations" },
  { id: "Tools",     icon: ShieldCheck,  color: "#0891B2", desc: "Software, IT, devices, internal tools" },
  { id: "Wellbeing", icon: Heart,        color: "#7C3AED", desc: "Wellness, EAP, leave, work-life balance" },
  { id: "Idea",      icon: Lightbulb,    color: B.gold,    desc: "Process improvements, new programs" },
  { id: "Concern",   icon: AlertTriangle,color: "#D97706", desc: "Safety, ethics, behaviour, escalation" },
];

export default function Feedback() {
  const { toast } = useToast();
  const [items, setItems] = useState<Item[]>(SEED);
  const [cat, setCat] = useState("Workplace");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [rating, setRating] = useState(4);
  const [anonymous, setAnonymous] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) { toast({ title: "Add a subject and message", description: "Both fields are required to submit." }); return; }
    const next: Item = { id: Date.now(), cat, subject, body, rating, anonymous, status: "Submitted", date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }), channel: anonymous ? "Anonymous" : "Open" };
    setItems(xs => [next, ...xs]);
    setSubject(""); setBody(""); setRating(4); setAnonymous(false);
    toast({ title: "Feedback submitted", description: "People & Culture will respond within 5 working days." });
  };

  const upvote = (id: number) => { setItems(xs => xs.map(i => i.id === id ? { ...i, rating: Math.min(5, i.rating + 1) } : i)); toast({ title: "Upvoted" }); };
  const exportAll = () => { downloadCSV("Rudlyn-MyFeedback.csv", [["Date","Category","Subject","Channel","Status","Rating"], ...items.map(i => [i.date, i.cat, i.subject, i.channel, i.status, i.rating])]); toast({ title: "Exported", description: items.length + " feedback item(s)" }); };

  const stats = [
    { label: "Submitted",    value: items.length,                                       icon: MessageSquare, color: B.primary },
    { label: "Acknowledged", value: items.filter(i => i.status === "Acknowledged").length, icon: CheckCircle2, color: "#059669" },
    { label: "Closed",       value: items.filter(i => i.status === "Closed").length,        icon: ShieldCheck, color: "#7C3AED" },
    { label: "Avg Rating",   value: (items.reduce((a, b) => a + b.rating, 0) / Math.max(items.length, 1)).toFixed(1), icon: Star, color: B.gold },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Feedback & Voice" subtitle="Share ideas, raise concerns, and rate your experience — confidentially or openly." image={IMGS.profile} badge={{ label: "Employee Voice" }} />
      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-4 gap-4">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <FormCard title="Share your feedback">
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Category</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {CATS.map(c => {
                      const active = cat === c.id;
                      return (
                        <button key={c.id} type="button" onClick={() => setCat(c.id)} className="flex items-start gap-2 p-3 rounded-xl border transition-all text-left"
                          style={active ? { borderColor: c.color, backgroundColor: c.color + "10" } : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                          <c.icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: c.color }} />
                          <div>
                            <p className="text-[12px] font-bold text-slate-800">{c.id}</p>
                            <p className="text-[10px] text-slate-500 leading-snug">{c.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Field label="Subject" required><input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Short summary of your feedback…" className={inputCls} /></Field>
                <Field label="Your message" required><textarea value={body} onChange={e => setBody(e.target.value)} rows={5} placeholder="Be specific. Include context, examples, and what you'd like to see change." className={inputCls} /></Field>
                <Field label="How would you rate this experience?">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" onClick={() => setRating(n)} aria-label={`Rate ${n} of 5`}>
                        <Star className="w-7 h-7 transition-all" fill={n <= rating ? B.gold : "none"} style={{ color: n <= rating ? B.gold : "#cbd5e1" }} />
                      </button>
                    ))}
                  </div>
                </Field>
                <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                  <input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} className="mt-0.5" />
                  <div>
                    <p className="text-[12px] font-bold text-slate-800">Submit anonymously</p>
                    <p className="text-[11px] text-slate-500">Identifying details will be stripped before People & Culture sees this. You won't get a personal response.</p>
                  </div>
                </label>
                <div className="flex gap-3">
                  <PrimarySubmitBtn><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit Feedback</span></PrimarySubmitBtn>
                  <SecondaryBtn type="button" onClick={() => { setSubject(""); setBody(""); setRating(4); setAnonymous(false); }}>Clear</SecondaryBtn>
                </div>
              </form>
            </FormCard>

            <FormCard title="My recent feedback">
              {items.length === 0 ? (
                <p className="text-[12px] text-slate-400 text-center py-6">No submissions yet. Use the form above to share your first piece of feedback.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {items.map(i => (
                    <div key={i.id} className="py-3 flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "15", color: B.primary }}>{i.cat}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={i.status === "Closed" ? { backgroundColor: "#05966915", color: "#059669" } : i.status === "Acknowledged" ? { backgroundColor: B.gold + "20", color: "#92400e" } : { backgroundColor: "#0a579f15", color: B.primary }}>{i.status}</span>
                          {i.anonymous && <span className="text-[10px] font-bold text-slate-400">· Anonymous</span>}
                        </div>
                        <p className="text-[13px] font-bold text-slate-800">{i.subject}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{i.body}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{i.date}</p>
                      </div>
                      <button onClick={() => upvote(i.id)} className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 transition-all">
                        <ThumbsUp className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-[10px] font-bold text-slate-600">{i.rating}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 flex justify-end"><SecondaryBtn type="button" onClick={exportAll}>Export my feedback</SecondaryBtn></div>
            </FormCard>
          </div>

          <div className="space-y-5">
            <FormCard title="How feedback flows">
              <ol className="space-y-2 text-[12px] text-slate-700">
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>1.</span>You submit (optionally anonymously).</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>2.</span>People &amp; Culture acknowledges within 24h.</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>3.</span>Routed to relevant owner with SLA.</li>
                <li className="flex gap-2"><span className="font-bold" style={{ color: B.primary }}>4.</span>Resolution shared back; trends published quarterly.</li>
              </ol>
            </FormCard>
            <FormCard title="Need an urgent channel?">
              <div className="space-y-2">
                <Link href="/helpdesk"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 flex items-center justify-between">HR Helpdesk <Clock className="w-3.5 h-3.5 text-slate-400" /></button></Link>
                <Link href="/wellness/eap"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-[#7C3AED] hover:bg-purple-50 flex items-center justify-between">EAP — confidential counselling <Heart className="w-3.5 h-3.5 text-slate-400" /></button></Link>
                <Link href="/policies"><button className="w-full text-left text-[12px] font-bold p-3 rounded-xl border border-slate-200 hover:border-rose-500 hover:bg-rose-50 flex items-center justify-between">POSH / ethics escalation <AlertTriangle className="w-3.5 h-3.5 text-slate-400" /></button></Link>
              </div>
            </FormCard>
          </div>
        </div>
      </div>
    </div>
  );
}
