import { useState, useEffect } from "react";
import {
  Bell, CheckCircle2, AlertTriangle, IndianRupee, Award, Calendar,
  Briefcase, MessageSquare, GraduationCap, Filter, Check,
  Clock, ArrowRight, Zap, Shield, Inbox, MailOpen,
} from "lucide-react";
import { Link } from "wouter";
import PageBanner, { StatCard, SectionCard, B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { getClaims } from "@/lib/reimbursementStore";
import { getLeaveRequests } from "@/lib/leaveStore";
import { isRead, markNotificationRead, markAllNotificationsRead, NOTIF_EVENT } from "@/lib/notificationStore";

type Notif = {
  id: number; type: string; icon: any; color: string;
  title: string; body: string; time: string;
  href?: string; read: boolean; priority?: "high" | "medium" | "low";
};

const INITIAL: Notif[] = [
  { id: 1,  type: "Approval",  icon: CheckCircle2,  color: "#D97706", priority: "high",   title: "Leave request awaiting your approval",       body: "Rohit Kumar requested 3 days of casual leave (May 22–24). SLA: 24 hours.",            time: "2m ago",    href: "/approvals",   read: false },
  { id: 2,  type: "Payroll",   icon: IndianRupee,   color: "#059669", priority: "medium", title: "April 2026 payslip is now available",         body: "Net salary ₹1,42,580 credited on 1 May. Download your payslip from the Payroll module.", time: "1h ago",    href: "/payslips",    read: false },
  { id: 3,  type: "Review",    icon: Award,         color: "#7C3AED", priority: "high",   title: "Mid-year review window opens 20 May",         body: "Submit your self-appraisal by 31 May 2026. Your manager Priya Menon will review.",       time: "3h ago",    href: "/reviews",     read: false },
  { id: 4,  type: "Alert",     icon: AlertTriangle, color: "#DC2626", priority: "high",   title: "POSH training compliance — due in 5 days",    body: "Mandatory annual compliance. Failing to complete by 21 May may affect appraisal.",       time: "5h ago",    href: "/compliance",  read: false },
  { id: 5,  type: "Calendar",  icon: Calendar,      color: B.primary, priority: "low",    title: "Holiday calendar updated for FY27",           body: "16 holidays declared for FY 2026–27. View the full list under Policies → Leave Policy.", time: "Yesterday", href: "/policies",    read: true },
  { id: 6,  type: "Task",      icon: Briefcase,     color: B.primary, priority: "medium", title: "Project Nexus Alpha — milestone due in 3 days", body: "Campaign strategy document milestone (PNA-2024) is approaching its target date.",      time: "Yesterday", href: "/projects",    read: true },
  { id: 7,  type: "Message",   icon: MessageSquare, color: "#0891B2", priority: "low",    title: "New comment from Priya Menon",               body: "Replied to your sprint retro feedback: 'Great point on attribution — let's discuss.'",    time: "2 days",    href: "/announcements", read: true },
  { id: 8,  type: "Learning",  icon: GraduationCap, color: "#D97706", priority: "low",    title: "Course recommended: Cloud Security 201",      body: "Matches your career growth path. Rudlyn-sponsored · AWS · 6 hrs. Enrol free.",          time: "2 days",    href: "/courses",     read: true },
  { id: 9,  type: "Approval",  icon: CheckCircle2,  color: "#D97706", priority: "medium", title: "Reimbursement of ₹4,200 awaiting approval",  body: "Submitted by Anita Reddy for client travel to Mumbai (PNA-2024). Policy limit: ₹8k.",   time: "4 days",    href: "/approvals",   read: true },
  { id: 10, type: "Payroll",   icon: IndianRupee,   color: "#059669", priority: "low",    title: "Form 16 for AY 2024-25 generated",            body: "Your Form 16 is available in My Documents. Download and share with your CA.",           time: "1 week",    href: "/documents",   read: true },
];

const FILTERS = ["All", "Unread", "Approval", "Alert", "Payroll", "Review", "Task", "Learning", "Calendar", "Message"];

const PRIORITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  high:   { label: "High",   color: "#DC2626", bg: "#FEE2E2" },
  medium: { label: "Medium", color: "#D97706", bg: "#FEF3C7" },
  low:    { label: "Normal", color: "#059669", bg: "#D1FAE5" },
};

const QUICK_ACTIONS = [
  { icon: CheckCircle2, label: "Pending Approvals", href: "/approvals",   color: "#D97706" },
  { icon: IndianRupee,  label: "View Payslips",     href: "/payslips",    color: "#059669" },
  { icon: Award,        label: "Open Reviews",      href: "/reviews",     color: "#7C3AED" },
  { icon: Shield,       label: "Compliance",        href: "/compliance",  color: "#DC2626" },
  { icon: GraduationCap,label: "Learning Hub",      href: "/learning",    color: "#D97706" },
  { icon: Briefcase,    label: "My Projects",       href: "/projects",    color: B.primary },
];

function groupByTime(items: Notif[]) {
  const today: Notif[] = [], yesterday: Notif[] = [], older: Notif[] = [];
  items.forEach(n => {
    if (n.time.includes("ago") || n.time === "Today") today.push(n);
    else if (n.time === "Yesterday") yesterday.push(n);
    else older.push(n);
  });
  return [
    { label: "Today", items: today },
    { label: "Yesterday", items: yesterday },
    { label: "Earlier this week", items: older },
  ].filter(g => g.items.length > 0);
}

// Merge the static notification list with persisted read-state. An item is
// read if it was seeded read OR the user has marked it read (persisted).
function withReadState(): Notif[] {
  return INITIAL.map(n => ({ ...n, read: n.read || isRead("employee", n.id) }));
}

export default function Notifications() {
  const { toast } = useToast();
  const [items, setItems] = useState<Notif[]>(withReadState);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const sync = () => setItems(withReadState());
    window.addEventListener(NOTIF_EVENT, sync);
    return () => window.removeEventListener(NOTIF_EVENT, sync);
  }, []);

  const filtered = items.filter(n =>
    filter === "All" ? true : filter === "Unread" ? !n.read : n.type === filter
  );

  const unreadCount   = items.filter(i => !i.read).length;
  // Derive Pending Approvals from the actual approvals stores (same source as the
  // Approvals page) so marking notifications read never changes this KPI.
  const pendingClaims = getClaims().filter(c => c.empId !== "RUD-2024-0847" && c.status === "Pending").length;
  const pendingLeaveAcks = getLeaveRequests().filter(r => r.handover === "Arjun Patra" && r.clientStatus === "pending").length;
  const approvalCount = pendingClaims + pendingLeaveAcks;
  const alertCount    = items.filter(i => i.type === "Alert").length;
  const todayCount    = items.filter(i => i.time.includes("ago")).length;

  const markAllRead = () => {
    markAllNotificationsRead("employee", items.map(i => i.id));
    setItems(withReadState());
    toast({ title: "All notifications marked read", description: "Your inbox is clear" });
  };

  const markRead = (id: number) => {
    markNotificationRead("employee", id);
    setItems(withReadState());
  };

  const groups = groupByTime(filtered);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Notifications"
        subtitle="Approvals · Payroll · Reviews · Alerts · Learning — all your Rudlyn updates in one inbox"
        image={IMGS.announcements}
        badge={{ label: `${unreadCount} unread` }}
        actions={
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all"
          >
            <Check className="w-3.5 h-3.5" /> Mark all read
          </button>
        }
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Unread"           value={String(unreadCount)}   icon={MailOpen}     color={unreadCount > 0 ? B.primary : B.emerald}  sub="Need your attention" />
          <StatCard label="Pending Approvals" value={String(approvalCount)} icon={CheckCircle2} color="#D97706"  sub="SLA: 24 hrs each" />
          <StatCard label="Active Alerts"     value={String(alertCount)}    icon={AlertTriangle} color="#DC2626" sub="Compliance & action" />
          <StatCard label="Today"             value={String(todayCount)}    icon={Clock}        color={B.primary} sub="New since login" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main notifications feed */}
          <div className="lg:col-span-2 space-y-5">

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400">Filter</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-2.5">
                {FILTERS.map(f => {
                  const cnt = f === "All" ? items.length : f === "Unread" ? unreadCount : items.filter(i => i.type === f).length;
                  return (
                    <button key={f} onClick={() => setFilter(f)}
                      className="text-[11.5px] font-bold px-3 py-1.5 rounded-full border transition-all"
                      style={filter === f
                        ? { backgroundColor: B.primary, color: "white", borderColor: B.primary }
                        : { backgroundColor: "white", color: "#64748b", borderColor: "#e2e8f0" }}>
                      {f} {cnt > 0 && <span className="opacity-70">({cnt})</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grouped feed */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: B.primary + "10" }}>
                  <Inbox className="w-8 h-8" style={{ color: B.primary }} />
                </div>
                <p className="text-[14px] font-black text-slate-700 mb-1">All clear</p>
                <p className="text-[12px] text-slate-400">No notifications match this filter</p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map(g => (
                  <div key={g.label}>
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 px-1 mb-2">{g.label}</p>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                      <div className="divide-y divide-slate-50">
                        {g.items.map(n => {
                          const pc = n.priority ? PRIORITY_CONFIG[n.priority] : null;
                          const card = (
                            <div
                              onClick={() => markRead(n.id)}
                              className={`flex items-start gap-4 px-5 py-4 transition-all cursor-pointer group ${n.read ? "hover:bg-slate-50/60" : "bg-blue-50/30 hover:bg-blue-50/50"}`}
                            >
                              {/* Unread indicator */}
                              <div className="pt-2 shrink-0">
                                <div className={`w-2 h-2 rounded-full transition-all ${n.read ? "bg-transparent" : ""}`}
                                  style={!n.read ? { backgroundColor: B.primary } : {}} />
                              </div>

                              {/* Icon */}
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: n.color + "15" }}>
                                <n.icon className="w-5 h-5" style={{ color: n.color }} />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full" style={{ backgroundColor: n.color + "12", color: n.color }}>
                                    {n.type}
                                  </span>
                                  {pc && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: pc.bg, color: pc.color }}>
                                      {pc.label}
                                    </span>
                                  )}
                                </div>
                                <p className={`text-[13.5px] mt-1 leading-snug group-hover:text-[#0a579f] transition-colors ${n.read ? "font-semibold text-slate-700" : "font-black text-slate-900"}`}>
                                  {n.title}
                                </p>
                                <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">{n.body}</p>
                              </div>

                              {/* Time + arrow */}
                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <span className="text-[10.5px] text-slate-400 whitespace-nowrap">{n.time}</span>
                                <ArrowRight className="w-4 h-4 text-slate-200 group-hover:text-[#0a579f] transition-colors" />
                              </div>
                            </div>
                          );
                          return n.href
                            ? <Link key={n.id} href={n.href}>{card}</Link>
                            : <div key={n.id}>{card}</div>;
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Quick action hub */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: B.gold }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Quick Actions</h3>
              </div>
              <div className="space-y-1">
                {QUICK_ACTIONS.map(a => (
                  <Link key={a.href} href={a.href}>
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: a.color + "12" }}>
                        <a.icon className="w-3.5 h-3.5" style={{ color: a.color }} />
                      </div>
                      <span className="text-[12.5px] font-semibold text-slate-700 group-hover:text-[#0a579f] transition-colors flex-1">{a.label}</span>
                      <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#0a579f] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Notification breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-4 h-4" style={{ color: B.primary }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Breakdown</h3>
              </div>
              <div className="space-y-3">
                {[
                  { type: "Approval", color: "#D97706", icon: CheckCircle2 },
                  { type: "Payroll",  color: "#059669", icon: IndianRupee },
                  { type: "Review",   color: "#7C3AED", icon: Award },
                  { type: "Alert",    color: "#DC2626", icon: AlertTriangle },
                  { type: "Learning", color: "#D97706", icon: GraduationCap },
                  { type: "Task",     color: B.primary,  icon: Briefcase },
                ].map(({ type, color, icon: Icon }) => {
                  const total = items.filter(i => i.type === type).length;
                  const unread = items.filter(i => i.type === type && !i.read).length;
                  return (
                    <button key={type} onClick={() => setFilter(type)}
                      className="w-full flex items-center gap-2.5 group hover:bg-slate-50 p-1.5 rounded-lg transition-colors text-left">
                      <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: color + "15" }}>
                        <Icon className="w-3 h-3" style={{ color }} />
                      </div>
                      <span className="text-[12px] font-semibold text-slate-600 group-hover:text-[#0a579f] transition-colors flex-1">{type}</span>
                      {unread > 0 && (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: color }}>
                          {unread} new
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 font-semibold">{total}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compliance alert box */}
            <div className="rounded-2xl p-4 border border-red-200" style={{ background: "linear-gradient(135deg, #FEF2F2 0%, #FFF5F5 100%)" }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-[11px] font-black uppercase tracking-wider text-red-700">Action Required</span>
              </div>
              <p className="text-[12.5px] font-bold text-red-800 mb-1">POSH compliance due in 5 days</p>
              <p className="text-[11.5px] text-red-600 leading-relaxed mb-3">Complete your mandatory POSH awareness training before 21 May 2026 to remain compliant.</p>
              <Link href="/compliance">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-red-700 hover:text-red-900 transition-colors">
                  Complete now <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
