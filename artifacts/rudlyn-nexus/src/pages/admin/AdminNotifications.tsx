import { useState } from "react";
import { Bell, AlertTriangle, ClipboardCheck, Megaphone, CheckCircle2, X, Plus, Filter } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";

type NotifType = "Critical" | "Approval" | "Broadcast" | "Info";
type NotifStatus = "Unread" | "Read" | "Actioned";

type Notif = {
  id: string; type: NotifType; title: string; body: string; time: string;
  status: NotifStatus; from: string; actionLabel?: string;
};

const INITIAL_NOTIFS: Notif[] = [
  { id: "N001", type: "Critical",  title: "Invoice INV-2026-0513 Overdue",       body: "Maruti Suzuki invoice of ₹33.04L is 45 days overdue. Escalate to finance.",    time: "10 min ago",  status: "Unread",   from: "Finance System",  actionLabel: "View Invoice" },
  { id: "N002", type: "Critical",  title: "BGV Flagged — Sai Reddy (ONB-006)",   body: "Background verification flagged discrepancy in employment history. Review required.", time: "1 hr ago",  status: "Unread",   from: "BGV System",  actionLabel: "Review BGV" },
  { id: "N003", type: "Approval",  title: "Off-cycle Increment — Meera Joshi",   body: "Finance has requested a 22% off-cycle hike for Meera Joshi (RUD-2022-0108). Awaiting HR Director sign-off.", time: "2 hr ago", status: "Unread", from: "Rashmi Gupta", actionLabel: "Approve / Reject" },
  { id: "N004", type: "Approval",  title: "Promotion Request — L4 → L5",         body: "Priya Sharma (RUD-2023-0512) nominated for L5 by Priya Menon. Calibration complete.", time: "3 hr ago", status: "Unread", from: "Priya Menon", actionLabel: "Approve Promotion" },
  { id: "N005", type: "Approval",  title: "New Talent Request — Tata 1mg",       body: "Tata 1mg has raised TR-2026-055 for Sr. Data Analyst. Awaiting recruiter assignment.", time: "5 hr ago", status: "Unread", from: "Client Portal", actionLabel: "Assign Recruiter" },
  { id: "N006", type: "Broadcast", title: "Q1 Town Hall — May 22, 6:30 PM",     body: "All-hands town hall with CEO Basanti Patra on May 22. Attendance mandatory for all Rudlyners.", time: "Yesterday", status: "Read", from: "Basanti Patra", actionLabel: "Broadcast Sent" },
  { id: "N007", type: "Info",      title: "Policy Update — DPDP Act 2023",       body: "Data Privacy Policy v1.2 published. 22 FTEs yet to acknowledge. Auto-reminder sent.", time: "Yesterday", status: "Read",   from: "Compliance Team" },
  { id: "N008", type: "Info",      title: "Payroll Run Complete — Apr 2026",     body: "Payroll processed for 248 FTEs. Total disbursement: ₹2.87Cr. 0 exceptions.",    time: "May 1, 2026", status: "Actioned", from: "Rashmi Gupta" },
  { id: "N009", type: "Critical",  title: "SLA Breach — Maruti Contract",        body: "Contracts & SOWs MSA-2023-014 expires in 16 days. Renewal not yet initiated.",   time: "2 days ago",  status: "Unread",   from: "Contract System", actionLabel: "Initiate Renewal" },
  { id: "N010", type: "Approval",  title: "Exception Leave — Arjun Patra",       body: "Arjun Patra requested 5 days earned leave during project peak. Manager escalated for HR override.", time: "2 days ago", status: "Read", from: "Priya Menon", actionLabel: "Review Request" },
];

const TYPE_COLOR: Record<NotifType, "rose" | "violet" | "cyan" | "slate"> = {
  Critical: "rose", Approval: "violet", Broadcast: "cyan", Info: "slate",
};

const TYPE_ICON: Record<NotifType, typeof Bell> = {
  Critical: AlertTriangle, Approval: ClipboardCheck, Broadcast: Megaphone, Info: Bell,
};

export default function AdminNotifications() {
  const [notifs, setNotifs] = useState<Notif[]>(INITIAL_NOTIFS);
  const [filter, setFilter] = useState<NotifType | "All">("All");
  const { toast } = useToast();

  const visible = filter === "All" ? notifs : notifs.filter(n => n.type === filter);
  const unread = notifs.filter(n => n.status === "Unread").length;
  const critical = notifs.filter(n => n.type === "Critical" && n.status === "Unread").length;
  const approvals = notifs.filter(n => n.type === "Approval" && n.status === "Unread").length;
  const broadcasts = notifs.filter(n => n.type === "Broadcast").length;

  const markRead = (id: string) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, status: "Read" as const } : n));
  const dismiss = (id: string) => setNotifs(prev => prev.filter(n => n.id !== id));
  const handleAction = (n: Notif) => {
    markRead(n.id);
    toast({ title: n.actionLabel ?? "Action taken", description: `Navigating to ${n.type.toLowerCase()} item: ${n.title}` });
  };
  const markAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, status: n.status === "Unread" ? "Read" as const : n.status })));
    toast({ title: "All notifications marked as read" });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Notifications" }]}
        eyebrow="Overview"
        title="Admin Notifications"
        subtitle="Platform alerts, escalations, system events and approvals routed to admin operators."
        actions={
          <>
            <button onClick={markAllRead}
              className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
            </button>
            <button className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #b45309)` }}>
              <Megaphone className="w-3.5 h-3.5" /> New Broadcast
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Unread",          value: String(unread),    icon: Bell,          accent: VIOLET,  delta: "Across all types" },
          { label: "Critical Alerts", value: String(critical),  icon: AlertTriangle, accent: "#dc2626",delta: "Immediate action needed" },
          { label: "Pending Approvals",value: String(approvals),icon: ClipboardCheck,accent: GOLD,    delta: "Waiting for sign-off" },
          { label: "Broadcasts",      value: String(broadcasts),icon: Megaphone,     accent: NAVY,    delta: "Sent to all Rudlyners" },
        ]} />

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(["All","Critical","Approval","Broadcast","Info"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filter === f ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={filter === f ? { background: f === "Critical" ? "#dc2626" : `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {f === "All" ? "All" : f}
              {f === "All" && unread > 0 && <span className="ml-1.5 bg-violet-500 text-white text-[8px] rounded-full px-1.5 py-0.5">{unread}</span>}
            </button>
          ))}
        </div>

        <Card title={`Notifications (${visible.length})`}>
          {visible.length === 0 && (
            <div className="py-12 text-center text-slate-400 text-[13px]">No notifications in this category.</div>
          )}
          <div className="divide-y divide-slate-100">
            {visible.map(n => {
              const Icon = TYPE_ICON[n.type];
              const isUnread = n.status === "Unread";
              return (
                <div key={n.id} className={`flex items-start gap-4 px-5 py-4 hover:bg-slate-50/60 transition-colors ${isUnread ? "bg-violet-50/30" : ""}`}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      backgroundColor: n.type === "Critical" ? "#fef2f2" : n.type === "Approval" ? VIOLET + "18" : n.type === "Broadcast" ? NAVY + "18" : "#f8fafc",
                    }}>
                    <Icon className="w-4 h-4" style={{ color: n.type === "Critical" ? "#dc2626" : n.type === "Approval" ? VIOLET : n.type === "Broadcast" ? NAVY : "#94a3b8" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      {isUnread && <div className="w-2 h-2 rounded-full bg-violet-500 shrink-0" />}
                      <span className="text-[13px] font-black text-slate-900">{n.title}</span>
                      <Pill color={TYPE_COLOR[n.type]}>{n.type}</Pill>
                    </div>
                    <p className="text-[12px] text-slate-600 leading-relaxed mb-2">{n.body}</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-[10.5px] text-slate-400">From: <span className="font-semibold text-slate-500">{n.from}</span> · {n.time}</span>
                      {n.actionLabel && n.status !== "Actioned" && (
                        <button onClick={() => handleAction(n)}
                          className="px-3 py-1 text-[11px] font-bold rounded-lg text-white"
                          style={{ backgroundColor: n.type === "Critical" ? "#dc2626" : VIOLET }}>
                          {n.actionLabel}
                        </button>
                      )}
                      {isUnread && (
                        <button onClick={() => markRead(n.id)}
                          className="px-3 py-1 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                  <button onClick={() => dismiss(n.id)} aria-label="Dismiss"
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-300 hover:text-slate-500 shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      </Section>
    </div>
  );
}
