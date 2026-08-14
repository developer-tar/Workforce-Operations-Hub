import { useState, useEffect } from "react";
import { Bell, BellRing, ClipboardCheck, Receipt, Award, BarChart3, FileText, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { CLIENT_NOTIFICATIONS } from "@/lib/clientData";
import { isRead, markNotificationRead, markAllNotificationsRead, NOTIF_EVENT } from "@/lib/notificationStore";

const ICONS = { approval: ClipboardCheck, invoice: Receipt, promotion: Award, report: BarChart3, contract: FileText } as const;
const COLORS = { approval: "#d97706", invoice: "#10b981", promotion: "#7c3aed", report: "#0a579f", contract: "#e11d74" } as const;
const TARGETS = { approval: "/client/approvals", invoice: "/client/billing", promotion: "/client/promotions", report: "/client/reports", contract: "/client/contracts" } as const;

// Merge static client notifications with persisted read-state. An item stays
// unread only if it was seeded unread AND the user hasn't marked it read.
function withReadState() {
  return CLIENT_NOTIFICATIONS.map(n => ({ ...n, unread: n.unread && !isRead("client", n.id) }));
}

export default function ClientNotifications() {
  const [list, setList] = useState(withReadState);
  const unread = list.filter(n => n.unread).length;

  useEffect(() => {
    const sync = () => setList(withReadState());
    window.addEventListener(NOTIF_EVENT, sync);
    return () => window.removeEventListener(NOTIF_EVENT, sync);
  }, []);

  const markAll = () => {
    markAllNotificationsRead("client", CLIENT_NOTIFICATIONS.map(n => n.id));
    setList(withReadState());
  };
  const markOne = (id: string) => {
    markNotificationRead("client", id);
    setList(withReadState());
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Notifications" subtitle="Live alerts from your Rudlyn engagement · Approvals, billing, promotions, reports"
        image={IMGS.announcements} badge={{ label: `${unread} unread` }}
        actions={
          unread > 0 && (
            <button onClick={markAll} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11.5px] font-bold bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-colors">
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
            </button>
          )
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Unread"        value={String(unread)}                                              icon={BellRing}        color="#dc2626"  sub="New since last visit" />
          <StatCard label="Total"         value={String(list.length)}                                         icon={Bell}            color={B.primary} sub="Last 30 days" />
          <StatCard label="Approvals"     value={String(list.filter(n => n.type === "approval").length)}     icon={ClipboardCheck}  color={B.gold}    sub="Need attention" />
          <StatCard label="Billing"       value={String(list.filter(n => n.type === "invoice").length)}      icon={Receipt}         color={B.emerald} sub="Invoice activity" />
        </div>

        <SectionCard title="Activity feed">
          <div className="space-y-2.5">
            {list.map(n => {
              const Icon = ICONS[n.type as keyof typeof ICONS];
              const color = COLORS[n.type as keyof typeof COLORS];
              const href = TARGETS[n.type as keyof typeof TARGETS];
              return (
                <Link key={n.id} href={href}>
                  <div onClick={() => markOne(n.id)} className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${n.unread ? "border-slate-300 bg-white shadow-sm" : "border-slate-200 bg-slate-50/50 hover:bg-white"}`}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: color + "18" }}>
                      <Icon className="w-4 h-4" style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-[12.5px] ${n.unread ? "font-black text-slate-900" : "font-semibold text-slate-700"}`}>{n.title}</span>
                        {n.unread && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />}
                      </div>
                      <div className="text-[11.5px] text-slate-500 mt-0.5">{n.detail}</div>
                    </div>
                    <div className="text-[10.5px] text-slate-400 shrink-0 whitespace-nowrap">{n.time}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
