import { useState } from "react";
import { Link } from "wouter";
import { getDynamicTasks } from "@/lib/taskStore";
import { fmtDate } from "@/lib/dateUtils";
import { CheckSquare, Clock, Plus, AlertCircle, User, TrendingUp, Target, Calendar, FileText, IndianRupee, Star, Briefcase, BookOpen, Award, ClipboardList, CreditCard, UserCheck, Lock } from "lucide-react";
import PageBanner, { IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn, StatusPill } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const COLS = [
  { id: "todo",        label: "To Do",      color: "#94a3b8", bg: "#f8fafc" },
  { id: "in-progress", label: "In Progress", color: B.primary,  bg: "#eff6ff" },
  { id: "in-review",   label: "In Review",  color: "#D97706",  bg: "#fffbeb" },
  { id: "done",        label: "Done",       color: "#059669",  bg: "#f0fdf4" },
];

const DEMO_TASKS = [
  // HR Tasks
  { id: 1,  title: "Complete annual appraisal self-assessment form",         priority: "High",   col: "in-progress", assignee: "AS", category: "HR",      due: "May 20", tag: "Appraisal" },
  { id: 2,  title: "Acknowledge updated Leave & Attendance Policy 2025",     priority: "High",   col: "todo",        assignee: "AS", category: "HR",      due: "May 18", tag: "Compliance" },
  { id: 3,  title: "Update emergency contact details in HRMS",               priority: "Low",    col: "done",        assignee: "AS", category: "HR",      due: "May 10", tag: "Profile" },
  { id: 4,  title: "Submit proof of address for employee records",           priority: "Medium", col: "todo",        assignee: "AS", category: "HR",      due: "May 25", tag: "Documents" },
  // Pay Tasks
  { id: 5,  title: "Declare investments under Section 80C for FY 2025-26",   priority: "High",   col: "in-progress", assignee: "AS", category: "Pay",     due: "May 22", tag: "Tax" },
  { id: 6,  title: "Submit medical reimbursement receipts (Apr expenses)",    priority: "Medium", col: "in-review",   assignee: "AS", category: "Pay",     due: "May 15", tag: "Reimbursement" },
  { id: 7,  title: "Verify Form 16 Part A details with payroll",             priority: "Medium", col: "todo",        assignee: "AS", category: "Pay",     due: "May 30", tag: "Tax" },
  { id: 8,  title: "Download and review April payslip",                      priority: "Low",    col: "done",        assignee: "AS", category: "Pay",     due: "May 10", tag: "Payslip" },
  // Career Tasks
  { id: 9,  title: "Set Q2 performance goals in the Goals module",           priority: "High",   col: "in-progress", assignee: "AS", category: "Career",  due: "May 28", tag: "Goals" },
  { id: 10, title: "Request skill endorsement from team lead",               priority: "Medium", col: "todo",        assignee: "AS", category: "Career",  due: "Jun 01", tag: "Skills" },
  { id: 11, title: "Enrol in PMP Certification prep course",                 priority: "Medium", col: "done",        assignee: "AS", category: "Career",  due: "May 12", tag: "Learning" },
  { id: 12, title: "Update LinkedIn profile with current project experience", priority: "Low",    col: "todo",        assignee: "AS", category: "Career",  due: "May 31", tag: "Profile" },
  // Project Tasks
  { id: 13, title: "Sign project completion acknowledgement — Nexus Alpha",  priority: "High",   col: "in-review",   assignee: "AS", category: "Project", due: "May 14", tag: "Closure" },
  { id: 14, title: "Submit project feedback survey for Q1 engagement",       priority: "Medium", col: "todo",        assignee: "AS", category: "Project", due: "May 20", tag: "Feedback" },
  { id: 15, title: "Submit Sprint 13 scope sign-off for Project Nexus Alpha", priority: "High",   col: "todo",        assignee: "AS", category: "Project", due: "May 22", tag: "Delivery" },
  { id: 16, title: "Acknowledge project NDA for new engagement",             priority: "Medium", col: "done",        assignee: "AS", category: "Project", due: "May 11", tag: "Compliance" },
];

const CATEGORY_METRICS = [
  { label: "HR Tasks Due",      value: "4",  color: "#0891B2", icon: UserCheck,    sub: "2 overdue" },
  { label: "Pay & Tax Actions", value: "3",  color: "#D97706", icon: IndianRupee,   sub: "Declarations open" },
  { label: "Career Goals",      value: "4",  color: "#7C3AED", icon: Star,         sub: "Q2 goal setting" },
  { label: "Project Actions",   value: "4",  color: B.primary, icon: Briefcase,    sub: "1 closure pending" },
];

const TAG_COLOR: Record<string, string> = {
  Appraisal: "#0891B2", Compliance: "#DC2626", Profile: "#64748b", Documents: "#D97706",
  Tax: "#D97706", Reimbursement: "#059669", Payslip: B.primary,
  Goals: "#7C3AED", Skills: "#059669", Learning: "#059669",
  Closure: "#DC2626", Feedback: "#0891B2", Allocation: B.primary,
};
const CAT_COLOR: Record<string, string> = {
  HR: "#0891B2", Pay: "#D97706", Career: "#7C3AED", Project: B.primary,
};
const PRIO_COLOR: Record<string, string> = {
  High: "#DC2626", Medium: "#D97706", Low: "#059669",
};

const UPCOMING = [
  { title: "Investment Declaration deadline",   date: "31 May 2025", category: "Pay",     icon: IndianRupee,    color: "#D97706" },
  { title: "Q2 Goal-setting window closes",     date: "28 May 2025", category: "Career",  icon: Star,          color: "#7C3AED" },
  { title: "Annual appraisal self-review due",  date: "20 May 2025", category: "HR",      icon: ClipboardList, color: "#0891B2" },
  { title: "Project allocation confirmation",   date: "22 May 2025", category: "Project", icon: Briefcase,     color: B.primary },
  { title: "Form 16 Part A verification",       date: "30 May 2025", category: "Pay",     icon: FileText,      color: "#D97706" },
  { title: "Policy acknowledgement deadline",   date: "18 May 2025", category: "HR",      icon: Award,         color: "#DC2626" },
];

export default function Tasks() {
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState("all");
  const [allTasks] = useState(() => [...getDynamicTasks(), ...DEMO_TASKS]);

  const categories = ["all", "hr", "pay", "career", "project"];
  const filtered = activeFilter === "all"
    ? allTasks
    : allTasks.filter(t => t.category.toLowerCase() === activeFilter);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Action Centre"
        subtitle="HR actions · Pay & Tax · Career milestones · Project tasks — all in one place"
        image={IMGS.tasks}
        badge={{ label: "Action Centre" }}
        actions={
          <div className="flex items-center gap-2">
            {["All", "HR", "Pay", "Career", "Project"].map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f.toLowerCase())}
                className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg border transition-all"
                style={
                  activeFilter === f.toLowerCase()
                    ? { background: B.gold, color: "white", borderColor: B.gold }
                    : { color: "white", borderColor: "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)" }
                }
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Category metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORY_METRICS.map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                <p className="text-[24px] font-black" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Kanban board */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {COLS.map(col => {
            const colTasks = filtered.filter(t => t.col === col.id);
            return (
              <div key={col.id} className="rounded-2xl overflow-hidden" style={{ backgroundColor: col.bg, border: `1px solid ${col.color}20` }}>
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: col.color + "20" }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.color }} />
                    <span className="text-[12px] font-bold text-slate-700">{col.label}</span>
                  </div>
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: col.color }}>{colTasks.length}</span>
                </div>

                <div className="p-3 space-y-2.5 min-h-[320px]">
                  {colTasks.map(task => (
                    <div key={task.id} className="bg-white rounded-xl border border-slate-100 p-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group">
                      <div className="flex gap-1.5 mb-2 flex-wrap">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: (CAT_COLOR[task.category] || "#64748b") + "15", color: CAT_COLOR[task.category] || "#64748b" }}>{task.category}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: (TAG_COLOR[task.tag] || "#64748b") + "15", color: TAG_COLOR[task.tag] || "#64748b" }}>{task.tag}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: PRIO_COLOR[task.priority] + "15", color: PRIO_COLOR[task.priority] }}>{task.priority}</span>
                      </div>
                      <p className="text-[12px] font-bold text-slate-800 leading-snug group-hover:text-[#0a579f] transition-colors mb-2.5">{task.title}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <Calendar className="w-3 h-3" />
                          <span>{task.due}</span>
                        </div>
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                          style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>
                          {task.assignee}
                        </div>
                      </div>
                    </div>
                  ))}
                  <Link href="/tasks/new"><button className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold py-2 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-[#0a579f] hover:text-[#0a579f] transition-all">
                    <Plus className="w-3.5 h-3.5" /> Add action
                  </button></Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upcoming deadlines timeline */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4" style={{ color: B.primary }} />
              <span className="text-[13px] font-bold" style={{ color: B.primary }}>Upcoming Deadlines</span>
            </div>
            <div className="space-y-3">
              {UPCOMING.map((u, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: u.color + "15" }}>
                    <u.icon className="w-4 h-4" style={{ color: u.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold text-slate-800 leading-snug">{u.title}</p>
                    <p className="text-[10px] text-slate-400">{u.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-bold" style={{ color: u.color }}>{u.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category breakdown */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4" style={{ color: "#7C3AED" }} />
              <span className="text-[13px] font-bold" style={{ color: B.primary }}>Tasks by Category</span>
            </div>
            <div className="space-y-4">
              {[
                { cat: "HR",      count: DEMO_TASKS.filter(t => t.category === "HR").length,      done: DEMO_TASKS.filter(t => t.category === "HR" && t.col === "done").length,      color: "#0891B2", icon: UserCheck },
                { cat: "Pay",     count: DEMO_TASKS.filter(t => t.category === "Pay").length,     done: DEMO_TASKS.filter(t => t.category === "Pay" && t.col === "done").length,     color: "#D97706", icon: IndianRupee },
                { cat: "Career",  count: DEMO_TASKS.filter(t => t.category === "Career").length,  done: DEMO_TASKS.filter(t => t.category === "Career" && t.col === "done").length,  color: "#7C3AED", icon: Star },
                { cat: "Project", count: DEMO_TASKS.filter(t => t.category === "Project").length, done: DEMO_TASKS.filter(t => t.category === "Project" && t.col === "done").length, color: B.primary, icon: Briefcase },
              ].map(row => (
                <div key={row.cat} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: row.color + "15" }}>
                    <row.icon className="w-4 h-4" style={{ color: row.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span className="text-slate-700">{row.cat}</span>
                      <span className="text-slate-400">{row.done}/{row.count} done</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(row.done / row.count) * 100}%`, backgroundColor: row.color }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100">
              {[
                { label: "Total Actions", value: DEMO_TASKS.length,                                            color: B.primary },
                { label: "Completed",     value: DEMO_TASKS.filter(t => t.col === "done").length,              color: "#059669" },
                { label: "High Priority", value: DEMO_TASKS.filter(t => t.priority === "High").length,         color: "#DC2626" },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-[20px] font-black" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick action shortcuts */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4" style={{ color: B.primary }} />
            <span className="text-[13px] font-bold" style={{ color: B.primary }}>Quick Actions</span>
            <span className="text-[10px] text-slate-400 ml-1">Jump to the most common HR, Pay & Career actions</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Declare Investments",   icon: IndianRupee,    color: "#D97706", sub: "Section 80C · 80D",        href: "/payroll"        },
              { label: "Apply for Leave",        icon: Calendar,      color: "#059669", sub: "Any leave type",           href: "/leave"          },
              { label: "Submit Reimbursement",   icon: CreditCard,    color: "#0891B2", sub: "Medical · Travel · Other", href: "/reimbursements" },
              { label: "Set Career Goals",       icon: Star,          color: "#7C3AED", sub: "Q2 2025 window open",      href: "/performance"    },
              { label: "Download Payslip",       icon: FileText,      color: B.primary, sub: "Apr 2025 available",       href: "/payslips"       },
              { label: "Raise Helpdesk Ticket",  icon: ClipboardList, color: "#64748b", sub: "HR · IT · Admin",          href: "/helpdesk"       },
              { label: "View Project Status",    icon: Briefcase,     color: B.primary, sub: "My current project",       href: "/projects"       },
              { label: "Enrol in a Course",      icon: BookOpen,      color: "#059669", sub: "400+ available",           href: "/courses"        },
            ].map(a => (
              <Link key={a.label} href={a.href}>
                <button
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-left group w-full"
                  style={{ backgroundColor: a.color + "08" }}
                >
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: a.color + "18" }}>
                    <a.icon className="w-4 h-4" style={{ color: a.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{a.label}</p>
                    <p className="text-[9px] text-slate-400 truncate">{a.sub}</p>
                  </div>
                </button>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
