// ── Admin HR Service Requests ──────────────────────────────────────────────
// HR/Admin view of all employee HR service requests with assign + close workflow.

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  HeartPulse, CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp,
  Users, X, Send,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getHRServiceRequests, assignHRRequest, closeHRRequest,
  HR_SERVICE_EVENT, type HRServiceRequest, type HRServiceStatus,
} from "@/lib/hrServiceStore";
import { useAuth } from "@/lib/auth";

const AMBER  = "#d97706";
const SLATE  = "#64748b";
const ROSE   = "#e11d74";

const STATUS_COLOR: Record<HRServiceStatus, string> = {
  Open:       AMBER,
  "In Review": NAVY,
  Closed:     EMERALD,
};

const HR_TEAM = ["Neha Agarwal", "Sunita Reddy", "HR Operations", "Rashmi Gupta", "Finance Operations"];

type Filter = "All" | HRServiceStatus;
const FILTERS: Filter[] = ["All", "Open", "In Review", "Closed"];

function StatusBadge({ status }: { status: HRServiceStatus }) {
  const color = STATUS_COLOR[status];
  const Icon = status === "Closed" ? CheckCircle2 : status === "In Review" ? Clock : AlertCircle;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{status}
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[9.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider"
      style={{ backgroundColor: VIOLET + "18", color: VIOLET }}>{type}</span>
  );
}

function ExpandedRow({
  req, onAssign, onClose,
}: {
  req: HRServiceRequest;
  onAssign: (id: string, to: string) => void;
  onClose:  (id: string, resolution: string, by: string) => void;
}) {
  const { session } = useAuth();
  const [assignTo, setAssignTo] = useState(req.assignedTo ?? HR_TEAM[0]);
  const [resolution, setResolution] = useState(req.resolution ?? "");
  const adminName = session?.name ?? "Admin";

  return (
    <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Request Details</p>
          <p className="text-[12.5px] text-slate-700 leading-relaxed">{req.body}</p>
        </div>
        <div className="space-y-2 text-[12px]">
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Submitted:</span><span className="font-bold text-slate-700">{req.submittedOn}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">SLA:</span><span className="font-bold text-slate-700">{req.sla}</span></div>
          {req.assignedTo && <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Assigned to:</span><span className="font-bold text-slate-700">{req.assignedTo}</span></div>}
          {req.closedOn && <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Closed:</span><span className="font-bold text-slate-700">{req.closedOn}</span></div>}
        </div>
      </div>

      {req.resolution && (
        <div className="rounded-xl p-3 border border-emerald-200 bg-emerald-50">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mb-1">Resolution</p>
          <p className="text-[12.5px] text-slate-700">{req.resolution}</p>
          <p className="text-[10.5px] text-slate-400 mt-1">Closed by {req.closedBy}</p>
        </div>
      )}

      {req.status !== "Closed" && (
        <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200">
          {req.status === "Open" && (
            <div className="flex items-center gap-2">
              <select value={assignTo} onChange={e => setAssignTo(e.target.value)}
                className="text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-violet-400">
                {HR_TEAM.map(t => <option key={t}>{t}</option>)}
              </select>
              <button onClick={() => onAssign(req.id, assignTo)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: NAVY }}>
                <Users className="w-3.5 h-3.5" /> Assign
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 flex-1 min-w-[280px]">
            <input value={resolution} onChange={e => setResolution(e.target.value)}
              placeholder="Add resolution note…"
              className="flex-1 text-[12px] border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-400" />
            <button
              onClick={() => { if (resolution.trim()) onClose(req.id, resolution, adminName); }}
              disabled={!resolution.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
              style={{ backgroundColor: EMERALD }}>
              <CheckCircle2 className="w-3.5 h-3.5" /> Close Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminHRRequests() {
  const { toast } = useToast();
  const [items, setItems] = useState<HRServiceRequest[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const load = useCallback(() => setItems(getHRServiceRequests()), []);

  useEffect(() => {
    load();
    window.addEventListener(HR_SERVICE_EVENT, load);
    return () => window.removeEventListener(HR_SERVICE_EVENT, load);
  }, [load]);

  const handleAssign = (id: string, to: string) => {
    assignHRRequest(id, to);
    toast({ title: "Request assigned", description: `Assigned to ${to}` });
  };

  const handleClose = (id: string, resolution: string, by: string) => {
    closeHRRequest(id, resolution, by);
    toast({ title: "Request closed", description: "Employee will be notified." });
  };

  const allTypes = ["All", ...Array.from(new Set(items.map(i => i.type)))];

  const filtered = items.filter(i =>
    (filter === "All" || i.status === filter) &&
    (typeFilter === "All" || i.type === typeFilter)
  );

  const open    = items.filter(i => i.status === "Open").length;
  const inReview= items.filter(i => i.status === "In Review").length;
  const closed  = items.filter(i => i.status === "Closed").length;

  return (
    <div className="min-h-full bg-[#F4F7FB]">
      <AdminPageHeader
        eyebrow="People Operations"
        title="HR Service Requests"
        subtitle="Employee-raised HR requests — assign, review, and close with resolution"
        breadcrumb={[{ label: "HR Requests" }]}
        actions={
          <span className="text-[11px] font-bold px-3 py-1.5 rounded-lg border"
            style={{ backgroundColor: ROSE + "12", color: ROSE, borderColor: ROSE + "30" }}>
            {open} Open · {inReview} In Review
          </span>
        }
      />

      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-7 space-y-6">
        <KpiStrip items={[
          { label: "Total",     value: String(items.length),  icon: HeartPulse, accent: VIOLET },
          { label: "Open",      value: String(open),          icon: AlertCircle, accent: AMBER, delta: open > 3 ? "Needs attention" : "On track", deltaTone: open > 3 ? "down" : "up" },
          { label: "In Review", value: String(inReview),      icon: Clock,       accent: NAVY },
          { label: "Closed",    value: String(closed),        icon: CheckCircle2, accent: EMERALD },
        ]} />

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all"
                style={filter === f
                  ? { backgroundColor: VIOLET, color: "white" }
                  : { color: "#64748b" }}>
                {f}
              </button>
            ))}
          </div>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="text-[12px] border border-slate-200 rounded-xl px-3 py-2 bg-white shadow-sm focus:outline-none focus:border-violet-400">
            {allTypes.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-5 py-3 border-b border-slate-100"
            style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr 36px" }}>
            <span>Employee</span><span>Subject</span><span>Type</span><span>Status</span><span>Submitted</span><span></span>
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-[13px] text-slate-400">
              No HR service requests match current filters.
            </div>
          )}

          {filtered.map(req => (
            <div key={req.id} className="border-b border-slate-100 last:border-0">
              <div
                onClick={() => setExpanded(e => e === req.id ? null : req.id)}
                className="grid items-center px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
                style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr 36px" }}>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY})` }}>
                      {req.empInitials}
                    </div>
                    <div>
                      <p className="text-[12.5px] font-bold text-slate-800 leading-tight">{req.empName}</p>
                      <p className="text-[10.5px] text-slate-400">{req.designation}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-slate-700 truncate max-w-[200px]">{req.subject}</p>
                  <p className="text-[10.5px] text-slate-400">#{req.id} · SLA {req.sla}</p>
                </div>
                <div><TypeBadge type={req.type} /></div>
                <div><StatusBadge status={req.status} /></div>
                <p className="text-[11.5px] text-slate-500">{req.submittedOn}</p>
                <div className="flex justify-end">
                  {expanded === req.id
                    ? <ChevronUp className="w-4 h-4 text-slate-400" />
                    : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {expanded === req.id && (
                <ExpandedRow req={req} onAssign={handleAssign} onClose={handleClose} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
