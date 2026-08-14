import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Award, ArrowUp, CheckCircle2, Star, Bell, Sparkles,
  IndianRupee, Users, Calendar, ChevronRight, TrendingUp,
  FileText, Download, PartyPopper, Heart,
} from "lucide-react";
import PageBanner, { StatCard, B, IMGS } from "@/components/ui/PageBanner";
import { getPromos, acceptPromo, PROMO_EVENT, FullPromotion } from "@/lib/promotionData";
import { fmtUSD } from "@/lib/clientData";
import { useToast } from "@/hooks/use-toast";

const MY_EMP_ID = "RUD-2024-0847";

// Humanize a raw ISO date ("2026-07-01") → "Jul 1, 2026".
// Leaves already-humanized or empty strings untouched.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function humanDate(raw: string | undefined | null): string {
  if (!raw) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!m) return raw;
  const [, y, mo, d] = m;
  return `${MONTHS[Number(mo) - 1]} ${Number(d)}, ${y}`;
}

// Render the real persisted promotion record for the signed-in employee.
function getMyPromotion(): FullPromotion | null {
  return getPromos().find(x => x.empId === MY_EMP_ID) ?? null;
}

function ConfettiDot({ style }: { style: React.CSSProperties }) {
  return <div className="absolute w-2 h-2 rounded-sm" style={style} />;
}

export default function MyPromotion() {
  const { toast } = useToast();
  const [promo, setPromo] = useState<FullPromotion | null>(() => getMyPromotion());
  const [accepted, setAccepted] = useState(promo?.employeeAccepted ?? false);
  const [showLetter, setShowLetter] = useState(false);

  // Live-react to promotion store changes (e.g. HR approves while this page is mounted).
  useEffect(() => {
    const sync = () => {
      const next = getMyPromotion();
      setPromo(next);
      setAccepted(next?.employeeAccepted ?? false);
    };
    window.addEventListener(PROMO_EVENT, sync);
    return () => window.removeEventListener(PROMO_EVENT, sync);
  }, []);

  if (!promo) {
    return (
      <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
        <PageBanner title="My Promotion" subtitle="Promotion updates will appear here" image={IMGS.performance} badge={{ label: "Growth" }} />
        <div className="flex items-center justify-center py-32 text-slate-400 text-[14px]">
          No active promotion request at this time. Keep delivering outstanding work!
        </div>
      </div>
    );
  }

  const hikeAmount = promo.proposedCTC - promo.currentCTC;

  // Not yet approved by HR — show the real pending/rejected status instead of a
  // synthetic "approved" celebration (which previously overrode persisted state).
  if (promo.status !== "approved") {
    const isRejected = promo.status === "rejected";
    return (
      <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
        <PageBanner
          title="My Promotion"
          subtitle="Your promotion recommendation is progressing through the approval workflow"
          image={IMGS.performance}
          badge={{ label: isRejected ? "Update" : "In Progress" }}
        />
        <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">
          <div className={`rounded-2xl border-2 px-6 py-6 flex items-start gap-4 ${
            isRejected ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}`}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              isRejected ? "bg-red-100" : "bg-amber-100"}`}>
              {isRejected
                ? <Bell className="w-6 h-6 text-red-600" />
                : <TrendingUp className="w-6 h-6 text-amber-600" />}
            </div>
            <div className="flex-1">
              <p className={`text-[11px] font-bold uppercase tracking-widest mb-1 ${
                isRejected ? "text-red-500" : "text-amber-600"}`}>
                {isRejected ? "Not approved this cycle" : "Awaiting HR review"}
              </p>
              <h2 className={`text-[18px] font-black mb-1 ${isRejected ? "text-red-800" : "text-amber-800"}`}>
                Proposed: {promo.proposedRole} · {promo.proposedLevel}
              </h2>
              <p className={`text-[13px] ${isRejected ? "text-red-600" : "text-amber-700"}`}>
                Recommended by <strong>{promo.raisedBy}</strong> on {humanDate(promo.raisedOn)}.
                {isRejected
                  ? " HR has completed its review — see the note below."
                  : " Your promotion is with Neha Agarwal (HR Partner) for review. You'll be notified once a decision is made."}
              </p>
              {promo.hrComment && (
                <div className={`mt-3 p-3 rounded-xl border ${
                  isRejected ? "border-red-200 bg-white" : "border-amber-200 bg-white"}`}>
                  <p className="text-[11px] font-bold text-slate-500 mb-1">Message from HR{promo.hrDecidedOn ? ` · ${humanDate(promo.hrDecidedOn)}` : ""}</p>
                  <p className="text-[12.5px] text-slate-700 italic leading-relaxed">"{promo.hrComment}"</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Proposed Level"  value={promo.proposedLevel}      icon={Award}      color={B.gold}    sub={promo.proposedRole} />
            <StatCard label="Salary Hike"     value={`+${promo.hikePercent}%`} icon={TrendingUp} color="#059669"   sub={`+${fmtUSD(hikeAmount)}/yr`} />
            <StatCard label="Effective Date"  value={humanDate(promo.effectiveDate)}       icon={Calendar}   color={B.primary} sub="If approved" />
            <StatCard label="Status"          value={isRejected ? "Not Approved" : "Pending HR"} icon={isRejected ? Bell : CheckCircle2} color={isRejected ? "#DC2626" : "#D97706"} sub="Current stage" />
          </div>
        </div>
      </div>
    );
  }

  const handleAccept = () => {
    acceptPromo(promo.id);
    setAccepted(true);
    toast({ title: "Promotion accepted! Congratulations 🎉", description: "HR has been notified. Your updated profile will reflect the new role shortly." });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Promotion"
        subtitle="Your career milestone — new role, new responsibilities, new compensation"
        image={IMGS.performance}
        badge={{ label: "Congratulations" }}
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* New notification banner */}
        {!accepted && (
          <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-400 p-6 text-white"
            style={{ background: `linear-gradient(135deg, #065f46 0%, #059669 100%)` }}>
            {/* Confetti dots */}
            {[
              { top: "12px", left: "48px",  backgroundColor: B.gold,    transform: "rotate(15deg)" },
              { top: "28px", left: "24px",  backgroundColor: "#22d3ee", transform: "rotate(-10deg)" },
              { top: "8px",  right: "80px", backgroundColor: "#f472b6", transform: "rotate(25deg)" },
              { top: "35px", right: "48px", backgroundColor: B.gold,    transform: "rotate(-20deg)" },
              { top: "18px", left: "180px", backgroundColor: "white",   transform: "rotate(8deg)", opacity: 0.4 },
            ].map((s, i) => <ConfettiDot key={i} style={s} />)}

            <div className="flex items-start gap-4 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <PartyPopper className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-200 mb-1">
                  Congratulations, Arjun Patra!
                </p>
                <h2 className="text-[20px] font-black text-white mb-1">
                  You've been promoted to {promo.proposedRole}
                </h2>
                <p className="text-[13px] text-emerald-100">
                  Approved by <strong className="text-white">Neha Agarwal (HR Partner)</strong> · Effective {humanDate(promo.effectiveDate)}
                </p>
              </div>
              {!accepted && (
                <button onClick={handleAccept}
                  className="shrink-0 px-5 py-2.5 rounded-xl bg-white text-[13px] font-black transition-all hover:scale-105 active:scale-95"
                  style={{ color: "#059669" }}>
                  Accept Promotion
                </button>
              )}
            </div>
          </div>
        )}

        {accepted && (
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-4 flex items-center gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[13px] font-black text-emerald-800">Promotion accepted — welcome to the next chapter!</p>
              <p className="text-[11.5px] text-emerald-600 mt-0.5">HR has been notified. Your profile updates to <strong>{promo.proposedRole}</strong> effective {humanDate(promo.effectiveDate)}.</p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="New Level"       value={promo.proposedLevel}           icon={Award}         color={B.gold}    sub={promo.proposedRole} />
          <StatCard label="Salary Hike"     value={`+${promo.hikePercent}%`}      icon={TrendingUp}    color="#059669"   sub={`+${fmtUSD(hikeAmount)}/yr`} />
          <StatCard label="Effective Date"  value={humanDate(promo.effectiveDate)}            icon={Calendar}      color={B.primary} sub="Your new start date" />
          <StatCard label="Approved by"     value={promo.hrReviewer ?? "HR Partner"} icon={CheckCircle2}  color="#7C3AED"   sub="HR Partner · Rudlyn" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Promotion letter card */}
            <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden"
              style={{ borderColor: B.gold + "60" }}>
              {/* Letter header — premium feel */}
              <div className="relative px-8 py-8 text-white overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
                <div className="absolute top-0 left-0 right-0 h-[3px]"
                  style={{ background: `linear-gradient(90deg, ${B.gold}, ${B.cyan}, ${B.gold})` }} />
                <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full border-[32px] border-white/5" />
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[14px] shadow-md"
                      style={{ background: `linear-gradient(135deg, ${B.gold}, #f97316)` }}>R</div>
                    <div>
                      <p className="text-[13px] font-black text-white">Rudlyn Technology Pvt. Ltd.</p>
                      <p className="text-[10.5px] text-white/50">Promotion Letter · Confidential</p>
                    </div>
                    <p className="ml-auto text-[11px] text-white/50">{humanDate(promo.hrDecidedOn)}</p>
                  </div>
                  <p className="text-[11px] text-white/50 uppercase tracking-wider mb-2">Letter of Promotion</p>
                  <h2 className="text-[22px] font-black text-white mb-1">Dear Arjun,</h2>
                  <p className="text-[13px] text-white/75 leading-relaxed max-w-xl">
                    It is with great pride and pleasure that we formally announce your promotion to
                    <strong className="text-white"> {promo.proposedRole}</strong> ({promo.proposedLevel}),
                    effective <strong className="text-white">{humanDate(promo.effectiveDate)}</strong>.
                    This recognition reflects your exceptional performance, client impact, and the leadership you have demonstrated
                    consistently over the past year.
                  </p>
                </div>
              </div>

              {/* Letter body */}
              <div className="px-8 py-7 space-y-7">

                {/* Role change */}
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                    Your new position
                  </p>
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-center">
                      <p className="text-[9.5px] text-slate-400 uppercase font-bold">Previous role</p>
                      <p className="text-[14px] font-black text-slate-500 mt-0.5">{promo.currentRole}</p>
                      <p className="text-[11px] text-slate-400">{promo.currentLevel}</p>
                    </div>
                    <div className="flex flex-col items-center gap-1 px-4">
                      <ArrowUp className="w-6 h-6" style={{ color: B.gold }} />
                      <div className="w-px h-6 bg-slate-200" />
                    </div>
                    <div className="text-center">
                      <p className="text-[9.5px] text-slate-400 uppercase font-bold">New role</p>
                      <p className="text-[16px] font-black mt-0.5" style={{ color: B.primary }}>{promo.proposedRole}</p>
                      <p className="text-[11px] font-bold" style={{ color: B.primary }}>{promo.proposedLevel}</p>
                    </div>
                  </div>
                </div>

                {/* Compensation */}
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                    Revised compensation — effective {humanDate(promo.effectiveDate)}
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-[9.5px] text-slate-400 uppercase font-bold">Previous CTC</p>
                      <p className="text-[15px] font-black text-slate-400 mt-0.5 line-through">{fmtUSD(promo.currentCTC)}</p>
                    </div>
                    <div className="text-center p-4 rounded-xl border-2" style={{ backgroundColor: "#f0fdf4", borderColor: "#6ee7b7" }}>
                      <p className="text-[9.5px] text-emerald-600 uppercase font-bold">New annual CTC</p>
                      <p className="text-[20px] font-black mt-0.5" style={{ color: "#059669" }}>{fmtUSD(promo.proposedCTC)}</p>
                      <p className="text-[10px] text-emerald-500">per annum</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-amber-50 border-2 border-amber-200">
                      <p className="text-[9.5px] text-amber-700 uppercase font-bold">Increment</p>
                      <p className="text-[16px] font-black mt-0.5" style={{ color: "#D97706" }}>+{promo.hikePercent}%</p>
                      <p className="text-[10px] text-amber-600">+{fmtUSD(hikeAmount)}/yr</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Full revised CTC breakup, Form 16 revision, and updated payslip will be issued from {humanDate(promo.effectiveDate)}.
                    Contact Rashmi Gupta (Payroll) at Ext. 1200 for any queries.
                  </p>
                </div>

                {/* New responsibilities */}
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                    Your new responsibilities
                  </p>
                  <div className="space-y-2.5">
                    {promo.responsibilities.map((r, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black text-white"
                          style={{ backgroundColor: B.primary }}>{i + 1}</div>
                        <p className="text-[12.5px] text-slate-700 leading-relaxed">{r}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* HR approval note */}
                {promo.hrComment && (
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                      Message from HR
                    </p>
                    <div className="p-5 rounded-2xl border-2 border-purple-200 bg-purple-50">
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          style={{ background: `linear-gradient(135deg, #7C3AED, ${B.primary})` }}>NA</div>
                        <div>
                          <p className="text-[12.5px] font-black text-slate-800">Neha Agarwal</p>
                          <p className="text-[10.5px] text-slate-400">HR Partner · Rudlyn Technology Pvt. Ltd.</p>
                        </div>
                      </div>
                      <p className="text-[13px] text-slate-700 leading-relaxed italic">"{promo.hrComment}"</p>
                    </div>
                  </div>
                )}

                {/* Message from CEO */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                      style={{ background: `linear-gradient(135deg, ${B.gold}, #f97316)` }}>BP</div>
                    <div>
                      <p className="text-[12.5px] font-black text-slate-800">Basanti Patra</p>
                      <p className="text-[10.5px] text-slate-400">Founder & CEO · Rudlyn Technology Pvt. Ltd.</p>
                    </div>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-relaxed italic">
                    "Arjun, your journey at Rudlyn has been an inspiration. You exemplify what it means to rise without limits —
                    delivering extraordinary results while lifting those around you. This promotion is a recognition of who you are,
                    not just what you've done. The best is yet to come."
                  </p>
                </div>

                {/* Signature */}
                <div className="border-t border-slate-100 pt-5 flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-black text-slate-700">Neha Agarwal</p>
                    <p className="text-[11.5px] text-slate-400">HR Partner · Rudlyn Technology Pvt. Ltd.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Approved: {humanDate(promo.hrDecidedOn)}</p>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setShowLetter(true)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold border-2 border-slate-200 text-slate-600 hover:border-[#0a579f] hover:text-[#0a579f] transition-all">
                      <Download className="w-4 h-4" /> Download Letter
                    </button>
                    {!accepted && (
                      <button onClick={handleAccept}
                        className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-[12.5px] font-black text-white transition-all hover:opacity-90"
                        style={{ background: `linear-gradient(90deg, #059669, #10b981)` }}>
                        <CheckCircle2 className="w-4 h-4" /> Accept Promotion
                      </button>
                    )}
                    {accepted && (
                      <div className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-100 text-emerald-700 text-[12.5px] font-black">
                        <CheckCircle2 className="w-4 h-4" /> Accepted ✓
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Approval flow tracker */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-4">Approval journey</p>
              <div className="space-y-4">
                {[
                  { step: 1, label: "Client Request",      who: "Sarah Mitchell",  sub: "Horizon Foods", date: humanDate(promo.raisedOn),       done: true },
                  { step: 2, label: "HR Review",           who: "Neha Agarwal",    sub: "HR Partner",    date: humanDate(promo.hrDecidedOn) || "",   done: true },
                  { step: 3, label: "HR Approved",         who: "Neha Agarwal",    sub: "HR Partner",    date: humanDate(promo.hrDecidedOn) || "",   done: true },
                  { step: 4, label: "You were notified",   who: "Arjun Patra",     sub: "Employee",      date: humanDate(promo.hrDecidedOn) || "",   done: true },
                  { step: 5, label: "Promotion accepted",  who: "Arjun Patra",     sub: "Employee",      date: accepted ? "Today" : "",   done: accepted },
                ].map((s, i, arr) => (
                  <div key={s.step} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black border-2 transition-all shrink-0 ${
                        s.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-200 bg-white text-slate-400"
                      }`}>
                        {s.done ? <CheckCircle2 className="w-4 h-4" /> : s.step}
                      </div>
                      {i < arr.length - 1 && (
                        <div className={`w-0.5 flex-1 my-1 ${s.done ? "bg-emerald-300" : "bg-slate-200"}`} style={{ minHeight: "20px" }} />
                      )}
                    </div>
                    <div className="pb-4 min-w-0">
                      <p className={`text-[12.5px] font-black ${s.done ? "text-slate-800" : "text-slate-400"}`}>{s.label}</p>
                      <p className={`text-[11px] ${s.done ? "text-slate-500" : "text-slate-300"}`}>{s.who} · {s.sub}</p>
                      {s.date && <p className="text-[10px] text-slate-400 mt-0.5">{s.date}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next steps */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4" style={{ color: B.gold }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">What happens next</h3>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Updated payslip from " + humanDate(promo.effectiveDate), done: false },
                  { label: "New role in your profile",  done: false },
                  { label: "Revised Form 16 at year-end", done: false },
                  { label: "New OKRs with Priya Menon", done: false },
                  { label: "Onboarding to expanded team", done: false },
                ].map(n => (
                  <div key={n.label} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${n.done ? "bg-emerald-500 border-emerald-500" : "border-slate-300"}`}>
                      {n.done && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <p className={`text-[12px] ${n.done ? "text-slate-400 line-through" : "text-slate-600"}`}>{n.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3">Related</p>
              {[
                { label: "My Performance",       href: "/performance" },
                { label: "Client Ratings",       href: "/my-ratings" },
                { label: "Recognition received", href: "/recognition" },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2 py-2 hover:bg-white/10 rounded-lg px-1 -mx-1 transition-colors cursor-pointer group">
                    <span className="text-[12px] text-white/75 group-hover:text-white transition-colors flex-1">{l.label}</span>
                    <ChevronRight className="w-3 h-3 text-white/30 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
