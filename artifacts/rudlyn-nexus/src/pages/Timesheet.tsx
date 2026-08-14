import { useState, useCallback } from "react";
import { fmtDate } from "@/lib/dateUtils";
import { Clock, Plus, Send, BarChart3, TrendingUp, CheckCircle2, Flame, Calendar, Trash2, ChevronDown, Building2, XCircle } from "lucide-react";
import PageBanner, { StatCard, SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn, OutlineBtn } from "@/components/ui/PageBanner";
import { getTimesheetEntries, addTimesheetEntry, tsStageLabel, tsStageColor, TimesheetEntry } from "@/lib/timesheetStore";

/* ── Martech task catalogue ── */
const TASK_TYPES = [
  "Integration",
  "Development",
  "Testing & QA",
  "Consulting",
  "Client Meeting",
  "Research",
  "Campaign Setup",
  "Analytics Review",
  "Data Analysis",
  "Content QA",
  "Tag Management",
  "Reporting",
  "Other (specify)",
];

const TASK_DEFAULT_HOURS: Record<string, number[]> = {
  "Integration":       [2, 2, 2, 2, 2],
  "Development":       [3, 3, 3, 3, 3],
  "Testing & QA":      [2, 2, 2, 2, 2],
  "Consulting":        [1, 1, 1, 1, 1],
  "Client Meeting":    [1, 1, 1, 1, 1],
  "Research":          [2, 2, 2, 2, 2],
  "Campaign Setup":    [2, 2, 2, 2, 2],
  "Analytics Review":  [1, 1, 1, 1, 1],
  "Data Analysis":     [2, 2, 2, 2, 2],
  "Content QA":        [1, 1, 1, 1, 1],
  "Tag Management":    [1, 1, 1, 1, 1],
  "Reporting":         [1, 1, 1, 1, 1],
  "Other (specify)":   [1, 1, 1, 1, 1],
};

type TaskRow = {
  id: number;
  taskType: string;
  customLabel: string;
  hours: number[];
};

let _id = 1;
const mkRow = (type = "Development"): TaskRow => ({
  id: _id++,
  taskType: type,
  customLabel: "",
  hours: [...(TASK_DEFAULT_HOURS[type] ?? [2, 2, 2, 2, 2]), 0, 0],
});

const DEFAULT_ROWS: TaskRow[] = [
  mkRow("Development"),
  mkRow("Integration"),
  mkRow("Client Meeting"),
];

/* ── Heatmap ── */
const HEATMAP_DATA = [
  [8,8,8,8,8,0,0],
  [8,7,9,8,8,0,0],
  [6,8,8,8,10,0,0],
  [8,8,8,7,9,0,0],
];
const HEATMAP_WEEKS = ["Apr W4","May W1","May W2","May W3"];

function Heatmap() {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-8 gap-1.5 items-center">
        <div className="text-[9px] font-bold text-slate-400" />
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
          <div key={d} className="text-[9px] font-bold text-slate-400 text-center">{d}</div>
        ))}
      </div>
      {HEATMAP_DATA.map((week, wi) => (
        <div key={wi} className="grid grid-cols-8 gap-1.5 items-center">
          <div className="text-[9px] font-bold text-slate-400">{HEATMAP_WEEKS[wi]}</div>
          {week.map((h, di) => {
            const intensity = h === 0 ? 0 : h <= 6 ? 0.2 : h <= 8 ? 0.5 : 0.85;
            return (
              <div key={di} className="h-9 rounded-lg flex items-center justify-center text-[11px] font-bold transition-all hover:scale-110 cursor-pointer"
                style={{
                  backgroundColor: h === 0 ? "#F1F5F9" : `rgba(10,87,159,${intensity})`,
                  color: h === 0 ? "#CBD5E1" : intensity > 0.5 ? "white" : B.primary,
                }}>
                {h || "—"}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const CAT_BREAKDOWN = [
  { label: "Billable Client",     hours: 32, pct: 80, color: B.primary },
  { label: "Internal / Admin",    hours: 4,  pct: 10, color: "#7C3AED" },
  { label: "Learning & Training", hours: 2,  pct: 5,  color: "#059669" },
  { label: "Non-Billable",        hours: 2,  pct: 5,  color: "#D97706" },
];

const RECENT_WEEKS = [
  { week: "Apr W4", total: 40, billable: 36, status: "Approved" },
  { week: "May W1", total: 38, billable: 34, status: "Approved" },
  { week: "May W2", total: 42, billable: 38, status: "Submitted" },
];

/* ── Task type dropdown ── */
function TaskTypeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full appearance-none text-[12px] font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 pr-7 py-2 focus:outline-none focus:border-[#0a579f] focus:bg-white cursor-pointer transition-colors"
        style={{ color: B.primary }}
      >
        {TASK_TYPES.map(t => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );
}

/* ── Hour cell input ── */
function HourInput({ value, onChange, weekend }: { value: number; onChange: (v: number) => void; weekend?: boolean }) {
  return (
    <input
      type="number"
      min={0}
      max={24}
      step={0.5}
      value={value || ""}
      placeholder="—"
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      className={`w-full h-9 text-center text-[13px] font-semibold border rounded-lg focus:outline-none focus:border-[#0a579f] transition-colors ${
        weekend ? "bg-slate-50/80 border-slate-100 text-slate-400" : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    />
  );
}

export default function Timesheet() {
  const billPct = 90;
  const nonBill = 4;

  const [rows, setRows] = useState<TaskRow[]>(DEFAULT_ROWS);
  const [submitted, setSubmitted] = useState(false);
  const [myTimesheets, setMyTimesheets] = useState<TimesheetEntry[]>(() =>
    getTimesheetEntries().filter(r => r.empId === "RUD-2024-0847"),
  );

  const handleSubmit = () => {
    const uniqueTasks = [...new Set(rows.map(r =>
      r.taskType === "Other (specify)" && r.customLabel ? r.customLabel : r.taskType,
    ))];
    const entry: TimesheetEntry = {
      id: `TS-NEW-${Date.now()}`,
      empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
      client: "Horizon Foods",
      week: "May W4 (26–30 May 2026)", weekCode: "W21-2026",
      totalHours: grandTotal || 40,
      billableHours: Math.round((grandTotal || 40) * 0.9),
      tasks: uniqueTasks,
      submittedOn: new Date().toISOString().slice(0, 10),
      clientStatus: "pending", hrStatus: "not_reached",
    };
    addTimesheetEntry(entry);
    setMyTimesheets(getTimesheetEntries().filter(r => r.empId === "RUD-2024-0847"));
    setSubmitted(true);
  };

  const addRow = useCallback(() => {
    setRows(r => [...r, mkRow("Research")]);
  }, []);

  const removeRow = useCallback((id: number) => {
    setRows(r => r.filter(row => row.id !== id));
  }, []);

  const updateType = useCallback((id: number, taskType: string) => {
    setRows(r => r.map(row =>
      row.id === id
        ? { ...row, taskType, customLabel: "", hours: [...(TASK_DEFAULT_HOURS[taskType] ?? [1,1,1,1,1]), 0, 0] }
        : row
    ));
  }, []);

  const updateCustomLabel = useCallback((id: number, customLabel: string) => {
    setRows(r => r.map(row => row.id === id ? { ...row, customLabel } : row));
  }, []);

  const updateHour = useCallback((id: number, dayIdx: number, val: number) => {
    setRows(r => r.map(row =>
      row.id === id
        ? { ...row, hours: row.hours.map((h, i) => i === dayIdx ? val : h) }
        : row
    ));
  }, []);

  /* column totals */
  const dayTotals = [0,1,2,3,4,5,6].map(d => rows.reduce((sum, r) => sum + (r.hours[d] ?? 0), 0));
  const grandTotal = dayTotals.reduce((a, b) => a + b, 0);

  const rowTotal = (row: TaskRow) => row.hours.reduce((a, b) => a + b, 0);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Timesheet Management"
        subtitle="Log hours by task · Submit weekly · Track compliance"
        image={IMGS.timesheet}
        badge={{ label: "Weekly Timesheet" }}
        actions={
          <>
            <OutlineBtn icon={Plus} onClick={addRow}>Add Task Row</OutlineBtn>
            <PrimaryBtn icon={Send} onClick={handleSubmit}>Submit for Approval</PrimaryBtn>
          </>
        }
      />

      {submitted && (
        <div className="mx-8 mt-4 px-5 py-4 rounded-2xl border flex items-center gap-3 text-[13px] font-semibold"
          style={{ backgroundColor: "#05966910", borderColor: "#05966940", color: "#059669" }}>
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          Timesheet sent to Sarah Mitchell (Horizon Foods) for client approval — Stage 1 of 2.
          <button onClick={() => setSubmitted(false)} className="ml-auto text-[11px] underline opacity-60 hover:opacity-100">Dismiss</button>
        </div>
      )}

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Logged" value={`${grandTotal}h`} icon={TrendingUp} color="#059669" sub="This week" trend="On target" />
          <StatCard label="Non-Billable" value={nonBill} icon={Clock} color="#D97706" sub="Internal / training" />
          <StatCard label="Utilization" value={`${billPct}%`} icon={BarChart3} color={B.primary} sub="Billable ratio" />
          <StatCard label="Streak" value="14 wks" icon={Flame} color="#DC2626" sub="Consecutive on-time" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Timesheet entry ── */}
          <div className="lg:col-span-2 space-y-5">
            <SectionCard
              title="Current Week — Task-wise Entry"
              icon={Clock}
              action={
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg">
                      Current Week
                    </span>
                </div>
              }
            >
              {false ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 bg-slate-50 rounded-xl animate-pulse" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  {/* Project label */}
                  <div className="px-5 pt-4 pb-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: B.cyan }} />
                    <span className="text-[11px] font-bold text-slate-500">Project Nexus Alpha</span>
                    <span className="text-[10px] text-slate-400">· Horizon Foods · Full-time</span>
                  </div>

                  <table className="w-full min-w-[780px]">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/60">
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest" style={{ minWidth: 170 }}>Task Type</th>
                        <th className="text-left px-3 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest" style={{ minWidth: 130 }}>Description</th>
                        {["Mon","Tue","Wed","Thu","Fri"].map(d => (
                          <th key={d} className="text-center px-2 py-3 text-[10px] font-bold text-slate-400 uppercase" style={{ width: 58 }}>{d}</th>
                        ))}
                        {["Sat","Sun"].map(d => (
                          <th key={d} className="text-center px-2 py-3 text-[10px] font-bold text-slate-300 uppercase bg-slate-50/40" style={{ width: 52 }}>{d}</th>
                        ))}
                        <th className="text-right px-4 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: B.primary, width: 64 }}>Total</th>
                        <th style={{ width: 36 }} />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {rows.map(row => (
                        <tr key={row.id} className="hover:bg-slate-50/30 transition-colors group">
                          {/* Task type dropdown */}
                          <td className="px-4 py-2.5">
                            <TaskTypeSelect value={row.taskType} onChange={v => updateType(row.id, v)} />
                          </td>

                          {/* Description — editable text, always visible */}
                          <td className="px-3 py-2.5">
                            <input
                              type="text"
                              placeholder={row.taskType === "Other (specify)" ? "Enter task name…" : "Optional note…"}
                              value={row.taskType === "Other (specify)" ? row.customLabel : row.customLabel}
                              onChange={e => updateCustomLabel(row.id, e.target.value)}
                              className="w-full text-[12px] bg-transparent border-b border-slate-200 focus:border-[#0a579f] focus:outline-none py-1 text-slate-700 placeholder:text-slate-300 transition-colors"
                            />
                          </td>

                          {/* Mon–Fri */}
                          {[0,1,2,3,4].map(d => (
                            <td key={d} className="px-1.5 py-2.5">
                              <HourInput value={row.hours[d]} onChange={v => updateHour(row.id, d, v)} />
                            </td>
                          ))}

                          {/* Sat/Sun */}
                          {[5,6].map(d => (
                            <td key={d} className="px-1.5 py-2.5 bg-slate-50/40">
                              <HourInput value={row.hours[d]} onChange={v => updateHour(row.id, d, v)} weekend />
                            </td>
                          ))}

                          {/* Row total */}
                          <td className="px-4 py-2.5 text-right">
                            <span className="text-[14px] font-black" style={{ color: rowTotal(row) > 0 ? B.primary : "#CBD5E1" }}>
                              {rowTotal(row) > 0 ? `${rowTotal(row)}h` : "—"}
                            </span>
                          </td>

                          {/* Delete */}
                          <td className="pr-3 py-2.5">
                            {rows.length > 1 && (
                              <button onClick={() => removeRow(row.id)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}

                      {/* Totals row */}
                      <tr className="bg-slate-50/80 border-t-2 border-slate-200">
                        <td colSpan={2} className="px-4 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Daily Total</td>
                        {dayTotals.map((h, i) => (
                          <td key={i} className={`px-1.5 py-3 text-center text-[13px] font-black ${i >= 5 ? "bg-slate-50/60" : ""}`}
                            style={{ color: h > 0 ? B.primary : "#CBD5E1" }}>
                            {h > 0 ? `${h}h` : "—"}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-right text-[16px] font-black" style={{ color: B.primary }}>{grandTotal}h</td>
                        <td />
                      </tr>
                    </tbody>
                  </table>

                  {/* Add row button inside card */}
                  <div className="px-5 py-3 border-t border-slate-50">
                    <button onClick={addRow}
                      className="flex items-center gap-2 text-[12px] font-bold px-4 py-2 rounded-xl border border-dashed border-slate-300 text-slate-400 hover:border-[#0a579f] hover:text-[#0a579f] hover:bg-blue-50/30 transition-all">
                      <Plus className="w-3.5 h-3.5" /> Add another task
                    </button>
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Productivity heatmap */}
            <SectionCard title="Monthly Productivity Heatmap" icon={Calendar}>
              <div className="p-5">
                <Heatmap />
                <p className="text-[11px] text-slate-400 mt-3">Darker = more hours logged. Click any cell to view details.</p>
              </div>
            </SectionCard>

            {/* Category breakdown */}
            <SectionCard title="Hours Breakdown by Category" icon={BarChart3}>
              <div className="p-5 space-y-3">
                {CAT_BREAKDOWN.map(cat => (
                  <div key={cat.label} className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <div className="w-40 text-[12px] font-semibold text-slate-600 shrink-0">{cat.label}</div>
                    <div className="flex-1 h-6 bg-slate-100 rounded-lg overflow-hidden">
                      <div className="h-full rounded-lg flex items-center pl-3 transition-all"
                        style={{ width: `${cat.pct}%`, backgroundColor: cat.color + "30", border: `1px solid ${cat.color}40` }}>
                        <span className="text-[11px] font-bold" style={{ color: cat.color }}>{cat.hours}h</span>
                      </div>
                    </div>
                    <span className="text-[12px] font-bold text-slate-600 w-8 text-right">{cat.pct}%</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* ── Right rail ── */}
          <div className="space-y-5">
            {/* Dark summary card */}
            <div className="rounded-2xl p-6 text-white relative overflow-hidden shadow-lg"
              style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-3">Week Summary</p>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[13px] text-white/60">Total Logged</span>
                    <span className="text-[13px] font-black text-white">{grandTotal}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-white/60">Task Rows</span>
                    <span className="text-[13px] font-black" style={{ color: B.cyan }}>{rows.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-white/60">Utilization</span>
                    <span className="text-[13px] font-black text-white">{billPct}%</span>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="flex justify-between mb-2">
                      <span className="text-[11px] text-white/50">Target (85%)</span>
                      <span className="text-[11px] font-bold" style={{ color: billPct >= 85 ? "#10b981" : "#F59E0B" }}>
                        {billPct >= 85 ? "✓ Met" : `${85 - billPct}% below`}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(billPct, 100)}%`, backgroundColor: billPct >= 85 ? "#10b981" : "#F59E0B" }} />
                    </div>
                  </div>
                </div>

                {/* Task breakdown mini-list */}
                <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">This Week's Tasks</p>
                  {rows.map(row => (
                    <div key={row.id} className="flex justify-between items-center">
                      <span className="text-[11px] text-white/60 truncate max-w-[130px]">
                        {row.taskType === "Other (specify)" && row.customLabel ? row.customLabel : row.taskType}
                      </span>
                      <span className="text-[11px] font-bold text-white/80 shrink-0 ml-2">{rowTotal(row)}h</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Past timesheets — 2-stage approval tracker */}
            <SectionCard title="Approval Status" icon={Building2} iconColor="#0891b2">
              {myTimesheets.length === 0 ? (
                <p className="text-center py-6 text-[13px] text-slate-400">No submissions yet.</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {myTimesheets.map(ts => {
                    const stageColor = tsStageColor(ts);
                    const clientDone = ts.clientStatus === "approved";
                    const hrDone     = ts.hrStatus === "approved";
                    const hrActive   = ts.clientStatus === "approved" && ts.hrStatus === "pending";
                    return (
                      <div key={ts.id} className="px-5 py-3.5 hover:bg-slate-50/60 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-[12.5px] font-bold text-slate-800">{ts.week}</p>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ backgroundColor: stageColor + "18", color: stageColor }}>
                            {tsStageLabel(ts)}
                          </span>
                        </div>
                        <div className="flex gap-3 text-[10.5px] mb-2.5">
                          <span className="text-slate-400">Total: <b className="text-slate-700">{ts.totalHours}h</b></span>
                          <span className="text-slate-400">Billable: <b style={{ color: B.primary }}>{ts.billableHours}h</b></span>
                          <span className="text-slate-400">Util: <b style={{ color: "#059669" }}>{Math.round((ts.billableHours/ts.totalHours)*100)}%</b></span>
                        </div>
                        {/* Stage pipeline */}
                        <div className="flex items-center gap-1.5">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0
                            ${ts.clientStatus === "approved" ? "bg-emerald-500" : ts.clientStatus === "rejected" ? "bg-red-500" : "bg-amber-400 animate-pulse"}`}>
                            {ts.clientStatus === "approved"
                              ? <CheckCircle2 className="w-3 h-3 text-white" />
                              : ts.clientStatus === "rejected"
                              ? <XCircle className="w-3 h-3 text-white" />
                              : <Clock className="w-2.5 h-2.5 text-white" />}
                          </div>
                          <p className="text-[8.5px] font-bold text-slate-400">Client</p>
                          <div className={`flex-1 h-[2px] rounded-full ${clientDone ? "bg-emerald-400" : "bg-slate-200"}`} />
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0
                            ${hrDone ? "bg-emerald-500" : ts.hrStatus === "rejected" ? "bg-red-500" : hrActive ? "bg-blue-400 animate-pulse" : "bg-slate-200"}`}>
                            {hrDone
                              ? <CheckCircle2 className="w-3 h-3 text-white" />
                              : ts.hrStatus === "rejected"
                              ? <XCircle className="w-3 h-3 text-white" />
                              : hrActive
                              ? <Clock className="w-2.5 h-2.5 text-white" />
                              : <span className="text-[8px] text-slate-400">—</span>}
                          </div>
                          <p className="text-[8.5px] font-bold text-slate-400">HR</p>
                          <div className={`flex-1 h-[2px] rounded-full ${hrDone ? "bg-emerald-400" : "bg-slate-200"}`} />
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0
                            ${hrDone ? "bg-emerald-500" : "bg-slate-200"}`}>
                            {hrDone
                              ? <CheckCircle2 className="w-3 h-3 text-white" />
                              : <span className="text-[8px] text-slate-400">—</span>}
                          </div>
                          <p className="text-[8.5px] font-bold text-slate-400">Done</p>
                        </div>
                        {ts.clientNote && (
                          <p className="text-[10px] text-amber-700 bg-amber-50 rounded px-2 py-1 mt-1.5 border border-amber-100 truncate">
                            {ts.clientNote}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Streak card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <Flame className="w-8 h-8 mx-auto mb-2" style={{ color: "#DC2626" }} />
              <p className="text-[32px] font-black text-slate-800">14</p>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Week On-Time Streak</p>
              <p className="text-[11px] text-slate-400 mt-2">You're in the top 5% of the org for timesheet compliance!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
