import { useState, useEffect } from "react";
import { Link } from "wouter";
import { fmtDate } from "@/lib/dateUtils";
import { useToast } from "@/hooks/use-toast";
import { Wallet, Plus, Receipt, Clock, CheckCircle2, IndianRupee, TrendingUp, FileText, AlertCircle, BarChart3, XCircle, Paperclip } from "lucide-react";
import PageBanner, { StatCard, SectionCard, StatusPill, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { getClaims, REIMB_EVENT } from "@/lib/reimbursementStore";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const MY_EMP_ID = "RUD-2024-0847";

const CATS = [
  { emoji: "✈️", label: "Travel",        limit: 30000, used: 12400, color: B.primary },
  { emoji: "🍽️", label: "Meals",         limit: 10000, used: 4200,  color: "#059669" },
  { emoji: "🖥️", label: "Equipment",     limit: 50000, used: 48500, color: "#DC2626" },
  { emoji: "📚", label: "Learning",      limit: 20000, used: 8000,  color: "#7C3AED" },
  { emoji: "🏨", label: "Accommodation", limit: 25000, used: 5500,  color: "#D97706" },
  { emoji: "💊", label: "Medical",       limit: 15000, used: 3200,  color: "#0891B2" },
];

const POLICY = [
  "Travel claims must be submitted within 30 days of travel.",
  "Meal claims limited to ₹2,000 per day for domestic travel.",
  "Equipment purchases above ₹25,000 need pre-approval.",
  "Original receipts / GST invoices are mandatory for all claims.",
  "Medical reimbursements require doctor's prescription.",
];

const STATUS_COLOR: Record<string, string> = {
  Pending: "#D97706", Approved: "#059669", Rejected: "#DC2626", Processed: "#7C3AED",
};

export default function Reimbursements() {
  const { toast } = useToast();
  const [claims, setClaims] = useState(() => getClaims(MY_EMP_ID));

  const refresh = () => setClaims(getClaims(MY_EMP_ID));

  // Live-react to reimbursement store changes (new claims / manager decisions).
  useEffect(() => {
    window.addEventListener(REIMB_EVENT, refresh);
    return () => window.removeEventListener(REIMB_EVENT, refresh);
  }, []);

  const pending   = claims.filter(r => r.status === "Pending");
  const approved  = claims.filter(r => r.status === "Approved" || r.status === "Processed");
  const totalPending = pending.reduce((a, r) => a + r.amount, 0);
  const totalYTD = claims.reduce((a, r) => a + r.amount, 0);

  // Group by month for history
  const byMonth: Record<string, { total: number; count: number; pending: number; approved: number }> = {};
  claims.forEach(c => {
    // Robustly parse submittedDate; skip anything that can't be parsed so
    // "Invalid Date" can never render.
    const raw = typeof c.submittedDate === "string" ? c.submittedDate.trim() : "";
    if (!raw) return;
    const ym = raw.slice(0, 7); // YYYY-MM
    const parsed = new Date(ym + "-01");
    if (isNaN(parsed.getTime())) return;
    const label = parsed.toLocaleString("en-IN", { month: "long", year: "numeric" });
    if (!byMonth[label]) byMonth[label] = { total: 0, count: 0, pending: 0, approved: 0 };
    byMonth[label].total += c.amount;
    byMonth[label].count += 1;
    if (c.status === "Pending") byMonth[label].pending += 1;
    else if (c.status === "Approved") byMonth[label].approved += 1;
  });
  // Correct aggregate rollup: Pending if any pending, else Approved if any approved, else Processed.
  const history = Object.entries(byMonth)
    .map(([month, h]) => ({
      month,
      total: h.total,
      count: h.count,
      status: h.pending > 0 ? "Pending" : h.approved > 0 ? "Approved" : "Processed",
    }))
    .slice(0, 4);

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Expense & Reimbursements" subtitle="Submit claims · Track approvals · Category budgets · Policy guide"
        image={IMGS.reimbursements} badge={{ label: "Finance" }}
        actions={<Link href="/reimbursements/new"><PrimaryBtn icon={Plus}>New Claim</PrimaryBtn></Link>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Pending Claims"  value={pending.length} icon={Clock}        color="#D97706" sub="Awaiting approval" />
          <StatCard label="Pending Amount"  value={fmt(totalPending)} icon={Wallet}    color="#DC2626" sub="To be reimbursed" />
          <StatCard label="Approved (YTD)"  value={approved.length}  icon={CheckCircle2} color="#059669" sub="This financial year" />
          <StatCard label="Total Claimed"   value={fmt(totalYTD)}    icon={IndianRupee} color={B.primary} sub="YTD total" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <SectionCard title="My Claims" icon={Receipt}
              action={<span className="text-[11px] font-bold px-2.5 py-1 rounded-lg" style={{ background: B.primary + "12", color: B.primary }}>{claims.length} total</span>}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      {["Category", "Description", "Date", "Amount", "Receipts", "Status"].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {claims.map(r => {
                      const cat = CATS.find(c => c.label.toLowerCase() === r.category.toLowerCase());
                      return (
                        <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="text-[18px]">{cat?.emoji ?? "📄"}</span>
                              <span className="text-[12px] font-bold text-slate-700">{r.category}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[12px] text-slate-600 max-w-[180px] truncate">{r.description}</td>
                          <td className="px-5 py-3.5 text-[12px] text-slate-500">{fmtDate(r.submittedDate, "MMM dd, yyyy")}</td>
                          <td className="px-5 py-3.5 text-[14px] font-black" style={{ color: B.primary }}>{fmt(r.amount)}</td>
                          <td className="px-5 py-3.5">
                            <span className="flex items-center gap-1 text-[11px] text-slate-500">
                              <Paperclip className="w-3 h-3" /> {r.receipts}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="text-[10px] font-black px-2 py-1 rounded-full" style={{ backgroundColor: (STATUS_COLOR[r.status] ?? "#94a3b8") + "18", color: STATUS_COLOR[r.status] ?? "#94a3b8" }}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {claims.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-10 text-slate-400 text-[13px]">No claims submitted yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            <SectionCard title="Expense Category Budgets" icon={BarChart3}>
              <div className="p-5 grid grid-cols-2 md:grid-cols-3 gap-4">
                {CATS.map(cat => {
                  const pct = Math.round((cat.used / cat.limit) * 100);
                  return (
                    <div key={cat.label} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:shadow-md hover:-translate-y-0.5 transition-all">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[22px]">{cat.emoji}</span>
                        <span className="text-[12px] font-bold text-slate-700">{cat.label}</span>
                      </div>
                      <div className="mb-2">
                        <div className="flex justify-between text-[11px] font-semibold mb-1">
                          <span style={{ color: cat.color }}>{fmt(cat.used)}</span>
                          <span className="text-slate-400">/ {fmt(cat.limit)}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-400">{pct}% utilised · {fmt(cat.limit - cat.used)} left</p>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4" style={{ color: B.primary }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Monthly History</span>
              </div>
              <div className="space-y-3">
                {history.map(h => (
                  <div key={h.month} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex-1">
                      <p className="text-[12px] font-bold text-slate-800">{h.month}</p>
                      <p className="text-[10px] text-slate-400">{h.count} claim{h.count === 1 ? "" : "s"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-black" style={{ color: B.primary }}>{fmt(h.total)}</p>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: (STATUS_COLOR[h.status] ?? "#94a3b8") + "18", color: STATUS_COLOR[h.status] ?? "#94a3b8" }}>{h.status}</span>
                    </div>
                  </div>
                ))}
                {history.length === 0 && <p className="text-[12px] text-slate-400 text-center py-4">No history yet.</p>}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Expense Policy</span>
              </div>
              <div className="space-y-2.5">
                {POLICY.map((p, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0 mt-0.5" style={{ backgroundColor: B.primary }}>{i + 1}</div>
                    <p className="text-[11px] text-slate-600 leading-snug">{p}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 flex gap-3 items-start">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-[12px] font-bold text-amber-700 mb-1">Equipment budget almost full!</p>
                <p className="text-[11px] text-amber-600">You've used ₹48,500 of your ₹50,000 equipment budget. Only ₹1,500 remaining this FY.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
