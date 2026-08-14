import { Link } from "wouter";
import {
  Briefcase, AlertTriangle, Users, TrendingUp, Calendar, Flag,
  Clock, Lock, CheckCircle, AlertCircle, UserCheck, CalendarClock,
  Handshake, Building2, ArrowRight, Eye, EyeOff, Target, Zap,
  MessageSquare, GitBranch, BarChart3, Globe,
} from "lucide-react";
import PageBanner, { SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";

/* ═══════════════════════════════════════════════════════════
   MY ENGAGEMENT — everything is scoped to ONE project only.
   This is the logged-in employee's single, dedicated client engagement.
   ═══════════════════════════════════════════════════════════ */

const ME = {
  name:           "Arjun Patra",
  role:           "Sr. Marketing Manager",
  avatar:         "AP",
  status:         "Active" as "Active" | "Notice Period" | "Ending Soon",
};

const MY_PROJECT = {
  name:           "Project Nexus Alpha",
  client:         "Horizon Foods",
  clientCountry:  "United Kingdom",
  clientTimezone: "GMT (UTC+0)",
  code:           "PNA-2024",
  health:         "GREEN",
  startDate:      "Jan 15, 2024",
  endDate:        "Dec 31, 2025",
  endDateISO:     "2025-12-31",
  daysActive:     484,
  completion:     38,
  sprintNumber:   13,
  sprintEnd:      "May 23, 2025",
  teamSize:       12,
  pm:             "Priya Menon",
  budgetConsumed: 65,
  velocityPts:    84,
  openTickets:    6,
  escalations:    1,
  nextMilestone:  "Sprint 13 Sign-Off",
  nextMilestoneDate: "May 15",
  engagementType: "Dedicated MarTech Team",
};

/* Risks scoped only to MY_PROJECT */
const MY_RISKS = [
  { id: "R001", risk: "Third-party API delivery delay — vendor SLA breach",        impact: "High", prob: "Med",  owner: "Arjun S",  status: "Open"     },
  { id: "R002", risk: "Client UAT sign-off delay on Sprint 12 deliverables",        impact: "Med",  prob: "High", owner: "Vikram N", status: "Mitigating" },
  { id: "R003", risk: "Dependency on legacy CRM data migration not yet scheduled",  impact: "High", prob: "Low",  owner: "Priya M",  status: "Monitoring" },
  { id: "R004", risk: "2 team members on notice — backfill not yet confirmed",      impact: "Med",  prob: "Med",  owner: "HR Team",  status: "Open"     },
];

/* Milestones scoped only to MY_PROJECT */
const MY_MILESTONES = [
  { milestone: "Sprint 13 Sign-Off",           date: "May 15", status: "Pending",     icon: Target },
  { milestone: "CDP Integration Phase 1 Live",  date: "May 28", status: "In Progress", icon: Zap },
  { milestone: "Client QBR Presentation",       date: "Jun 05", status: "Pending",     icon: MessageSquare },
  { milestone: "Marketing Automation Go-Live",  date: "Jun 20", status: "Pending",     icon: GitBranch },
  { milestone: "Phase 2 Scope Kickoff",         date: "Jul 01", status: "Pending",     icon: Flag },
];

/* Team scoped only to MY_PROJECT */
type MemberStatus = "Active" | "Notice Period";
const MY_TEAM: {
  name: string; role: string; avatar: string; status: MemberStatus;
  since: string; skills: string[]; me?: boolean;
}[] = [
  { name: "Arjun Patra",   role: "Sr. Marketing Manager",  avatar: "AP", status: "Active",        since: "Jan 2024", skills: ["CDP", "Attribution", "GA4"],         me: true },
  { name: "Priya Menon",   role: "Tech Lead / PM",         avatar: "PM", status: "Active",        since: "Jan 2024", skills: ["Leadership", "Scrum", "Stakeholder"] },
  { name: "Arjun Sharma",  role: "Sr. Engineer",           avatar: "AS", status: "Notice Period", since: "Jan 2024", skills: ["Node.js", "APIs", "AWS"] },
  { name: "Ravi Kumar",    role: "Sr. Engineer",           avatar: "RK", status: "Notice Period", since: "Jan 2024", skills: ["React", "TypeScript", "GCP"] },
  { name: "Sneha Pillai",  role: "Marketing Analyst",      avatar: "SP", status: "Active",        since: "Mar 2024", skills: ["Tableau", "SQL", "Looker"] },
  { name: "Dev Anand",     role: "QA Engineer",            avatar: "DA", status: "Active",        since: "Mar 2024", skills: ["Selenium", "JIRA", "Cypress"] },
  { name: "Pooja Reddy",   role: "Business Analyst",       avatar: "PR", status: "Active",        since: "Jun 2024", skills: ["Requirements", "UAT", "Figma"] },
  { name: "Anil Kapoor",   role: "DevOps Engineer",        avatar: "AK", status: "Active",        since: "Jun 2024", skills: ["Kubernetes", "CI/CD", "Terraform"] },
];

/* Open positions — new client slots only visible when notice/ending */
const OPEN_ROLES = [
  {
    code: "PNA-JD-01", client: "Horizon Foods", country: "United Kingdom",
    role: "Sr. Marketing Manager", duration: "24 months", startDate: "Jul 2025",
    skills: ["CDP", "MarTech Stack", "Attribution"],
  },
  {
    code: "CSI-JD-01", client: "TechGlobal Industries", country: "Germany",
    role: "MarTech Architect", duration: "18 months", startDate: "Aug 2025",
    skills: ["GA4", "Segment", "Data Engineering"],
  },
];

const hc = (h: string) =>
  h === "GREEN" ? "#059669" : h === "AMBER" ? "#D97706" : h === "RED" ? "#DC2626" : "#64748b";

const CAN_EXPLORE = ME.status === "Notice Period" || ME.status === "Ending Soon";

export default function Projects() {
  // Live computation of days remaining vs. the engagement end date.
  const daysRemaining = Math.ceil(
    (new Date(MY_PROJECT.endDateISO).getTime() - Date.now()) / 86400000
  );
  const hasEnded = daysRemaining < 0;

  // Ended engagements are dimmed to a neutral/gray palette — a completed
  // engagement should never surface a live "GREEN" health signal.
  const H = hasEnded ? "#64748b" : hc(MY_PROJECT.health);
  const healthLabel = hasEnded ? "CLOSED" : MY_PROJECT.health;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Client Engagement"
        subtitle={`${MY_PROJECT.client} · ${MY_PROJECT.engagementType} · Managed by Rudlyn Technology`}
        image={IMGS.projects}
        badge={{ label: "Dedicated Team Engagement" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6 rn-page-enter">

        {/* ── ENGAGEMENT HERO CARD ───────────────────────── */}
        <div className="rn-card bg-white rounded-2xl border overflow-hidden shadow-sm" style={{ borderColor: H + "40" }}>
          <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${H}, ${B.cyan}, ${B.gold})` }} />
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">

              {/* Left: project identity */}
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">{MY_PROJECT.code}</span>
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider"
                      style={{ backgroundColor: H + "15", color: H, borderColor: H + "35" }}>● {healthLabel}</span>
                    {hasEnded ? (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full border"
                        style={{ backgroundColor: "#64748b15", color: "#475569", borderColor: "#64748b30" }}>Engagement Ended</span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full border"
                        style={{ backgroundColor: "#05966915", color: "#059669", borderColor: "#05966930" }}>Active Engagement</span>
                    )}
                  </div>
                  <h2 className="text-[22px] font-black text-slate-800 leading-tight">{MY_PROJECT.name}</h2>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1.5 text-[13px] text-slate-500 font-medium">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />{MY_PROJECT.client}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                      <Globe className="w-3.5 h-3.5" />{MY_PROJECT.clientCountry} · {MY_PROJECT.clientTimezone}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-[13px] font-bold" style={{ color: B.primary }}>Your role: {ME.role}</span>
                  </div>
                </div>
              </div>

              {/* Right: commitment badge */}
              <div className="shrink-0 flex flex-col items-end gap-2.5 ml-4">
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border"
                  style={{ backgroundColor: B.primary + "07", borderColor: B.primary + "22" }}>
                  <Lock className="w-4 h-4 shrink-0" style={{ color: B.primary }} />
                  <div>
                    <p className="text-[12px] font-black" style={{ color: B.primary }}>One Employee · One Client</p>
                    <p className="text-[10px] text-slate-400">Committed until {MY_PROJECT.endDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Handshake className="w-3.5 h-3.5" />
                  {hasEnded ? "Long-term partnership · Engagement ended" : `Long-term partnership · ${daysRemaining} days remaining`}
                </div>
              </div>
            </div>

            {/* Stats mini-grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
              {[
                { label: "Engagement Start",  value: MY_PROJECT.startDate,             icon: Calendar,     color: B.primary  },
                { label: "Engagement End",     value: MY_PROJECT.endDate,               icon: CalendarClock, color: "#7C3AED" },
                { label: "Current Sprint",     value: `Sprint #${MY_PROJECT.sprintNumber}`, icon: TrendingUp, color: "#0891B2" },
                { label: "Team Size",          value: `${MY_PROJECT.teamSize} members`, icon: Users,        color: "#059669"  },
                { label: "Programme Manager",  value: MY_PROJECT.pm,                    icon: UserCheck,    color: "#D97706"  },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: s.color + "15" }}>
                    <s.icon className="w-4 h-4" style={{ color: s.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">{s.label}</p>
                    <p className="text-[12px] font-black text-slate-800 truncate">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery progress */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[12px] font-bold text-slate-500">Overall Delivery Progress</span>
                <span className="text-[13px] font-black" style={{ color: hasEnded ? "#64748b" : B.primary }}>{MY_PROJECT.completion}% complete</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="rn-bar h-full rounded-full transition-all"
                  style={{ width: `${MY_PROJECT.completion}%`, background: hasEnded ? "linear-gradient(90deg, #94a3b8, #cbd5e1)" : `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{MY_PROJECT.daysActive} days active</span>
                <span>{hasEnded ? "Engagement ended" : `${daysRemaining} days remaining`}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── KPI ROW ───────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Sprint Velocity",    value: `${MY_PROJECT.velocityPts} pts`, icon: Zap,          color: B.primary,  sub: `Sprint #${MY_PROJECT.sprintNumber}` },
            { label: "Budget Consumed",    value: `${MY_PROJECT.budgetConsumed}%`, icon: BarChart3,     color: "#059669",  sub: "Within approved budget" },
            { label: "Open Action Items",  value: MY_PROJECT.openTickets,          icon: AlertTriangle, color: "#D97706",  sub: "Across this sprint" },
            { label: "Escalations",        value: MY_PROJECT.escalations,          icon: AlertCircle,   color: "#DC2626",  sub: "Requires attention" },
          ].map((s, i) => (
            <div key={s.label}
              className={`rn-card rn-fade-up rn-d${i} bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start gap-4`}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: s.color + "15" }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{s.label}</p>
                <p className="text-[26px] font-black leading-none" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[11px] text-slate-400 mt-1">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── RISKS & MILESTONES — scoped to MY project ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* My Project Risks */}
          <SectionCard title={`Risk Register — ${MY_PROJECT.name}`} icon={AlertTriangle} iconColor="#DC2626">
            <div className="divide-y divide-slate-50">
              {MY_RISKS.map((r, i) => {
                const ic = r.impact === "High" ? "#DC2626" : "#D97706";
                const pc = r.prob === "High" ? "#DC2626" : r.prob === "Med" ? "#D97706" : "#059669";
                const sc = r.status === "Open" ? "#DC2626" : r.status === "Mitigating" ? "#D97706" : "#64748b";
                return (
                  <div key={r.id} className={`rn-fade-up rn-d${i} px-5 py-4 hover:bg-rose-50/20 transition-colors`}>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-start gap-2 flex-1 min-w-0">
                        <span className="font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md shrink-0 mt-0.5">{r.id}</span>
                        <p className="text-[12px] font-semibold text-slate-700 leading-snug">{r.risk}</p>
                      </div>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0"
                        style={{ backgroundColor: sc + "15", color: sc }}>{r.status}</span>
                    </div>
                    <div className="flex items-center gap-2 pl-8">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: ic + "15", color: ic }}>Impact: {r.impact}</span>
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: pc + "15", color: pc }}>Prob: {r.prob}</span>
                      <span className="text-[9px] text-slate-400 ml-auto">Owner: {r.owner}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* My Milestones */}
          <SectionCard title={`Upcoming Milestones — ${MY_PROJECT.name}`} icon={Flag} iconColor="#7C3AED">
            <div className="divide-y divide-slate-50">
              {MY_MILESTONES.map((m, i) => (
                <div key={i} className={`rn-fade-up rn-d${i} px-5 py-3.5 flex items-center gap-4 hover:bg-violet-50/20 transition-colors`}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "#7C3AED15" }}>
                    <m.icon className="w-4 h-4" style={{ color: "#7C3AED" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-slate-800 leading-snug">{m.milestone}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-black" style={{ color: B.primary }}>{m.date}</p>
                    <StatusPill status={m.status} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* ── MY TEAM — only people on MY project ─────── */}
        <SectionCard title={`My Team — ${MY_PROJECT.name}`} icon={Users}>
          <div className="px-5 pt-4 pb-3 flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg"
              style={{ backgroundColor: "#05966915", color: "#059669" }}>
              <CheckCircle className="w-3.5 h-3.5" />
              {MY_TEAM.filter(t => t.status === "Active").length} Fully Engaged
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg"
              style={{ backgroundColor: "#D9770615", color: "#D97706" }}>
              <AlertCircle className="w-3.5 h-3.5" />
              {MY_TEAM.filter(t => t.status === "Notice Period").length} on Notice Period — Rudlyn backfilling
            </div>
          </div>

          <div className="divide-y divide-slate-50">
            {MY_TEAM.map((t, i) => {
              const isNP = t.status === "Notice Period";
              return (
                <div key={t.name}
                  className={`rn-fade-up rn-d${Math.min(i, 8)} px-5 py-4 flex items-center gap-4 transition-colors ${t.me ? "bg-blue-50/30" : "hover:bg-slate-50/60"}`}>

                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0 relative"
                    style={{ background: t.me ? `linear-gradient(135deg, ${B.primary}, ${B.cyan})` : isNP ? `linear-gradient(135deg, #D97706, #fbbf24)` : `linear-gradient(135deg, #059669, #34d399)` }}>
                    {t.avatar}
                    {t.me && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: B.primary }} />
                      </div>
                    )}
                  </div>

                  {/* Name + role */}
                  <div className="w-48 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[13px] font-bold text-slate-800">{t.name}</p>
                      {t.me && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "15", color: B.primary }}>YOU</span>}
                    </div>
                    <p className="text-[11px] text-slate-400">{t.role}</p>
                  </div>

                  {/* Skills */}
                  <div className="flex-1 flex flex-wrap gap-1.5">
                    {t.skills.map(sk => (
                      <span key={sk} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600">{sk}</span>
                    ))}
                  </div>

                  {/* Since */}
                  <div className="w-24 text-right shrink-0">
                    <p className="text-[10px] text-slate-400">Since</p>
                    <p className="text-[12px] font-bold text-slate-600">{t.since}</p>
                  </div>

                  {/* Status */}
                  <div className="shrink-0">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: isNP ? "#D9770615" : "#05966915" }}>
                      {isNP
                        ? <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        : <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                      <span className="text-[11px] font-bold" style={{ color: isNP ? "#D97706" : "#059669" }}>
                        {isNP ? "Notice Period" : "Engaged"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── RUDLYN OPERATIONAL SUPPORT STRIP ─────────── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Handshake className="w-4 h-4" style={{ color: B.primary }} />
            <span className="text-[13px] font-bold" style={{ color: B.primary }}>Rudlyn Operational Support — Active for This Engagement</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "HR Management",         sub: "Leave, appraisals, grievances",  color: "#7C3AED", done: true  },
              { label: "India Payroll & Tax",   sub: "On-time, fully compliant",        color: "#059669", done: true  },
              { label: "Compliance & Statutory",sub: "PF, ESI, PT, TDS filed",          color: B.primary, done: true  },
              { label: "MarTech Advisory",      sub: "Audit & strategy on-demand",      color: "#D97706", done: true  },
            ].map(s => (
              <div key={s.label} className="flex items-start gap-2.5 p-3.5 rounded-xl"
                style={{ backgroundColor: s.color + "08", border: `1px solid ${s.color}18` }}>
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: s.color + "20" }}>
                  <CheckCircle className="w-3.5 h-3.5" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-slate-800">{s.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── NEW OPPORTUNITY GATE ─────────────────────── */}
        {CAN_EXPLORE ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-1">
              <Eye className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="text-[15px] font-black text-slate-800">Client Opportunity Listings</h3>
                <p className="text-[12px] text-slate-400">
                  Visible because you have entered a notice period or your engagement is ending. Express interest — Rudlyn will match and manage the transition.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {OPEN_ROLES.map(r => (
                <div key={r.code} className="rn-card bg-white border-2 rounded-2xl overflow-hidden shadow-sm"
                  style={{ borderColor: "#05966440" }}>
                  <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, #059669, ${B.cyan})` }} />
                  <div className="flex items-center gap-2 px-5 pt-4 pb-0">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Open for Allocation</span>
                    <span className="font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md ml-auto">{r.code}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-[15px] font-black text-slate-800 mb-0.5">{r.role}</h3>
                    <div className="flex items-center gap-2 text-[12px] text-slate-500 mb-3">
                      <Building2 className="w-3.5 h-3.5" />{r.client}
                      <span className="text-slate-300">·</span>
                      <Globe className="w-3.5 h-3.5" />{r.country}
                    </div>
                    <div className="flex gap-2 mb-4">
                      <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600">
                        <Clock className="w-3.5 h-3.5" /> {r.duration}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600">
                        <CalendarClock className="w-3.5 h-3.5" /> Start {r.startDate}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {r.skills.map(sk => (
                        <span key={sk} className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: B.primary + "12", color: B.primary }}>{sk}</span>
                      ))}
                    </div>
                    <Link href="/jobs">
                      <button className="rn-btn w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13px] text-white"
                        style={{ background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }}>
                        Express Interest <ArrowRight className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── LOCKED — fully active, no new projects shown ── */
          <div className="rounded-2xl border-2 border-dashed p-8 flex items-center gap-6"
            style={{ borderColor: B.primary + "22", backgroundColor: B.primary + "03" }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: B.primary + "10" }}>
              <EyeOff className="w-8 h-8" style={{ color: B.primary }} />
            </div>
            <div className="flex-1">
              <h3 className="text-[16px] font-black text-slate-800 mb-1.5">No New Listings Visible</h3>
              <p className="text-[13px] text-slate-500 leading-relaxed">
                You are fully committed to <span className="font-bold text-slate-700">{MY_PROJECT.name}</span> for <span className="font-bold text-slate-700">{MY_PROJECT.client}</span> until <span className="font-bold text-slate-700">{MY_PROJECT.endDate}</span>.
                Under Rudlyn's <span className="font-bold" style={{ color: B.primary }}>dedicated team model</span>, new client opportunity listings become visible only when your engagement concludes or you submit a notice.
                This ensures full focus and long-term partnership quality.
              </p>
              <div className="flex flex-wrap items-center gap-5 mt-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <CalendarClock className="w-3.5 h-3.5" />
                  Listings unlock: <span className="font-black text-slate-600 ml-1">{MY_PROJECT.endDate}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Lock className="w-3.5 h-3.5" />
                  {hasEnded
                    ? <span className="font-black text-slate-600">Engagement ended</span>
                    : <><span className="font-black text-slate-600">{daysRemaining} days</span> remaining on this engagement</>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
