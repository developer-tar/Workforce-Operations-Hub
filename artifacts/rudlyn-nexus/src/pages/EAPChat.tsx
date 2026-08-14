import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Send, Shield, MessageSquare, ArrowLeft, Lock, Phone } from "lucide-react";
import DetailScaffold, { FormCard } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";

type Msg = { id: number; from: "me" | "counsellor"; text: string; ts: string };

const now = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

const OPENING: Msg[] = [
  { id: 1, from: "counsellor", text: "Hi, I'm Dr Anita Rao, a licensed clinical psychologist with our EAP partner Manah Wellness. This conversation is fully confidential — nothing is shared with Rudlyn.", ts: now() },
  { id: 2, from: "counsellor", text: "Whenever you're ready, share what's on your mind. We can also schedule a video session if you'd prefer a longer conversation.", ts: now() },
];

const QUICK = [
  "I've been feeling overwhelmed at work",
  "I'd like to schedule a video session",
  "Help with sleep & burnout",
  "Family / personal issue",
];

function counsellorReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("schedule") || t.includes("video") || t.includes("session")) {
    return "Of course. I have openings tomorrow at 10:30 AM and 4:00 PM IST, and Friday at 2:00 PM. Which works best? You'll receive a calendar invite — your manager won't be notified.";
  }
  if (t.includes("overwhelm") || t.includes("burn") || t.includes("stress") || t.includes("anxious")) {
    return "Thank you for sharing that — what you're describing is more common than people realise. Could you tell me a little about what the last week has looked like? I'd like to understand what's contributing the most.";
  }
  if (t.includes("sleep")) {
    return "Sleep difficulties often go hand-in-hand with stress. Before we dig in: how many hours are you typically getting, and is it trouble falling asleep, staying asleep, or waking too early?";
  }
  if (t.includes("family") || t.includes("home") || t.includes("personal")) {
    return "I appreciate you bringing this here — personal matters affect us at work too. Take your time. You can share as much or as little as you'd like.";
  }
  return "I hear you. Could you tell me a bit more about that? I want to make sure I understand the situation before we look at what might help.";
}

export default function EAPChat() {
  const [msgs, setMsgs] = useState<Msg[]>(OPENING);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = (text: string) => {
    const t = text.trim(); if (!t) return;
    const me: Msg = { id: Date.now(), from: "me", text: t, ts: now() };
    setMsgs(m => [...m, me]); setInput(""); setTyping(true);
    setTimeout(() => {
      const reply: Msg = { id: Date.now() + 1, from: "counsellor", text: counsellorReply(t), ts: now() };
      setMsgs(m => [...m, reply]); setTyping(false);
    }, 1100 + Math.min(t.length * 20, 1500));
  };

  return (
    <DetailScaffold title="Confidential Live Chat" subtitle="With a licensed counsellor from Manah Wellness · Rudlyn EAP Partner"
      image={IMGS.helpdesk} badge={{ label: "EAP — Confidential" }} backHref="/wellness/eap" backLabel="Back to EAP">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col" style={{ height: "70vh", minHeight: 520 }}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-[12px]" style={{ background: `linear-gradient(135deg, #7c3aed, ${B.primary})` }}>AR</div>
                <div>
                  <p className="text-[13px] font-black text-slate-800">Dr Anita Rao</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online · Clinical Psychologist</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: "#7c3aed14", color: "#7c3aed" }}><Lock className="w-3 h-3" /> End-to-end private</span>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {msgs.map(m => (
                <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[78%]">
                    <div className="px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed shadow-sm"
                         style={m.from === "me" ? { background: B.primary, color: "#fff", borderBottomRightRadius: 4 } : { background: "#f1f5f9", color: "#0f172a", borderBottomLeftRadius: 4 }}>
                      {m.text}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1" style={{ textAlign: m.from === "me" ? "right" : "left" }}>{m.ts}</p>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl px-3 py-2 flex gap-1">
                    {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {msgs.length <= 2 && (
              <div className="px-5 pt-1 pb-2 flex flex-wrap gap-2">
                {QUICK.map(q => (
                  <button key={q} onClick={() => send(q)} className="text-[11px] font-semibold px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:border-[#7c3aed]/40 hover:text-[#7c3aed] hover:bg-[#7c3aed]/5 transition-all">
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div className="p-3 border-t border-slate-100">
              <div className="relative bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-[#7c3aed] focus-within:ring-2 focus-within:ring-[#7c3aed]/10 transition-all">
                <textarea value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  placeholder="Type your message — confidential and private…" rows={2}
                  className="w-full px-4 py-3 pr-14 text-[13px] bg-transparent focus:outline-none resize-none text-slate-700 placeholder-slate-400" />
                <button onClick={() => send(input)} disabled={!input.trim()} className="absolute right-2.5 bottom-2.5 w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md disabled:opacity-50"
                  style={{ background: `linear-gradient(135deg, #7c3aed, ${B.primary})` }}>
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 text-center">Sessions are encrypted. Counsellor name and time are visible only to you.</p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <FormCard title="Confidentiality">
            <p className="text-[12px] text-slate-600">Manah Wellness is an independent EAP partner. <span className="font-bold">No transcript, identifier, or flag is ever shared with Rudlyn HR or your manager.</span> Aggregate, anonymised utilisation is the only thing reported.</p>
          </FormCard>
          <FormCard title="In a crisis?">
            <a href="tel:18002099966" className="flex items-center gap-3 p-2 rounded-lg bg-rose-50 hover:bg-rose-100 transition-colors">
              <Phone className="w-4 h-4 text-rose-600" />
              <div><p className="text-[12px] font-bold text-rose-700">iCall · 1800-209-9966</p><p className="text-[10px] text-rose-500">24×7 mental health helpline (India)</p></div>
            </a>
          </FormCard>
          <Link href="/wellness/eap"><div className="flex items-center gap-2 text-[12px] font-bold text-slate-500 hover:text-[#0a579f] cursor-pointer"><ArrowLeft className="w-3.5 h-3.5" /> All EAP services</div></Link>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, #7c3aed)` }}>
            <Shield className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">8 free sessions / year</p>
            <p className="text-[11px] opacity-80 flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> Chat, voice, and video — fully covered for you and your immediate family.</p>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
