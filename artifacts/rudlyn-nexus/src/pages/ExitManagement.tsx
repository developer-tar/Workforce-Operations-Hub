import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  LogOut, CheckCircle2, Clock, AlertTriangle, FileText,
  Download, Upload, Send, Users, Calendar, Shield,
  ChevronRight, ArrowRight, User, Briefcase, Building2,
  HeartHandshake, IndianRupee, BookOpen, Star, X,
  Lock, Unlock, CircleDot, Circle, Phone, Mail,
  AlertCircle, CheckCheck, Milestone, Flag,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import {
  submitResignation as exitStoreSubmit, EXIT_EVENT, getExitCase,
  type ExitReason,
} from "@/lib/exitStore";

// ── Exit phase state machine ──────────────────────────────────────────────────
type ExitPhase =
  | "not_submitted"   // Employee hasn't submitted resignation yet
  | "pending_hr"      // Submitted; waiting for HR approval
  | "pending_client"  // HR approved; waiting for client approval
  | "approved"        // Both approved; 90-day exit in progress
  | "completed";      // Day 90 done

type Tab = "overview" | "resignation" | "documents" | "support";

// ── 90-day milestone timeline ─────────────────────────────────────────────────
interface Milestone {
  day: number;
  title: string;
  desc: string;
  owner: string;
  category: "hr" | "manager" | "it" | "finance" | "employee";
}

const MILESTONES: Milestone[] = [
  { day: 0,  title: "Resignation accepted",             desc: "Formal acceptance received from HR and client. Exit process begins.",       owner: "HR",             category: "hr"       },
  { day: 1,  title: "Exit orientation",                 desc: "HR briefs you on the 90-day process, clearance steps, F&F timeline.",      owner: "Neha Agarwal",   category: "hr"       },
  { day: 7,  title: "Knowledge Transfer Plan submitted", desc: "KT plan agreed with Priya Menon and submitted to HR portal.",             owner: "Arjun Patra",    category: "employee" },
  { day: 15, title: "IT asset audit initiated",          desc: "IT team lists all assets (laptop, badge, peripherals) for return.",       owner: "IT Team",        category: "it"       },
  { day: 30, title: "Mid-exit HR check-in",              desc: "HR reviews KT progress, handles any concerns, updates clearance status.", owner: "Neha Agarwal",   category: "hr"       },
  { day: 45, title: "Replacement hiring initiated",      desc: "Talent team posts JD; handover responsibility shifts to manager.",        owner: "Priya Menon",    category: "manager"  },
  { day: 60, title: "Final knowledge transfer complete", desc: "All docs, repositories, and client context handed over and signed off.",  owner: "Arjun Patra",    category: "employee" },
  { day: 75, title: "IT access revocation scheduled",   desc: "Email, VPN, tool access queued for revocation on Day 90.",                owner: "IT Team",        category: "it"       },
  { day: 85, title: "F&F settlement calculation",        desc: "Payroll calculates full & final: pending leaves, salary, gratuity.",      owner: "Rashmi Gupta",   category: "finance"  },
  { day: 87, title: "Experience letter issued",          desc: "Downloadable experience letter available in Documents section.",          owner: "HR",             category: "hr"       },
  { day: 90, title: "Last Working Day",                  desc: "Exit clearance complete. Relieving letter, final payslip & NOC issued.",  owner: "HR + IT",        category: "hr"       },
];

const CAT_COLOR: Record<Milestone["category"], string> = {
  hr:       B.primary,
  manager:  "#7C3AED",
  it:       "#D97706",
  finance:  "#059669",
  employee: B.gold,
};

// ── Documents ─────────────────────────────────────────────────────────────────
interface DocToSubmit {
  id: string; title: string; desc: string; required: boolean;
  submitted: boolean; file?: string;
}
interface DocToDownload {
  id: string; title: string; desc: string;
  availableDay: number; ready: boolean; size: string;
}

const STATUS_STYLE: Record<ExitPhase, { label: string; color: string; bg: string }> = {
  not_submitted: { label: "Not Submitted",    color: "#64748B", bg: "#F1F5F9" },
  pending_hr:    { label: "Pending HR",       color: "#D97706", bg: "#FEF3C7" },
  pending_client:{ label: "Pending Client",   color: "#7C3AED", bg: "#EDE9FE" },
  approved:      { label: "Exit In Progress", color: "#0a579f", bg: "#DBEAFE" },
  completed:     { label: "Exit Complete",    color: "#059669", bg: "#D1FAE5" },
};

// ── Approval chain ────────────────────────────────────────────────────────────
function ApprovalChain({ phase }: { phase: ExitPhase }) {
  const steps = [
    {
      id: "employee", label: "Employee", name: "Arjun Patra",
      role: "Sr. Marketing Manager", done: phase !== "not_submitted",
      active: phase === "not_submitted",
    },
    {
      id: "hr", label: "HR Approval", name: "Neha Agarwal",
      role: "HR Partner", done: ["pending_client", "approved", "completed"].includes(phase),
      active: phase === "pending_hr",
    },
    {
      id: "client", label: "Client Approval", name: "Sarah Mitchell",
      role: "Client Manager · Horizon Foods", done: ["approved", "completed"].includes(phase),
      active: phase === "pending_client",
    },
    {
      id: "exit", label: "Exit Active", name: "90-Day Process",
      role: "HR + Manager + IT + Finance", done: phase === "completed",
      active: phase === "approved",
    },
  ];

  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-1">
      {steps.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <div className={`flex flex-col items-center px-4 py-3 rounded-2xl border-2 min-w-[140px] transition-all ${
            s.done    ? "border-emerald-300 bg-emerald-50"  :
            s.active  ? "border-[#0a579f] bg-blue-50"      :
                        "border-slate-200 bg-white"
          }`}>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 ${
              s.done   ? "bg-emerald-100" :
              s.active ? "bg-blue-100"   : "bg-slate-100"
            }`}>
              {s.done
                ? <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                : s.active
                  ? <CircleDot className="w-5 h-5" style={{ color: B.primary }} />
                  : <Circle className="w-5 h-5 text-slate-300" />}
            </div>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${
              s.done ? "text-emerald-600" : s.active ? "text-[#0a579f]" : "text-slate-400"
            }`}>{s.label}</p>
            <p className="text-[12px] font-black text-slate-800 mt-0.5 text-center leading-tight">{s.name}</p>
            <p className="text-[10px] text-slate-400 text-center leading-snug mt-0.5">{s.role}</p>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-8 h-0.5 shrink-0 mx-0.5 ${
              steps[i + 1].done || steps[i + 1].active ? "bg-[#0a579f]" : "bg-slate-200"
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ExitManagement() {
  const { toast } = useToast();
  const [phase, setPhase] = useState<ExitPhase>("not_submitted");
  const [tab, setTab] = useState<Tab>("overview");
  const [currentDay] = useState(22); // simulated day in exit (for "approved" phase demo)

  // Resignation form
  const [resignForm, setResignForm] = useState({
    lastDay: "", reason: "", detail: "", noticeType: "serve" as "serve" | "buyout" | "negotiated",
  });

  // Documents to submit
  const [submitDocs, setSubmitDocs] = useState<DocToSubmit[]>([
    { id: "resignation",  title: "Resignation Letter",           desc: "Formal letter addressed to Priya Menon with your last working day date.", required: true,  submitted: phase !== "not_submitted" },
    { id: "acceptance",   title: "Signed Acceptance Form",       desc: "HR-generated acceptance form, to be signed and re-uploaded.",             required: true,  submitted: false },
    { id: "handover",     title: "Knowledge Transfer Checklist", desc: "Completed KT checklist signed off by your manager.",                       required: true,  submitted: false },
    { id: "assets",       title: "Asset Return Form",            desc: "List all company assets (laptop, badge, accessories) for return.",         required: true,  submitted: false },
    { id: "bank",         title: "Bank Details for F&F",         desc: "Confirm account where Full & Final settlement should be credited.",        required: true,  submitted: false },
    { id: "tax",          title: "Tax Declaration (Form 12BB)",  desc: "Investment declaration for tax-accurate final month computation.",          required: false, submitted: false },
  ]);

  // Documents to download
  const [downloadDocs] = useState<DocToDownload[]>([
    { id: "offer",       title: "Offer Letter",                  desc: "Original appointment letter issued on joining.",         availableDay: 0,  ready: true,  size: "184 KB" },
    { id: "experience",  title: "Experience Certificate",         desc: "Issued after Day 87 sign-off by HR.",                   availableDay: 87, ready: currentDay >= 87, size: "210 KB" },
    { id: "relieving",   title: "Relieving Letter",               desc: "Formal exit clearance issued on Day 90.",               availableDay: 90, ready: currentDay >= 90, size: "195 KB" },
    { id: "payslip_fin", title: "Final Month Payslip",            desc: "Last month payslip with F&F adjustments.",              availableDay: 90, ready: currentDay >= 90, size: "320 KB" },
    { id: "form16",      title: "Form 16 (FY 2025–26)",          desc: "TDS certificate issued in June 2026.",                   availableDay: 90, ready: false,  size: "680 KB" },
    { id: "noc",         title: "No Objection Certificate (NOC)", desc: "Confirms no dues / IP conflicts with Rudlyn.",          availableDay: 85, ready: currentDay >= 85, size: "190 KB" },
  ]);

  // Buyout calc (demo: ₹2,75,000 CTC / 12 months / 30 days = ₹763/day)
  const dailyRate = 763;
  const [buyoutDays, setBuyoutDays] = useState(68); // days remaining
  const buyoutAmount = (dailyRate * buyoutDays).toLocaleString("en-IN");

  // Support requests
  const [supportRequests, setSupportRequests] = useState<string[]>([]);

  const submitResignation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resignForm.lastDay || !resignForm.reason) {
      toast({ title: "Fill in all required fields" }); return;
    }
    const knownReasons: ExitReason[] = ["Better Opportunity", "Personal Reasons", "Relocation", "Higher Education", "Health", "Other"];
    const mappedReason: ExitReason = knownReasons.find(r => r === resignForm.reason) ?? "Other";
    exitStoreSubmit({
      empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
      designation: "Sr. Marketing Manager", client: "Horizon Foods",
      exitReason: mappedReason, reasonDetail: resignForm.detail,
      noticePeriodDays: 90, lastWorkingDay: resignForm.lastDay,
    });
    setPhase("pending_hr");
    setTab("overview");
    setSubmitDocs(ds => ds.map(d => d.id === "resignation" ? { ...d, submitted: true } : d));
    toast({ title: "Resignation submitted", description: "Neha Agarwal (HR Partner) will review within 24 hours." });
  };

  const simulateHRApproval = () => { setPhase("pending_client"); toast({ title: "HR approved ✓", description: "Sarah Mitchell (Horizon Foods) has been notified." }); };
  const simulateClientApproval = () => { setPhase("approved"); toast({ title: "Client approved ✓", description: "Your 90-day exit process has officially begun." }); };

  const markDocSubmitted = (id: string) => {
    setSubmitDocs(ds => ds.map(d => d.id === id ? { ...d, submitted: true } : d));
    toast({ title: "Document uploaded", description: "HR will acknowledge within 1 working day." });
  };

  const requestSupport = (type: string) => {
    if (supportRequests.includes(type)) { toast({ title: "Already requested" }); return; }
    setSupportRequests(xs => [...xs, type]);
    toast({ title: `${type} requested`, description: "HR will reach out within 2 working days." });
  };

  const pendingDocs = submitDocs.filter(d => d.required && !d.submitted).length;
  const daysLeft = phase === "approved" ? 90 - currentDay : phase === "completed" ? 0 : 90;

  const TABS: { key: Tab; label: string }[] = [
    { key: "overview",    label: "Overview & Timeline" },
    { key: "resignation", label: phase === "not_submitted" ? "Submit Resignation" : "Resignation Status" },
    { key: "documents",   label: `Documents${pendingDocs > 0 ? ` · ${pendingDocs} pending` : ""}` },
    { key: "support",     label: "Exit Support & Buyout" },
  ];

  const phaseStyle = STATUS_STYLE[phase];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Exit Management"
        subtitle="Submit resignation · Track dual approval · 90-day clearance journey · Documents & support"
        image={IMGS.approvals}
        badge={{ label: "People & Culture", color: "#7C3AED" }}
        actions={
          phase === "not_submitted" ? (
            <button onClick={() => setTab("resignation")}
              className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
              <LogOut className="w-3.5 h-3.5" /> Submit Resignation
            </button>
          ) : (
            <span className="text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/20" style={{ color: "white", background: "rgba(255,255,255,0.12)" }}>
              {phaseStyle.label}
            </span>
          )
        }
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Exit Phase"       value={phaseStyle.label}             icon={Flag}        color={phaseStyle.color} sub="Current status" />
          <StatCard label="Notice Period"    value={phase === "not_submitted" ? "—" : "90 days"}    icon={Calendar}    color={B.primary} sub="3 months contractual" />
          <StatCard label="Days Remaining"   value={phase === "not_submitted" ? "—" : `${daysLeft}d`} icon={Clock}    color="#D97706"   sub={phase === "approved" ? `Day ${currentDay} of 90` : "—"} />
          <StatCard label="Docs Pending"     value={phase === "not_submitted" ? "—" : String(pendingDocs)} icon={FileText} color={pendingDocs > 0 ? "#D97706" : "#059669"} sub={pendingDocs > 0 ? "Action needed" : "All clear"} />
        </div>

        {/* DEMO approval advance buttons — visible only in pending phases */}
        {(phase === "pending_hr" || phase === "pending_client") && (
          <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 px-5 py-4 flex items-center gap-4 flex-wrap">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <div className="flex-1">
              <p className="text-[12.5px] font-black text-amber-800">Demo mode — advance the approval chain</p>
              <p className="text-[11px] text-amber-600 mt-0.5">
                {phase === "pending_hr"
                  ? "Simulate Neha Agarwal (HR) approving the resignation request."
                  : "Simulate Sarah Mitchell (Horizon Foods) approving the resignation."}
              </p>
            </div>
            <button
              onClick={phase === "pending_hr" ? simulateHRApproval : simulateClientApproval}
              className="text-[12px] font-bold px-4 py-2 rounded-xl text-white transition-all hover:opacity-90"
              style={{ backgroundColor: B.primary }}
            >
              {phase === "pending_hr" ? "HR Approve →" : "Client Approve →"}
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="text-[12px] font-bold px-4 py-2 rounded-xl border-2 transition-all"
              style={tab === t.key
                ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Overview & Timeline ──────────────────────────────────────────── */}
        {tab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {/* Approval chain */}
              <FormCard title="Resignation Approval Chain">
                <ApprovalChain phase={phase} />
                {phase === "not_submitted" && (
                  <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                    <p className="text-[12px] text-slate-500 mb-3">You haven't submitted your resignation yet.</p>
                    <button onClick={() => setTab("resignation")}
                      className="text-[12px] font-bold px-5 py-2 rounded-xl text-white inline-flex items-center gap-1.5 hover:opacity-90"
                      style={{ backgroundColor: B.primary }}>
                      <LogOut className="w-3.5 h-3.5" /> Begin Resignation
                    </button>
                  </div>
                )}
                {phase === "pending_hr" && (
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3">
                    <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <p className="text-[12.5px] font-bold text-amber-800">Awaiting HR review</p>
                      <p className="text-[11px] text-amber-600">Neha Agarwal will review your resignation within 24 hours. SLA: 1 working day.</p>
                    </div>
                  </div>
                )}
                {phase === "pending_client" && (
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 rounded-xl bg-violet-50 border border-violet-200 p-3">
                    <Clock className="w-4 h-4 text-violet-500 shrink-0" />
                    <div>
                      <p className="text-[12.5px] font-bold text-violet-800">Awaiting client acknowledgement</p>
                      <p className="text-[11px] text-violet-600">Sarah Mitchell (Horizon Foods) has been notified. SLA: 2 working days.</p>
                    </div>
                  </div>
                )}
                {(phase === "approved" || phase === "completed") && (
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-[12.5px] font-bold text-emerald-800">Both approvals received — exit process active</p>
                      <p className="text-[11px] text-emerald-600">HR: Neha Agarwal ✓ · Client: Sarah Mitchell / Horizon Foods ✓</p>
                    </div>
                  </div>
                )}
              </FormCard>

              {/* 90-Day Timeline */}
              <FormCard title="90-Day Exit Journey">
                {phase === "not_submitted" || phase === "pending_hr" || phase === "pending_client" ? (
                  <div className="text-center py-10">
                    <Lock className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-[13px] font-bold text-slate-500">Timeline unlocks once both approvals are confirmed</p>
                    <p className="text-[11.5px] text-slate-400 mt-1">The 90-day clearance journey begins on the day both HR and client approve your resignation.</p>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Progress bar */}
                    <div className="mb-6 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min((currentDay / 90) * 100, 100)}%`, background: `linear-gradient(90deg, ${B.primary}, ${B.cyan})` }} />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 -mt-4 mb-6">
                      <span>Day 0</span>
                      <span className="text-[#0a579f]">Day {currentDay} (today)</span>
                      <span>Day 90</span>
                    </div>

                    <div className="space-y-3">
                      {MILESTONES.map((m, i) => {
                        const done    = currentDay > m.day;
                        const current = currentDay === m.day || (i > 0 && MILESTONES[i - 1].day < currentDay && currentDay <= m.day && !done);
                        const locked  = !done && !current;
                        const catColor = CAT_COLOR[m.category];
                        return (
                          <div key={m.day} className={`flex gap-3 p-3 rounded-xl border transition-all ${
                            done    ? "bg-emerald-50/50 border-emerald-100" :
                            current ? "bg-blue-50 border-blue-200 shadow-sm" :
                                      "bg-white border-slate-100 opacity-60"
                          }`}>
                            <div className="flex flex-col items-center shrink-0">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                                done    ? "border-emerald-400 bg-emerald-100" :
                                current ? "border-[#0a579f] bg-blue-100" : "border-slate-200 bg-slate-50"
                              }`}>
                                {done
                                  ? <CheckCheck className="w-4 h-4 text-emerald-600" />
                                  : current
                                    ? <CircleDot className="w-4 h-4" style={{ color: B.primary }} />
                                    : <span className="text-[9px] font-black text-slate-400">{m.day}</span>}
                              </div>
                              {i < MILESTONES.length - 1 && (
                                <div className={`w-0.5 h-3 mt-1 ${done ? "bg-emerald-300" : "bg-slate-200"}`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0 pt-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: catColor }}>Day {m.day}</span>
                                <span className={`text-[13px] font-black ${done ? "text-emerald-800" : current ? "text-[#0a579f]" : "text-slate-700"}`}>{m.title}</span>
                                {current && <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-blue-200 text-blue-800">Current</span>}
                                {done && <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-200 text-emerald-700">Done</span>}
                              </div>
                              <p className="text-[11.5px] text-slate-500 mt-0.5">{m.desc}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">Owner: <span className="font-semibold">{m.owner}</span></p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </FormCard>
            </div>

            {/* Right rail */}
            <div className="space-y-5">
              {/* Key contacts */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-4 h-4" style={{ color: B.primary }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Exit Team</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { role: "HR Partner",        name: "Neha Agarwal",   contact: "neha.agarwal@rudlyn.com",   color: B.primary  },
                    { role: "HR Manager",        name: "Sunita Reddy",   contact: "sunita.reddy@rudlyn.com",   color: "#7C3AED"  },
                    { role: "Delivery Manager",  name: "Priya Menon",    contact: "priya.menon@rudlyn.com",    color: "#059669"  },
                    { role: "Payroll (F&F)",     name: "Rashmi Gupta",   contact: "Ext. 1200",                 color: B.gold     },
                    { role: "Client Manager",    name: "Sarah Mitchell", contact: "Horizon Foods · UK",        color: "#D97706"  },
                  ].map(c => (
                    <div key={c.name} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-black text-white"
                        style={{ background: `linear-gradient(135deg, ${c.color}, ${B.dk})` }}>
                        {c.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{c.role}</p>
                        <p className="text-[12.5px] font-bold text-slate-800 truncate">{c.name}</p>
                        <p className="text-[10.5px] text-slate-400 truncate">{c.contact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exit checklist summary */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4" style={{ color: B.gold }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Clearance Status</h3>
                </div>
                <div className="space-y-2">
                  {[
                    { label: "HR Clearance",      done: ["pending_client", "approved", "completed"].includes(phase) },
                    { label: "Client Clearance",   done: ["approved", "completed"].includes(phase) },
                    { label: "KT Complete",        done: phase === "completed" },
                    { label: "IT Assets Returned", done: phase === "completed" },
                    { label: "F&F Settled",        done: phase === "completed" },
                    { label: "Documents Issued",   done: phase === "completed" },
                  ].map(c => (
                    <div key={c.label} className="flex items-center gap-2.5">
                      {c.done
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        : <Circle className="w-4 h-4 text-slate-200 shrink-0" />}
                      <span className={`text-[12px] font-semibold ${c.done ? "text-emerald-700" : "text-slate-500"}`}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Important dates */}
              {(phase === "approved" || phase === "completed") && (
                <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3">Important Dates</p>
                  {[
                    { label: "Resignation Date",    date: "16 May 2026" },
                    { label: "HR Approved",         date: "17 May 2026" },
                    { label: "Client Approved",     date: "18 May 2026" },
                    { label: "Last Working Day",    date: "16 Aug 2026" },
                    { label: "F&F Expected",        date: "01 Sep 2026" },
                  ].map(d => (
                    <div key={d.label} className="flex justify-between items-center py-1.5 border-b border-white/10 last:border-0">
                      <span className="text-[11px] text-white/60">{d.label}</span>
                      <span className="text-[11px] font-bold text-white">{d.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Resignation Form / Status ────────────────────────────────────── */}
        {tab === "resignation" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {phase === "not_submitted" ? (
                <FormCard title="Submit Resignation">
                  <div className="mb-5 p-4 rounded-xl border border-amber-200 bg-amber-50 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12.5px] font-bold text-amber-800">Before you proceed</p>
                      <p className="text-[11.5px] text-amber-700 mt-0.5 leading-relaxed">
                        Your resignation will first be reviewed by <strong>Neha Agarwal (HR)</strong>. Once HR approves, it will be shared with
                        <strong> Sarah Mitchell (Horizon Foods)</strong> for client acknowledgement. The 90-day notice period begins after both approvals.
                      </p>
                    </div>
                  </div>
                  <form onSubmit={submitResignation} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Proposed last working day" required>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input type="date" value={resignForm.lastDay}
                            onChange={e => setResignForm(f => ({ ...f, lastDay: e.target.value }))}
                            className={`${inputCls} pl-10`}
                            min={new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0]} />
                        </div>
                      </Field>
                      <Field label="Primary reason for leaving" required>
                        <select value={resignForm.reason}
                          onChange={e => setResignForm(f => ({ ...f, reason: e.target.value }))}
                          className={inputCls}>
                          <option value="">Select reason</option>
                          <option>Better opportunity</option>
                          <option>Career change</option>
                          <option>Relocation</option>
                          <option>Personal reasons</option>
                          <option>Higher education</option>
                          <option>Work-life balance</option>
                          <option>Compensation</option>
                          <option>Other</option>
                        </select>
                      </Field>
                      <div className="md:col-span-2">
                        <Field label="Additional details (optional)" hint="This helps HR understand your situation and is kept confidential.">
                          <textarea rows={4} value={resignForm.detail}
                            onChange={e => setResignForm(f => ({ ...f, detail: e.target.value }))}
                            placeholder="Share any context you're comfortable sharing — this is used purely to improve our people practices."
                            className={inputCls} />
                        </Field>
                      </div>
                    </div>

                    {/* Notice period choice */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Notice period preference</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                          { key: "serve",       label: "Serve 90 days",     desc: "Full notice period · Standard exit", color: "#059669" },
                          { key: "buyout",      label: "Notice buyout",     desc: "Pay in lieu of notice · Early exit",  color: "#D97706" },
                          { key: "negotiated",  label: "Negotiate tenure",  desc: "Discuss a shortened notice with HR",  color: B.primary },
                        ].map(o => (
                          <button key={o.key} type="button"
                            onClick={() => setResignForm(f => ({ ...f, noticeType: o.key as any }))}
                            className="p-3 rounded-xl border-2 text-left transition-all"
                            style={resignForm.noticeType === o.key
                              ? { borderColor: o.color, backgroundColor: o.color + "10" }
                              : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                            <p className="text-[12.5px] font-black text-slate-800">{o.label}</p>
                            <p className="text-[10.5px] text-slate-500 mt-0.5">{o.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                      <SecondaryBtn onClick={() => setTab("overview")}>Cancel</SecondaryBtn>
                      <PrimarySubmitBtn onClick={() => submitResignation({ preventDefault: () => {} } as React.FormEvent)}>
                        <span className="inline-flex items-center gap-1.5">
                          <LogOut className="w-3.5 h-3.5" /> Submit Resignation
                        </span>
                      </PrimarySubmitBtn>
                    </div>
                  </form>
                </FormCard>
              ) : (
                <div className="space-y-5">
                  <FormCard title="Resignation Status">
                    <div className="space-y-4">
                      {/* Current phase banner */}
                      <div className="flex items-center gap-3 p-4 rounded-xl" style={{ backgroundColor: phaseStyle.bg }}>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: phaseStyle.color + "20" }}>
                          {phase === "approved" || phase === "completed"
                            ? <CheckCircle2 className="w-5 h-5" style={{ color: phaseStyle.color }} />
                            : <Clock className="w-5 h-5" style={{ color: phaseStyle.color }} />}
                        </div>
                        <div>
                          <p className="text-[13px] font-black" style={{ color: phaseStyle.color }}>{phaseStyle.label}</p>
                          <p className="text-[11.5px] text-slate-600 mt-0.5">
                            {phase === "pending_hr"     && "Your resignation is with Neha Agarwal (HR). SLA: 1 working day."}
                            {phase === "pending_client" && "HR approved. Sarah Mitchell (Horizon Foods) is reviewing. SLA: 2 working days."}
                            {phase === "approved"       && "Both approvals received. Your 90-day exit process has begun."}
                            {phase === "completed"      && "Exit complete. All clearances done. Relieving letter issued."}
                          </p>
                        </div>
                      </div>

                      {/* Approval chain inline */}
                      <ApprovalChain phase={phase} />

                      {/* Resignation details */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                        {[
                          { label: "Submitted",       value: "16 May 2026" },
                          { label: "Last Working Day", value: "16 Aug 2026" },
                          { label: "Notice Type",     value: "Serve 90 days" },
                          { label: "Reason",          value: resignForm.reason || "Better opportunity" },
                          { label: "Notice Period",   value: "90 days" },
                          { label: "F&F Expected",    value: "01 Sep 2026" },
                        ].map(d => (
                          <div key={d.label}>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{d.label}</p>
                            <p className="text-[13px] font-bold text-slate-800 mt-0.5">{d.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </FormCard>

                  {/* Resignation letter preview */}
                  <FormCard title="Resignation Letter on File">
                    <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 font-serif text-[12.5px] text-slate-700 leading-relaxed space-y-3">
                      <p className="text-right text-[11px] text-slate-400">16 May 2026</p>
                      <p><strong>To,</strong><br />Priya Menon<br />Delivery Manager, Rudlyn Technology Pvt. Ltd.</p>
                      <p>Dear Priya,</p>
                      <p>I am writing to formally tender my resignation from my position as <strong>Sr. Marketing Manager</strong> at Rudlyn Technology Pvt. Ltd., effective <strong>16 August 2026</strong>, in compliance with the 90-day notice period stipulated in my employment contract.</p>
                      <p>I am grateful for the opportunities Rudlyn has extended to me, the support of my team, and the experience of working on Project Nexus Alpha. This was not an easy decision.</p>
                      <p>I commit to a thorough knowledge transfer and will ensure all deliverables, client handovers, and documentation are completed well before my last day.</p>
                      <p>Regards,<br /><strong>Arjun Patra</strong><br />RUD-2024-0847 · Sr. Marketing Manager</p>
                    </div>
                    <button
                      onClick={() => toast({ title: "Resignation letter downloaded" })}
                      className="mt-3 flex items-center gap-1.5 text-[12px] font-bold hover:underline" style={{ color: B.primary }}>
                      <Download className="w-3.5 h-3.5" /> Download a copy
                    </button>
                  </FormCard>
                </div>
              )}
            </div>

            {/* Right rail */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-4 h-4" style={{ color: B.primary }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">What happens next</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { step: "1", title: "HR reviews",           desc: "Neha Agarwal validates the resignation. SLA: 24 hours." },
                    { step: "2", title: "Client notified",      desc: "Sarah Mitchell (Horizon Foods) acknowledges. SLA: 2 days." },
                    { step: "3", title: "Exit orientation",     desc: "HR schedules a 1:1 to walk you through the 90-day process." },
                    { step: "4", title: "KT plan signed",       desc: "You and Priya Menon agree on a handover schedule." },
                    { step: "5", title: "Clearances tracked",   desc: "IT, Finance, HR, and Client sign off progressively." },
                    { step: "6", title: "F&F & documents",      desc: "Relieving letter, experience cert, and F&F settlement." },
                  ].map(s => (
                    <div key={s.step} className="flex gap-3">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black text-white" style={{ backgroundColor: B.primary }}>
                        {s.step}
                      </div>
                      <div>
                        <p className="text-[12.5px] font-bold text-slate-800">{s.title}</p>
                        <p className="text-[11px] text-slate-400">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Documents ───────────────────────────────────────────────────── */}
        {tab === "documents" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {/* Submit documents */}
              <FormCard title="Documents to Submit">
                <p className="text-[12px] text-slate-500 mb-4">Upload all required documents to complete your exit clearance. HR will acknowledge each upload within 1 working day.</p>
                <div className="space-y-3">
                  {submitDocs.map(doc => (
                    <div key={doc.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 transition-all ${
                      doc.submitted ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white hover:border-slate-300"
                    }`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        doc.submitted ? "bg-emerald-100" : "bg-slate-100"
                      }`}>
                        {doc.submitted
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          : <Upload className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[13px] font-black text-slate-800">{doc.title}</p>
                          {doc.required && !doc.submitted && (
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-600">Required</span>
                          )}
                          {doc.submitted && (
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Submitted ✓</span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-slate-500 mt-0.5">{doc.desc}</p>
                      </div>
                      {!doc.submitted && (
                        <button onClick={() => markDocSubmitted(doc.id)}
                          className="text-[11.5px] font-bold px-3 py-1.5 rounded-xl border-2 border-[#0a579f] text-[#0a579f] hover:bg-[#0a579f] hover:text-white transition-all shrink-0">
                          Upload
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </FormCard>

              {/* Download documents */}
              <FormCard title="Documents to Download">
                <p className="text-[12px] text-slate-500 mb-4">Documents become available progressively as your exit milestones are cleared.</p>
                <div className="space-y-3">
                  {downloadDocs.map(doc => (
                    <div key={doc.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 transition-all ${
                      doc.ready ? "border-slate-200 bg-white hover:border-[#0a579f]" : "border-dashed border-slate-200 bg-slate-50/50 opacity-60"
                    }`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        doc.ready ? "bg-blue-100" : "bg-slate-100"
                      }`}>
                        {doc.ready
                          ? <FileText className="w-4 h-4" style={{ color: B.primary }} />
                          : <Lock className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[13px] font-black text-slate-800">{doc.title}</p>
                          {doc.ready
                            ? <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-[#0a579f]">{doc.size}</span>
                            : <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-500">Available Day {doc.availableDay}</span>}
                        </div>
                        <p className="text-[11.5px] text-slate-500 mt-0.5">{doc.desc}</p>
                      </div>
                      {doc.ready ? (
                        <button onClick={() => toast({ title: `Downloading ${doc.title}` })}
                          className="flex items-center gap-1.5 text-[11.5px] font-bold px-3 py-1.5 rounded-xl text-white shrink-0 hover:opacity-90 transition-all"
                          style={{ backgroundColor: B.primary }}>
                          <Download className="w-3.5 h-3.5" /> Download
                        </button>
                      ) : (
                        <div className="text-[11px] text-slate-400 font-semibold shrink-0 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Locked
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </FormCard>
            </div>

            {/* Right rail */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4" style={{ color: B.gold }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Submission Status</h3>
                </div>
                <div className="space-y-2">
                  {submitDocs.filter(d => d.required).map(d => (
                    <div key={d.id} className="flex items-center gap-2.5">
                      {d.submitted
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        : <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />}
                      <span className={`text-[12px] font-semibold ${d.submitted ? "text-emerald-700" : "text-slate-600"}`}>{d.title}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1.5">
                    <span>Completion</span>
                    <span>{submitDocs.filter(d => d.required && d.submitted).length}/{submitDocs.filter(d => d.required).length} submitted</span>
                  </div>
                  <div className="bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{
                      width: `${(submitDocs.filter(d => d.required && d.submitted).length / submitDocs.filter(d => d.required).length) * 100}%`,
                      backgroundColor: B.primary,
                    }} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Document Help</p>
                <p className="text-[12px] text-white/75 leading-relaxed">
                  Having trouble getting a document? Contact <strong className="text-white">Neha Agarwal</strong> at <strong className="text-white">neha.agarwal@rudlyn.com</strong> or raise a helpdesk ticket.
                </p>
                <Link href="/helpdesk/new">
                  <div className="mt-3 flex items-center gap-1.5 text-[11.5px] font-bold text-[#22d3ee] cursor-pointer hover:underline">
                    Raise a ticket <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── Exit Support & Buyout ────────────────────────────────────────── */}
        {tab === "support" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {/* Notice period buyout */}
              <FormCard title="Notice Period Buyout Request">
                <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-[12.5px] font-bold text-amber-800">What is a notice buyout?</p>
                  <p className="text-[11.5px] text-amber-700 mt-1 leading-relaxed">
                    If you need to exit before the full 90-day notice period, you can request a buyout — paying the company for the remaining notice days in lieu of serving them. Subject to HR and manager approval.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Days Served</p>
                    <p className="text-[22px] font-black text-slate-800 mt-1">{90 - buyoutDays}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">of 90 days</p>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-[#0a579f] bg-blue-50 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#0a579f]">Days to Buy Out</p>
                    <p className="text-[22px] font-black text-[#0a579f] mt-1">{buyoutDays}</p>
                    <input type="range" min={1} max={90} value={buyoutDays}
                      onChange={e => setBuyoutDays(Number(e.target.value))}
                      className="w-full mt-2 accent-[#0a579f]" />
                  </div>
                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Buyout Amount</p>
                    <p className="text-[22px] font-black text-emerald-700 mt-1">₹{buyoutAmount}</p>
                    <p className="text-[10px] text-emerald-600 mt-0.5">@ ₹763/day (gross)</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Field label="Early exit date (proposed)">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input type="date" className={`${inputCls} pl-10`} />
                    </div>
                  </Field>
                  <Field label="Reason for early exit">
                    <textarea rows={3} className={inputCls} placeholder="Explain why you need to exit before serving the full notice period (new employer joining date, personal reasons, etc.)" />
                  </Field>
                </div>

                <div className="flex gap-3 justify-end mt-4 pt-4 border-t border-slate-100">
                  <PrimarySubmitBtn onClick={() => toast({ title: "Buyout request submitted", description: "HR will evaluate and respond within 3 working days." })}>
                    <span className="inline-flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5" /> Submit Buyout Request
                    </span>
                  </PrimarySubmitBtn>
                </div>
              </FormCard>

              {/* Exit support services */}
              <FormCard title="Exit Support Services">
                <p className="text-[12px] text-slate-500 mb-4">Rudlyn supports you through your transition — request any of the services below.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { id: "alumni",      icon: Users,          title: "Alumni Network Access",     desc: "Join the Rudlyn Alumni community. Stay connected, get referrals, attend events.", color: B.primary },
                    { id: "reference",   icon: Star,           title: "Reference / Recommendation",desc: "Request a formal reference letter from Priya Menon or Basanti Patra.",            color: B.gold    },
                    { id: "linkedin",    icon: HeartHandshake, title: "LinkedIn Recommendation",   desc: "Ask your manager or HR to write a LinkedIn recommendation on your profile.",     color: "#0891B2" },
                    { id: "career",      icon: Briefcase,      title: "Career Counselling",        desc: "30-min session with HR on your next move, resume, and interview preparation.",   color: "#7C3AED" },
                    { id: "interview",   icon: User,           title: "Exit Interview",             desc: "Schedule a confidential exit interview with the People Office.",                color: "#059669" },
                    { id: "fnf",         icon: IndianRupee,    title: "F&F Consultation",          desc: "One-on-one with Rashmi Gupta (Payroll) to understand your F&F breakdown.",      color: "#D97706" },
                  ].map(s => {
                    const requested = supportRequests.includes(s.id);
                    return (
                      <div key={s.id} className={`p-4 rounded-xl border-2 transition-all ${requested ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white hover:border-slate-300"}`}>
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "15" }}>
                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12.5px] font-black text-slate-800">{s.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{s.desc}</p>
                            <button onClick={() => requestSupport(s.id)}
                              className={`mt-2 text-[11px] font-bold flex items-center gap-1 transition-colors ${requested ? "text-emerald-600" : "hover:underline"}`}
                              style={{ color: requested ? undefined : s.color }}>
                              {requested
                                ? <><CheckCircle2 className="w-3.5 h-3.5" /> Requested</>
                                : <><ArrowRight className="w-3.5 h-3.5" /> Request</>}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </FormCard>
            </div>

            {/* Right rail */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Phone className="w-4 h-4" style={{ color: B.primary }} />
                  <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Exit Helpline</h3>
                </div>
                <div className="space-y-3 text-[12px]">
                  {[
                    { label: "HR Partner",          name: "Neha Agarwal",   contact: "neha.agarwal@rudlyn.com", icon: Mail },
                    { label: "Payroll (F&F)",       name: "Rashmi Gupta",   contact: "Ext. 1200",               icon: Phone },
                    { label: "People Office",       name: "HR Team",        contact: "hr@rudlyn.com",           icon: Mail },
                    { label: "IT (Access & Assets)",name: "IT Helpdesk",    contact: "Ext. 1100",               icon: Phone },
                  ].map(c => (
                    <div key={c.label} className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                        <c.icon className="w-3.5 h-3.5" style={{ color: B.primary }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{c.label}</p>
                        <p className="font-bold text-slate-700">{c.name}</p>
                        <p className="text-slate-400 truncate">{c.contact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Farewell note */}
              <div className="rounded-2xl p-5" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
                <HeartHandshake className="w-6 h-6 mb-3" style={{ color: B.gold }} />
                <p className="text-[13px] font-black text-white leading-snug">Thank you for your time at Rudlyn</p>
                <p className="text-[11.5px] text-white/65 mt-2 leading-relaxed">
                  Whatever comes next, you will always be part of the Rudlyn story. Stay in the alumni network, stay in touch.
                </p>
                <p className="text-[10.5px] text-white/40 mt-3 italic">— Basanti Patra, Founder & CEO</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
