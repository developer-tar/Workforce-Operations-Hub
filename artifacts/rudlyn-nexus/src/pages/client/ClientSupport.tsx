import { useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { LifeBuoy, Mail, Phone, MessageCircle, Send, Clock, CheckCircle2, Sparkles } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { SUBSCRIPTION } from "@/lib/clientData";

const TICKETS = [
  { id: "TKT-2026-0142", subject: "Need additional MarTech engineer for Q2 launch", status: "in-progress", raised: "2026-05-10", priority: "high" },
  { id: "TKT-2026-0136", subject: "Quarterly business review scheduling", status: "resolved", raised: "2026-05-04", priority: "medium" },
  { id: "TKT-2026-0128", subject: "Invoice format change request", status: "resolved", raised: "2026-04-28", priority: "low" },
];

export default function ClientSupport() {
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState("medium");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) { toast({ title: "Please complete the form" }); return; }
    const id = `TKT-2026-${String(143 + Math.floor(Math.random() * 99)).padStart(4, "0")}`;
    toast({ title: "Ticket raised", description: `${id} · Your PSM will respond within 4 business hours` });
    setSubject(""); setBody(""); setPriority("medium");
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Partner Success & Support" subtitle="White-glove support · Dedicated PSM · 4hr SLA · 24×7 critical escalation"
        image={IMGS.helpdesk} badge={{ label: "Premium support" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="SLA"           value="4 hours" icon={Clock}        color={B.primary} sub="First response" />
          <StatCard label="Resolution"    value="< 24 hr" icon={CheckCircle2} color={B.emerald} sub="Avg this quarter" />
          <StatCard label="PSM Coverage"   value="08–22h"  icon={LifeBuoy}     color={B.gold}    sub="IST · 365 days" />
          <StatCard label="CSAT"          value="4.9/5"   icon={Sparkles}     color={B.magenta} sub="Last 90 days" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* PSM card */}
          <div className="lg:col-span-1">
          <SectionCard title="Your Partner Success Manager">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-[20px] font-bold text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>IV</div>
                <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="text-[16px] font-black text-slate-900 mt-3">{SUBSCRIPTION.csm.name}</div>
              <div className="text-[11.5px] text-slate-500">{SUBSCRIPTION.csm.role}</div>
              <div className="mt-4 space-y-2 text-left">
                <a href={`mailto:${SUBSCRIPTION.csm.email}`} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
                  <Mail className="w-3.5 h-3.5" style={{ color: B.primary }} />
                  <span className="text-[11.5px] text-slate-700">{SUBSCRIPTION.csm.email}</span>
                </a>
                <a href={`tel:${SUBSCRIPTION.csm.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
                  <Phone className="w-3.5 h-3.5" style={{ color: B.emerald }} />
                  <span className="text-[11.5px] text-slate-700 font-mono">{SUBSCRIPTION.csm.phone}</span>
                </a>
                <a href={`mailto:emergency@rudlyn.com`} className="flex items-center gap-3 p-2.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors">
                  <MessageCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span className="text-[11.5px] text-rose-700 font-bold">24×7 critical escalation</span>
                </a>
              </div>
            </div>
          </SectionCard>
          </div>

          {/* Raise ticket */}
          <div className="lg:col-span-2">
          <SectionCard title="Raise a support request">
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Subject</label>
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="What do you need help with?"
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Priority</label>
                <div className="flex gap-2">
                  {["low", "medium", "high", "critical"].map(p => (
                    <button key={p} type="button" onClick={() => setPriority(p)}
                      className={`flex-1 px-3 py-2 rounded-lg text-[11.5px] font-bold capitalize transition-all ${priority === p ? "text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                      style={priority === p ? { backgroundColor: p === "critical" ? "#dc2626" : p === "high" ? "#d97706" : p === "medium" ? B.primary : "#64748b" } : {}}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Describe your request</label>
                <textarea value={body} onChange={e => setBody(e.target.value)} rows={5} placeholder="Provide context, business impact, timelines…"
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400 resize-none" />
              </div>
              <button type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12.5px] font-bold text-white shadow-md hover:opacity-90 transition-opacity"
                style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                <Send className="w-3.5 h-3.5" /> Submit ticket
              </button>
            </form>
          </SectionCard>
          </div>
        </div>

        <SectionCard title="Recent tickets">
          <div className="space-y-2.5">
            {TICKETS.map(t => (
              <div key={t.id} className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200">
                <div className="text-[11px] font-mono text-slate-400 shrink-0">{t.id}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-bold text-slate-900 truncate">{t.subject}</div>
                  <div className="text-[10.5px] text-slate-500">Raised {t.raised}</div>
                </div>
                <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: t.priority === "high" ? "#fee2e2" : t.priority === "medium" ? "#fef3c7" : "#dbeafe",
                           color: t.priority === "high" ? "#b91c1c" : t.priority === "medium" ? "#a16207" : "#1d4ed8" }}>{t.priority}</span>
                <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: t.status === "resolved" ? "#d1fae5" : "#fef3c7",
                           color: t.status === "resolved" ? "#065f46" : "#92400e" }}>{t.status}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
