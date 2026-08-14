import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Plus, Calendar, CheckSquare, Briefcase, User, DollarSign,
  GraduationCap, Zap, Clock, AlertTriangle, CheckCircle2,
  TrendingUp, ArrowRight, Flame, Users,
} from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addTask } from "@/lib/taskStore";

const CATEGORIES = [
  { id: "Project",  label: "Project",   icon: Briefcase,     color: B.primary,  sub: "Nexus Alpha & client work" },
  { id: "HR",       label: "HR",        icon: User,          color: "#7C3AED",  sub: "Leave, docs & HR requests" },
  { id: "Pay",      label: "Payroll",   icon: DollarSign,    color: "#059669",  sub: "Reimbursements & finances" },
  { id: "Career",   label: "Career",    icon: GraduationCap, color: "#D97706",  sub: "Goals, certs & learning" },
  { id: "Other",    label: "Other",     icon: CheckSquare,   color: "#0891B2",  sub: "Anything else" },
];

const PRIORITIES = [
  { id: "Low",    label: "Low",    color: "#64748b", bg: "#f8fafc", border: "#e2e8f0",
    desc: "Nice to have · No deadline pressure",       icon: Clock },
  { id: "Medium", label: "Medium", color: "#D97706", bg: "#FFFBEB", border: "#FEF3C7",
    desc: "Standard priority · Due this sprint",       icon: TrendingUp },
  { id: "High",   label: "High",   color: "#DC2626", bg: "#FEF2F2", border: "#FEE2E2",
    desc: "Blocking progress · SLA applies",           icon: AlertTriangle },
  { id: "Urgent", label: "Urgent", color: "#7C3AED", bg: "#F5F3FF", border: "#EDE9FE",
    desc: "Stop everything · Escalation in progress",  icon: Flame },
];

const ASSIGNEES = [
  { name: "Self (Arjun Patra)", role: "Sr. Marketing Manager" },
  { name: "Priya Menon",        role: "Delivery Manager" },
  { name: "Priya Sharma",       role: "Perf. Marketing Lead" },
  { name: "Rohit Kumar",        role: "MarTech Engineer" },
  { name: "Anita Reddy",        role: "Product Manager" },
];

const TASK_STATS = [
  { label: "Open Tasks",     value: "8",  color: B.primary  },
  { label: "In Progress",    value: "3",  color: "#D97706"  },
  { label: "Due This Week",  value: "5",  color: "#DC2626"  },
  { label: "Completed MTD",  value: "14", color: "#059669"  },
];

const RECENT_TASKS = [
  { title: "Review campaign brief for Horizon Foods Q2",   pri: "High",   status: "In Progress" },
  { title: "Submit creative deck to Sarah Mitchell",       pri: "Urgent", status: "To Do" },
  { title: "Complete POSH awareness training",             pri: "High",   status: "To Do" },
];

export default function NewTask() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", description: "", category: "Project",
    priority: "Medium", dueDate: "", assignee: "Self (Arjun Patra)",
  });

  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title) { toast({ title: "Missing title", description: "Give your task a clear title" }); return; }
    if (!form.dueDate) { toast({ title: "Missing due date", description: "Add a target date for this task" }); return; }
    addTask({
      title: form.title,
      description: form.description,
      category: selCat.label,
      priority: form.priority as "Low" | "Medium" | "High" | "Urgent",
      col: "todo",
      assignee: form.assignee.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(),
      due: form.dueDate,
      tag: selCat.label,
      createdOn: new Date().toISOString().slice(0, 10),
    });
    toast({ title: "Task created", description: `"${form.title}" added to your ${selCat.label} board` });
    setLocation("/tasks");
  };

  const selCat = CATEGORIES.find(c => c.id === form.category)!;
  const selPri = PRIORITIES.find(p => p.id === form.priority)!;

  return (
    <DetailScaffold
      title="Create a Task"
      subtitle="Capture work · Assign it · Track it from To Do through to Done"
      image={IMGS.tasks}
      badge={{ label: "Task Manager" }}
      backHref="/tasks"
      backLabel="Back to tasks"
    >
      {/* Status strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
        {TASK_STATS.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
            <div className="w-2 h-10 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <div>
              <p className="text-[20px] font-black leading-none" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[10.5px] text-slate-500 font-semibold mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">

          {/* Category picker */}
          <FormCard title="Task Category">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={() => update("category", c.id)}
                  className="text-left p-3.5 rounded-xl border-2 transition-all group"
                  style={form.category === c.id
                    ? { borderColor: c.color, backgroundColor: c.color + "0D" }
                    : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 transition-colors"
                    style={{ backgroundColor: form.category === c.id ? c.color + "18" : "#f1f5f9" }}>
                    <c.icon className="w-4 h-4" style={{ color: form.category === c.id ? c.color : "#94a3b8" }} />
                  </div>
                  <p className="text-[13px] font-bold text-slate-800">{c.label}</p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">{c.sub}</p>
                </button>
              ))}
            </div>
          </FormCard>

          {/* Task details */}
          <FormCard title="Task Details">
            <div className="space-y-4">
              <Field label="Title" required>
                <input value={form.title} onChange={e => update("title", e.target.value)}
                  placeholder="Start with a verb — Review, Submit, Build, Prepare…"
                  className={inputCls} autoFocus />
              </Field>
              <Field label="Description">
                <textarea value={form.description} onChange={e => update("description", e.target.value)}
                  rows={3} className={inputCls}
                  placeholder="What needs to happen? Add context, links, or any blockers." />
              </Field>
            </div>
          </FormCard>

          {/* Priority selector */}
          <FormCard title="Priority">
            <div className="grid grid-cols-2 gap-3">
              {PRIORITIES.map(p => (
                <button key={p.id} onClick={() => update("priority", p.id)}
                  className="text-left p-3.5 rounded-xl border-2 transition-all"
                  style={form.priority === p.id
                    ? { borderColor: p.color, backgroundColor: p.bg }
                    : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <p.icon className="w-4 h-4" style={{ color: p.color }} />
                    <span className="text-[13px] font-black" style={{ color: p.color }}>{p.label}</span>
                  </div>
                  <p className="text-[10.5px] text-slate-500 leading-snug">{p.desc}</p>
                </button>
              ))}
            </div>
          </FormCard>

          {/* Schedule & assignee */}
          <FormCard title="Schedule & Assignee">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Due date" required>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input type="date" value={form.dueDate} onChange={e => update("dueDate", e.target.value)} className={`${inputCls} pl-10`} />
                </div>
              </Field>
              <Field label="Assignee">
                <select value={form.assignee} onChange={e => update("assignee", e.target.value)} className={inputCls}>
                  {ASSIGNEES.map(a => <option key={a.name} value={a.name}>{a.name} — {a.role}</option>)}
                </select>
              </Field>
            </div>
          </FormCard>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <SecondaryBtn onClick={() => setLocation("/tasks")}>Cancel</SecondaryBtn>
            <PrimarySubmitBtn onClick={submit}>
              <span className="inline-flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Create Task
              </span>
            </PrimarySubmitBtn>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">

          {/* Preview card */}
          <div className="rounded-2xl border-2 p-4 transition-all" style={{ borderColor: selCat.color, backgroundColor: selCat.color + "06" }}>
            <p className="text-[10.5px] font-bold uppercase tracking-widest mb-3" style={{ color: selCat.color }}>Task Preview</p>
            <div className="flex items-start gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: selCat.color + "18" }}>
                <selCat.icon className="w-4.5 h-4.5" style={{ color: selCat.color }} />
              </div>
              <div>
                <p className="text-[13px] font-black text-slate-800 leading-snug">{form.title || "Your task title…"}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{selCat.label} · {form.assignee.split(" ")[0]}</p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: selPri.color + "18", color: selPri.color }}>
                {selPri.label} priority
              </span>
              {form.dueDate && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                  Due {form.dueDate}
                </span>
              )}
            </div>
          </div>

          {/* Recent open tasks */}
          <FormCard title="Recent Open Tasks">
            <div className="space-y-2.5">
              {RECENT_TASKS.map(t => (
                <div key={t.title} className="flex items-start gap-2.5 group">
                  <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: t.pri === "Urgent" ? "#7C3AED18" : t.pri === "High" ? "#DC262618" : "#D9770618" }}>
                    <CheckSquare className="w-3 h-3" style={{ color: t.pri === "Urgent" ? "#7C3AED" : t.pri === "High" ? "#DC2626" : "#D97706" }} />
                  </div>
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-700 leading-snug">{t.title}</p>
                    <p className="text-[10px] text-slate-400">{t.status}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/tasks">
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1 text-[11px] font-bold cursor-pointer hover:underline" style={{ color: B.primary }}>
                View all tasks <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          </FormCard>

          {/* Tips */}
          <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
            <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/50 mb-2.5">Pro Tips</div>
            <div className="space-y-2">
              {[
                "Start the title with a verb: Review, Submit, Build",
                "Realistic due dates avoid sprint overload",
                "Use 'Urgent' sparingly — tag blockers only",
                "Link PRs or tickets in the description for context",
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Zap className="w-3 h-3 text-[#f4b740] mt-0.5 shrink-0" />
                  <p className="text-[11.5px] text-white/80 leading-snug">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Team visibility */}
          <FormCard>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4" style={{ color: B.emerald }} />
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-700">Visibility</p>
            </div>
            <p className="text-[12px] text-slate-500 leading-relaxed">
              Your task is visible to <span className="font-bold text-slate-700">you</span> and your manager <span className="font-bold text-slate-700">Priya Menon</span>. Team members can see tasks assigned to them.
            </p>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
