import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ClipboardCheck, CheckCircle2, XCircle, Clock, DollarSign, CalendarDays, Briefcase, GraduationCap, Home as HomeIcon, Inbox, ChevronDown, ChevronUp } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { APPROVALS, ApprovalKind, ApprovalRequest, fmtUSD } from "@/lib/clientData";
import { getLeaveRequests, updateClientStatus, LeaveRequest } from "@/lib/leaveStore";
import { getTimesheetEntries, updateTSClientStatus, TIMESHEET_EVENT, TimesheetEntry as TSEntry } from "@/lib/timesheetStore";
import { getClientApprovalDecisions, setClientApprovalDecision } from "@/lib/clientApprovalStore";

const KIND_META: Record<ApprovalKind, { label: string; icon: typeof Clock; color: string }> = {
  timesheet: { label: "Timesheet", icon: Clock,        color: "#0a579f" },
  expense:   { label: "Expense",   icon: DollarSign,   color: "#10b981" },
  leave:     { label: "Leave",     icon: CalendarDays, color: "#f4b740" },
  wfh:       { label: "WFH",       icon: HomeIcon,     color: "#7c3aed" },
  training:  { label: "Training",  icon: GraduationCap,color: "#e11d74" },
};

const EMPTY_STATE: Record<string, { icon: typeof Inbox; color: string; title: string; body: string }> = {
  pending:  { icon: CheckCircle2, color: B.emerald,  title: "Inbox is clear",       body: "No pending requests — your team is all caught up." },
  approved: { icon: CheckCircle2, color: B.primary,  title: "Nothing approved yet", body: "Approved items will appear here once you action requests." },
  rejected: { icon: XCircle,      color: B.coral,    title: "No rejections",        body: "Rejected items will appear here if you decline a request." },
  all:      { icon: Inbox,        color: B.violet,   title: "No requests found",    body: "No activity to show for the selected period." },
};

// Convert a canonical timesheet entry (timesheetStore) into an ApprovalRequest
// so the "Team Requests" tab shows the SAME timesheets as the "Timesheet
// Approvals" tab (single source of truth). BUG-09.
function tsToApproval(t: TSEntry): ApprovalRequest {
  const status: ApprovalRequest["status"] =
    t.clientStatus === "approved" ? "approved" : t.clientStatus === "rejected" ? "rejected" : "pending";
  return {
    id: t.id,
    empId: t.empId,
    empName: t.empName,
    empInitials: t.empInitials,
    kind: "timesheet",
    title: `${t.week} · ${t.totalHours} hrs`,
    detail: `${t.tasks.join(" · ")} — ${t.billableHours} billable of ${t.totalHours} hrs`,
    raisedOn: t.submittedOn,
    priority: "medium",
    status,
  };
}

export default function ClientApprovals() {
  const { toast } = useToast();
  // Non-timesheet requests only — timesheets are derived from the shared
  // timesheetStore so both tabs + KPI stay in sync (BUG-09). Persisted client
  // decisions are applied on init so they survive reload.
  const [items, setItems] = useState<ApprovalRequest[]>(() => {
    const decisions = getClientApprovalDecisions();
    return APPROVALS.filter(a => a.kind !== "timesheet").map(a =>
      decisions[a.id] ? { ...a, status: decisions[a.id] } : a
    );
  });
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [activeTab, setActiveTab] = useState<"approvals" | "leave" | "timesheet">("approvals");

  // Leave requests from leaveStore (2-stage flow)
  const [leaveItems, setLeaveItems] = useState<LeaveRequest[]>(() => getLeaveRequests());
  const [leaveExpanded, setLeaveExpanded] = useState<string | null>(null);
  const [leaveNote, setLeaveNote] = useState("");

  // Timesheet requests from timesheetStore (2-stage flow)
  const [tsItems, setTsItems] = useState<TSEntry[]>(() => getTimesheetEntries());
  const [tsExpanded, setTsExpanded] = useState<string | null>(null);
  const [tsNote, setTsNote] = useState("");
  const pendingTS = tsItems.filter(r => r.clientStatus === "pending");

  const refreshLeave = () => setLeaveItems(getLeaveRequests());
  const pendingLeave = leaveItems.filter(r => r.clientStatus === "pending");

  const refreshTS = () => setTsItems(getTimesheetEntries());

  // Refresh timesheets live while mounted (e.g. HR/admin actions elsewhere).
  useEffect(() => {
    const sync = () => setTsItems(getTimesheetEntries());
    window.addEventListener(TIMESHEET_EVENT, sync);
    return () => window.removeEventListener(TIMESHEET_EVENT, sync);
  }, []);

  const handleTS = (id: string, status: "approved" | "rejected") => {
    updateTSClientStatus(id, status, "Sarah Mitchell", tsNote || undefined);
    refreshTS();
    setTsExpanded(null);
    setTsNote("");
    const req = tsItems.find(r => r.id === id);
    toast({
      title: status === "approved" ? "Timesheet approved · Sent to Rudlyn HR" : "Timesheet rejected",
      description: req
        ? `${req.empName} · ${req.week} · ${req.totalHours}h${status === "approved" ? " — forwarded to Admin HR for final approval" : ""}`
        : id,
    });
  };

  const handleLeave = (id: string, status: "approved" | "rejected") => {
    updateClientStatus(id, status, "Sarah Mitchell", leaveNote || undefined);
    refreshLeave();
    setLeaveExpanded(null);
    setLeaveNote("");
    const req = leaveItems.find(r => r.id === id);
    toast({
      title: status === "approved" ? "Leave approved · Sent to Rudlyn HR" : "Leave rejected",
      description: req
        ? `${req.empName} · ${req.leaveType} · ${req.days} day${req.days === 1 ? "" : "s"}${status === "approved" ? " — request forwarded to HR for final approval" : ""}`
        : id,
    });
  };

  // Timesheets shown in the Team Requests tab are derived from the same
  // shared timesheetStore list that powers the Timesheet Approvals tab & KPI.
  const tsApprovals = tsItems.map(tsToApproval);
  const allRequests = [...items, ...tsApprovals];

  const visible = filter === "all" ? allRequests : allRequests.filter(a => a.status === filter);
  const pending = allRequests.filter(a => a.status === "pending");
  const approved = allRequests.filter(a => a.status === "approved");
  const totalPendingValue = pending.reduce((s, a) => s + (a.amount ?? 0), 0);

  const decide = (id: string, status: "approved" | "rejected") => {
    // Timesheet requests are backed by the shared store — route through the
    // same handler so the Timesheet Approvals tab & KPI update together.
    const tsReq = tsItems.find(t => t.id === id);
    if (tsReq) {
      updateTSClientStatus(id, status, "Sarah Mitchell");
      refreshTS();
      toast({
        title: status === "approved" ? "Timesheet approved · Sent to Rudlyn HR" : "Timesheet rejected",
        description: `${tsReq.empName} · ${tsReq.week} · ${tsReq.totalHours}h`,
      });
      return;
    }
    setClientApprovalDecision(id, status);
    setItems(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    const req = items.find(a => a.id === id);
    toast({
      title: status === "approved" ? "Approved" : "Rejected",
      description: req ? `${req.empName} · ${req.title}` : `Request ${id}`,
    });
  };

  const emptyMeta = EMPTY_STATE[filter];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Approval Inbox" subtitle="Review timesheets, leaves, expenses, training & WFH requests from your Rudlyn team"
        image={IMGS.approvals} badge={{ label: `${pending.length} awaiting you` }} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Pending"        value={String(pending.length)}    icon={Clock}        color="#d97706"   sub="Needs your review" />
          <StatCard label="Approved (MTD)" value={String(approved.length)}   icon={CheckCircle2} color={B.emerald} sub="This month" />
          <StatCard label="Timesheet (Pending)" value={String(pendingTS.length)}    icon={Clock}        color="#0891b2"  sub="Weekly submissions" />
          <StatCard label="Leave (Pending)"    value={String(pendingLeave.length)} icon={CalendarDays} color={B.violet} sub="Awaiting your decision" />
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          {([
            { key: "approvals",  label: "Team Requests",       count: pending.length },
            { key: "timesheet",  label: "Timesheet Approvals", count: pendingTS.length,    highlight: pendingTS.length > 0 },
            { key: "leave",      label: "Leave Approvals",     count: pendingLeave.length, highlight: pendingLeave.length > 0 },
          ] as const).map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold transition-all
                ${activeTab === t.key ? "bg-gradient-to-r text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={activeTab === t.key ? { background: `linear-gradient(135deg, ${B.primary}, #0891b2)` } : {}}>
              {t.label}
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full
                ${activeTab === t.key ? "bg-white/25 text-white" : (t as any).highlight ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Leave Approvals Tab ── */}
        {activeTab === "leave" && (
          <SectionCard title={`Leave Approvals — Horizon Foods Team (${leaveItems.length} total · ${pendingLeave.length} pending)`}
            icon={CalendarDays} iconColor="#d97706">
            {leaveItems.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <CalendarDays className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-[14px] font-bold text-slate-400">No leave requests</p>
              </div>
            ) : (
              <div className="space-y-3 p-4">
                {leaveItems.map(r => {
                  const isExpanded = leaveExpanded === r.id;
                  const isPending = r.clientStatus === "pending";
                  const LEAVE_COLOR: Record<string, string> = { Annual: B.primary, Sick: "#dc2626", Casual: "#d97706", "Comp-Off": "#7c3aed" };
                  const typeColor = LEAVE_COLOR[r.leaveType] ?? B.primary;
                  return (
                    <div key={r.id} className="rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="flex items-start gap-4 p-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[12px] font-bold text-white shrink-0 shadow-sm"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, #0891b2)` }}>
                          {r.empInitials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className="text-[13px] font-bold text-slate-900">{r.empName}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                              style={{ backgroundColor: typeColor + "18", color: typeColor }}>{r.leaveType}</span>
                            <span className="text-[11px] text-slate-500">{r.from} → {r.to}</span>
                            <span className="text-[11px] font-black" style={{ color: B.violet }}>{r.days}d</span>
                          </div>
                          <p className="text-[12px] text-slate-500 truncate">{r.reason}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Handover: {r.handover} · Raised {r.raisedOn}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1
                            ${r.clientStatus === "approved" ? "bg-emerald-100 text-emerald-700"
                            : r.clientStatus === "rejected" ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"}`}>
                            {r.clientStatus === "approved"
                              ? <><CheckCircle2 className="w-2.5 h-2.5" /> Approved → HR</>
                              : r.clientStatus === "rejected"
                              ? <><XCircle className="w-2.5 h-2.5" /> Rejected</>
                              : <><Clock className="w-2.5 h-2.5 animate-pulse" /> Pending</>}
                          </span>
                          <button onClick={() => setLeaveExpanded(isExpanded ? null : r.id)}
                            className="p-1 rounded-lg hover:bg-slate-100 transition-colors">
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-0 border-t border-slate-100">
                          <div className="bg-slate-50 rounded-xl p-3 text-[12px] text-slate-600 mb-3 mt-3">
                            <p><span className="font-bold text-slate-700">Reason:</span> {r.reason}</p>
                            <p className="mt-1"><span className="font-bold text-slate-700">Handover to:</span> {r.handover}</p>
                          </div>

                          {r.clientNote && !isPending && (
                            <div className="text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3">
                              <span className="font-bold">Your note:</span> {r.clientNote}
                            </div>
                          )}

                          {isPending && (
                            <>
                              <textarea
                                value={leaveNote}
                                onChange={e => setLeaveNote(e.target.value)}
                                placeholder="Optional note to Rudlyn HR and employee…"
                                rows={2}
                                className="w-full text-[12px] border border-slate-200 rounded-lg p-2.5 mb-3 resize-none focus:outline-none focus:border-blue-400 bg-white"
                              />
                              <div className="flex items-center gap-2">
                                <button onClick={() => handleLeave(r.id, "approved")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-white shadow-sm hover:opacity-90"
                                  style={{ backgroundColor: B.emerald }}>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve · Forward to HR
                                </button>
                                <button onClick={() => handleLeave(r.id, "rejected")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-50">
                                  <XCircle className="w-3.5 h-3.5" /> Reject
                                </button>
                                <span className="ml-auto text-[10px] text-slate-400">Auto-escalates to Rudlyn DM in 24h</span>
                              </div>
                            </>
                          )}

                          {!isPending && r.clientStatus === "approved" && (
                            <div className="flex items-center gap-2 text-[12px] text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approved by you · Forwarded to Rudlyn HR for Stage 2</span>
                              <span className="text-slate-400">· {r.clientReviewedOn}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        )}

        {/* ── Timesheet Approvals Tab ── */}
        {activeTab === "timesheet" && (
          <SectionCard title={`Timesheet Approvals — Horizon Foods Team (${tsItems.length} total · ${pendingTS.length} pending)`}
            icon={Clock} iconColor="#0891b2">
            {tsItems.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <Clock className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-[14px] font-bold text-slate-400">No timesheet submissions</p>
              </div>
            ) : (
              <div className="space-y-3 p-4">
                {tsItems.map(r => {
                  const isExpanded = tsExpanded === r.id;
                  const isPending  = r.clientStatus === "pending";
                  const utilPct    = Math.round((r.billableHours / r.totalHours) * 100);
                  return (
                    <div key={r.id} className="rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="flex items-start gap-4 p-4">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[12px] font-bold text-white shrink-0 shadow-sm"
                          style={{ background: `linear-gradient(135deg, #0a579f, #0891b2)` }}>
                          {r.empInitials}
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className="text-[13px] font-bold text-slate-900">{r.empName}</span>
                            <span className="text-[9px] font-bold font-mono text-slate-400">{r.empId}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                              style={{ backgroundColor: "#0891b210", color: "#0891b2" }}>
                              {r.totalHours}h total
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                              style={{ backgroundColor: utilPct >= 85 ? "#05966910" : "#d9770610", color: utilPct >= 85 ? "#059669" : "#d97706" }}>
                              {utilPct}% util
                            </span>
                          </div>
                          <p className="text-[12px] text-slate-500">{r.week} · Submitted {r.submittedOn}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {r.tasks.slice(0, 3).map(t => (
                              <span key={t} className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">{t}</span>
                            ))}
                            {r.tasks.length > 3 && <span className="text-[9px] text-slate-400">+{r.tasks.length - 3}</span>}
                          </div>
                        </div>
                        {/* Status badge */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1
                            ${r.clientStatus === "approved" ? "bg-emerald-100 text-emerald-700"
                            : r.clientStatus === "rejected" ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"}`}>
                            {r.clientStatus === "approved"
                              ? <><CheckCircle2 className="w-2.5 h-2.5" /> Approved → HR</>
                              : r.clientStatus === "rejected"
                              ? <><XCircle className="w-2.5 h-2.5" /> Rejected</>
                              : <><Clock className="w-2.5 h-2.5 animate-pulse" /> Pending</>}
                          </span>
                          <button onClick={() => setTsExpanded(isExpanded ? null : r.id)}
                            aria-label={isExpanded ? "Collapse timesheet row" : "Expand timesheet row"}
                            className="p-1 rounded-lg hover:bg-slate-100 transition-colors">
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-0 border-t border-slate-100">
                          <div className="bg-slate-50 rounded-xl p-3 text-[12px] text-slate-600 mb-3 mt-3 grid grid-cols-3 gap-3">
                            <div className="text-center">
                              <p className="text-[16px] font-black" style={{ color: "#0891b2" }}>{r.totalHours}h</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Total</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[16px] font-black text-emerald-600">{r.billableHours}h</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Billable</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[16px] font-black" style={{ color: utilPct >= 85 ? "#059669" : "#d97706" }}>{utilPct}%</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Utilization</p>
                            </div>
                          </div>
                          <div className="mb-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Tasks logged</p>
                            <div className="flex flex-wrap gap-1.5">
                              {r.tasks.map(t => (
                                <span key={t} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">{t}</span>
                              ))}
                            </div>
                          </div>

                          {isPending && (
                            <>
                              <textarea
                                value={tsNote}
                                onChange={e => setTsNote(e.target.value)}
                                placeholder="Optional note to employee…"
                                rows={2}
                                className="w-full text-[12px] border border-slate-200 rounded-lg p-2.5 mb-3 resize-none focus:outline-none focus:border-blue-400 bg-white"
                              />
                              <div className="flex items-center gap-2">
                                <button onClick={() => handleTS(r.id, "approved")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-white shadow-sm hover:opacity-90"
                                  style={{ backgroundColor: "#059669" }}>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve · Forward to HR
                                </button>
                                <button onClick={() => handleTS(r.id, "rejected")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-50">
                                  <XCircle className="w-3.5 h-3.5" /> Reject
                                </button>
                                <span className="ml-auto text-[10px] text-slate-400">Feeds into monthly billing</span>
                              </div>
                            </>
                          )}

                          {!isPending && r.clientStatus === "approved" && (
                            <div className="flex items-center gap-2 text-[12px] text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approved by you · Forwarded to Rudlyn HR for Stage 2</span>
                              <span className="text-slate-400">· {r.clientReviewedOn}</span>
                            </div>
                          )}
                          {r.clientStatus === "rejected" && r.clientNote && (
                            <p className="text-[11px] text-amber-700 bg-amber-50 rounded px-2 py-1 border border-amber-100">
                              Your note: {r.clientNote}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        )}

        {activeTab === "approvals" && <SectionCard title="Approval queue"
          action={
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {(["pending", "approved", "rejected", "all"] as const).map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`px-3 py-1 rounded-md text-[11px] font-bold capitalize transition-all ${filter === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                  {s}
                </button>
              ))}
            </div>
          }>
          <div className="space-y-3">
            {visible.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: emptyMeta.color + "15" }}>
                  <emptyMeta.icon className="w-8 h-8" style={{ color: emptyMeta.color }} />
                </div>
                <div className="text-[15px] font-black text-slate-900 mb-1">{emptyMeta.title}</div>
                <div className="text-[12.5px] text-slate-400 max-w-[260px] leading-relaxed">{emptyMeta.body}</div>
              </div>
            )}
            {visible.map(a => {
              const meta = KIND_META[a.kind];
              return (
                <div key={a.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[12.5px] font-bold text-white shrink-0 shadow-md"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${meta.color})` }}>{a.empInitials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded flex items-center gap-1"
                          style={{ backgroundColor: meta.color + "18", color: meta.color }}>
                          <meta.icon className="w-2.5 h-2.5" /> {meta.label}
                        </span>
                        <span className="text-[13px] font-bold text-slate-900">{a.title}</span>
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: a.priority === "high" ? "#fee2e2" : a.priority === "medium" ? "#fef3c7" : "#dbeafe",
                                   color: a.priority === "high" ? "#b91c1c" : a.priority === "medium" ? "#a16207" : "#1d4ed8" }}>{a.priority}</span>
                      </div>
                      <div className="text-[12px] text-slate-600 mt-1">{a.detail}</div>
                      <div className="flex items-center gap-3 mt-2 text-[10.5px] text-slate-500">
                        <span className="font-semibold text-slate-700">{a.empName}</span>
                        <span>·</span><span className="font-mono">{a.empId}</span>
                        <span>·</span><span>Raised {a.raisedOn}</span>
                        <span>·</span><span className="font-mono text-slate-400">{a.id}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {a.amount && <div className="text-[16px] font-black" style={{ color: B.primary }}>{fmtUSD(a.amount)}</div>}
                      {a.days && <div className="text-[16px] font-black" style={{ color: B.violet }}>{a.days} days</div>}
                    </div>
                  </div>

                  {a.status === "pending" ? (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                      <button onClick={() => decide(a.id, "approved")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-white shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
                        style={{ backgroundColor: B.emerald }}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => decide(a.id, "rejected")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-50 active:scale-[0.98] transition-all">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <span className="ml-auto flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                        Auto-escalates in 24h
                      </span>
                    </div>
                  ) : (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: a.status === "approved" ? B.emerald + "20" : "#fee2e2" }}>
                        {a.status === "approved"
                          ? <CheckCircle2 className="w-3 h-3" style={{ color: B.emerald }} />
                          : <XCircle className="w-3 h-3 text-red-600" />}
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: a.status === "approved" ? B.emerald : "#dc2626" }}>
                        {a.status === "approved" ? "Approved" : "Rejected"} · Decision recorded
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>}
      </div>
    </div>
  );
}
