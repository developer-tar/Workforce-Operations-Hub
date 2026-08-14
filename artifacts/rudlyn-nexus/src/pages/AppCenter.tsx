import { useState, useEffect } from "react";
import { LOCAL_SUMMARY, LOCAL_ANNOUNCEMENTS, LOCAL_LEAVE_BALANCE, LOCAL_MEETINGS, LOCAL_COMPLIANCE, LOCAL_ACTIVITIES } from "@/lib/localData";
import { getLeaveRequests } from "@/lib/leaveStore";
import { getClaims } from "@/lib/reimbursementStore";
import { DISMISSED_EVENT, getDismissedApprovals, dismissApproval } from "@/lib/miscStores";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard, Briefcase, Clock, IndianRupee,
  GraduationCap, Award, TrendingUp, BrainCircuit, LifeBuoy,
  FileText, HeartPulse, Wallet, ChevronLeft, ChevronRight,
  Sparkles, ClipboardCheck, User, Building2,
  Calendar, AlertTriangle, ShieldCheck, Activity,
  CheckCircle2, XCircle, Zap, BookOpen, LineChart,
  UserCog, Coffee, Lightbulb, MessageSquare, ArrowRight,
  CalendarDays, Star, Layers, BarChart3, Globe2,
  Target, Newspaper, Users, Rocket,
} from "lucide-react";
import { Link } from "wouter";

// ── Brand palette ─────────────────────────────────────────────────────────────
const B = {
  primary:   "#0a579f",
  primaryDk: "#07305a",
  primaryMd: "#083d7a",
  bg:        "#f4f7fb",
  cyan:      "#4fd1ff",
  gold:      "#e8c46a",
};

// ── Images ────────────────────────────────────────────────────────────────────
const IMG = {
  hero:     "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=85&fit=crop",
  hero2:    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&q=85&fit=crop",
  hero3:    "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1600&q=85&fit=crop",
  work:     "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=80&fit=crop",
  finance:  "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=80&fit=crop",
  growth:   "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&q=80&fit=crop",
  people:   "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=80&fit=crop",
  ai:       "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=900&q=80&fit=crop",
  news1:    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=700&q=80&fit=crop",
  news2:    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=700&q=80&fit=crop",
  news3:    "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=700&q=80&fit=crop",
  news4:    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=700&q=80&fit=crop",
  culture:  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&q=80&fit=crop",
  learning: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80&fit=crop",
  career:   "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80&fit=crop",
  wellness: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&fit=crop",
};

const NEWS_IMAGES = [IMG.news1, IMG.news2, IMG.news3, IMG.news4, IMG.culture];

// ── App sections ──────────────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: "work", label: "Work & Collaboration", color: B.primary, image: IMG.work,
    modules: [
      { id: "my-workspace", title: "My Workspace",     subtitle: "Know Rudlyn",       desc: "Your personal hub for work, news and daily updates",       icon: LayoutDashboard, href: "/dashboard",    bg: B.primaryDk, iconBg: B.cyan,    star: true },
      { id: "projects",     title: "Projects",         subtitle: "Active deliveries", desc: "Track milestones, risks, and delivery status",             icon: Briefcase,       href: "/projects",     bg: B.primaryMd, iconBg: B.cyan },
      { id: "tasks",        title: "Tasks & Approvals",subtitle: "Approvals & tasks", desc: "Pending approvals and tasks from your reportees",          icon: ClipboardCheck,  href: "/tasks",        bg: B.primaryDk, iconBg: B.primary },
      { id: "timesheet",    title: "Timesheet",        subtitle: "Enter your time",   desc: "Enter and submit your daily working hours",               icon: Clock,           href: "/timesheet",    bg: B.primaryMd, iconBg: B.cyan },
      { id: "helpdesk",     title: "Helpdesk",         subtitle: "Tickets & guides",  desc: "Submit support tickets and access user guides",           icon: LifeBuoy,        href: "/helpdesk",     bg: B.primaryDk, iconBg: B.primary },
      { id: "feedback",     title: "Feedback",         subtitle: "Share your voice",  desc: "Submit feedback and suggestions to leadership",           icon: MessageSquare,   href: "/feedback",     bg: B.primaryMd, iconBg: B.cyan },
    ],
  },
  {
    id: "finance", label: "Finance & Payroll", color: "#0e7a5a", image: IMG.finance,
    modules: [
      { id: "payroll",        title: "Payroll",        subtitle: "Compensation",   desc: "View payslips, tax forms, and salary breakdown",          icon: IndianRupee, href: "/payroll",        bg: "#064E3B", iconBg: "#10B981" },
      { id: "payslips",       title: "Payslips",       subtitle: "Monthly slips",  desc: "Download and view your monthly payslip history",         icon: FileText,   href: "/payslips",       bg: "#0D3B2E", iconBg: "#34D399" },
      { id: "reimbursements", title: "Reimbursements", subtitle: "Expense claims", desc: "Submit and track travel and expense reimbursements",     icon: Wallet,     href: "/reimbursements", bg: B.primaryDk, iconBg: B.cyan },
      { id: "benefits",       title: "Benefits",       subtitle: "Perks & cover",  desc: "Explore insurance, allowances, ESOP and wellness perks",  icon: Coffee,     href: "/benefits",       bg: "#064E3B", iconBg: "#10B981" },
      { id: "goals-fin",      title: "Investments",    subtitle: "Financial goals", desc: "Track your financial goals and investment declarations", icon: BarChart3,  href: "/investments",    bg: B.primaryMd, iconBg: B.cyan },
    ],
  },
  {
    id: "growth", label: "Growth & Learning", color: B.gold, image: IMG.growth,
    modules: [
      { id: "learning",        title: "Learning Hub",      subtitle: "Learning & growth",   desc: "Grow your skills and shape your career at Rudlyn",      icon: GraduationCap, href: "/learning",      bg: B.primaryMd, iconBg: B.cyan },
      { id: "certifications",  title: "Certifications",    subtitle: "Badges & skills",     desc: "Earn credentials and track professional badges",        icon: Award,         href: "/certifications", bg: B.primaryDk, iconBg: B.gold },
      { id: "career",          title: "Career Growth",     subtitle: "Goals & performance", desc: "View and track your goals and performance details",     icon: TrendingUp,    href: "/performance",   bg: "#0B2D1F",   iconBg: "#10B981" },
      { id: "reviews",         title: "Reviews",           subtitle: "Performance cycle",   desc: "Participate in your annual and mid-year review cycles", icon: Star,          href: "/reviews",       bg: B.primaryDk, iconBg: B.gold },
      { id: "courses",         title: "Courses",           subtitle: "Curated learning",    desc: "Browse curated courses from Udemy, Coursera and more",  icon: BookOpen,      href: "/courses",       bg: B.primaryMd, iconBg: B.cyan },
      { id: "ideas",           title: "Ideas Lab",         subtitle: "Innovate together",   desc: "Submit ideas and vote on innovation initiatives",       icon: Lightbulb,     href: "/ideas",         bg: B.primaryDk, iconBg: B.gold },
    ],
  },
  {
    id: "people", label: "People & HR", color: "#7C3AED", image: IMG.people,
    modules: [
      { id: "hr",            title: "HR Services",   subtitle: "Letters · Payroll · Benefits",   desc: "Letter requests, payroll queries, transfers, and people-ops services",  icon: HeartPulse, href: "/hr-services", bg: "#3B0764",   iconBg: "#A855F7" },
      { id: "leave",         title: "Leave",         subtitle: "Time off",             desc: "Apply for leave, view balance and leave history",     icon: CalendarDays,href: "/leave",     bg: "#2D1B69",   iconBg: B.cyan },
      { id: "my-profile",    title: "My Profile",    subtitle: "Personal info",        desc: "Update your personal and professional details",      icon: User,       href: "/profile",    bg: B.primaryDk, iconBg: B.primary },
      { id: "internal-jobs", title: "Internal Jobs", subtitle: "Career opportunities", desc: "Explore open positions and internal mobility",       icon: Building2,  href: "/jobs",       bg: B.primaryMd, iconBg: B.cyan },
      { id: "org-chart",     title: "Org Chart",     subtitle: "Team structure",       desc: "Explore team hierarchy and connect with colleagues", icon: Users,      href: "/org-chart",  bg: "#3B0764",   iconBg: "#A855F7" },
      { id: "wellness",      title: "Wellness",       subtitle: "Health & wellbeing",  desc: "Access wellness programs, counselling, and EAP",    icon: Globe2,     href: "/wellness",   bg: B.primaryMd, iconBg: B.cyan },
    ],
  },
  {
    id: "operations", label: "Operations & Governance", color: "#0e7a5a", image: IMG.ai,
    modules: [
      { id: "compliance",    title: "Compliance",    subtitle: "Mandatory training",  desc: "Track and complete your mandatory compliance training", icon: ShieldCheck,  href: "/compliance",  bg: "#064E3B",   iconBg: "#10B981" },
      { id: "policies",      title: "Policies",      subtitle: "Company policies",    desc: "Access all company policies and code of conduct",      icon: Layers,       href: "/policies",    bg: B.primaryDk, iconBg: B.primary },
      { id: "goals",         title: "Goals & OKRs",  subtitle: "Objectives",          desc: "Set and track your quarterly and annual OKRs",        icon: Target,       href: "/performance", bg: B.primaryMd, iconBg: B.cyan },
      { id: "announcements", title: "Announcements", subtitle: "Company updates",     desc: "Read the latest news and updates from leadership",    icon: Newspaper,    href: "/announcements",bg: B.primaryDk, iconBg: B.gold },
    ],
  },
  {
    id: "ai", label: "AI & Productivity", color: B.cyan, image: IMG.ai,
    modules: [
      { id: "ai-assistant", title: "AI Assistant",  subtitle: "Nexus Copilot",    desc: "Your intelligent enterprise assistant powered by AI",   icon: BrainCircuit, href: "/ai-workspace", bg: B.primaryDk, iconBg: B.cyan },
      { id: "documents",    title: "Documents",     subtitle: "Document vault",   desc: "Access letters, certificates, and official documents",  icon: FileText,     href: "/documents",   bg: B.primaryMd, iconBg: B.primary },
      { id: "analytics",    title: "Analytics",     subtitle: "Insights",         desc: "Explore workforce analytics and utilization reports",   icon: BarChart3,    href: "/workforce-analytics", bg: "#0B2D1F",   iconBg: "#10B981" },
      { id: "innovation",   title: "Innovation Hub",subtitle: "R&D initiatives",  desc: "Discover ongoing R&D and innovation programmes",       icon: Rocket,       href: "/innovation",  bg: B.primaryDk, iconBg: B.gold },
    ],
  },
];

// ── Utilities ─────────────────────────────────────────────────────────────────

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// ── Welcome banner ────────────────────────────────────────────────────────────

function WelcomeBanner({ summary }: { summary?: any }) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const QUICK_ACTIONS = [
    { label: "Apply Leave",    href: "/leave",         icon: CalendarDays },
    { label: "Log Hours",      href: "/timesheet",     icon: Clock },
    { label: "Raise Ticket",   href: "/helpdesk",      icon: LifeBuoy },
    { label: "View Payslip",   href: "/payslips",      icon: FileText },
    { label: "Browse Courses", href: "/learning",      icon: GraduationCap },
    { label: "AI Assistant",   href: "/ai-workspace",  icon: BrainCircuit },
  ];

  return (
    <div
      className="relative rounded-2xl overflow-hidden px-8 py-7"
      style={{ background: `linear-gradient(135deg, ${B.primaryDk} 0%, ${B.primary} 60%, #0d5fa8 100%)` }}
    >
      {/* Gold shimmer top */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent 10%, ${B.gold} 50%, transparent 90%)` }} />
      {/* Decorative circles */}
      <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full border-[24px] border-white/5" />
      <div className="absolute -right-4 -top-4 w-32 h-32 rounded-full border-[16px] border-white/5" />
      <div className="absolute right-32 bottom-0 w-20 h-20 rounded-full border-[10px] border-white/5" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <p className="text-[12px] font-medium mb-1" style={{ color: B.cyan }}>
            {time.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h2 className="text-[22px] font-black text-white leading-tight">
            {greeting()}, <span style={{ color: B.cyan }}>Arjun Patra</span> 👋
          </h2>
          <p className="text-[13px] text-white/55 mt-1">
            {(summary?.pendingApprovals ?? 0) > 0
              ? `You have ${summary.pendingApprovals} pending approvals and ${summary?.tasksDue ?? 0} tasks due today.`
              : "Welcome back. Everything looks on track today."}
          </p>
        </div>
        {/* Quick action pills */}
        <div className="flex flex-wrap gap-2 shrink-0">
          {QUICK_ACTIONS.map(qa => (
            <Link key={qa.label} href={qa.href}>
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white/80 hover:text-white cursor-pointer transition-all hover:-translate-y-0.5 border border-white/15 hover:border-white/30"
                style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
              >
                <qa.icon className="w-3 h-3" style={{ color: B.cyan }} />
                {qa.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Live stats strip ──────────────────────────────────────────────────────────

function LiveStats({ summary, projects, leaveBalance }: { summary?: any; projects?: any[]; leaveBalance?: any }) {
  const stats = [
    {
      label: "UTILIZATION",
      value: summary?.utilizationPercent != null ? `${summary.utilizationPercent}%` : "—",
      sub: "This month",
      icon: BarChart3,
      color: B.primary,
      trend: "+2.1%",
    },
    {
      label: "ACTIVE ENGAGEMENT",
      value: "1",
      sub: "Project Nexus Alpha",
      icon: Briefcase,
      color: "#059669",
      trend: null,
    },
    {
      label: "LEAVE BALANCE",
      value: leaveBalance?.annual != null ? `${leaveBalance.annual} days` : "—",
      sub: "Annual remaining",
      icon: CalendarDays,
      color: "#7C3AED",
      trend: null,
    },
    {
      label: "TASKS DUE",
      value: summary?.tasksDue != null ? String(summary.tasksDue) : "—",
      sub: "Due today",
      icon: CheckCircle2,
      color: summary?.tasksDue > 0 ? "#DC2626" : "#059669",
      trend: null,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold tracking-tight" style={{ color: B.primary }}>Operational Overview</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border" style={{ background: "#dcfce7", borderColor: "#86efac" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Live Data</span>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start gap-4 group hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: s.color + "15" }}>
              <s.icon className="w-5 h-5" style={{ color: s.color }} />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{s.label}</p>
              <p className="text-[26px] font-black leading-none" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[11px] text-slate-400 mt-1">{s.sub}</p>
              {s.trend && (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full mt-1 inline-block">{s.trend} vs last month</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── My Today ──────────────────────────────────────────────────────────────────

function buildMyTodayApprovals() {
  const leave = getLeaveRequests()
    .filter(r => r.clientStatus === "pending" || r.hrStatus === "pending")
    .map((r, i) => ({ id: i + 1, title: r.leaveType + " Leave — " + r.from, module: "Leave", requestedBy: r.empName }));
  const reimb = getClaims()
    .filter(r => r.status === "Pending")
    .map((r, i) => ({ id: i + 10000, title: r.category + " — ₹" + r.amount.toLocaleString("en-IN"), module: "Reimbursement", requestedBy: r.empName }));
  return [...leave, ...reimb];
}

function MyToday() {
  const { toast } = useToast();
  const [dismissed, setDismissed] = useState<Set<number>>(() => getDismissedApprovals());
  useEffect(() => {
    const sync = () => setDismissed(getDismissedApprovals());
    window.addEventListener(DISMISSED_EVENT, sync);
    return () => window.removeEventListener(DISMISSED_EVENT, sync);
  }, []);
  const allApprovals = buildMyTodayApprovals();
  const approvals = allApprovals.filter(a => !dismissed.has(a.id));
  const meetings = LOCAL_MEETINGS;
  const compliance = LOCAL_COMPLIANCE;
  const activities = LOCAL_ACTIVITIES;
  const loadingApprovals = false;

  const handleApproval = (id: number, action: string) => {
    dismissApproval(id);
    setDismissed(getDismissedApprovals());
    const item = allApprovals.find(a => a.id === id);
    toast({ title: action === "approve" ? "Approved" : "Rejected", description: item?.title ?? "Request actioned" });
  };

  const pendingCompliance = compliance.filter(c => c.status !== "completed").slice(0, 3);

  const cardHeader = (icon: React.ReactNode, label: string, badge?: React.ReactNode, gradient?: string) => (
    <>
      <div className="h-1 rounded-t-2xl" style={{ background: gradient ?? `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50">
        <div className="flex items-center gap-2">{icon}<span className="text-[12px] font-bold text-slate-700">{label}</span></div>
        {badge}
      </div>
    </>
  );

  const iconChip = (el: React.ReactElement, color: string) => (
    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + "18" }}>
      {el}
    </div>
  );

  const countBadge = (n: number, color: string) => (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border" style={{ background: color + "12", color, borderColor: color + "30" }}>{n}</span>
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-[14px] font-bold tracking-tight" style={{ color: B.primary }}>My Today</span>
        <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
        <span className="text-[11px] text-slate-400 font-medium">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Approvals */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {cardHeader(
            iconChip(<ClipboardCheck className="w-3.5 h-3.5" style={{ color: B.primary }} />, B.primary),
            "Approvals Pending",
            (approvals?.length ?? 0) > 0 ? countBadge(approvals!.length, B.primary) : undefined,
          )}
          <div className="px-3 py-3 space-y-2">
            {loadingApprovals ? <div className="h-14 bg-slate-50 rounded-xl animate-pulse" />
              : (approvals?.length ?? 0) === 0 ? <p className="text-[12px] text-slate-400 py-4 text-center">No pending approvals</p>
              : approvals!.slice(0, 2).map(item => (
                <div key={item.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-slate-800 line-clamp-1 text-[12px]">{item.title}</span>
                    <span className="text-[9px] text-slate-400 ml-2 shrink-0 bg-white border border-slate-200 px-1.5 py-0.5 rounded-full">{item.module}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-2">By {item.requestedBy}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleApproval(item.id, "approve")} className="flex-1 text-white text-[11px] py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition-all hover:opacity-90 shadow-sm" style={{ backgroundColor: B.primary }}>
                      <CheckCircle2 className="w-3 h-3" /> Approve
                    </button>
                    <button onClick={() => handleApproval(item.id, "reject")} className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[11px] py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors">
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Meetings */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {cardHeader(
            iconChip(<Calendar className="w-3.5 h-3.5" style={{ color: B.primary }} />, B.cyan),
            "Today's Meetings",
            (meetings?.length ?? 0) > 0 ? countBadge(meetings!.length, "#0891B2") : undefined,
            `linear-gradient(90deg, ${B.cyan}, ${B.primary})`,
          )}
          <div className="px-4 py-3 space-y-3">
            {(meetings?.length ?? 0) === 0
              ? <p className="text-[12px] text-slate-400 py-4 text-center">No meetings scheduled</p>
              : meetings!.slice(0, 4).map(m => (
                <div key={m.id} className="flex gap-3 items-start">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: B.cyan }} />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-slate-800 leading-tight line-clamp-1">{m.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{m.startTime} – {m.endTime} · {m.attendeesCount} people</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Compliance */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {cardHeader(
            iconChip(<ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />, "#059669"),
            "Compliance",
            pendingCompliance.some(c => c.mandatory) ? <span className="bg-rose-50 text-rose-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-rose-100">MANDATORY</span> : undefined,
            "linear-gradient(90deg, #059669, #34d399)",
          )}
          <div className="px-4 py-3 space-y-3">
            {pendingCompliance.length === 0
              ? <p className="text-[12px] text-emerald-600 font-medium py-4 text-center">All compliance up to date ✓</p>
              : pendingCompliance.map(item => (
                <div key={item.id}>
                  <div className="flex items-start gap-2 mb-1.5">
                    <AlertTriangle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${item.mandatory ? "text-rose-500" : "text-amber-400"}`} />
                    <p className="text-[12px] font-medium text-slate-800 leading-tight line-clamp-1">{item.title}</p>
                  </div>
                  <div className="flex items-center gap-2 pl-5">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${item.mandatory ? "bg-rose-400" : "bg-amber-400"}`} style={{ width: `${item.completionPercent}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">{item.completionPercent}%</span>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Activity */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {cardHeader(
            iconChip(<Activity className="w-3.5 h-3.5" style={{ color: B.primary }} />, B.gold),
            "Activity Feed",
            undefined,
            `linear-gradient(90deg, ${B.gold}, ${B.cyan})`,
          )}
          <div className="px-4 py-3 space-y-3">
            {activities?.slice(0, 4).map(a => (
              <div key={a.id} className="flex gap-2.5 items-start">
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[9px] font-bold text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${B.primary} 0%, ${B.cyan} 100%)` }}>
                  {a.actor?.[0] ?? "?"}
                </div>
                <div className="min-w-0">
                  <p className="text-[11.5px] text-slate-700 leading-snug">
                    <span className="font-semibold text-slate-800">{a.actor}</span>{" "}
                    <span className="text-slate-500">{a.description}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{a.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Company News ──────────────────────────────────────────────────────────────

function CompanyNews({ announcements }: { announcements?: any[] }) {
  const items = (announcements ?? []).slice(0, 3);
  if (items.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Newspaper className="w-4 h-4" style={{ color: B.primary }} />
        <span className="text-[14px] font-bold tracking-tight" style={{ color: B.primary }}>Company News & Announcements</span>
        <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
        <Link href="/announcements">
          <span className="text-[11px] font-semibold hover:underline flex items-center gap-1" style={{ color: B.primary }}>
            View all <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((ann, i) => (
          <Link key={ann.id} href={ann.id ? `/announcements/${ann.id}` : "/announcements"}>
          <div
            className="group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl flex flex-col"
            style={{ minHeight: 240 }}
          >
            {/* Photo */}
            <div
              className="h-32 relative overflow-hidden"
              style={{ backgroundImage: `url(${NEWS_IMAGES[i % NEWS_IMAGES.length]})`, backgroundSize: "cover", backgroundPosition: "center" }}
            >
              <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 30%, ${B.primaryDk}cc 100%)` }} />
              <span
                className="absolute top-3 left-3 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                style={{ background: `${B.gold}25`, color: B.gold, border: `1px solid ${B.gold}40`, backdropFilter: "blur(4px)" }}
              >
                {ann.category}
              </span>
            </div>
            {/* Content */}
            <div className="flex-1 bg-white p-4 flex flex-col border-l border-r border-b border-slate-100 rounded-b-2xl">
              <h4 className="text-[13px] font-bold text-slate-800 leading-snug line-clamp-2 mb-1.5 group-hover:text-[#0a579f] transition-colors">
                {ann.title}
              </h4>
              <p className="text-[11.5px] text-slate-500 leading-relaxed line-clamp-2 flex-1">
                {ann.content?.slice(0, 100)}{(ann.content?.length ?? 0) > 100 ? "…" : ""}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] text-slate-400 font-medium">{ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Recently"}</span>
                <span className="text-[11px] font-semibold flex items-center gap-1 group-hover:gap-1.5 transition-all" style={{ color: B.primary }}>
                  Read more <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ── Section banner ────────────────────────────────────────────────────────────

function SectionBanner({ section }: { section: typeof SECTIONS[0] }) {
  return (
    <div className="flex items-center gap-4 mb-4">
      <div className="relative h-10 w-28 rounded-lg overflow-hidden shrink-0 shadow-sm"
        style={{ backgroundImage: `url(${section.image})`, backgroundSize: "cover", backgroundPosition: "center" }}
      >
        <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${section.color}cc 0%, transparent 100%)` }} />
      </div>
      <div className="flex items-center gap-3 flex-1">
        <span className="text-[14px] font-bold tracking-tight" style={{ color: B.primary }}>{section.label}</span>
        <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider"
          style={{ background: section.color + "15", color: section.color }}>
          {section.modules.length} apps
        </span>
      </div>
    </div>
  );
}

// ── App tile ──────────────────────────────────────────────────────────────────

function AppTile({ mod }: { mod: typeof SECTIONS[0]["modules"][0] }) {
  return (
    <Link href={mod.href}>
      <div
        className="relative rounded-xl overflow-hidden cursor-pointer group transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl flex flex-col p-4 border border-white/5"
        style={{ backgroundColor: mod.bg, height: 165 }}
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: "linear-gradient(135deg, rgba(79,209,255,0.07) 0%, transparent 60%)" }} />
        <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-10 group-hover:opacity-25 transition-opacity"
          style={{ backgroundColor: mod.iconBg }} />

        <div className="flex items-start justify-between mb-auto relative z-10">
          <div className="flex items-start gap-1.5 pr-2 min-w-0">
            {(mod as any).star && <Sparkles className="w-3 h-3 shrink-0 mt-0.5" style={{ color: B.gold }} />}
            <p className="text-[13px] font-bold text-white leading-snug">{mod.title}</p>
          </div>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg"
            style={{ backgroundColor: mod.iconBg + "40", border: `1px solid ${mod.iconBg}55` }}>
            <mod.icon className="w-[18px] h-[18px] text-white" />
          </div>
        </div>
        <div className="mt-2 relative z-10">
          <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1.5">{mod.subtitle}</p>
          <p className="text-[11px] text-white/55 leading-relaxed line-clamp-2">{mod.desc}</p>
        </div>
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-60 transition-opacity">
          <ArrowRight className="w-3.5 h-3.5 text-white" />
        </div>
      </div>
    </Link>
  );
}

function Section({ section }: { section: typeof SECTIONS[0] }) {
  return (
    <div>
      <SectionBanner section={section} />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {section.modules.map(mod => <AppTile key={mod.id} mod={mod} />)}
      </div>
    </div>
  );
}

// ── Grow at Rudlyn ────────────────────────────────────────────────────────────

function GrowAtRudlyn() {
  const tiles = [
    { id: "l", href: "/learning",    title: "Learning",      label: "SKILLS & DEVELOPMENT", desc: "Great things happen to those who don't stop believing, learning, and growing.", image: IMG.learning },
    { id: "g", href: "/performance", title: "Career Growth", label: "OPPORTUNITIES",         desc: "Discover opportunities, grow your skills, and shape your career at Rudlyn.",   image: IMG.career },
    { id: "w", href: "/wellness",    title: "Wellness",      label: "HEALTH & WELLBEING",   desc: "Access wellness programs, mental health resources, and employee assistance.",   image: IMG.wellness },
  ];
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-[14px] font-bold tracking-tight" style={{ color: B.primary }}>Grow at Rudlyn</span>
        <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: B.gold }} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tiles.map(tile => (
          <Link key={tile.id} href={tile.href}>
            <div
              className="relative rounded-2xl overflow-hidden cursor-pointer group transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-end"
              style={{ backgroundImage: `url(${tile.image})`, backgroundSize: "cover", backgroundPosition: "center", minHeight: 200 }}
            >
              <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${B.primaryDk}f5 0%, ${B.primary}90 50%, transparent 100%)` }} />
              <div className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10 p-6">
                <span className="text-[9px] font-bold text-white/45 uppercase tracking-widest">{tile.label}</span>
                <h3 className="text-[20px] font-black text-white mt-1 mb-2">{tile.title}</h3>
                <p className="text-[12px] text-white/60 leading-relaxed">{tile.desc}</p>
                <div className="mt-3 inline-flex items-center gap-2 text-[12px] font-semibold group-hover:gap-3 transition-all" style={{ color: B.cyan }}>
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────

function Hero({ heroIdx, setHeroIdx, heroItems }: { heroIdx: number; setHeroIdx: (fn: (i: number) => number) => void; heroItems: any[] }) {
  const HERO_BG = [IMG.hero, IMG.hero2, IMG.hero3];
  const hero = heroItems[heroIdx];
  const heroBg = HERO_BG[heroIdx % HERO_BG.length];

  return (
    <div
      className="relative overflow-hidden transition-all duration-700"
      style={{ backgroundImage: `url(${heroBg})`, backgroundSize: "cover", backgroundPosition: "center top", minHeight: 220 }}
    >
      <div className="absolute inset-0" style={{ background: `linear-gradient(105deg, ${B.primaryDk}f0 0%, ${B.primary}d0 45%, transparent 100%)` }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${B.primaryDk}80 0%, transparent 60%)` }} />
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />

      <button onClick={() => setHeroIdx(i => (i - 1 + Math.max(heroItems.length, 1)) % Math.max(heroItems.length, 1))}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all z-10 shadow-lg hover:bg-white/20"
        style={{ backgroundColor: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.2)" }}>
        <ChevronLeft className="w-4 h-4 text-white" />
      </button>

      <div className="relative z-10 px-16 py-10 max-w-2xl">
        {hero ? (
          <>
            <span className="inline-block text-[10px] font-bold text-white/70 uppercase tracking-widest mb-2 backdrop-blur-sm px-3 py-1 rounded-full border" style={{ backgroundColor: `${B.cyan}25`, borderColor: `${B.cyan}40` }}>
              {hero.category}
            </span>
            <h1 className="text-[26px] font-black text-white mt-1 mb-2.5 leading-tight drop-shadow-md">{hero.title}</h1>
            <p className="text-[13px] text-white/65 max-w-md leading-relaxed mb-4">
              {hero.content?.slice(0, 130)}{(hero.content?.length ?? 0) > 130 ? "…" : ""}
            </p>
            <Link href={hero.id ? `/announcements/${hero.id}` : "/announcements"}>
              <button className="inline-flex items-center gap-2 text-[12px] font-semibold text-white backdrop-blur-sm px-4 py-2 rounded-lg border transition-all hover:bg-white/20"
                style={{ backgroundColor: `${B.primary}80`, borderColor: `${B.cyan}50` }}>
                Read more <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-[26px] font-black text-white mb-2.5 drop-shadow-md">Welcome to Rudlyn Nexus</h1>
            <p className="text-[13px] text-white/65 max-w-md leading-relaxed">Your enterprise workforce operating system. Access apps, manage tasks, and stay connected.</p>
          </>
        )}
      </div>

      <button onClick={() => setHeroIdx(i => (i + 1) % Math.max(heroItems.length, 1))}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all z-10 shadow-lg hover:bg-white/20"
        style={{ backgroundColor: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.2)" }}>
        <ChevronRight className="w-4 h-4 text-white" />
      </button>

      {heroItems.length > 1 && (
        <div className="absolute bottom-4 left-16 flex gap-1.5 z-10">
          {heroItems.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(() => i)}
              className="h-1 rounded-full transition-all duration-300"
              style={{ backgroundColor: i === heroIdx ? B.cyan : "rgba(255,255,255,0.3)", width: i === heroIdx ? 28 : 8 }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function AppCenter() {
  const [heroIdx, setHeroIdx] = useState(0);
  const summary = LOCAL_SUMMARY;
  const announcements = LOCAL_ANNOUNCEMENTS;
  const projects = undefined;
  const leaveBalance = LOCAL_LEAVE_BALANCE;

  const heroItems = announcements ?? [];

  useEffect(() => {
    if (heroItems.length <= 1) return;
    const t = setInterval(() => setHeroIdx(i => (i + 1) % heroItems.length), 7000);
    return () => clearInterval(t);
  }, [heroItems.length]);

  return (
    <div className="min-h-full" style={{ backgroundColor: B.bg }}>

      {/* Hero */}
      <Hero heroIdx={heroIdx} setHeroIdx={setHeroIdx} heroItems={heroItems} />

      {/* AI Stats strip */}
      {summary && (
        <div className="px-8 py-2.5 flex items-center gap-5 shadow-md" style={{ backgroundColor: B.primaryDk }}>
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5" style={{ color: B.cyan }} />
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Nexus AI</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-6 text-[12px]">
            {(summary.pendingApprovals ?? 0) > 0 && (
              <span className="text-white/70"><span className="font-bold" style={{ color: B.gold }}>{summary.pendingApprovals}</span> approvals need action</span>
            )}
            {(summary.tasksDue ?? 0) > 0 && (
              <span className="text-white/70"><span className="text-rose-400 font-bold">{summary.tasksDue}</span> tasks due today</span>
            )}
            <span className="text-white/40">Utilization <span className="font-semibold" style={{ color: B.cyan }}>{summary.utilizationPercent}%</span></span>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-10">

        {/* Welcome banner */}
        <WelcomeBanner summary={summary} />

        {/* Live operational stats */}
        <LiveStats summary={summary} projects={projects} leaveBalance={leaveBalance} />

        {/* My Today */}
        <MyToday />

        {/* Company News */}
        <CompanyNews announcements={announcements} />

        {/* App sections */}
        {SECTIONS.map(section => (
          <Section key={section.id} section={section} />
        ))}

        {/* Grow at Rudlyn */}
        <GrowAtRudlyn />

        {/* Footer */}
        <div className="border-t border-slate-200 pt-4 pb-3 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">© 2026 Rudlyn Technology Private Limited</p>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/policies" className="hover:underline" style={{ color: B.primary }}>Privacy Policy</Link>
            <span className="text-slate-300">·</span>
            <Link href="/policies" className="hover:underline" style={{ color: B.primary }}>Global Workforce Privacy Statement</Link>
          </div>
        </div>

      </div>
    </div>
  );
}
