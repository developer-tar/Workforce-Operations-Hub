// ── Admin Exit Management ──────────────────────────────────────────────────
// HR tracks all resignation/exit cases — approve, track 90-day milestones.

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { LogOut, CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp, Calendar, Milestone } from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getAllExitCases, hrApproveExit, clientApproveExit, completeExit, updateExitMilestone,
  EXIT_EVENT, EXIT_PHASE_LABEL, EXIT_PHASE_COLOR,
  type ExitCase, type ExitPhase,
} from "@/lib/exitStore";
import { useAuth } from "@/lib/auth";

const AMBER = "#d97706";
const ROSE  = "#e11d74";
const SLATE = "#64748b";

const MILESTONES = [
  { day: 0,  title: "Resignation accepted" },
  { day: 7,  title: "KT plan submitted" },
  { day: 15, title: "IT asset audit initiated" },
  { day: 30, title: "Mid-exit HR check-in" },
  { day: 45, title: "Replacement hiring initiated" },
  { day: 60, title: "Final KT complete" },
  { day: 75, title: "IT access revocation scheduled" },
  { day: 85, title: "F&F settlement" },
  { day: 90, title: "Last Working Day" },
];

function PhaseBadge({ phase }: { phase: ExitPhase }) {
  const color = EXIT_PHASE_COLOR[phase];
  const Icon = phase === "completed" ? CheckCircle2 : phase === "approved" ? Milestone : Clock;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{EXIT_PHASE_LABEL[phase]}
    </span>
  );
}

function ExpandedRow({ c, onHRApprove, onClientApprove, onComplete }: {
  c: ExitCase;
  onHRApprove: (id: string, by: string, note: string) => void;
  onClientApprove: (id: string, by: string, note: string) => void;
  onComplete: (id: string) => void;
}) {
  const { session } = useAuth();
  const [note, setNote] = useState("");
  const adminName = session?.name ?? "HR";

  const currentDayIndex = MILESTONES.findIndex(m => m.day > c.milestoneProgress);
  const doneCount = currentDayIndex === -1 ? MILESTONES.length : currentDayIndex;

  return (
    <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 space-y-5">
      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px]">
        <div className="space-y-1.5">
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Exit Reason:</span><span className="font-bold text-slate-700">{c.exitReason}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Notice Period:</span><span className="font-bold text-slate-700">{c.noticePeriodDays} days</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Last Day:</span><span className="font-bold text-slate-700">{c.lastWorkingDay}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Submitted:</span><span className="font-bold text-slate-700">{c.submittedOn}</span></div>
        </div>
        <div className="space-y-1.5">
          {c.reasonDetail && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Details</p>
              <p className="text-[12px] text-slate-700">{c.reasonDetail}</p>
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          {c.hrApprovedBy && <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">HR Approved:</span><span className="font-bold text-slate-700">{c.hrApprovedBy} · {c.hrApprovedOn}</span></div>}
          {c.hrNote && <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">HR Note:</span><span className="text-slate-700">{c.hrNote}</span></div>}
          {c.clientApprovedBy && <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Client Ack:</span><span className="font-bold text-slate-700">{c.clientApprovedBy} · {c.clientApprovedOn}</span></div>}
          {c.clientNote && <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Client Note:</span><span className="text-slate-700">{c.clientNote}</span></div>}
        </div>
      </div>

      {/* 90-day milestone tracker */}
      {(c.phase === "approved" || c.phase === "completed") && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">90-Day Exit Progress</p>
          <div className="flex gap-1 flex-wrap">
            {MILESTONES.map((m, i) => {
              const done = i < doneCount;
              const current = i === doneCount;
              return (
                <div key={m.day}
                  className="flex flex-col items-center gap-1 flex-1 min-w-[60px] cursor-pointer"
                  onClick={() => updateExitMilestone(c.id, m.day)}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black border-2 transition-all ${
                    done ? "text-white border-emerald-500 bg-emerald-500" :
                    current ? "text-white border-blue-500 bg-blue-500" :
                    "text-slate-400 border-slate-200 bg-white"
                  }`}>
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : m.day}
                  </div>
                  <p className={`text-[9px] text-center leading-tight ${done ? "text-emerald-600 font-bold" : current ? "text-blue-600 font-bold" : "text-slate-400"}`}>
                    {m.title}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200">
        <input value={note} onChange={e => setNote(e.target.value)}
          placeholder="Add note for this action…"
          className="flex-1 min-w-[200px] text-[12px] border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-400" />
        {c.phase === "pending_hr" && (
          <button onClick={() => onHRApprove(c.id, adminName, note || "HR approved. Exit process initiated.")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: EMERALD }}>
            <CheckCircle2 className="w-3.5 h-3.5" /> HR Approve Exit
          </button>
        )}
        {c.phase === "pending_client" && (
          <button onClick={() => onClientApprove(c.id, adminName, note || "Client acknowledged. 90-day process begins.")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: NAVY }}>
            <CheckCircle2 className="w-3.5 h-3.5" /> Mark Client Approved
          </button>
        )}
        {c.phase === "approved" && (
          <button onClick={() => onComplete(c.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: SLATE }}>
            Mark Exit Complete
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminExitManagement() {
  const { toast } = useToast();
  const [items, setItems] = useState<ExitCase[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | ExitPhase>("All");

  const load = useCallback(() => setItems(getAllExitCases()), []);

  useEffect(() => {
    load();
    window.addEventListener(EXIT_EVENT, load);
    return () => window.removeEventListener(EXIT_EVENT, load);
  }, [load]);

  const handleHRApprove = (id: string, by: string, note: string) => {
    hrApproveExit(id, by, note);
    toast({ title: "Exit HR-approved", description: "Client will be notified for acknowledgement." });
  };
  const handleClientApprove = (id: string, by: string, note: string) => {
    clientApproveExit(id, by, note);
    toast({ title: "Client acknowledged", description: "90-day exit process officially started." });
  };
  const handleComplete = (id: string) => {
    completeExit(id);
    toast({ title: "Exit marked complete", description: "F&F, relieving letter, and NOC will be processed." });
  };

  const phases: ("All" | ExitPhase)[] = ["All", "pending_hr", "pending_client", "approved", "completed"];

  const filtered = filter === "All" ? items : items.filter(i => i.phase === filter);

  const pendingHR     = items.filter(i => i.phase === "pending_hr").length;
  const pendingClient = items.filter(i => i.phase === "pending_client").length;
  const active        = items.filter(i => i.phase === "approved").length;
  const done          = items.filter(i => i.phase === "completed").length;

  return (
    <div className="min-h-full bg-[#F4F7FB]">
      <AdminPageHeader
        eyebrow="People Operations"
        title="Exit Management"
        subtitle="Track all resignation and exit cases — approve, manage 90-day milestones, and issue F&F"
        breadcrumb={[{ label: "Exit Management" }]}
        actions={
          <span className="text-[11px] font-bold px-3 py-1.5 rounded-lg border"
            style={{ backgroundColor: ROSE + "12", color: ROSE, borderColor: ROSE + "30" }}>
            {pendingHR + pendingClient} Pending Action
          </span>
        }
      />

      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-7 space-y-6">
        <KpiStrip items={[
          { label: "Pending HR",     value: String(pendingHR),     icon: AlertCircle,  accent: AMBER, delta: pendingHR > 0 ? "Needs review" : "All clear", deltaTone: pendingHR > 0 ? "down" : "up" },
          { label: "Pending Client", value: String(pendingClient), icon: Clock,        accent: VIOLET },
          { label: "In Progress",    value: String(active),        icon: Milestone,    accent: NAVY },
          { label: "Completed",      value: String(done),          icon: CheckCircle2, accent: EMERALD },
        ]} />

        <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm w-fit">
          {phases.map(p => (
            <button key={p} onClick={() => setFilter(p)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all capitalize"
              style={filter === p ? { backgroundColor: VIOLET, color: "white" } : { color: "#64748b" }}>
              {p === "All" ? "All" : EXIT_PHASE_LABEL[p as ExitPhase]}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-5 py-3 border-b border-slate-100"
            style={{ gridTemplateColumns: "2fr 1.5fr 2fr 1.5fr 1fr 36px" }}>
            <span>Employee</span><span>Client</span><span>Reason</span><span>Phase</span><span>Last Day</span><span></span>
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-[13px] text-slate-400">No exit cases match current filters.</div>
          )}

          {filtered.map(c => (
            <div key={c.id} className="border-b border-slate-100 last:border-0">
              <div
                onClick={() => setExpanded(e => e === c.id ? null : c.id)}
                className="grid items-center px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
                style={{ gridTemplateColumns: "2fr 1.5fr 2fr 1.5fr 1fr 36px" }}>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY})` }}>
                    {c.empInitials}
                  </div>
                  <div>
                    <p className="text-[12.5px] font-bold text-slate-800">{c.empName}</p>
                    <p className="text-[10.5px] text-slate-400">{c.designation}</p>
                  </div>
                </div>
                <p className="text-[12px] font-semibold text-slate-700">{c.client}</p>
                <p className="text-[11.5px] text-slate-600 truncate max-w-[180px]">{c.exitReason}</p>
                <PhaseBadge phase={c.phase} />
                <p className="text-[11.5px] text-slate-500">{c.lastWorkingDay}</p>
                <div className="flex justify-end">
                  {expanded === c.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>
              {expanded === c.id && <ExpandedRow c={c} onHRApprove={handleHRApprove} onClientApprove={handleClientApprove} onComplete={handleComplete} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
