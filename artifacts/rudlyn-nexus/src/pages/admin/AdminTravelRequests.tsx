// ── Admin Travel Requests ──────────────────────────────────────────────────
// Admin/HR approve or reject employee travel requests.

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { Plane, CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp, Globe, Stamp } from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getTravelRequests, approveTravelRequest, rejectTravelRequest, completeTravelRequest,
  TRAVEL_EVENT, type TravelRequest, type TravelStatus,
} from "@/lib/travelRequestStore";
import { useAuth } from "@/lib/auth";

const AMBER = "#d97706";
const ROSE  = "#e11d74";
const SLATE = "#64748b";

const STATUS_COLOR: Record<TravelStatus, string> = {
  Pending:    AMBER,
  "In Review": NAVY,
  Approved:   EMERALD,
  Rejected:   ROSE,
  Completed:  SLATE,
};

type Filter = "All" | TravelStatus;
const FILTERS: Filter[] = ["All", "Pending", "In Review", "Approved", "Rejected", "Completed"];

function StatusBadge({ status }: { status: TravelStatus }) {
  const color = STATUS_COLOR[status];
  const Icon = status === "Approved" || status === "Completed" ? CheckCircle2 : status === "In Review" ? Clock : AlertCircle;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{status}
    </span>
  );
}

function ExpandedRow({ req, onApprove, onReject, onComplete }: {
  req: TravelRequest;
  onApprove: (id: string, by: string, note: string) => void;
  onReject:  (id: string, by: string, note: string) => void;
  onComplete: (id: string) => void;
}) {
  const { session } = useAuth();
  const [note, setNote] = useState(req.approvalNote ?? "");
  const adminName = session?.name ?? "Admin";

  return (
    <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px]">
        <div className="space-y-1.5">
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Trip Type:</span><span className="font-bold text-slate-700">{req.tripType}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Destination:</span><span className="font-bold text-slate-700">{req.destination}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Depart:</span><span className="font-bold text-slate-700">{req.departDate}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Return:</span><span className="font-bold text-slate-700">{req.returnDate}</span></div>
        </div>
        <div className="space-y-1.5">
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Purpose:</span><span className="font-bold text-slate-700">{req.purpose}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Est. Budget:</span><span className="font-bold text-slate-700">{req.estimatedBudget ?? "TBD"}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Booking:</span><span className="font-bold text-slate-700">{req.bookingNeeded ? "Required" : "Self-managed"}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Hotel:</span><span className="font-bold text-slate-700">{req.hotelNeeded ? "Required" : "Not needed"}</span></div>
        </div>
        <div className="space-y-1.5">
          {req.visaRequired && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold"
              style={{ backgroundColor: VIOLET + "15", color: VIOLET }}>
              <Stamp className="w-3.5 h-3.5" /> Visa assistance required
            </div>
          )}
          {req.approvedBy && (
            <>
              <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">Actioned by:</span><span className="font-bold text-slate-700">{req.approvedBy}</span></div>
              <div className="flex gap-2"><span className="text-slate-400 w-24 shrink-0">On:</span><span className="font-bold text-slate-700">{req.approvedOn}</span></div>
            </>
          )}
        </div>
      </div>

      {req.approvalNote && (
        <div className="rounded-xl p-3 border border-slate-200 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Approval Note</p>
          <p className="text-[12.5px] text-slate-700">{req.approvalNote}</p>
        </div>
      )}

      {(req.status === "Pending" || req.status === "In Review") && (
        <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200">
          <input value={note} onChange={e => setNote(e.target.value)}
            placeholder="Add approval / rejection note…"
            className="flex-1 min-w-[200px] text-[12px] border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-400" />
          <button onClick={() => onApprove(req.id, adminName, note || "Approved. Proceed with bookings.")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: EMERALD }}>
            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
          </button>
          <button onClick={() => onReject(req.id, adminName, note || "Request rejected. Please resubmit with revisions.")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: ROSE }}>
            Reject
          </button>
        </div>
      )}

      {req.status === "Approved" && (
        <div className="flex gap-3 pt-3 border-t border-slate-200">
          <button onClick={() => onComplete(req.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: SLATE }}>
            Mark Completed
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminTravelRequests() {
  const { toast } = useToast();
  const [items, setItems] = useState<TravelRequest[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | "Domestic" | "International">("All");

  const load = useCallback(() => setItems(getTravelRequests()), []);

  useEffect(() => {
    load();
    window.addEventListener(TRAVEL_EVENT, load);
    return () => window.removeEventListener(TRAVEL_EVENT, load);
  }, [load]);

  const handleApprove = (id: string, by: string, note: string) => {
    approveTravelRequest(id, by, note);
    toast({ title: "Travel request approved", description: "Employee notified." });
  };
  const handleReject = (id: string, by: string, note: string) => {
    rejectTravelRequest(id, by, note);
    toast({ title: "Travel request rejected", description: "Employee notified." });
  };
  const handleComplete = (id: string) => {
    completeTravelRequest(id);
    toast({ title: "Trip marked as completed" });
  };

  const filtered = items.filter(i =>
    (filter === "All" || i.status === filter) &&
    (typeFilter === "All" || i.tripType === typeFilter)
  );

  const pending  = items.filter(i => i.status === "Pending" || i.status === "In Review").length;
  const approved = items.filter(i => i.status === "Approved").length;
  const intl     = items.filter(i => i.tripType === "International").length;

  return (
    <div className="min-h-full bg-[#F4F7FB]">
      <AdminPageHeader
        eyebrow="Operations"
        title="Travel Requests"
        subtitle="Approve employee travel, coordinate visa assistance, and track active trips"
        breadcrumb={[{ label: "Travel Requests" }]}
        actions={
          <span className="text-[11px] font-bold px-3 py-1.5 rounded-lg border"
            style={{ backgroundColor: AMBER + "12", color: AMBER, borderColor: AMBER + "30" }}>
            {pending} Pending Approval
          </span>
        }
      />

      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-7 space-y-6">
        <KpiStrip items={[
          { label: "Total Requests", value: String(items.length),  icon: Plane,        accent: VIOLET },
          { label: "Pending",        value: String(pending),       icon: Clock,        accent: AMBER, delta: pending > 0 ? "Needs review" : "All clear", deltaTone: pending > 0 ? "down" : "up" },
          { label: "Approved",       value: String(approved),      icon: CheckCircle2, accent: EMERALD },
          { label: "International",  value: String(intl),          icon: Globe,        accent: NAVY },
        ]} />

        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all"
                style={filter === f ? { backgroundColor: VIOLET, color: "white" } : { color: "#64748b" }}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
            {(["All", "Domestic", "International"] as const).map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className="px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all"
                style={typeFilter === t ? { backgroundColor: NAVY, color: "white" } : { color: "#64748b" }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-5 py-3 border-b border-slate-100"
            style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr 36px" }}>
            <span>Employee</span><span>Destination</span><span>Purpose</span><span>Status</span><span>Depart</span><span></span>
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-[13px] text-slate-400">No travel requests match current filters.</div>
          )}

          {filtered.map(req => (
            <div key={req.id} className="border-b border-slate-100 last:border-0">
              <div
                onClick={() => setExpanded(e => e === req.id ? null : req.id)}
                className="grid items-center px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
                style={{ gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr 36px" }}>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, ${NAVY})` }}>
                    {req.empInitials}
                  </div>
                  <div>
                    <p className="text-[12.5px] font-bold text-slate-800">{req.empName}</p>
                    <p className="text-[10.5px] text-slate-400">{req.designation}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-slate-700">{req.destination}</p>
                  <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider"
                    style={{ backgroundColor: req.tripType === "International" ? VIOLET + "18" : EMERALD + "18", color: req.tripType === "International" ? VIOLET : EMERALD }}>
                    {req.tripType}
                  </span>
                  {req.visaRequired && <span className="ml-1 text-[9.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider" style={{ backgroundColor: AMBER + "18", color: AMBER }}>Visa</span>}
                </div>
                <p className="text-[11.5px] text-slate-500 truncate max-w-[160px]">{req.purpose}</p>
                <StatusBadge status={req.status} />
                <p className="text-[11.5px] text-slate-500">{req.departDate}</p>
                <div className="flex justify-end">
                  {expanded === req.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>
              {expanded === req.id && <ExpandedRow req={req} onApprove={handleApprove} onReject={handleReject} onComplete={handleComplete} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
