// ── Admin Document Requests ────────────────────────────────────────────────
// HR view of employee document requests — process / mark ready / reject.

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { FileText, CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getDocumentRequests, processDocumentRequest,
  DOC_REQUEST_EVENT, type DocumentRequestRecord, type DocRequestStatus,
} from "@/lib/documentRequestStore";
import { useAuth } from "@/lib/auth";

const AMBER = "#d97706";
const ROSE  = "#e11d74";
const SLATE = "#64748b";

const STATUS_COLOR: Record<DocRequestStatus, string> = {
  Pending:    AMBER,
  Processing: NAVY,
  Ready:      EMERALD,
  Rejected:   ROSE,
};

type Filter = "All" | DocRequestStatus;
const FILTERS: Filter[] = ["All", "Pending", "Processing", "Ready", "Rejected"];

function StatusBadge({ status }: { status: DocRequestStatus }) {
  const color = STATUS_COLOR[status];
  const Icon = status === "Ready" ? CheckCircle2 : status === "Processing" ? Clock : AlertCircle;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{status}
    </span>
  );
}

function ExpandedRow({ req, onProcess }: {
  req: DocumentRequestRecord;
  onProcess: (id: string, status: DocRequestStatus, by: string, note: string) => void;
}) {
  const { session } = useAuth();
  const [note, setNote] = useState(req.note ?? "");
  const adminName = session?.name ?? "HR";

  return (
    <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 text-[12px]">
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Document:</span><span className="font-bold text-slate-700">{req.docType}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Purpose:</span><span className="font-bold text-slate-700">{req.purpose}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">SLA:</span><span className="font-bold text-slate-700">{req.sla}</span></div>
          <div className="flex gap-2"><span className="text-slate-400 w-28 shrink-0">Submitted:</span><span className="font-bold text-slate-700">{req.submittedOn}</span></div>
          {req.urgent && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold"
              style={{ backgroundColor: ROSE + "15", color: ROSE }}>
              <Zap className="w-3 h-3" /> Marked Urgent — SLA escalation may apply
            </div>
          )}
        </div>
        <div>
          {req.details && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Additional Details</p>
              <p className="text-[12.5px] text-slate-700 leading-relaxed">{req.details}</p>
            </div>
          )}
          {req.processedBy && (
            <p className="text-[11px] text-slate-400 mt-2">Processed by {req.processedBy}{req.processedOn ? ` · ${req.processedOn}` : ""}</p>
          )}
        </div>
      </div>

      {req.note && req.status !== "Pending" && (
        <div className="rounded-xl p-3 border"
          style={{ borderColor: EMERALD + "40", backgroundColor: EMERALD + "08" }}>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: EMERALD }}>Processing Note</p>
          <p className="text-[12.5px] text-slate-700">{req.note}</p>
        </div>
      )}

      {req.status !== "Ready" && req.status !== "Rejected" && (
        <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200">
          <input value={note} onChange={e => setNote(e.target.value)}
            placeholder="Add processing note…"
            className="flex-1 min-w-[200px] text-[12px] border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-400" />
          <div className="flex gap-2">
            <button onClick={() => onProcess(req.id, "Processing", adminName, note)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
              style={{ backgroundColor: NAVY }}>
              <Clock className="w-3.5 h-3.5" /> Mark Processing
            </button>
            <button onClick={() => onProcess(req.id, "Ready", adminName, note || "Document ready for download.")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
              style={{ backgroundColor: EMERALD }}>
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Ready
            </button>
            <button onClick={() => onProcess(req.id, "Rejected", adminName, note || "Unable to process this request.")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-white"
              style={{ backgroundColor: ROSE }}>
              Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDocumentRequests() {
  const { toast } = useToast();
  const [items, setItems] = useState<DocumentRequestRecord[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");

  const load = useCallback(() => setItems(getDocumentRequests()), []);

  useEffect(() => {
    load();
    window.addEventListener(DOC_REQUEST_EVENT, load);
    return () => window.removeEventListener(DOC_REQUEST_EVENT, load);
  }, [load]);

  const handleProcess = (id: string, status: DocRequestStatus, by: string, note: string) => {
    processDocumentRequest(id, status, by, note);
    toast({
      title: status === "Ready" ? "Document marked as ready" : status === "Rejected" ? "Request rejected" : "Marked as processing",
      description: "Employee's document status updated."
    });
  };

  const filtered = filter === "All" ? items : items.filter(i => i.status === filter);

  const pending    = items.filter(i => i.status === "Pending").length;
  const processing = items.filter(i => i.status === "Processing").length;
  const ready      = items.filter(i => i.status === "Ready").length;
  const rejected   = items.filter(i => i.status === "Rejected").length;

  return (
    <div className="min-h-full bg-[#F4F7FB]">
      <AdminPageHeader
        eyebrow="HR Operations"
        title="Document Requests"
        subtitle="Process employee document requests — salary letters, experience letters, NOCs, PF statements"
        breadcrumb={[{ label: "Document Requests" }]}
        actions={
          <span className="text-[11px] font-bold px-3 py-1.5 rounded-lg border"
            style={{ backgroundColor: AMBER + "12", color: AMBER, borderColor: AMBER + "30" }}>
            {pending} Pending · {processing} Processing
          </span>
        }
      />

      <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-7 space-y-6">
        <KpiStrip items={[
          { label: "Total",      value: String(items.length), icon: FileText,    accent: VIOLET },
          { label: "Pending",    value: String(pending),      icon: AlertCircle, accent: AMBER,  delta: pending > 0 ? "Action needed" : "All clear", deltaTone: pending > 0 ? "down" : "up" },
          { label: "Processing", value: String(processing),   icon: Clock,       accent: NAVY },
          { label: "Ready",      value: String(ready),        icon: CheckCircle2, accent: EMERALD },
        ]} />

        <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm w-fit">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all"
              style={filter === f ? { backgroundColor: VIOLET, color: "white" } : { color: "#64748b" }}>
              {f}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-5 py-3 border-b border-slate-100"
            style={{ gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 36px" }}>
            <span>Employee</span><span>Document Type</span><span>Purpose</span><span>Status</span><span>Submitted</span><span></span>
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-[13px] text-slate-400">No document requests match current filters.</div>
          )}

          {filtered.map(req => (
            <div key={req.id} className="border-b border-slate-100 last:border-0">
              <div
                onClick={() => setExpanded(e => e === req.id ? null : req.id)}
                className="grid items-center px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
                style={{ gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 36px" }}>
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
                <div>
                  <p className="text-[12.5px] font-semibold text-slate-700">{req.docType}</p>
                  {req.urgent && <span className="text-[9px] font-black px-1.5 py-0.5 rounded" style={{ backgroundColor: ROSE + "15", color: ROSE }}>URGENT</span>}
                </div>
                <p className="text-[11.5px] text-slate-500 truncate">{req.purpose}</p>
                <StatusBadge status={req.status} />
                <p className="text-[11.5px] text-slate-500">{req.submittedOn}</p>
                <div className="flex justify-end">
                  {expanded === req.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>
              {expanded === req.id && <ExpandedRow req={req} onProcess={handleProcess} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
