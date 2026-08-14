import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { CalendarDays, Plane, Umbrella, HeartPulse, Sun, Users, Plus } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addLeaveRequest } from "@/lib/leaveStore";
import { LOCAL_LEAVE_BALANCE } from "@/lib/localData";

// Single source of truth for leave balances — shared with the /leave
// dashboard so both pages always agree (BUG-11).
const LEAVE_TYPES = [
  { value: "Annual",   icon: Plane,      balance: LOCAL_LEAVE_BALANCE.annual,       color: B.primary, desc: "Privilege / Earned leave" },
  { value: "Sick",     icon: HeartPulse, balance: LOCAL_LEAVE_BALANCE.sick,         color: "#DC2626", desc: "Medical certificate required > 2 days" },
  { value: "Casual",   icon: Sun,        balance: LOCAL_LEAVE_BALANCE.casual,       color: "#D97706", desc: "Unplanned personal time" },
  { value: "Comp-Off", icon: Umbrella,   balance: LOCAL_LEAVE_BALANCE.compensatory, color: "#7C3AED", desc: "Earned for weekend / holiday work" },
] as const;

function workingDaysBetween(from: string, to: string): number {
  if (!from || !to) return 0;
  const a = new Date(from), b = new Date(to);
  if (b < a) return 0;
  let n = 0;
  const cur = new Date(a);
  while (cur <= b) {
    const d = cur.getDay();
    if (d !== 0 && d !== 6) n++;
    cur.setDate(cur.getDate() + 1);
  }
  return n;
}

export default function NewLeave() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({
    type: "Annual", from: "", to: "", halfDay: "Full day",
    reason: "", contact: "", handover: "Priya Menon",
  });
  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));
  const days = useMemo(() => workingDaysBetween(form.from, form.to) * (form.halfDay === "Full day" ? 1 : 0.5), [form.from, form.to, form.halfDay]);
  const selected = LEAVE_TYPES.find(t => t.value === form.type)!;
  const overBalance = days > selected.balance;

  const submit = () => {
    if (!form.from || !form.to) { toast({ title: "Pick your dates", description: "Choose a from and to date" }); return; }
    if (days <= 0) { toast({ title: "Invalid range", description: "End date must be on or after the start date" }); return; }
    if (!form.reason.trim()) { toast({ title: "Reason required", description: "Add a brief note for your manager" }); return; }
    if (overBalance) { toast({ title: "Insufficient balance", description: `You have ${selected.balance} ${form.type} days available` }); return; }
    const id = `LV-2026-${String(Math.floor(50 + Math.random() * 900)).padStart(4, "0")}`;
    addLeaveRequest({
      id,
      empId: "RUD-2024-0847",
      empName: "Arjun Patra",
      empInitials: "AP",
      client: "Horizon Foods",
      leaveType: form.type as "Annual" | "Sick" | "Casual" | "Comp-Off",
      from: form.from,
      to: form.to,
      days,
      reason: form.reason,
      handover: form.handover,
      raisedOn: new Date().toISOString().slice(0, 10),
      clientStatus: "pending",
      hrStatus: "not_reached",
    });
    toast({ title: "Leave application submitted", description: `${id} · Sent to Sarah Mitchell (Horizon Foods) for client approval — Stage 1 of 2` });
    setLocation("/leave");
  };

  return (
    <DetailScaffold title="Apply for Leave" subtitle="2-stage approval: Client (Horizon Foods) → Rudlyn HR — balance deducted only after final HR approval"
      image={IMGS.leave} badge={{ label: "Time Off" }} backHref="/leave" backLabel="Back to leave">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FormCard title="Leave Type">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {LEAVE_TYPES.map(t => {
                const Icon = t.icon; const sel = form.type === t.value;
                return (
                  <button key={t.value} onClick={() => update("type", t.value)} type="button"
                    className="text-left p-3 rounded-xl border-2 transition-all"
                    style={sel ? { borderColor: t.color, backgroundColor: t.color + "0c" } : { borderColor: "#e2e8f0" }}>
                    <Icon className="w-5 h-5 mb-2" style={{ color: t.color }} />
                    <p className="text-[12px] font-bold text-slate-800">{t.value}</p>
                    <p className="text-[10px] text-slate-400">{t.balance} days available</p>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">{selected.desc}</p>
          </FormCard>

          <FormCard title="Dates">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="From" required><input type="date" value={form.from} onChange={e => update("from", e.target.value)} className={inputCls} /></Field>
              <Field label="To" required><input type="date" value={form.to} onChange={e => update("to", e.target.value)} className={inputCls} /></Field>
              <Field label="Duration">
                <select value={form.halfDay} onChange={e => update("halfDay", e.target.value)} className={inputCls}>
                  <option>Full day</option><option>First half</option><option>Second half</option>
                </select>
              </Field>
            </div>
            {days > 0 && (
              <div className="mt-3 rounded-xl p-3 flex items-center justify-between" style={{ backgroundColor: overBalance ? "#fef2f2" : B.primary + "08" }}>
                <p className="text-[12px] font-semibold" style={{ color: overBalance ? "#b91c1c" : B.primary }}>
                  {overBalance ? "Exceeds available balance" : `${days} working day${days === 1 ? "" : "s"} will be deducted from ${form.type}`}
                </p>
                <p className="text-[11px] text-slate-500">Balance after: <span className="font-black" style={{ color: B.primary }}>{Math.max(0, selected.balance - days)}</span></p>
              </div>
            )}
          </FormCard>

          <FormCard title="Reason & Coverage">
            <div className="space-y-4">
              <Field label="Reason / notes" required hint="A brief note shown to your manager and HR">
                <textarea value={form.reason} onChange={e => update("reason", e.target.value)} rows={4} className={inputCls} placeholder="e.g. Family wedding in Pune — pre-planned travel" />
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Contact during leave" hint="Mobile or alternate email"><input value={form.contact} onChange={e => update("contact", e.target.value)} className={inputCls} placeholder="+91 ..." /></Field>
                <Field label="Work handover to"><input value={form.handover} onChange={e => update("handover", e.target.value)} className={inputCls} /></Field>
              </div>
              <div className="flex gap-3 justify-end pt-3 border-t border-slate-50">
                <SecondaryBtn onClick={() => setLocation("/leave")}>Cancel</SecondaryBtn>
                <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Submit Application</span></PrimarySubmitBtn>
              </div>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="Your Balance">
            <div className="space-y-2.5">
              {LEAVE_TYPES.map(t => (
                <div key={t.value} className="flex items-center justify-between text-[12px]">
                  <span className="text-slate-600">{t.value}</span>
                  <span className="font-black" style={{ color: t.color }}>{t.balance} days</span>
                </div>
              ))}
            </div>
          </FormCard>
          <FormCard title="Approval Path">
            <div className="space-y-3">
              {[
                { step: 1, who: "Sarah Mitchell", org: "Horizon Foods (Client)", sla: "Within 1 working day", color: "#d97706" },
                { step: 2, who: "Neha Agarwal",   org: "Rudlyn HR",              sla: "After client approves", color: "#0891b2" },
                { step: 3, who: "You + handover",  org: "Auto-confirmation",      sla: "Email & in-app alert", color: "#059669" },
              ].map(s => (
                <div key={s.step} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0 mt-0.5"
                    style={{ backgroundColor: s.color }}>{s.step}</div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-800">{s.who}</p>
                    <p className="text-[10px] text-slate-500">{s.org} · {s.sla}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 mt-3 pt-3 border-t border-slate-100">
              Leave balance is deducted only after Rudlyn HR grants final approval.
            </p>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <CalendarDays className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Team out</p>
            <p className="text-[11px] opacity-80 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> 4 teammates already on leave during your dates</p>
          </div>
        </div>
      </div>
    </DetailScaffold>
  );
}
