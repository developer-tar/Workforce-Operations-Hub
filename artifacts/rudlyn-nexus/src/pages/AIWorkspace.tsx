import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import {
  BrainCircuit, Sparkles, Send, Zap, ListTodo, Activity,
  MessageSquare, ChevronRight, Star, Shield, BarChart3,
  FileText, Image, Code, Mic, Paperclip, Clock, TrendingUp,
  Users, BookOpen, Loader2, Plus, Trash2,
} from "lucide-react";
import { LOCAL_ACTIVITIES, LOCAL_SUMMARY } from "@/lib/localData";
import PageBanner, { IMGS, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const PROMPTS = [
  "Summarize my pending approvals",
  "What compliance training is due?",
  "Show my utilization this month",
  "Draft a leave request for next week",
  "Analyse delivery risks in my portfolio",
  "Generate my weekly status report",
];

const TEMPLATES = [
  { icon: "📄", title: "Weekly Status Report", desc: "Auto-generate from timesheets & tasks", color: B.primary },
  { icon: "✈️", title: "Leave Request Draft", desc: "Professional leave application email", color: "#059669" },
  { icon: "📊", title: "Project Health Summary", desc: "RAG status with risk narrative", color: "#7C3AED" },
  { icon: "🎯", title: "Goal Setting Framework", desc: "SMART goals from JD + targets", color: "#D97706" },
  { icon: "💡", title: "Innovation Proposal", desc: "Structured idea submission template", color: "#0891B2" },
  { icon: "🤝", title: "Peer Recognition Note", desc: "Impactful recognition message", color: B.gold },
];

type Msg = {
  id: number;
  role: "user" | "ai";
  content: string;
  streaming?: boolean;
  cards?: { label: string; color: string; href?: string }[];
  actions?: string[];
};

const WELCOME: Msg = {
  id: 0, role: "ai",
  content: "Good morning, Arjun. I'm **Nexus AI** — your enterprise copilot, powered by GPT-5.4.\n\nI have access to your enterprise context: projects, timesheets, compliance, HR records, and more. Ask me anything or pick a quick prompt below.",
  cards: [
    { label: "View Approvals", color: "#D97706", href: "/approvals" },
    { label: "Start Training",  color: "#DC2626", href: "/courses"   },
    { label: "My Projects",     color: B.primary, href: "/projects"  },
  ],
};

function renderContent(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1
      ? <strong key={i}>{part}</strong>
      : part.split("\n").map((line, j, arr) => (
          <span key={`${i}-${j}`}>{line}{j < arr.length - 1 && <br />}</span>
        ))
  );
}

export default function AIWorkspace() {
  const activities = LOCAL_ACTIVITIES;
  const summary = LOCAL_SUMMARY;
  const { toast } = useToast();

  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [attached, setAttached] = useState<File[]>([]);
  const [listening, setListening] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getOrCreateConversation = useCallback(async (firstMessage: string): Promise<number> => {
    if (conversationId) return conversationId;
    const res = await fetch(`${BASE}/api/openai/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: firstMessage.slice(0, 60) }),
    });
    if (!res.ok) throw new Error("Failed to create conversation");
    const data = await res.json() as { id: number };
    setConversationId(data.id);
    return data.id;
  }, [conversationId]);

  const sendText = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMsgId = Date.now();
    const aiMsgId = userMsgId + 1;

    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: "user", content: text },
      { id: aiMsgId, role: "ai", content: "", streaming: true },
    ]);
    setInput("");
    setIsStreaming(true);

    try {
      const convId = await getOrCreateConversation(text);

      abortRef.current = new AbortController();
      const res = await fetch(`${BASE}/api/openai/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const payload = JSON.parse(line.slice(6)) as { content?: string; done?: boolean; error?: string };
            if (payload.error) throw new Error(payload.error);
            if (payload.done) break;
            if (payload.content) {
              setMessages(prev => prev.map(m =>
                m.id === aiMsgId
                  ? { ...m, content: m.content + payload.content }
                  : m
              ));
            }
          } catch {
            // skip malformed SSE lines
          }
        }
      }

      setMessages(prev => prev.map(m =>
        m.id === aiMsgId ? { ...m, streaming: false } : m
      ));
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      console.error("AI stream error:", err);
      setMessages(prev => prev.map(m =>
        m.id === aiMsgId
          ? { ...m, content: "I'm sorry — something went wrong. Please try again.", streaming: false }
          : m
      ));
      toast({ title: "AI error", description: "Could not reach the AI. Please try again.", variant: "destructive" });
    } finally {
      setIsStreaming(false);
    }
  }, [isStreaming, getOrCreateConversation, toast]);

  const send = () => sendText(input);

  const runPrompt = (text: string) => {
    setActiveTab("chat");
    sendText(text);
  };

  const clearChat = () => {
    if (isStreaming) { abortRef.current?.abort(); }
    setMessages([WELCOME]);
    setConversationId(null);
    setIsStreaming(false);
    setInput("");
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%", display: "flex", flexDirection: "column" }}>
      <PageBanner
        title="Nexus AI Workspace"
        subtitle="Enterprise context-aware copilot · Drafts · Analysis · Insights · Templates"
        image={IMGS.ai}
        badge={{ label: "AI Active", color: B.cyan }}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/10 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" style={{ color: B.cyan }} />
              <span className="text-[11px] font-bold" style={{ color: B.cyan }}>NEXUS AI — GPT-5.4 Enterprise</span>
            </div>
            {isStreaming && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-green-400/40 bg-green-400/10">
                <Loader2 className="w-3 h-3 text-green-400 animate-spin" />
                <span className="text-[10px] font-bold text-green-400">Generating…</span>
              </div>
            )}
          </div>
        }
      />

      {/* Tabs */}
      <div className="px-8 pt-5 flex items-center gap-1 border-b border-slate-200" style={{ backgroundColor: B.bg }}>
        {[
          { id: "chat",      label: "AI Chat",   icon: MessageSquare },
          { id: "templates", label: "Templates", icon: FileText      },
          { id: "insights",  label: "Insights",  icon: TrendingUp    },
          { id: "history",   label: "History",   icon: Clock         },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold rounded-t-xl transition-all ${activeTab === tab.id ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            style={activeTab === tab.id ? { backgroundColor: B.primary } : {}}>
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-8 py-5 flex gap-6 overflow-hidden" style={{ maxHeight: "calc(100vh - 230px)" }}>
        {activeTab === "chat" && (
          <>
            {/* Chat panel */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
              {/* Chat header */}
              <div className="px-5 py-3 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4" style={{ color: B.primary }} />
                  <span className="text-[13px] font-bold" style={{ color: B.primary }}>
                    {conversationId ? `Conversation #${conversationId}` : "New Conversation"}
                  </span>
                  {isStreaming && <Loader2 className="w-3.5 h-3.5 text-green-500 animate-spin" />}
                </div>
                <button onClick={clearChat}
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-500 transition-colors px-2 py-1 rounded-lg hover:bg-rose-50">
                  <Plus className="w-3.5 h-3.5" />
                  New Chat
                </button>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm"
                      style={{ background: msg.role === "ai"
                        ? `linear-gradient(135deg, ${B.primary}, ${B.cyan})`
                        : `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
                      {msg.role === "ai" ? <BrainCircuit className="w-4 h-4" /> : <span className="text-[11px] font-black">AP</span>}
                    </div>
                    <div className={`max-w-[78%] flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                      <div className="p-4 rounded-2xl text-[13px] leading-relaxed"
                        style={msg.role === "ai"
                          ? { backgroundColor: "#F8FAFC", border: "1px solid #E2E8F0", color: "#334155" }
                          : { background: `linear-gradient(135deg, ${B.primary}, ${B.md})`, color: "white" }}>
                        {msg.streaming && !msg.content
                          ? (
                            <span className="flex items-center gap-2 text-slate-400">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Thinking…
                            </span>
                          )
                          : renderContent(msg.content)
                        }
                        {msg.streaming && msg.content && (
                          <span className="inline-block w-1.5 h-4 ml-0.5 rounded-sm animate-pulse" style={{ backgroundColor: B.cyan }} />
                        )}
                      </div>
                      {msg.actions && (
                        <div className="flex gap-2 flex-wrap">
                          {msg.actions.map((a: string) => (
                            <button key={a} onClick={() => sendText(a)} disabled={isStreaming}
                              className="text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-50"
                              style={{ color: B.primary, borderColor: B.primary + "40", backgroundColor: B.primary + "08" }}>
                              {a}
                            </button>
                          ))}
                        </div>
                      )}
                      {msg.cards && (
                        <div className="flex gap-2 flex-wrap">
                          {msg.cards.map((c: { label: string; color: string; href?: string }) => c.href ? (
                            <Link key={c.label} href={c.href}
                              className="text-[11px] font-bold px-3 py-1.5 rounded-xl text-white shadow-sm hover:opacity-90 transition-opacity"
                              style={{ backgroundColor: c.color }}>
                              {c.label}
                            </Link>
                          ) : (
                            <span key={c.label} className="text-[11px] font-bold px-3 py-1.5 rounded-xl text-white shadow-sm"
                              style={{ backgroundColor: c.color }}>
                              {c.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick prompt chips */}
              <div className="px-4 py-2 border-t border-slate-50 flex gap-2 overflow-x-auto">
                {PROMPTS.map(p => (
                  <button key={p} onClick={() => !isStreaming && setInput(p)}
                    className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-full border border-slate-200 text-slate-500 hover:text-[#0a579f] hover:border-[#0a579f]/30 hover:bg-blue-50 transition-all whitespace-nowrap disabled:opacity-40"
                    disabled={isStreaming}>
                    {p}
                  </button>
                ))}
              </div>

              {/* Input box */}
              <div className="p-4 border-t border-slate-100">
                <div className="relative bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-[#0a579f] focus-within:ring-2 focus-within:ring-[#0a579f]/10 transition-all">
                  <textarea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && !isStreaming && (e.preventDefault(), send())}
                    placeholder="Ask Nexus AI anything about your work, projects, compliance, payroll…"
                    className="w-full pl-4 pr-4 pt-3 pb-10 text-[13px] bg-transparent focus:outline-none resize-none text-slate-700 placeholder-slate-400"
                    rows={2}
                    disabled={isStreaming}
                  />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <input ref={fileRef} type="file" multiple className="hidden"
                      onChange={e => {
                        const fs = e.target.files;
                        if (fs?.length) {
                          setAttached(a => [...a, ...Array.from(fs)].slice(0, 5));
                          toast({ title: `${fs.length} file${fs.length === 1 ? "" : "s"} attached` });
                        }
                        e.target.value = "";
                      }} />
                    <input ref={imageRef} type="file" accept="image/*" multiple className="hidden"
                      onChange={e => {
                        const fs = e.target.files;
                        if (fs?.length) {
                          setAttached(a => [...a, ...Array.from(fs)].slice(0, 5));
                          toast({ title: `${fs.length} image${fs.length === 1 ? "" : "s"} attached` });
                        }
                        e.target.value = "";
                      }} />
                    <button type="button" onClick={() => fileRef.current?.click()} className="text-slate-300 hover:text-slate-500 transition-colors"><Paperclip className="w-4 h-4" /></button>
                    <button type="button" onClick={() => imageRef.current?.click()} className="text-slate-300 hover:text-slate-500 transition-colors"><Image className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setInput(s => s + "\n```\n\n```\n")} className="text-slate-300 hover:text-slate-500 transition-colors"><Code className="w-4 h-4" /></button>
                    <button type="button"
                      onClick={() => { setListening(l => !l); toast({ title: listening ? "Voice off" : "Listening…", description: listening ? "Voice input stopped" : "Speak now" }); }}
                      className="transition-colors" style={listening ? { color: "#dc2626" } : { color: "#cbd5e1" }}>
                      <Mic className="w-4 h-4" />
                    </button>
                    {attached.length > 0 && <span className="text-[10px] font-bold text-slate-500">{attached.length} file{attached.length === 1 ? "" : "s"}</span>}
                  </div>
                  <button
                    onClick={isStreaming ? () => abortRef.current?.abort() : send}
                    className="absolute right-3 bottom-3 w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md transition-all"
                    style={{ background: isStreaming ? "linear-gradient(135deg,#dc2626,#b91c1c)" : `linear-gradient(135deg, ${B.primary}, ${B.md})` }}
                    title={isStreaming ? "Stop generation" : "Send message"}>
                    {isStreaming ? <span className="text-[10px] font-black">■</span> : <Send className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 text-center">
                  Nexus AI is powered by GPT-5.4 via Replit AI Integrations. Enterprise data processed securely.
                </p>
              </div>
            </div>

            {/* Right sidebar */}
            <div className="w-80 flex flex-col gap-4 overflow-y-auto">
              {/* Daily brief */}
              <div className="rounded-2xl p-5 text-white relative overflow-hidden shadow-lg" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
                <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full border-[16px] border-white/5" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-3">
                    <ListTodo className="w-4 h-4" style={{ color: B.cyan }} />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-white/50">AI Daily Brief</span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="bg-rose-500/20 border border-rose-300/20 rounded-xl p-3">
                      <p className="text-[10px] font-bold text-rose-300 mb-1">🔴 High Priority</p>
                      <p className="text-[11px] text-white/70">Data Privacy Cert expires in 2 days. Block 2h to complete.</p>
                    </div>
                    <div className="bg-amber-500/20 border border-amber-300/20 rounded-xl p-3">
                      <p className="text-[10px] font-bold text-amber-300 mb-1">⚠️ Delivery Risk</p>
                      <p className="text-[11px] text-white/70">DDPD velocity at 62%. 3 escalations open.</p>
                    </div>
                    <div className="bg-white/10 border border-white/10 rounded-xl p-3">
                      <p className="text-[10px] font-bold text-white/50 mb-1">📊 Utilization</p>
                      <p className="text-[20px] font-black" style={{ color: B.cyan }}>{summary?.utilizationPercent ?? 87}%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI capabilities */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4" style={{ color: B.gold }} />
                  <span className="text-[13px] font-bold" style={{ color: B.primary }}>Ask Nexus AI</span>
                </div>
                <div className="space-y-2">
                  {[
                    { icon: MessageSquare, label: "Summarise & Draft",   sub: "Emails, requests, reports",      prompt: "Draft a professional weekly status report for my work this week" },
                    { icon: BarChart3,     label: "Analyse Data",        sub: "Utilization, projects, goals",   prompt: "Analyse my project delivery risks for Project Nexus Alpha" },
                    { icon: Shield,        label: "Compliance Alerts",   sub: "Training, certifications",       prompt: "What compliance training is due this month?" },
                    { icon: Star,          label: "Recommend Learning",  sub: "Curated based on your role",     prompt: "Recommend a learning path for a Sr. Marketing Manager in MarTech" },
                    { icon: Users,         label: "Team Insights",       sub: "Skill gaps, workload, risks",    prompt: "Give me insights on team performance and skill gaps" },
                    { icon: Code,          label: "Campaign Review Help", sub: "Creative QA, brief feedback",    prompt: "Help me review a campaign brief and creative assets — give QA feedback and suggested improvements" },
                  ].map(c => (
                    <button key={c.label} onClick={() => runPrompt(c.prompt)} disabled={isStreaming}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group text-left disabled:opacity-40">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                        <c.icon className="w-4 h-4" style={{ color: B.primary }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-bold text-slate-800">{c.label}</p>
                        <p className="text-[10px] text-slate-400">{c.sub}</p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0a579f] transition-colors" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Context feed */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4" style={{ color: B.primary }} />
                  <span className="text-[13px] font-bold" style={{ color: B.primary }}>Context Monitored</span>
                </div>
                <div className="space-y-2.5">
                  {(activities ?? []).slice(0, 5).map(act => (
                    <div key={act.id} className="border-l-2 pl-3 py-0.5" style={{ borderColor: B.cyan }}>
                      <p className="text-[12px] font-semibold text-slate-700 truncate">{act.description}</p>
                      <p className="text-[10px] text-slate-400">{act.actor} · {act.timestamp}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "templates" && (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TEMPLATES.map(t => (
                <div key={t.title} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-xl hover:-translate-y-1 transition-all group">
                  <div className="text-[32px] mb-3">{t.icon}</div>
                  <h3 className="text-[14px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors mb-1">{t.title}</h3>
                  <p className="text-[12px] text-slate-400 mb-4">{t.desc}</p>
                  <button
                    onClick={() => runPrompt(`Use template: ${t.title} — ${t.desc}. Generate a complete, professional output.`)}
                    disabled={isStreaming}
                    className="w-full text-[12px] font-bold py-2 rounded-xl text-white transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ backgroundColor: t.color }}>
                    Use Template →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "insights" && (
          <div className="flex-1 overflow-y-auto space-y-5">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "AI Queries This Month", value: conversationId ? "1+" : "0",  icon: MessageSquare, color: B.primary },
                { label: "Reports Generated",     value: "12",                          icon: FileText,      color: "#7C3AED" },
                { label: "Time Saved (hrs)",       value: "8.5",                        icon: Clock,         color: "#059669" },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: s.color + "15" }}>
                    <s.icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                    <p className="text-[24px] font-black" style={{ color: s.color }}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[14px] font-bold" style={{ color: B.primary }}>AI-Generated Insights for Today</p>
                <button onClick={() => runPrompt("Give me 5 key AI-powered insights about my work, projects, compliance, and performance today")}
                  disabled={isStreaming}
                  className="text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all hover:opacity-80 text-white disabled:opacity-40"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.md})` }}>
                  Refresh with AI →
                </button>
              </div>
              <div className="space-y-3">
                {[
                  "Project Nexus Alpha budget utilisation is at 78% with 4 sprints remaining — burn rate is 6% above baseline.",
                  "Your Sprint 13 sign-off is pending. Third-party API delay of ~8 days may impact the delivery timeline.",
                  "You have 3 mandatory compliance training items due this month. 1 expires in 6 days.",
                  "Based on your Q2 performance, you're on track for a 4.4 rating — top quartile this cycle.",
                  "Your Google Analytics 4 certification expires in 74 days. Renewal course is available on Skillshop.",
                ].map((insight, i) => (
                  <div key={i} className="flex gap-3 items-start p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => runPrompt(`Tell me more about this insight: ${insight}`)}>
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0" style={{ backgroundColor: B.primary }}>{i + 1}</div>
                    <p className="text-[13px] text-slate-700 leading-snug">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="flex-1 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {conversationId && (
                <div className="flex items-center gap-4 px-5 py-4 border-b border-slate-50 bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group"
                  onClick={() => setActiveTab("chat")}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: B.primary + "12" }}>
                    <MessageSquare className="w-5 h-5" style={{ color: B.primary }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">Current session</p>
                    <p className="text-[11px] text-slate-400">Conversation #{conversationId} · Active now</p>
                  </div>
                  <span className="text-[11px] font-bold" style={{ color: B.primary }}>Open →</span>
                </div>
              )}
              {[
                { title: "Q2 Delivery Risk Analysis", time: "Yesterday",  icon: BarChart3 },
                { title: "Leave request — May 14–16",  time: "2 days ago", icon: FileText   },
                { title: "Sprint 12 status report",    time: "May 9",      icon: FileText   },
                { title: "AWS cert renewal guide",     time: "May 7",      icon: BookOpen   },
              ].map((h, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                  onClick={() => { setInput(h.title); setActiveTab("chat"); }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: B.primary + "12" }}>
                    <h.icon className="w-5 h-5" style={{ color: B.primary }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{h.title}</p>
                    <p className="text-[11px] text-slate-400">{h.time}</p>
                  </div>
                  <button
                    onClick={() => { setInput(h.title); setActiveTab("chat"); }}
                    className="text-[11px] font-bold hover:underline" style={{ color: B.primary }}>
                    Reopen →
                  </button>
                </div>
              ))}
              {!conversationId && (
                <div className="px-5 py-8 text-center text-slate-400 text-[13px]">
                  <Trash2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No live session yet. Start a conversation in AI Chat.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
