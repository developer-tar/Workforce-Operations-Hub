import { useState } from "react";
import { CheckCircle2, XCircle, Calendar, AlertTriangle, ShieldCheck, Clock, Zap } from "lucide-react";
import { LOCAL_MEETINGS, LOCAL_COMPLIANCE, LOCAL_ACTIVITIES } from "@/lib/localData";
import { getLeaveRequests } from "@/lib/leaveStore";
import { getClaims } from "@/lib/reimbursementStore";
import { useToast } from "@/hooks/use-toast";

interface RailApproval {
  id: number;
  title: string;
  module: string;
  requestedBy: string;
}

function buildApprovals(): RailApproval[] {
  const leaveApprovals = getLeaveRequests()
    .filter(r => r.clientStatus === "pending" || r.hrStatus === "pending")
    .map((r, i) => ({
      id: i + 1,
      title: r.leaveType + " Leave — " + r.from,
      module: "Leave",
      requestedBy: r.empName,
    }));
  const reimb = getClaims()
    .filter(r => r.status === "Pending")
    .map((r, i) => ({
      id: i + 10000,
      title: r.category + " — ₹" + r.amount.toLocaleString("en-IN"),
      module: "Reimbursement",
      requestedBy: r.empName,
    }));
  return [...leaveApprovals, ...reimb];
}

export default function RightRail() {
  const { toast } = useToast();
  const [dismissed, setDismissed] = useState<Set<number>>(() => new Set());

  const allApprovals = buildApprovals();
  const approvals = allApprovals.filter(a => !dismissed.has(a.id));
  const meetings = LOCAL_MEETINGS;
  const compliance = LOCAL_COMPLIANCE;
  const activities = LOCAL_ACTIVITIES;

  const actionableCompliance = compliance.filter(c => c.status !== "completed").slice(0, 3);

  const handleApproval = (id: number, action: string) => {
    setDismissed(prev => new Set([...prev, id]));
    const item = approvals.find(a => a.id === id);
    toast({
      title: action === "approve" ? "Approved" : "Rejected",
      description: item?.title ?? "Request actioned",
    });
  };

  return (
    <aside className="w-[252px] bg-white border-l border-slate-200 h-full overflow-y-auto flex-shrink-0 hidden lg:flex flex-col text-sm">

      {/* AI Brief */}
      <div className="bg-[#0B1F3A] px-4 py-3">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Zap className="w-3 h-3 text-[#00B4D8]" />
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">AI Brief</span>
        </div>
        <p className="text-[12px] text-white/75 leading-relaxed">
          {approvals.length > 0 && (
            <><span className="text-amber-400 font-semibold">{approvals.length} approvals</span> need action. </>
          )}
          {meetings.length > 0
            ? <><span className="text-[#00B4D8] font-semibold">{meetings.length} meetings</span> today.</>
            : "No meetings today."}
        </p>
      </div>

      {/* Approvals */}
      <div className="border-b border-slate-100">
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Approvals Pending</span>
          {approvals.length > 0 && (
            <span className="bg-rose-100 text-rose-700 text-[9px] font-bold px-1.5 py-0.5 rounded">
              {approvals.length}
            </span>
          )}
        </div>
        <div className="px-3 pb-3 space-y-2">
          {approvals.length === 0 ? (
            <p className="text-[12px] text-slate-400 px-1">No pending approvals</p>
          ) : (
            approvals.slice(0, 3).map((item) => (
              <div key={item.id} className="border border-slate-100 rounded-md p-2.5 bg-slate-50">
                <div className="flex justify-between items-start mb-0.5">
                  <span className="font-medium text-slate-800 line-clamp-1 text-[12px]">{item.title}</span>
                  <span className="text-[10px] text-slate-400 ml-2 shrink-0 bg-white border border-slate-200 px-1.5 rounded">{item.module}</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-2">By {item.requestedBy}</p>
                <div className="flex gap-1.5">
                  <button
                    data-testid={`button-approve-${item.id}`}
                    onClick={() => handleApproval(item.id, "approve")}
                    className="flex-1 bg-[#155EEF] hover:bg-blue-600 text-white text-[11px] py-1 rounded font-medium flex items-center justify-center gap-1 transition-colors"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Approve
                  </button>
                  <button
                    data-testid={`button-reject-${item.id}`}
                    onClick={() => handleApproval(item.id, "reject")}
                    className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[11px] py-1 rounded font-medium flex items-center justify-center gap-1 transition-colors"
                  >
                    <XCircle className="w-3 h-3" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Meetings Today */}
      <div className="border-b border-slate-100">
        <div className="flex items-center gap-1.5 px-4 pt-3 pb-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Meetings Today</span>
        </div>
        <div className="px-4 pb-3 space-y-2">
          {meetings.length === 0 ? (
            <p className="text-[12px] text-slate-400">No meetings scheduled</p>
          ) : (
            meetings.slice(0, 4).map((m) => (
              <div key={m.id} className="flex gap-2.5 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-slate-800 leading-tight line-clamp-1">{m.title}</p>
                  <p className="text-[11px] text-slate-400">{m.startTime} – {m.endTime} · {m.attendeesCount} attendees</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Compliance Alerts */}
      {actionableCompliance.length > 0 && (
        <div className="border-b border-slate-100">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Compliance</span>
            </div>
            {actionableCompliance.some(c => c.mandatory) && (
              <span className="bg-rose-100 text-rose-700 text-[9px] font-bold px-1.5 py-0.5 rounded">MANDATORY</span>
            )}
          </div>
          <div className="px-4 pb-3 space-y-2">
            {actionableCompliance.map((item) => (
              <div key={item.id} className="flex items-start gap-2">
                <AlertTriangle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${item.mandatory ? "text-rose-500" : "text-amber-400"}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-slate-800 line-clamp-1">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${item.mandatory ? "bg-rose-400" : "bg-amber-400"}`} style={{ width: `${item.completionPercent}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">{item.completionPercent}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Feed */}
      <div className="flex-1">
        <div className="flex items-center gap-1.5 px-4 pt-3 pb-2">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Activity Feed</span>
        </div>
        <div className="px-4 pb-4 space-y-3">
          {activities.slice(0, 6).map((a) => (
            <div key={a.id} className="flex gap-2.5 items-start">
              <div className="w-1 h-1 rounded-full bg-slate-300 mt-2 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-slate-700 leading-snug">
                  <span className="font-semibold">{a.actor}</span>{" "}
                  <span className="text-slate-500">{a.description}</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">{a.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
