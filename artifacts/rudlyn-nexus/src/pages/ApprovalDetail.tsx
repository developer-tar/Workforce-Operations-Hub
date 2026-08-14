import { useParams, Link, useLocation } from "wouter";
import { CheckCircle2, XCircle, Clock, User, Calendar, AlertTriangle, MessageSquare, FileText, IndianRupee } from "lucide-react";
import { useEffect, useState } from "react";
import { getLeaveRequests, leaveStageLabel } from "@/lib/leaveStore";
import { getClaims } from "@/lib/reimbursementStore";
import DetailScaffold, { FormCard, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { type ThreadMessage, THREAD_EVENT, getApprovalThread, addApprovalThreadMessage } from "@/lib/miscStores";

interface LocalApproval {
  id: number;
  title: string;
  type: string;
  requestedBy: string;
  requestedDate: string;
  priority?: string;
  module: string;
  dueDate?: string;
  comments?: string;
  status: string;
}

function buildAllApprovals(): LocalApproval[] {
  const leave = getLeaveRequests().map((r, i) => ({
    id: i + 1,
    title: r.leaveType + " Leave — " + r.from + " to " + r.to,
    type: r.leaveType + " Leave",
    requestedBy: r.empName,
    requestedDate: r.raisedOn,
    priority: undefined,
    module: "Leave",
    dueDate: r.from,
    comments: r.reason,
    status: leaveStageLabel(r),
  }));
  const reimb = getClaims().map((r, i) => ({
    id: i + 10000,
    title: r.category + " reimbursement — ₹" + r.amount.toLocaleString("en-IN"),
    type: "Reimbursement",
    requestedBy: r.empName,
    requestedDate: r.submittedDate ?? r.date,
    priority: r.amount > 5000 ? "High" : undefined,
    module: "Reimbursement",
    dueDate: undefined,
    comments: r.description,
    status: r.status,
  }));
  return [...leave, ...reimb];
}

const THREAD_SEED: ThreadMessage[] = [
  { author: "Priya M (Approver)", text: "Need to confirm the budget reallocation aligns with Q2 plan.", at: "10:42 AM" },
  { author: "Arjun Patra (Requester)", text: "Confirmed — shifted from search to OOH per Anita's note.", at: "11:05 AM" },
];

export default function ApprovalDetail() {
  const params = useParams();
  const threadKey = params.id ?? "default";
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [comment, setComment] = useState("");
  const [showThread, setShowThread] = useState(false);
  const [thread, setThread] = useState<ThreadMessage[]>(() => getApprovalThread(threadKey, THREAD_SEED));
  useEffect(() => {
    const sync = () => setThread(getApprovalThread(threadKey, THREAD_SEED));
    sync();
    window.addEventListener(THREAD_EVENT, sync);
    return () => window.removeEventListener(THREAD_EVENT, sync);
  }, [threadKey]);
  const [draft, setDraft] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [actioned, setActioned] = useState(false);

  const all = buildAllApprovals();
  const approval = all.find(a => String(a.id) === params.id) ?? all[0];

  if (!approval) {
    return (
      <DetailScaffold title="Approval not found" subtitle="This approval may have been actioned" image={IMGS.approvals} backHref="/approvals">
        <FormCard>
          <p className="text-[13px] text-slate-500 text-center py-8">No matching approval found. <Link href="/approvals"><span className="font-bold cursor-pointer hover:underline" style={{ color: B.primary }}>Back to approvals →</span></Link></p>
        </FormCard>
      </DetailScaffold>
    );
  }

  const effectiveStatus = actioned ? "Approved" : approval.status;

  const handle = (action: "approve" | "reject") => {
    setIsPending(true);
    setTimeout(() => {
      setActioned(true);
      setIsPending(false);
      toast({ title: action === "approve" ? "Approved" : "Rejected", description: approval.title });
      setLocation("/approvals");
    }, 600);
  };

  return (
    <DetailScaffold title={approval.title} subtitle={`${approval.type} · Requested by ${approval.requestedBy}`}
      image={IMGS.approvals} badge={{ label: effectiveStatus, color: effectiveStatus === "Pending" ? "#D97706" : undefined }}
      backHref="/approvals" backLabel="Back to approvals">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard title="Request Details">
            <div className="space-y-3">
              <Row icon={User}        label="Requested by"   value={approval.requestedBy} />
              <Row icon={Calendar}    label="Requested on"   value={approval.requestedDate} />
              <Row icon={FileText}    label="Type"           value={approval.type} />
              {approval.priority && <Row icon={AlertTriangle} label="Priority" value={approval.priority} highlight={approval.priority === "High" || approval.priority === "Critical"} />}
              <Row icon={FileText} label="Module" value={approval.module} />
              {approval.dueDate && <Row icon={Clock} label="Due" value={approval.dueDate} />}
              {approval.comments && (
                <div className="pt-3 border-t border-slate-50">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Comments</p>
                  <p className="text-[13px] text-slate-700 leading-relaxed">{approval.comments}</p>
                </div>
              )}
            </div>
          </FormCard>

          <FormCard title="Approval Workflow">
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-1 before:bottom-1 before:w-0.5 before:bg-slate-100">
              {[
                { step: "Requested",          who: approval.requestedBy, date: approval.requestedDate, done: true },
                { step: "Manager review",     who: "Priya Menon",          date: approval.requestedDate, done: true },
                { step: "Your approval",      who: "Arjun Patra (you)",    date: effectiveStatus === "Pending" ? "Pending" : approval.requestedDate, done: effectiveStatus !== "Pending" },
                { step: "Final processing",   who: "HR / Finance",         date: effectiveStatus === "Approved" ? "Auto" : "—", done: effectiveStatus === "Approved" },
              ].map((s, i) => (
                <div key={i} className="relative">
                  <span className="absolute -left-[18px] top-1 w-3 h-3 rounded-full ring-4 ring-white"
                    style={{ backgroundColor: s.done ? "#059669" : effectiveStatus === "Pending" && i === 2 ? "#D97706" : "#cbd5e1" }} />
                  <p className="text-[13px] font-bold text-slate-800">{s.step}</p>
                  <p className="text-[11px] text-slate-400">{s.who} · {s.date}</p>
                </div>
              ))}
            </div>
          </FormCard>

          {effectiveStatus === "Pending" && (
            <FormCard title="Your Decision">
              <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
                placeholder="Add a comment for the requester (optional)…"
                className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors mb-4" />
              <div className="flex gap-3">
                <button onClick={() => handle("approve")} disabled={isPending}
                  className="flex-1 text-[13px] font-bold px-5 py-3 rounded-xl text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#059669" }}>
                  <CheckCircle2 className="w-4 h-4" /> Approve
                </button>
                <button onClick={() => handle("reject")} disabled={isPending}
                  className="flex-1 text-[13px] font-bold px-5 py-3 rounded-xl text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#DC2626" }}>
                  <XCircle className="w-4 h-4" /> Reject
                </button>
                <SecondaryBtn onClick={() => setLocation("/approvals")}>Defer</SecondaryBtn>
              </div>
            </FormCard>
          )}
        </div>

        <div className="space-y-5">
          <FormCard title="SLA Status">
            {effectiveStatus === "Pending" ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4" style={{ color: "#D97706" }} />
                  <span className="text-[12px] font-bold" style={{ color: "#D97706" }}>{approval.priority === "High" ? "8 hr SLA" : "24 hr SLA"}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: "60%", backgroundColor: "#D97706" }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-2">~14 hours remaining within SLA</p>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" style={{ color: "#059669" }} />
                <span className="text-[12px] font-bold" style={{ color: "#059669" }}>Actioned within SLA</span>
              </div>
            )}
          </FormCard>
          <FormCard title={"Discussion · " + thread.length}>
            {!showThread ? (
              <button onClick={() => setShowThread(true)}
                className="w-full text-[12px] font-bold py-2.5 rounded-xl border flex items-center justify-center gap-2"
                style={{ borderColor: B.primary + "30", color: B.primary }}>
                <MessageSquare className="w-3.5 h-3.5" /> Open Discussion Thread
              </button>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {thread.map((m, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-2.5 bg-slate-50/50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-slate-700">{m.author}</span>
                        <span className="text-[10px] font-mono text-slate-400">{m.at}</span>
                      </div>
                      <p className="text-[12px] text-slate-600 leading-relaxed">{m.text}</p>
                    </div>
                  ))}
                </div>
                <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={2} placeholder="Add a comment…" className="w-full text-[12px] rounded-xl border border-slate-200 p-2 focus:outline-none focus:ring-2" style={{ borderColor: B.primary + "30" }} />
                <button onClick={() => { if (!draft.trim()) return; setThread(addApprovalThreadMessage(threadKey, THREAD_SEED, { author: "Arjun Patra (Requester)", text: draft.trim(), at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) })); setDraft(""); toast({ title: "Comment posted" }); }} className="w-full text-[12px] font-bold py-2 rounded-xl text-white" style={{ background: B.primary }}>Post comment</button>
              </div>
            )}
          </FormCard>
          <Link href="/approvals">
            <button className="w-full text-[12px] font-bold py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
              View All Approvals →
            </button>
          </Link>
        </div>
      </div>
    </DetailScaffold>
  );
}

function Row({ icon: Icon, label, value, highlight }: { icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 shrink-0" style={{ color: highlight ? B.primary : "#94a3b8" }} />
      <span className="text-[12px] font-semibold text-slate-500 w-32 shrink-0">{label}</span>
      <span className={`text-[13px] font-bold ${highlight ? "" : "text-slate-800"}`} style={highlight ? { color: B.primary } : undefined}>{value}</span>
    </div>
  );
}
