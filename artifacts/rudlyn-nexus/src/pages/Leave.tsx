import { useState } from "react";
import { Link } from "wouter";
import { LOCAL_LEAVE_BALANCE } from "@/lib/localData";
import { fmtDate } from "@/lib/dateUtils";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, Plus, Plane, Umbrella, HeartPulse, Clock, Users, TrendingUp, Sun, CheckCircle2, XCircle, Building2 } from "lucide-react";
import PageBanner, { SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { getLeaveRequests, leaveStageLabel, leaveStageColor, LeaveRequest } from "@/lib/leaveStore";

const TEAM_LEAVES = [
  { name: "Priya Menon",  type: "Annual",  from: "May 14", to: "May 16", avatar: "PM" },
  { name: "Vikram Patel", type: "Sick",    from: "May 13", to: "May 13", avatar: "VP" },
  { name: "Kiran R",      type: "Annual",  from: "May 19", to: "May 23", avatar: "KR" },
  { name: "Deepa K",      type: "Casual",  from: "May 15", to: "May 15", avatar: "DK" },
];

const HOLIDAYS = [
  { date: "May 23", name: "Buddha Purnima",   day: "Fri" },
  { date: "Jun 17", name: "Eid ul-Adha",      day: "Tue" },
  { date: "Aug 15", name: "Independence Day", day: "Fri" },
  { date: "Aug 26", name: "Janmashtami",      day: "Mon" },
  { date: "Oct 02", name: "Gandhi Jayanti",   day: "Thu" },
  { date: "Oct 12", name: "Dussehra",         day: "Sat" },
  { date: "Oct 31", name: "Halloween",        day: "Thu" },
  { date: "Nov 01", name: "Diwali",           day: "Fri" },
];

const CALENDAR_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const CALENDAR_WEEKS = [
  [{ d:1, v:false },{d:2,v:false},{d:3,v:false},{d:4,v:false},{d:5,v:false},{d:6,wk:true},{d:7,wk:true}],
  [{ d:8, v:false },{d:9,v:false},{d:10,v:false},{d:11,v:false},{d:12,v:false,today:true},{d:13,wk:true},{d:14,wk:true}],
  [{ d:15,v:false },{d:16,v:false},{d:17,v:false},{d:18,v:false},{d:19,v:false},{d:20,wk:true},{d:21,wk:true}],
  [{ d:22,v:false },{d:23,v:true,h:true},{d:24,v:false},{d:25,v:false},{d:26,v:false},{d:27,wk:true},{d:28,wk:true}],
  [{ d:29,v:false },{d:30,v:false},{d:31,v:false}],
];

const LEAVE_STATS = [
  { label: "Leaves Taken (YTD)", value: 8,  color: B.primary, max: 21 },
  { label: "Leaves Pending Approval", value: 1, color: "#D97706", max: 5 },
  { label: "Upcoming Leaves", value: 3, color: "#059669", max: 10 },
];

const MY_EMP_ID = "RUD-2024-0847";

function StagePip({ done, active, label, by }: { done: boolean; active: boolean; label: string; by?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-sm transition-all
        ${done ? "bg-emerald-500" : active ? "bg-amber-400 animate-pulse" : "bg-slate-200"}`}>
        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : active ? <Clock className="w-3 h-3 text-white" /> : <span className="text-slate-400 text-[9px]">—</span>}
      </div>
      <p className="text-[9px] font-bold text-slate-600">{label}</p>
      {by && <p className="text-[8px] text-slate-400">{by}</p>}
    </div>
  );
}

export default function Leave() {
  const balance = LOCAL_LEAVE_BALANCE;
  const { toast } = useToast();
  const [myLeaves] = useState<LeaveRequest[]>(() =>
    getLeaveRequests().filter(r => r.empId === MY_EMP_ID)
  );

  const leaveTypes = [
    { key: "annual",       label: "Annual",       total: 21, icon: Plane,      color: B.primary },
    { key: "sick",         label: "Sick",         total: 10, icon: HeartPulse, color: "#DC2626" },
    { key: "casual",       label: "Casual",       total: 7,  icon: Umbrella,   color: "#D97706" },
    { key: "compensatory", label: "Compensatory", total: null, icon: Clock,    color: "#7C3AED" },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Leave & Attendance"
        subtitle="Manage time off · Team calendar · Holiday planner · Analytics"
        image={IMGS.leave}
        badge={{ label: "HR Services" }}
        actions={<Link href="/leave/new"><PrimaryBtn icon={Plus}>Apply Leave</PrimaryBtn></Link>}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Leave balance cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {leaveTypes.map(lt => {
            const val = balance?.[lt.key as keyof typeof balance] as number | undefined;
            const pct = val != null && lt.total ? Math.min(100, (val / lt.total) * 100) : 0;
            return (
              <div key={lt.key} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: lt.color + "15" }}>
                    <lt.icon className="w-5 h-5" style={{ color: lt.color }} />
                  </div>
                  {lt.total && <span className="text-[10px] font-bold text-slate-400">/ {lt.total} days</span>}
                </div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{lt.label} Leave</p>
                {false ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" /> : (
                  <p className="text-[30px] font-black leading-none" style={{ color: lt.color }}>{val ?? 0}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">remaining</p>
                {lt.total && (
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-3">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: lt.color }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* 2-Stage leave tracker */}
            <SectionCard title="My Requests · Approval Tracker" icon={Building2} iconColor="#0891b2"
              action={<Link href="/leave/new"><PrimaryBtn icon={Plus}>Apply</PrimaryBtn></Link>}>
              {myLeaves.length === 0 ? (
                <p className="text-center py-8 text-[13px] text-slate-400">No leave requests found.</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {myLeaves.map(r => {
                    const stageColor = leaveStageColor(r);
                    const clientDone = r.clientStatus === "approved";
                    const clientActive = r.clientStatus === "pending";
                    const hrDone = r.hrStatus === "approved";
                    const hrActive = r.clientStatus === "approved" && r.hrStatus === "pending";
                    return (
                      <div key={r.id} className="px-5 py-4 hover:bg-slate-50/50 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-[13px] font-bold text-slate-800">{r.leaveType} Leave</span>
                              <span className="text-[11px] text-slate-500">{r.from} → {r.to}</span>
                              <span className="text-[11px] font-black" style={{ color: B.primary }}>{r.days}d</span>
                              <span className="text-[10px] font-mono text-slate-300">{r.id}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mb-3">{r.reason}</p>
                            {/* Stage pipeline */}
                            <div className="flex items-center gap-2">
                              <StagePip done={clientDone} active={clientActive}
                                label="Client" by={r.clientReviewedBy ?? "Sarah Mitchell"} />
                              <div className={`flex-1 h-[2px] rounded-full transition-all ${clientDone ? "bg-emerald-400" : "bg-slate-200"}`} />
                              <StagePip done={hrDone} active={hrActive}
                                label="HR" by={r.hrReviewedBy ?? (hrActive ? "Neha Agarwal" : undefined)} />
                              <div className={`flex-1 h-[2px] rounded-full transition-all ${hrDone ? "bg-emerald-400" : "bg-slate-200"}`} />
                              <StagePip done={hrDone} active={false} label="Approved" />
                            </div>
                            {r.clientNote && (
                              <p className="text-[10.5px] text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1.5 mt-2 border border-amber-100">
                                <span className="font-bold">Client note:</span> {r.clientNote}
                              </p>
                            )}
                          </div>
                          <span className="text-[10px] font-bold px-2 py-1 rounded-full shrink-0 mt-0.5"
                            style={{ backgroundColor: stageColor + "18", color: stageColor }}>
                            {leaveStageLabel(r)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Legacy API applications */}
            <SectionCard title="Leave History (All)" icon={CalendarDays}>
              {false ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 bg-slate-50 rounded-xl animate-pulse" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/60">
                        {["Type","From","To","Days","Reason","Status"].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {myLeaves.map(app => (
                        <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3 text-[12px] font-bold text-slate-800">{app.leaveType}</td>
                          <td className="px-5 py-3 text-[12px] text-slate-600">{fmtDate(app.from, "MMM dd, yyyy")}</td>
                          <td className="px-5 py-3 text-[12px] text-slate-600">{fmtDate(app.to, "MMM dd, yyyy")}</td>
                          <td className="px-5 py-3"><span className="text-[14px] font-black" style={{ color: B.primary }}>{app.days}</span></td>
                          <td className="px-5 py-3 text-[12px] text-slate-500 max-w-[160px] truncate">{app.reason}</td>
                          <td className="px-5 py-3"><StatusPill status={app.hrStatus === "approved" ? "Approved" : app.clientStatus === "rejected" ? "Rejected" : "Pending"} /></td>
                        </tr>
                      ))}
                      {myLeaves.length === 0 && (
                        <tr><td colSpan={6} className="text-center py-10 text-slate-400 text-[13px]">No leave applications found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            {/* Team on leave */}
            <SectionCard title="Team Leave Calendar — May 2026" icon={Users} iconColor="#7C3AED">
              <div className="p-5">
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {CALENDAR_DAYS.map(d => (
                    <div key={d} className="text-center text-[9px] font-bold text-slate-400 uppercase">{d}</div>
                  ))}
                </div>
                <div className="space-y-1">
                  {CALENDAR_WEEKS.map((week, wi) => (
                    <div key={wi} className="grid grid-cols-7 gap-1">
                      {week.map((day: any, di) => (
                        <div key={di} className={`h-10 rounded-lg flex flex-col items-center justify-center text-[11px] font-bold transition-all
                          ${!day.d ? "" : day.h ? "text-white" : day.today ? "text-white" : day.wk ? "text-slate-300 bg-slate-50" : "text-slate-600 hover:bg-blue-50"}
                        `}
                          style={day.h ? { backgroundColor: B.gold, color: "white" } : day.today ? { backgroundColor: B.primary, color: "white" } : {}}>
                          {day.d}
                          {day.h && <span className="text-[7px] text-white/80">Holiday</span>}
                          {!day.h && !day.today && [14,15,19,20,21,22,23].includes(day.d) && !day.wk && (
                            <div className="flex gap-0.5 mt-0.5">
                              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: B.cyan }} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100">
                  {[{c: B.primary, l: "Today"}, {c: B.gold, l: "Holiday"}, {c: B.cyan, l: "Team Leave"}].map(x => (
                    <div key={x.l} className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: x.c }} />
                      <span className="text-[10px] font-semibold text-slate-500">{x.l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>

            {/* Leave stats */}
            <div className="grid grid-cols-3 gap-4">
              {LEAVE_STATS.map(s => (
                <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">{s.label}</p>
                  <p className="text-[28px] font-black mb-2" style={{ color: s.color }}>{s.value}</p>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(s.value / s.max) * 100}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Who's on leave */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Team Absences</span>
              </div>
              <div className="space-y-3">
                {TEAM_LEAVES.map(l => (
                  <div key={l.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-[#0a579f]/20 transition-colors">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{l.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-bold text-slate-800">{l.name}</p>
                      <p className="text-[10px] text-slate-400">{l.type} · {l.from}{l.from !== l.to ? ` – ${l.to}` : ""}</p>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">OUT</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming holidays */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sun className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Public Holidays 2026</span>
              </div>
              <div className="space-y-2.5">
                {HOLIDAYS.map(h => (
                  <div key={h.date} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0 px-1 rounded-lg">
                    <div className="text-center w-12 shrink-0">
                      <p className="text-[11px] font-black" style={{ color: B.primary }}>{h.date.split(" ")[1]}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">{h.date.split(" ")[0]}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-bold text-slate-800">{h.name}</p>
                      <p className="text-[10px] text-slate-400">{h.day}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Leave planner tip */}
            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <TrendingUp className="w-5 h-5 mb-3" style={{ color: B.cyan }} />
                <p className="text-[12px] font-black text-white mb-1">Leave Balance Tip</p>
                <p className="text-[11px] text-white/60 leading-relaxed">You have <span className="text-white font-bold">{balance.annual} annual days</span> remaining. Plan holidays around long weekends — May 23 (Buddha Purnima) falls on a Friday!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
