import { useState } from "react";
import { Link } from "wouter";
import { fmtDate } from "@/lib/dateUtils";
import { CheckCircle2, XCircle, Clock, FileText, AlertCircle, User, CheckSquare, BarChart3, TrendingUp, Timer, Users, Wallet, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { getClaims, updateClaimStatus, ReimbursementClaim } from "@/lib/reimbursementStore";
import { getLeaveRequests, acknowledgeLeaveHandover, LeaveRequest } from "@/lib/leaveStore";
import { getApprovalHistory, addApprovalHistory, ApprovalHistoryRecord } from "@/lib/approvalHistoryStore";

const SLA_RULES = [
  { type: "Expense Claim",   slaHours: 48,  priority: "Normal" },
  { type: "Access Request",  slaHours: 4,   priority: "High"   },
  { type: "Purchase Request",slaHours: 72,  priority: "Low"    },
  { type: "Leave — Peer",   slaHours: 24,  priority: "Normal" },
];

const ANALYTICS = [
  { label: "Avg Approval Time", value: "3.8h", color: B.primary },
  { label: "SLA Compliance",    value: "98%",  color: "#059669" },
  { label: "Auto-Approved",     value: "18%",  color: "#7C3AED" },
  { label: "Rejection Rate",    value: "3.2%", color: "#DC2626" },
];

const TYPE_ICON: Record<string, typeof Clock> = {
  "Expense Claim":    Wallet,
  "Access Request":   User,
  "Purchase Request": FileText,
  "Leave — Peer":    Clock,
};

export default function Approvals() {
  const { toast } = useToast();

  // Expense claims pending Arjun's approval (he's the manager for team members)
  const [claims, setClaims] = useState<ReimbursementClaim[]>(() =>
    getClaims().filter(c => c.empId !== "RUD-2024-0847" && c.status === "Pending")
  );
  const [expandedClaim, setExpandedClaim] = useState<string | null>(null);
  const [claimNote, setClaimNote] = useState("");

  // Peer leave requests where Arjun is the handover person (requires acknowledgement).
  // Persisted acks are filtered out so confirmed cover survives reload.
  const [leaveAcks, setLeaveAcks] = useState<LeaveRequest[]>(() =>
    getLeaveRequests().filter(r => r.handover === "Arjun Patra" && r.clientStatus === "pending" && !r.handoverAcked)
  );

  // Approval history — persisted (seed + appended decisions survive reload)
  const [history, setHistory] = useState<ApprovalHistoryRecord[]>(() => getApprovalHistory());

  const refreshClaims = () =>
    setClaims(getClaims().filter(c => c.empId !== "RUD-2024-0847" && c.status === "Pending"));

  const handleClaimAction = (id: string, action: "approve" | "reject") => {
    const claim = claims.find(c => c.id === id);
    updateClaimStatus(id, action === "approve" ? "Approved" : "Rejected", "Arjun Patra", claimNote || undefined);
    // Reflect the decision in Approval History (persisted)
    if (claim) {
      addApprovalHistory({
        id: claim.id,
        type: "Expense Claim",
        title: `${claim.category} — ₹${claim.amount.toLocaleString("en-IN")} · ${claim.description}`,
        requestedBy: claim.empName,
        requestedDate: new Date().toISOString().slice(0, 10),
        status: action === "approve" ? "Approved" : "Rejected",
        note: claimNote || undefined,
      });
      setHistory(getApprovalHistory());
    }
    refreshClaims();
    setExpandedClaim(null);
    setClaimNote("");
    toast({
      title: action === "approve" ? "Expense claim approved" : "Expense claim rejected",
      description: claim ? `${claim.empName} · ${claim.category} · ₹${claim.amount.toLocaleString("en-IN")}` : id,
    });
  };

  const handleLeaveAck = (id: string) => {
    acknowledgeLeaveHandover(id);
    setLeaveAcks(prev => prev.filter(r => r.id !== id));
    toast({ title: "Handover acknowledged", description: "You've confirmed cover for this leave request." });
  };

  const totalPending = claims.length + leaveAcks.length;
  const totalHandled = history.length;
  const totalApproved = history.filter(h => h.status === "Approved").length;
  const totalRejected = history.filter(h => h.status === "Rejected").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Approvals Centre" subtitle="Pending actions · Expense approvals · Peer leave cover · Approval history"
        image={IMGS.approvals} badge={{ label: "Workflow Approvals" }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Pending Action" value={totalPending}    icon={Clock}        color="#D97706" sub="Awaiting your decision" />
          <StatCard label="Approved (All)" value={totalApproved}   icon={CheckCircle2} color="#059669" sub="Historical" />
          <StatCard label="Rejected (All)" value={totalRejected}   icon={XCircle}      color="#DC2626" sub="Historical" />
          <StatCard label="Total Handled"  value={totalHandled + claims.length} icon={CheckSquare} color={B.primary} sub="All time" />
        </div>

        {/* Analytics strip */}
        <div className="grid grid-cols-4 gap-4">
          {ANALYTICS.map(a => (
            <div key={a.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: a.color + "15" }}>
                <BarChart3 className="w-4 h-4" style={{ color: a.color }} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{a.label}</p>
                <p className="text-[20px] font-black" style={{ color: a.color }}>{a.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Pending expense claims */}
            <SectionCard title={`Expense Claims Awaiting Approval (${claims.length})`} icon={Wallet} iconColor="#D97706">
              {claims.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ backgroundColor: "#059669" + "15" }}>
                    <CheckCircle2 className="w-7 h-7" style={{ color: "#059669" }} />
                  </div>
                  <p className="text-[14px] font-black text-slate-700 mb-1">All caught up!</p>
                  <p className="text-[12px] text-slate-400">No pending expense claims from your team.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {claims.map(claim => {
                    const isOpen = expandedClaim === claim.id;
                    return (
                      <div key={claim.id} className="px-5 py-4">
                        <div className="flex gap-4 items-start">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
                            style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                            {claim.empInitials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="text-[13px] font-black text-slate-800">{claim.empName}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "12", color: B.primary }}>{claim.category}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700">₹{claim.amount.toLocaleString("en-IN")}</span>
                            </div>
                            <p className="text-[12px] text-slate-600 truncate">{claim.description}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{claim.merchant} · {fmtDate(claim.submittedDate, "MMM dd, yyyy")} · {claim.receipts} receipt{claim.receipts === 1 ? "" : "s"}</p>
                          </div>
                          <div className="flex gap-2 shrink-0 items-center">
                            <button onClick={() => { setExpandedClaim(isOpen ? null : claim.id); setClaimNote(""); }}
                              className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                              Review {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-4 ml-14 p-4 rounded-xl border border-slate-100 bg-slate-50/60 space-y-3">
                            <div className="grid grid-cols-2 gap-3 text-[12px]">
                              <div><span className="text-slate-400">Project:</span> <span className="font-semibold text-slate-700">{claim.project}</span></div>
                              <div><span className="text-slate-400">Payment:</span> <span className="font-semibold text-slate-700">{claim.payment}</span></div>
                              <div><span className="text-slate-400">Expense date:</span> <span className="font-semibold text-slate-700">{fmtDate(claim.date, "MMM dd, yyyy")}</span></div>
                              <div><span className="text-slate-400">Receipts:</span> <span className="font-semibold text-slate-700">{claim.receipts} file{claim.receipts === 1 ? "" : "s"}</span></div>
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-600 block mb-1.5">Note for employee (optional)</label>
                              <div className="relative">
                                <MessageSquare className="w-3 h-3 absolute left-3 top-3 text-slate-400" />
                                <textarea value={claimNote} onChange={e => setClaimNote(e.target.value)} rows={2}
                                  className="w-full pl-8 pr-3 py-2 text-[12px] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none bg-white"
                                  placeholder="e.g. Approved — aligns with Q2 client travel budget." />
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <button onClick={() => handleClaimAction(claim.id, "reject")}
                                className="flex items-center gap-1.5 text-[11px] font-bold px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50">
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                              <button onClick={() => handleClaimAction(claim.id, "approve")}
                                className="flex items-center gap-1.5 text-[11px] font-bold px-3.5 py-2 rounded-xl text-white"
                                style={{ backgroundColor: "#059669" }}>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Peer leave handover acknowledgements */}
            {leaveAcks.length > 0 && (
              <SectionCard title={`Leave Cover Acknowledgements (${leaveAcks.length})`} icon={Clock} iconColor="#0891B2">
                <div className="divide-y divide-slate-50">
                  {leaveAcks.map(r => (
                    <div key={r.id} className="px-5 py-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
                        style={{ background: `linear-gradient(135deg, #0891B2, #22D3EE)` }}>
                        {r.empInitials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-black text-slate-800">{r.empName} · {r.leaveType} leave</p>
                        <p className="text-[12px] text-slate-500">{fmtDate(r.from, "MMM dd")} – {fmtDate(r.to, "MMM dd, yyyy")} · {r.days} day{r.days === 1 ? "" : "s"}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">{r.reason}</p>
                      </div>
                      <button onClick={() => handleLeaveAck(r.id)}
                        className="shrink-0 flex items-center gap-1.5 text-[11px] font-bold px-3.5 py-2 rounded-xl text-white"
                        style={{ backgroundColor: "#0891B2" }}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Cover
                      </button>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Approval history */}
            <SectionCard title="Approval History" icon={CheckSquare}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      {["Request", "Type", "Submitted By", "Date", "Status"].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {history.map(a => {
                      const Icon = TYPE_ICON[a.type] ?? FileText;
                      return (
                        <tr key={a.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="text-[12px] font-bold text-slate-800 max-w-[220px] truncate">{a.title}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3"><span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "12", color: B.primary }}>{a.type}</span></td>
                          <td className="px-5 py-3 text-[12px] text-slate-600">{a.requestedBy}</td>
                          <td className="px-5 py-3 text-[12px] text-slate-400">{fmtDate(a.requestedDate, "MMM dd")}</td>
                          <td className="px-5 py-3">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: a.status === "Approved" ? "#ECFDF5" : a.status === "Rejected" ? "#FEF2F2" : "#FEF3C7",
                                color: a.status === "Approved" ? "#059669" : a.status === "Rejected" ? "#DC2626" : "#D97706",
                              }}>
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Timer className="w-4 h-4" style={{ color: "#D97706" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>SLA Commitments</span>
              </div>
              <div className="space-y-2.5">
                {SLA_RULES.map(s => (
                  <div key={s.type} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex-1">
                      <p className="text-[12px] font-bold text-slate-700">{s.type}</p>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{ backgroundColor: s.priority === "High" ? "#FEF2F2" : s.priority === "Normal" ? "#EFF6FF" : "#F0FDF4", color: s.priority === "High" ? "#DC2626" : s.priority === "Normal" ? B.primary : "#059669" }}>
                        {s.priority}
                      </span>
                    </div>
                    <span className="text-[13px] font-black" style={{ color: s.slaHours <= 12 ? "#DC2626" : s.slaHours <= 48 ? "#D97706" : "#059669" }}>{s.slaHours}h</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Approval Delegates</span>
              </div>
              <div className="space-y-3">
                {[
                  { name: "Priya Menon",  role: "Delivery Manager", types: ["Expense Claim", "Access Request"] },
                  { name: "Vikram Patel", role: "Product Manager",   types: ["Purchase Request"] },
                ].map(d => (
                  <div key={d.name} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                        {d.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-[12px] font-bold text-slate-800">{d.name}</p>
                        <p className="text-[10px] text-slate-400">{d.role}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {d.types.map(t => (
                        <span key={t} className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "#7C3AED15", color: "#7C3AED" }}>{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Volume Trend</span>
              </div>
              <div className="flex items-end gap-2 h-16">
                {[3, 5, 2, 6, 4, 7, 5, 3, 4, 6, 5, totalPending].map((v, i) => (
                  <div key={i} className="flex-1 rounded-t-md" style={{ height: `${(v / 10) * 55}px`, backgroundColor: i === 11 ? B.gold : B.primary + "40" }} />
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Last 12 weeks. Current week highlighted in gold.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
