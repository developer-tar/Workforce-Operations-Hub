import { useState, useEffect } from "react";
import { Calendar, CheckCircle2, XCircle, Clock, Users, Building2, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA, ROSE } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import {
  getLeaveRequests, updateHRStatus, leaveStageLabel, leaveStageColor,
  LeaveRequest, LEAVE_EVENT,
} from "@/lib/leaveStore";

type StageFilter = "all" | "awaiting_client" | "awaiting_hr" | "approved" | "rejected";

const STAGE_LABELS: Record<StageFilter, string> = {
  all: "All",
  awaiting_client: "Awaiting Client",
  awaiting_hr: "Awaiting HR",
  approved: "Approved",
  rejected: "Rejected",
};

function matchesFilter(r: LeaveRequest, f: StageFilter): boolean {
  if (f === "all") return true;
  if (f === "awaiting_client") return r.clientStatus === "pending";
  if (f === "awaiting_hr")     return r.clientStatus === "approved" && r.hrStatus === "pending";
  if (f === "approved")        return r.hrStatus === "approved";
  if (f === "rejected")        return r.clientStatus === "rejected" || r.hrStatus === "rejected";
  return true;
}

const LEAVE_TYPE_COLOR: Record<string, string> = {
  Annual: NAVY, Sick: "#dc2626", Casual: "#d97706", "Comp-Off": VIOLET,
};

function StageBadge({ r }: { r: LeaveRequest }) {
  const label = leaveStageLabel(r);
  const color = leaveStageColor(r);
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

export default function AdminLeaveManagement() {
  const { toast } = useToast();
  const [items, setItems] = useState<LeaveRequest[]>(() => getLeaveRequests());
  const [filter, setFilter] = useState<StageFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [hrNote, setHrNote] = useState("");

  const refresh = () => setItems(getLeaveRequests());

  // Live-react to leaveStore changes (e.g. a client approval flips a request
  // from "Awaiting Client" → "Awaiting HR" while this page is mounted).
  useEffect(() => {
    window.addEventListener(LEAVE_EVENT, refresh);
    return () => window.removeEventListener(LEAVE_EVENT, refresh);
  }, []);

  const pending_client = items.filter(r => r.clientStatus === "pending").length;
  const pending_hr     = items.filter(r => r.clientStatus === "approved" && r.hrStatus === "pending").length;
  const approved       = items.filter(r => r.hrStatus === "approved").length;
  const rejected       = items.filter(r => r.clientStatus === "rejected" || r.hrStatus === "rejected").length;

  const visible = items.filter(r => matchesFilter(r, filter));

  const handleHR = (id: string, status: "approved" | "rejected") => {
    updateHRStatus(id, status, "Neha Agarwal", hrNote || undefined);
    refresh();
    setExpanded(null);
    setHrNote("");
    const req = items.find(r => r.id === id);
    toast({
      title: status === "approved" ? "Leave approved by HR" : "Leave rejected by HR",
      description: req ? `${req.empName} · ${req.leaveType} · ${req.days} day${req.days === 1 ? "" : "s"}` : id,
    });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Leave Management" }]}
        eyebrow="Workforce · HR"
        title="Leave Management"
        subtitle="Two-stage approval: employee applies → client approves → Rudlyn HR grants. Full leave ledger with live stage tracking."
        actions={
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <Building2 className="w-3.5 h-3.5" style={{ color: VIOLET }} />
            Client: Horizon Foods
          </div>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Pending · Client",  value: String(pending_client), icon: Clock,        accent: GOLD,    delta: "Awaiting client action" },
          { label: "Pending · HR",      value: String(pending_hr),     icon: Users,        accent: VIOLET,  delta: "Ready for HR decision" },
          { label: "Approved",          value: String(approved),       icon: CheckCircle2, accent: EMERALD, delta: "Both stages cleared" },
          { label: "Rejected",          value: String(rejected),       icon: XCircle,      accent: ROSE,    delta: "Client or HR declined" },
        ]} />

        {/* Filter strip */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(Object.keys(STAGE_LABELS) as StageFilter[]).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === s ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={filter === s ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {STAGE_LABELS[s]}
              {s !== "all" && (
                <span className="ml-1 text-[9px]">
                  ({s === "awaiting_client" ? pending_client : s === "awaiting_hr" ? pending_hr : s === "approved" ? approved : rejected})
                </span>
              )}
            </button>
          ))}
        </div>

        <Card title={`Leave Requests (${visible.length})`}>
          {visible.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Calendar className="w-10 h-10 mb-3 text-slate-300" />
              <p className="text-[14px] font-bold text-slate-400">No requests match this filter</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visible.map(r => {
                const isExpanded = expanded === r.id;
                const canHRAct = r.clientStatus === "approved" && r.hrStatus === "pending";
                const typeColor = LEAVE_TYPE_COLOR[r.leaveType] ?? VIOLET;
                return (
                  <div key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-center gap-4 px-5 py-4">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[12px] font-bold text-white shrink-0 shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                        {r.empInitials}
                      </div>

                      {/* Employee + leave info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="text-[13.5px] font-black text-slate-900">{r.empName}</span>
                          <span className="text-[9px] font-bold font-mono text-slate-400">{r.empId}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: typeColor + "18", color: typeColor }}>
                            {r.leaveType}
                          </span>
                        </div>
                        <div className="text-[12px] text-slate-600">
                          {r.from} → {r.to} &nbsp;·&nbsp;
                          <span className="font-bold" style={{ color: VIOLET }}>{r.days} day{r.days === 1 ? "" : "s"}</span>
                          &nbsp;·&nbsp; Raised {r.raisedOn}
                        </div>
                      </div>

                      {/* Stage 1: Client */}
                      <div className="text-center shrink-0 w-32">
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Client</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1
                          ${r.clientStatus === "approved" ? "bg-emerald-100 text-emerald-700"
                          : r.clientStatus === "rejected" ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"}`}>
                          {r.clientStatus === "approved"
                            ? <><CheckCircle2 className="w-2.5 h-2.5" /> Approved</>
                            : r.clientStatus === "rejected"
                            ? <><XCircle className="w-2.5 h-2.5" /> Rejected</>
                            : <><Clock className="w-2.5 h-2.5" /> Pending</>}
                        </span>
                        {r.clientReviewedBy && (
                          <p className="text-[9px] text-slate-400 mt-0.5 truncate">{r.clientReviewedBy}</p>
                        )}
                      </div>

                      {/* Arrow */}
                      <div className="text-slate-300 shrink-0">→</div>

                      {/* Stage 2: HR */}
                      <div className="text-center shrink-0 w-32">
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Rudlyn HR</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1
                          ${r.hrStatus === "approved" ? "bg-emerald-100 text-emerald-700"
                          : r.hrStatus === "rejected" ? "bg-red-100 text-red-700"
                          : r.hrStatus === "pending" ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-400"}`}>
                          {r.hrStatus === "approved"  ? <><CheckCircle2 className="w-2.5 h-2.5" /> Approved</>
                          : r.hrStatus === "rejected"  ? <><XCircle className="w-2.5 h-2.5" /> Rejected</>
                          : r.hrStatus === "pending"   ? <><Clock className="w-2.5 h-2.5" /> Pending</>
                          : <>— Not reached</>}
                        </span>
                        {r.hrReviewedBy && (
                          <p className="text-[9px] text-slate-400 mt-0.5 truncate">{r.hrReviewedBy}</p>
                        )}
                      </div>

                      {/* Overall badge */}
                      <div className="shrink-0 w-28 text-right">
                        <StageBadge r={r} />
                      </div>

                      {/* Expand toggle */}
                      <button onClick={() => setExpanded(isExpanded ? null : r.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors shrink-0">
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>
                    </div>

                    {/* Expanded detail + HR action */}
                    {isExpanded && (
                      <div className="px-5 pb-5 pt-0">
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[12px]">
                            <div><span className="text-slate-400 font-semibold">Reason: </span>{r.reason}</div>
                            <div><span className="text-slate-400 font-semibold">Handover to: </span>{r.handover}</div>
                            <div><span className="text-slate-400 font-semibold">Request ID: </span><span className="font-mono">{r.id}</span></div>
                          </div>
                          {r.clientNote && (
                            <div className="text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                              <span className="font-bold">Client note:</span> {r.clientNote}
                            </div>
                          )}
                          {r.hrNote && (
                            <div className="text-[12px] text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
                              <span className="font-bold">HR note:</span> {r.hrNote}
                            </div>
                          )}

                          {canHRAct && (
                            <div className="pt-3 border-t border-slate-200">
                              <p className="text-[11px] font-bold text-slate-600 mb-2">HR Decision — Neha Agarwal</p>
                              <textarea
                                value={hrNote}
                                onChange={e => setHrNote(e.target.value)}
                                placeholder="Optional note to employee (visible on their leave record)…"
                                rows={2}
                                className="w-full text-[12px] border border-slate-200 rounded-lg p-2.5 mb-3 resize-none focus:outline-none focus:border-violet-400 bg-white"
                              />
                              <div className="flex items-center gap-2">
                                <button onClick={() => handleHR(r.id, "approved")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-white shadow-sm hover:opacity-90 transition-all"
                                  style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve Leave
                                </button>
                                <button onClick={() => handleHR(r.id, "rejected")}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-50 transition-all">
                                  <XCircle className="w-3.5 h-3.5" /> Reject
                                </button>
                                <span className="ml-auto text-[10.5px] text-slate-400">
                                  Client approved by {r.clientReviewedBy} · {r.clientReviewedOn}
                                </span>
                              </div>
                            </div>
                          )}

                          {!canHRAct && r.hrStatus === "approved" && (
                            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[12px]">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span className="font-semibold text-emerald-700">Leave fully approved</span>
                              <span className="text-slate-400">· HR: {r.hrReviewedBy} · {r.hrReviewedOn}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Policy reminder */}
        <div className="rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: GOLD + "20" }}>
              <Calendar className="w-4.5 h-4.5" style={{ color: GOLD }} />
            </div>
            <div>
              <p className="text-[13px] font-bold text-slate-900">Leave Approval Policy</p>
              <p className="text-[11px] text-slate-500">Rudlyn Leave & Attendance Policy v3.1 · Effective Apr 2025</p>
            </div>
          </div>
          <ol className="text-[12px] text-slate-600 space-y-1.5 list-decimal list-inside ml-1">
            <li>Employee submits leave — system notifies the assigned Client Manager (Sarah Mitchell · Horizon Foods).</li>
            <li>Client approves or rejects within <span className="font-bold">1 working day</span>. Auto-escalates to Rudlyn Delivery Manager after 24 h.</li>
            <li>On client approval, request automatically appears in Rudlyn HR inbox (Neha Agarwal / Sunita Reddy).</li>
            <li>HR approves or rejects within <span className="font-bold">1 working day</span>. Employee is notified by email and in-app.</li>
            <li>Leave balance is deducted only after HR approval. Client sees final status in their portal.</li>
          </ol>
        </div>
      </Section>
    </div>
  );
}
