import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Award, ArrowUp, CheckCircle2, Clock, AlertCircle, TrendingUp,
  Bell, ChevronRight, Star, Users, Shield,
  ThumbsUp, ThumbsDown, MessageSquare, IndianRupee, ListChecks, FileText,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard } from "@/components/ui/DetailScaffold";
import { fmtUSD } from "@/lib/clientData";
import { getPromos, updatePromoStatus, FullPromotion, PromoStatus, PROMO_EVENT } from "@/lib/promotionData";

function statusChip(status: PromoStatus) {
  const map: Record<PromoStatus, { label: string; color: string; bg: string }> = {
    pending_hr: { label: "Pending Review",  color: "#D97706", bg: "#FEF3C7" },
    hr_review:  { label: "In Review",       color: B.primary, bg: "#DBEAFE" },
    approved:   { label: "Approved",         color: "#059669", bg: "#D1FAE5" },
    rejected:   { label: "Not Approved",    color: "#DC2626", bg: "#FEE2E2" },
  };
  const m = map[status];
  return (
    <span className="text-[10px] font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: m.bg, color: m.color }}>
      {m.label}
    </span>
  );
}

function ActionPanel({ p, onDecision, onError }: {
  p: FullPromotion;
  onDecision: (id: string, status: "approved" | "rejected", comment: string) => void;
  onError: (msg: string) => void;
}) {
  const [comment, setComment] = useState("");
  const [mode, setMode]       = useState<"" | "approve" | "reject">("");
  const [error, setError]     = useState("");

  const submit = () => {
    if (!comment.trim()) {
      setError("Add an approval note before confirming");
      onError("Add an approval note before confirming");
      return;
    }
    setError("");
    onDecision(p.id, mode === "approve" ? "approved" : "rejected", comment.trim());
    setComment(""); setMode("");
  };

  if (p.status === "approved") {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <div>
          <p className="text-[12px] font-black text-emerald-800">Approved · Employee notified</p>
          <p className="text-[11px] text-emerald-600">Effective {p.effectiveDate} · Letter issued</p>
        </div>
      </div>
    );
  }
  if (p.status === "rejected") {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200">
        <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
        <p className="text-[12px] font-bold text-red-700">Not approved — client notified</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {mode === "" && (
        <div className="flex gap-3">
          <button onClick={() => setMode("approve")}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12.5px] font-black text-white transition-all hover:opacity-90"
            style={{ backgroundColor: "#059669" }}>
            <ThumbsUp className="w-4 h-4" /> Approve Promotion
          </button>
          <button onClick={() => setMode("reject")}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12.5px] font-black text-white transition-all hover:opacity-90"
            style={{ backgroundColor: "#DC2626" }}>
            <ThumbsDown className="w-4 h-4" /> Not This Cycle
          </button>
        </div>
      )}

      {mode !== "" && (
        <div className="space-y-3 p-4 rounded-xl border-2"
          style={{ borderColor: mode === "approve" ? "#6ee7b7" : "#fca5a5", backgroundColor: mode === "approve" ? "#f0fdf4" : "#fff5f5" }}>
          <p className="text-[12px] font-black" style={{ color: mode === "approve" ? "#059669" : "#DC2626" }}>
            {mode === "approve" ? "Approval notes (shared with employee & client)" : "Reason for not approving (shared with client)"}
          </p>
          <textarea
            value={comment}
            onChange={e => { setComment(e.target.value); if (error) setError(""); }}
            rows={3}
            placeholder={mode === "approve"
              ? "Congratulations Arjun — this promotion is fully supported. Your growth over the past year has been exceptional…"
              : "The promotion request has been reviewed. At this time, we would like to see more evidence of…"}
            className="w-full px-3 py-2.5 text-[12.5px] rounded-xl border bg-white focus:outline-none focus:border-[#0a579f] resize-none transition-colors"
            style={{ borderColor: error ? "#fca5a5" : "#e2e8f0" }} />
          {error && (
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
            </p>
          )}
          <div className="flex gap-2">
            <button onClick={submit}
              aria-disabled={!comment.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-bold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: mode === "approve" ? "#059669" : "#DC2626", opacity: comment.trim() ? 1 : 0.4 }}>
              <Bell className="w-3.5 h-3.5" /> Confirm & notify employee
            </button>
            <button onClick={() => setMode("")}
              className="px-4 py-2 rounded-xl text-[12px] font-bold text-slate-500 border border-slate-200 hover:border-slate-300 transition-all">
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HRPromotionApprovals() {
  const { toast } = useToast();
  const [items, setItems]   = useState<FullPromotion[]>(() => getPromos());
  const [tab, setTab]       = useState<"pending" | "all">("pending");
  const [expanded, setExp]  = useState<string | null>(() => getPromos().find(p => p.status === "pending_hr")?.id ?? null);

  useEffect(() => {
    const sync = () => setItems(getPromos());
    window.addEventListener(PROMO_EVENT, sync);
    return () => window.removeEventListener(PROMO_EVENT, sync);
  }, []);

  const onDecision = (id: string, status: "approved" | "rejected", comment: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const p = items.find(x => x.id === id);
    updatePromoStatus(id, status, comment, today);
    setItems(getPromos());
    toast({
      title: status === "approved" ? `Promotion approved — ${p?.empName}` : `Promotion not approved — ${p?.empName}`,
      description: status === "approved"
        ? `Employee notified · Effective ${p?.effectiveDate}`
        : "Client has been notified.",
    });
  };

  const pending  = items.filter(p => p.status === "pending_hr" || p.status === "hr_review");
  const approved = items.filter(p => p.status === "approved");
  const all      = tab === "pending" ? pending : items;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="HR Promotion Approvals"
        subtitle="Review and approve promotion recommendations from clients · Employee notified on approval"
        image={IMGS.certs}
        badge={{ label: "HR Operations" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Pending Review"  value={String(pending.length)}  icon={Clock}         color="#D97706"   sub="Awaiting your decision" />
          <StatCard label="Approved"        value={String(approved.length)} icon={CheckCircle2}  color="#059669"   sub="This cycle" />
          <StatCard label="Total Requests"  value={String(items.length)}    icon={FileText}      color={B.primary} sub="FY26–27" />
          <StatCard label="Avg Decision"    value="7 days"                  icon={Award}         color={B.gold}    sub="Your review cycle" />
        </div>

        {/* Pending alert */}
        {pending.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="text-[12.5px] font-black text-amber-800">{pending.length} promotion{pending.length > 1 ? "s" : ""} awaiting your review</p>
              <p className="text-[11.5px] text-amber-600 mt-0.5">
                {pending.map(p => p.empName).join(", ")} — submitted by Horizon Foods client team
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2">
          {([["pending","Pending Review"],["all","All Requests"]] as const).map(([k,l]) => (
            <button key={k} onClick={() => setTab(k)}
              className="text-[12.5px] font-bold px-4 py-2 rounded-xl border-2 transition-all"
              style={tab===k ? {borderColor:B.primary,backgroundColor:B.primary,color:"white"} : {borderColor:"#e2e8f0",color:"#64748b",backgroundColor:"white"}}>
              {l}
              {k === "pending" && pending.length > 0 && (
                <span className="ml-1.5 text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-500 text-white">{pending.length}</span>
              )}
            </button>
          ))}
        </div>

        {all.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-[13px]">
            {tab === "pending" ? "No pending reviews — you're all caught up! ✓" : "No promotion requests on file."}
          </div>
        )}

        {/* Promotion cards */}
        {all.map(p => {
          const isOpen = expanded === p.id;
          return (
            <div key={p.id} className="bg-white rounded-2xl border-2 shadow-sm transition-all overflow-hidden"
              style={{ borderColor: p.status === "approved" ? "#6ee7b7" : p.status === "rejected" ? "#fca5a5" : p.status === "pending_hr" ? "#fcd34d" : "#e2e8f0" }}>

              {/* Header row */}
              <div className="px-6 py-5 flex items-center gap-4 cursor-pointer" onClick={() => setExp(isOpen ? null : p.id)}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[13px] font-bold text-white shrink-0"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.cyan})` }}>{p.empInitials}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-[14px] font-black text-slate-800">{p.empName}</p>
                    <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                    {statusChip(p.status)}
                  </div>
                  <p className="text-[12px] text-slate-500 flex items-center gap-2">
                    <span>{p.currentRole} · {p.currentLevel}</span>
                    <ArrowUp className="w-3 h-3" style={{ color: B.gold }} />
                    <span className="font-black text-slate-700">{p.proposedRole} · {p.proposedLevel}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Requested by <span className="font-bold text-slate-600">{p.raisedBy}</span> ({p.raisedByRole}) · {p.raisedOn}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[9.5px] text-slate-400 uppercase font-bold mb-0.5">CTC impact</p>
                  <p className="text-[12px] text-slate-400 line-through">{fmtUSD(p.currentCTC)}</p>
                  <p className="text-[17px] font-black" style={{ color: "#059669" }}>{fmtUSD(p.proposedCTC)}</p>
                  <p className="text-[11px] font-black" style={{ color: "#059669" }}>+{p.hikePercent}% hike</p>
                </div>
                <div className="ml-2 shrink-0 text-slate-400 text-[11px]">{isOpen ? "▲" : "▼"}</div>
              </div>

              {/* Expanded detail */}
              {isOpen && (
                <div className="border-t border-slate-100 px-6 pb-6 pt-5 space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left: employee summary */}
                    <div className="space-y-4">
                      {/* Performance snapshot */}
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">Employee snapshot</p>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: "Performance", value: `${p.performanceScore}%`, color: "#059669" },
                            { label: "Client Rating", value: `★ ${p.clientRating.toFixed(1)}`, color: B.gold },
                            { label: "Effective Date", value: p.effectiveDate, color: B.primary },
                          ].map(s => (
                            <div key={s.label} className="text-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <p className="text-[9.5px] text-slate-400 uppercase font-bold">{s.label}</p>
                              <p className="text-[14px] font-black mt-0.5" style={{ color: s.color }}>{s.value}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Client justification */}
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                          <ListChecks className="inline w-3.5 h-3.5 mr-1" />Client justification
                        </p>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-[12.5px] text-slate-700 leading-relaxed italic">"{p.justification}"</p>
                          <p className="text-[10.5px] text-slate-400 mt-2">— {p.raisedBy}, {p.raisedByRole}</p>
                        </div>
                      </div>
                    </div>

                    {/* Right: new role details */}
                    <div className="space-y-4">
                      {/* CTC breakdown */}
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                          <IndianRupee className="inline w-3.5 h-3.5 mr-1" />Compensation change
                        </p>
                        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] text-slate-500">Current CTC</span>
                            <span className="text-[13px] font-black text-slate-600">{fmtUSD(p.currentCTC)}/yr</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] text-slate-500">Proposed CTC</span>
                            <span className="text-[13px] font-black" style={{ color: "#059669" }}>{fmtUSD(p.proposedCTC)}/yr</span>
                          </div>
                          <div className="h-px bg-slate-200 my-1" />
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] font-bold text-slate-600">Annual increment</span>
                            <span className="text-[14px] font-black" style={{ color: "#059669" }}>
                              +{fmtUSD(p.proposedCTC - p.currentCTC)}/yr · <span style={{ color: "#059669" }}>+{p.hikePercent}%</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* New responsibilities */}
                      {p.responsibilities.length > 0 && (
                        <div>
                          <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                            <Users className="inline w-3.5 h-3.5 mr-1" />New responsibilities
                          </p>
                          <div className="space-y-1.5">
                            {p.responsibilities.map((r, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: B.primary }} />
                                <p className="text-[12px] text-slate-600">{r}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action panel (approve/reject) */}
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">HR Decision</p>
                    <ActionPanel p={p} onDecision={onDecision}
                      onError={(msg) => toast({ variant: "destructive", title: "Note required", description: msg })} />

                    {/* Approved: show HR comment */}
                    {p.status === "approved" && p.hrComment && (
                      <div className="mt-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p className="text-[11.5px] font-black text-emerald-800 mb-1">Your approval note</p>
                        <p className="text-[12.5px] text-emerald-700 italic">"{p.hrComment}"</p>
                        <p className="text-[10.5px] text-emerald-500 mt-1.5">Issued {p.hrDecidedOn}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
