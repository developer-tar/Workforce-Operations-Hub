import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  LifeBuoy, CheckCircle2, Clock, AlertCircle, XCircle,
  ChevronDown, ChevronUp, Users, Zap,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, NAVY, EMERALD, GOLD, VIOLET } from "./_shared";
import {
  getTickets, resolveTicket, emitTicketChange,
  type HelpTicket, type TicketStatus, type TicketPriority,
} from "@/lib/ticketStore";
import { useAuth } from "@/lib/auth";

const ROSE  = "#e11d74";
const AMBER = "#d97706";
const CYAN  = "#0891b2";
const SLATE = "#64748b";

const STATUS_COLOR: Record<TicketStatus, string> = {
  Open:        ROSE,
  "In Progress": AMBER,
  Resolved:    EMERALD,
  Closed:      SLATE,
};

const PRIORITY_COLOR: Record<TicketPriority, string> = {
  Low:      SLATE,
  Medium:   AMBER,
  High:     "#ea580c",
  Critical: ROSE,
};

const SUPPORT_TEAMS = [
  "Rudlyn IT Team", "Rashmi Gupta", "Neha Agarwal",
  "Sunita Reddy", "HR Operations", "Finance Operations",
];

type Filter = "All" | TicketStatus;
const FILTERS: Filter[] = ["All", "Open", "In Progress", "Resolved", "Closed"];

function StatusBadge({ status }: { status: TicketStatus }) {
  const color = STATUS_COLOR[status];
  const Icon = status === "Resolved" || status === "Closed" ? CheckCircle2 :
               status === "In Progress" ? Clock : AlertCircle;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "18", color }}>
      <Icon className="w-2.5 h-2.5" />{status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const color = PRIORITY_COLOR[priority];
  return (
    <span className="inline-flex items-center gap-1 text-[9.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider"
      style={{ backgroundColor: color + "18", color }}>
      {priority}
    </span>
  );
}

function DetailPanel({ ticket, onDone }: { ticket: HelpTicket; onDone: () => void }) {
  const { toast } = useToast();
  const { session } = useAuth();
  const assigner = session?.name ?? "Admin";

  const [assignTo,    setAssignTo]    = useState(ticket.assignedTo ?? SUPPORT_TEAMS[0]);
  const [newStatus,   setNewStatus]   = useState<TicketStatus>(ticket.status);
  const [resolution,  setResolution]  = useState("");
  const [busy,        setBusy]        = useState(false);

  const save = () => {
    setBusy(true);
    setTimeout(() => {
      resolveTicket(ticket.id, newStatus, assignTo, resolution || undefined);
      emitTicketChange();
      toast({
        title: "Ticket updated",
        description: `TKT ${ticket.id} updated to "${newStatus}" and assigned to ${assignTo}.`,
      });
      setBusy(false);
      onDone();
    }, 400);
  };

  const isClosing = newStatus === "Resolved" || newStatus === "Closed";

  return (
    <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/60">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 mb-4">
        <div className="md:col-span-2 px-4 py-3 rounded-xl bg-white border border-slate-200 text-[12.5px] text-slate-700 leading-relaxed italic">
          "{ticket.description}"
        </div>
        <Detail label="Category"   value={ticket.category} />
        <Detail label="Priority"   value={ticket.priority} />
        <Detail label="Raised by"  value={ticket.empName} />
        <Detail label="Created"    value={ticket.createdAt} />
        {ticket.assignedTo && <Detail label="Currently Assigned" value={ticket.assignedTo} />}
        {ticket.resolvedAt && <Detail label="Resolved On" value={ticket.resolvedAt} />}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">Assign To</label>
            <select value={assignTo} onChange={e => setAssignTo(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200">
              {SUPPORT_TEAMS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">Update Status</label>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value as TicketStatus)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200">
              {(["Open", "In Progress", "Resolved", "Closed"] as TicketStatus[]).map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {isClosing && (
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              Resolution note {isClosing && "*"}
            </label>
            <textarea value={resolution} onChange={e => setResolution(e.target.value)} rows={2}
              placeholder="Describe the resolution or steps taken..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[12.5px] outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
          </div>
        )}

        <button onClick={save} disabled={busy || (isClosing && !resolution.trim())}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-[12px] font-bold disabled:opacity-60 transition-all"
          style={{ background: `linear-gradient(90deg, ${NAVY}, ${VIOLET})` }}>
          {busy
            ? <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : <CheckCircle2 className="w-3.5 h-3.5" />}
          Save Update
        </button>
      </div>
    </div>
  );
}

export default function AdminHelpdesk() {
  const [all,      setAll]      = useState<HelpTicket[]>(() => getTickets());
  const [filter,   setFilter]   = useState<Filter>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = useCallback(() => { setAll(getTickets()); setExpanded(null); }, []);

  useEffect(() => {
    window.addEventListener("ticketStoreChange", refresh);
    return () => window.removeEventListener("ticketStoreChange", refresh);
  }, [refresh]);

  const open       = all.filter(t => t.status === "Open");
  const inProgress = all.filter(t => t.status === "In Progress");
  const critical   = all.filter(t => t.priority === "Critical");

  const visible = filter === "All" ? all : all.filter(t => t.status === filter);
  const toggle  = (id: string) => setExpanded(v => v === id ? null : id);

  return (
    <div className="min-h-full bg-[#F4F7FB] text-slate-900">
      <AdminPageHeader
        title="Helpdesk Management"
        subtitle="Manage, assign and resolve employee support tickets"
        eyebrow="IT · HR · Finance Support"
      />

      <div className="px-8 py-6 max-w-[1200px] mx-auto space-y-6">
        <KpiStrip items={[
          { label: "Open Tickets",    value: String(open.length),       icon: AlertCircle,  accent: ROSE   },
          { label: "In Progress",     value: String(inProgress.length), icon: Clock,        accent: AMBER  },
          { label: "Critical",        value: String(critical.length),   icon: Zap,          accent: "#ea580c" },
          { label: "Total Tickets",   value: String(all.length),        icon: Users,        accent: NAVY   },
        ]} />

        {/* Filter bar */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition-all ${
                filter === f
                  ? "border-violet-500 bg-violet-50 text-violet-700"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
              }`}>
              {f} {f === "All" ? `(${all.length})` : `(${all.filter(t => t.status === f).length})`}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {visible.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2" style={{ color: EMERALD }} />
              <div className="text-[14px] font-black text-slate-700">No tickets in this category</div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visible.map(ticket => (
                <div key={ticket.id}>
                  <div className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => toggle(ticket.id)}>
                    <div className="shrink-0">
                      <PriorityBadge priority={ticket.priority} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-slate-900 truncate">{ticket.title}</div>
                      <div className="text-[10.5px] text-slate-500">
                        {ticket.empName} · {ticket.category} · {ticket.createdAt}
                      </div>
                    </div>
                    <div className="hidden md:block text-[10.5px] text-slate-400 shrink-0">
                      {ticket.assignedTo ?? "Unassigned"}
                    </div>
                    <StatusBadge status={ticket.status} />
                    {expanded === ticket.id
                      ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </div>
                  {expanded === ticket.id && (
                    <DetailPanel ticket={ticket} onDone={refresh} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-0.5">{label}</div>
      <div className="text-[12.5px] font-bold text-slate-800">{value}</div>
    </div>
  );
}
