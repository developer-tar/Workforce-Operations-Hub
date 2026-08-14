import { useState, useEffect } from "react";
import { Link } from "wouter";
import { fmtDate } from "@/lib/dateUtils";
import { useToast } from "@/hooks/use-toast";
import { LifeBuoy, Plus, AlertCircle, CheckCircle2, Clock, MessageSquare, Search, Star, ThumbsUp, BarChart3, Timer, Book, ArrowRight, Users, Laptop, Wallet, HeartPulse, Building2, Package, GraduationCap } from "lucide-react";
import PageBanner, { StatCard, SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { getTickets, TICKET_EVENT } from "@/lib/ticketStore";

const MY_EMP_ID = "RUD-2024-0847";

const CATEGORIES = [
  { icon: Laptop,        label: "IT & Access",       color: B.primary },
  { icon: Wallet,        label: "Payroll & Finance", color: "#059669" },
  { icon: HeartPulse,    label: "HR & Benefits",     color: "#7C3AED" },
  { icon: Building2,     label: "Facilities",        color: "#D97706" },
  { icon: Package,       label: "Procurement",       color: "#0891B2" },
  { icon: GraduationCap, label: "Training",          color: B.gold   },
];

const KB_ARTICLES = [
  { title: "How to reset your VPN credentials",        views: 1240, helpful: 94 },
  { title: "Submitting expense claims step-by-step",   views: 980,  helpful: 92 },
  { title: "Leave policy — FY26 updates",              views: 876,  helpful: 88 },
  { title: "Setting up 2FA on your workstation",       views: 654,  helpful: 97 },
  { title: "How payroll deductions are calculated",    views: 543,  helpful: 85 },
];

const CSAT_DATA = [5, 4, 5, 5, 4, 5, 3, 5, 4, 5, 5, 4];
const CSAT_AVG = (CSAT_DATA.reduce((a, b) => a + b, 0) / CSAT_DATA.length).toFixed(1);

const PRIO_COLOR: Record<string, string> = {
  Critical: "#DC2626", High: "#D97706", Medium: B.primary, Low: "#64748b",
};

const SLA_HRS: Record<string, number> = {
  Critical: 4, High: 8, Medium: 24, Low: 72,
};

export default function Helpdesk() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState(() => getTickets(MY_EMP_ID));
  const [search, setSearch] = useState("");

  const refresh = () => setTickets(getTickets(MY_EMP_ID));

  // Live-react to ticket store changes (new tickets / admin resolutions).
  useEffect(() => {
    window.addEventListener(TICKET_EVENT, refresh);
    return () => window.removeEventListener(TICKET_EVENT, refresh);
  }, []);

  const open   = tickets.filter(t => t.status !== "Resolved" && t.status !== "Closed");
  const closed = tickets.filter(t => t.status === "Resolved" || t.status === "Closed");

  const filtered = search.trim()
    ? tickets.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    : tickets;

  // Category counts from store
  const catCounts: Record<string, number> = {};
  open.forEach(t => { catCounts[t.category] = (catCounts[t.category] ?? 0) + 1; });

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="IT & HR Helpdesk" subtitle="Raise tickets · SLA tracker · Knowledge base · CSAT · Support analytics"
        image={IMGS.helpdesk} badge={{ label: "Employee Support" }}
        actions={<Link href="/helpdesk/new"><PrimaryBtn icon={Plus}>Raise Ticket</PrimaryBtn></Link>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Open Tickets"   value={open.length}           icon={AlertCircle}  color="#D97706" sub="Active cases" />
          <StatCard label="Resolved (YTD)" value={closed.length}         icon={CheckCircle2} color="#059669" sub="This year" />
          <StatCard label="CSAT Score"     value={`${CSAT_AVG}/5.0`}     icon={Star}         color={B.gold}  sub="Avg satisfaction" />
          <StatCard label="Avg Resolution" value="6.2h"                  icon={Clock}        color={B.primary} sub="Mean time to resolve" />
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {CATEGORIES.map(cat => {
            const cnt = catCounts[cat.label] ?? 0;
            return (
              <Link key={cat.label} href={`/helpdesk/new?topic=${encodeURIComponent(cat.label)}`}>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-2" style={{ backgroundColor: cat.color + "15" }}>
                    <cat.icon className="w-5 h-5" style={{ color: cat.color }} />
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 group-hover:text-[#0a579f] transition-colors leading-tight">{cat.label}</p>
                  {cnt > 0 && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full mt-1 inline-block" style={{ backgroundColor: cat.color + "15", color: cat.color }}>{cnt} open</span>}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <SectionCard title="My Support Tickets" icon={LifeBuoy}
              action={
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
                    className="pl-6 pr-2 py-1 text-[11px] border border-slate-200 rounded-lg focus:outline-none w-32" />
                </div>
              }>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      {["ID", "Subject", "Category", "Priority", "Created", "Status", "SLA"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filtered.map(ticket => {
                      const slaHrs = SLA_HRS[ticket.priority] ?? 24;
                      const created = new Date(ticket.createdAt);
                      const elapsed = Math.min(Math.floor((Date.now() - created.getTime()) / 3_600_000), slaHrs);
                      const slaBreached = (ticket.status === "Open" || ticket.status === "In Progress") && elapsed >= slaHrs;
                      return (
                        <tr key={ticket.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 font-mono text-[10px] text-slate-400">{ticket.id.slice(-4)}</td>
                          <td className="px-4 py-3 text-[12px] font-bold text-slate-800 max-w-[200px] truncate">{ticket.title}</td>
                          <td className="px-4 py-3 text-[11px] text-slate-500">{ticket.category}</td>
                          <td className="px-4 py-3">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: PRIO_COLOR[ticket.priority] + "15", color: PRIO_COLOR[ticket.priority] }}>
                              {ticket.priority}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-slate-400">{fmtDate(ticket.createdAt, "MMM dd")}</td>
                          <td className="px-4 py-3">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: ticket.status === "Open" ? "#FEF3C7" : ticket.status === "In Progress" ? "#EFF6FF" : ticket.status === "Resolved" ? "#ECFDF5" : "#F1F5F9",
                                color: ticket.status === "Open" ? "#D97706" : ticket.status === "In Progress" ? B.primary : ticket.status === "Resolved" ? "#059669" : "#64748b",
                              }}>
                              {ticket.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {ticket.status === "Resolved" || ticket.status === "Closed" ? (
                              <span className="text-[10px] text-emerald-600 font-bold">✓ Done</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full" style={{ width: `${Math.min((elapsed / slaHrs) * 100, 100)}%`, backgroundColor: slaBreached ? "#DC2626" : "#D97706" }} />
                                </div>
                                <span className="text-[9px] font-bold" style={{ color: slaBreached ? "#DC2626" : "#D97706" }}>{elapsed}/{slaHrs}h</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {filtered.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-10 text-slate-400 text-[13px]">{search ? "No tickets match your search." : "No tickets raised yet. Great!"}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            <SectionCard title="Knowledge Base — Top Articles" icon={Book} iconColor="#7C3AED">
              <div className="divide-y divide-slate-50">
                {KB_ARTICLES.map((a, i) => (
                  <div key={i} className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50/60 transition-colors">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black text-white shrink-0" style={{ backgroundColor: "#7C3AED80" }}>{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-slate-800 truncate">{a.title}</p>
                      <div className="flex gap-3 mt-0.5 text-[10px] text-slate-400">
                        <span>{a.views.toLocaleString()} views</span>
                        <span className="flex items-center gap-0.5 text-emerald-600 font-semibold"><ThumbsUp className="w-2.5 h-2.5" />{a.helpful}% helpful</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>CSAT Scores</span>
              </div>
              <div className="text-center py-3 mb-4">
                <p className="text-[40px] font-black" style={{ color: B.gold }}>{CSAT_AVG}</p>
                <div className="flex justify-center gap-1 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.round(parseFloat(CSAT_AVG)) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />)}
                </div>
                <p className="text-[11px] text-slate-400">based on {CSAT_DATA.length} ratings</p>
              </div>
              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map(score => {
                  const cnt = CSAT_DATA.filter(s => s === score).length;
                  const pct = Math.round((cnt / CSAT_DATA.length) * 100);
                  return (
                    <div key={score} className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 w-3">{score}</span>
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: score >= 4 ? "#059669" : score === 3 ? "#D97706" : "#DC2626" }} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 w-5">{cnt}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Timer className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Resolution Targets</span>
              </div>
              <div className="space-y-3">
                {[
                  { priority: "Critical", target: "4h",  actual: "3.2h", ok: true },
                  { priority: "High",     target: "8h",  actual: "6.8h", ok: true },
                  { priority: "Medium",   target: "24h", actual: "14.3h", ok: true },
                  { priority: "Low",      target: "72h", actual: "41h",  ok: true },
                ].map(r => (
                  <div key={r.priority} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full w-16 text-center" style={{ backgroundColor: PRIO_COLOR[r.priority] + "15", color: PRIO_COLOR[r.priority] }}>{r.priority}</span>
                    <div className="flex-1 text-[11px]">
                      <span className="text-slate-400">Target: </span><span className="font-bold text-slate-600">{r.target}</span>
                      <span className="text-slate-400"> · Actual: </span><span className="font-bold text-emerald-600">{r.actual}</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-[#0891B2]/20 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <LifeBuoy className="w-4 h-4" style={{ color: "#0891B2" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Your IT Support</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-[13px] font-black shrink-0"
                  style={{ background: "linear-gradient(135deg, #0891B2, #06b6d4)" }}>IT</div>
                <div>
                  <p className="text-[13px] font-black text-slate-900">Rudlyn IT Helpdesk</p>
                  <p className="text-[11px] text-slate-500">IT Support Team · Rudlyn Technology</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-slate-50">
                <div className="flex items-center gap-2 text-[12px] text-slate-500">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" style={{ color: "#0891B2" }} />
                  <span>itsupport@rudlyn.com</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-slate-500">
                  <Timer className="w-3.5 h-3.5 shrink-0" style={{ color: "#0891B2" }} />
                  <span>Ext. 1100 · Mon–Sat, 8 AM – 9 PM IST</span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link href="/helpdesk/new?topic=IT+%26+Access" className="flex-1">
                    <button className="w-full text-[11px] font-bold py-2 rounded-xl text-white" style={{ backgroundColor: "#0891B2" }}>
                      Raise IT Ticket
                    </button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <LifeBuoy className="w-5 h-5 mb-3" style={{ color: B.cyan }} />
                <p className="text-[12px] font-black text-white mb-2">Support Channels</p>
                <div className="space-y-2 text-[11px]">
                  <p className="text-white/60">📞 IT Helpdesk: <span className="text-white font-bold">Ext. 1100</span></p>
                  <p className="text-white/60">💬 Live Chat: <span className="text-white font-bold">8 AM–9 PM IST</span></p>
                  <p className="text-white/60">📧 Email: <span className="text-white font-bold">itsupport@rudlyn.com</span></p>
                  <p className="text-white/60">🕐 Response SLA: <span className="text-white font-bold">≤4h (P1)</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
