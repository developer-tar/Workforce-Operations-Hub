import { useState } from "react";
import { Wallet, BarChart3, FileText, TrendingUp, Download, Plus, ChevronDown, ChevronUp, Filter, X } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { BILL_RATES, ONBOARDED } from "@/lib/clientData";

type SalaryLevel = "L3" | "L4" | "L5" | "L6";
type RevisionStatus = "Stable" | "Due" | "Revised" | "On Bench";

type SalaryRecord = {
  id: string; name: string; initials: string; client: string; role: string;
  level: SalaryLevel; ctc: number; takeHome: number; lastRevision: string;
  revisionStatus: RevisionStatus; incrementPct: number | null; nextReviewMonth: string;
};

// Per-employee salary-revision metadata (not part of the canonical roster).
// Keyed by canonical employee id from clientData.ts.
const REVISION_META: Record<string, Pick<SalaryRecord, "lastRevision" | "revisionStatus" | "incrementPct" | "nextReviewMonth">> = {
  "RUD-2024-0847": { lastRevision: "Apr 2025", revisionStatus: "Due",    incrementPct: null, nextReviewMonth: "Jun 2026" },
  "RUD-2023-0512": { lastRevision: "Jan 2026", revisionStatus: "Stable", incrementPct: 18,   nextReviewMonth: "Jan 2027" },
  "RUD-2024-1102": { lastRevision: "Apr 2025", revisionStatus: "Due",    incrementPct: null, nextReviewMonth: "Jun 2026" },
  "RUD-2025-0233": { lastRevision: "Apr 2025", revisionStatus: "Due",    incrementPct: null, nextReviewMonth: "Jun 2026" },
  "RUD-2023-0891": { lastRevision: "Mar 2026", revisionStatus: "Revised",incrementPct: 15,   nextReviewMonth: "Mar 2027" },
  "RUD-2024-0455": { lastRevision: "Nov 2025", revisionStatus: "Stable", incrementPct: 14,   nextReviewMonth: "Nov 2026" },
  "RUD-2025-0418": { lastRevision: "Jan 2026", revisionStatus: "Stable", incrementPct: 12,   nextReviewMonth: "Jan 2027" },
  "RUD-2023-0277": { lastRevision: "Feb 2026", revisionStatus: "Revised",incrementPct: 22,   nextReviewMonth: "Feb 2027" },
};

// Canonical Horizon Foods roster — derived from clientData.ts (single source of truth).
const HORIZON_SALARIES: SalaryRecord[] = ONBOARDED.map(e => {
  const meta = REVISION_META[e.id] ?? { lastRevision: "Apr 2025", revisionStatus: "Due" as RevisionStatus, incrementPct: null, nextReviewMonth: "Jun 2026" };
  return {
    id: e.id, name: e.name, initials: e.initials, client: "Horizon Foods", role: e.role,
    level: e.level as SalaryLevel, ctc: e.ctcAnnual, takeHome: Math.round(e.ctcAnnual / 12 * 0.7),
    ...meta,
  };
});

// Non-Horizon filler rows (other engagements). Distinct ids/names — must not
// contradict any canonical employee.
const FILLER_SALARIES: SalaryRecord[] = [
  { id: "RUD-2024-0614", name: "Aditya Kumar",   initials: "AK", client: "Maruti Suzuki",  role: "Brand Strategist",           level: "L4", ctc: 2000000, takeHome: 140000, lastRevision: "Dec 2025", revisionStatus: "Stable",   incrementPct: 12,   nextReviewMonth: "Dec 2026" },
  { id: "RUD-2022-0108", name: "Meera Joshi",    initials: "MJ", client: "Tata 1mg",       role: "Analytics Lead",             level: "L5", ctc: 3200000, takeHome: 224000, lastRevision: "Feb 2026", revisionStatus: "Revised",  incrementPct: 22,   nextReviewMonth: "Feb 2027" },
  { id: "RUD-2025-0417", name: "Rohit Bansal",   initials: "RB", client: "Swiggy",         role: "Lifecycle Marketer",         level: "L3", ctc: 1200000, takeHome: 84000,  lastRevision: "Apr 2025", revisionStatus: "On Bench", incrementPct: null, nextReviewMonth: "N/A" },
  { id: "RUD-2021-0045", name: "Sunaina Kapoor", initials: "SK", client: "HDFC Bank",      role: "Senior Data Scientist",      level: "L6", ctc: 4800000, takeHome: 336000, lastRevision: "May 2026", revisionStatus: "Revised",  incrementPct: 25,   nextReviewMonth: "May 2027" },
];

const SALARY_INIT: SalaryRecord[] = [...HORIZON_SALARIES, ...FILLER_SALARIES];

const STATUS_COLOR: Record<RevisionStatus, "amber" | "emerald" | "cyan" | "rose"> = {
  "Due": "amber", "Stable": "emerald", "Revised": "cyan", "On Bench": "rose",
};

const LEVEL_BENCHMARKS: Record<SalaryLevel, { min: number; max: number; median: number }> = {
  L3: { min: 1000000, max: 1800000, median: 1400000 },
  L4: { min: 1800000, max: 3200000, median: 2400000 },
  L5: { min: 2800000, max: 4500000, median: 3500000 },
  L6: { min: 4200000, max: 7000000, median: 5500000 },
};

const CLIENTS = ["HDFC Bank", "Horizon Foods", "Maruti Suzuki", "Zomato", "Tanishq", "Tata 1mg", "Swiggy", "Flipkart"];

function fmtCTC(n: number) {
  if (n >= 10000000) return `₹${(n/10000000).toFixed(1)}Cr`;
  return `₹${(n/100000).toFixed(1)}L`;
}

const inputCls = "w-full px-3 py-2 text-[12.5px] rounded-xl border border-slate-200 bg-white focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100";
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{children}</label>;
}

export default function AdminSalaries() {
  const { toast } = useToast();
  const [levelFilter, setLevelFilter] = useState<SalaryLevel | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [salaries, setSalaries] = useState<SalaryRecord[]>(SALARY_INIT);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    empId: "", name: "", role: "", client: "", level: "L4" as SalaryLevel, ctcL: "",
  });

  const visible  = levelFilter === "All" ? salaries : salaries.filter(s => s.level === levelFilter);
  const avgCTC   = Math.round(salaries.reduce((a, s) => a + s.ctc, 0) / salaries.length);
  const dueCount = salaries.filter(s => s.revisionStatus === "Due").length;
  const onBench  = salaries.filter(s => s.revisionStatus === "On Bench").length;

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Role", "Level", "Client", "CTC", "Take-home/mo", "Last Revision", "Status"];
    const rows = salaries.map(s => [s.id, s.name, s.role, s.level, s.client, fmtCTC(s.ctc), `₹${s.takeHome.toLocaleString()}`, s.lastRevision, s.revisionStatus]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "rudlyn-salaries.csv"; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV exported", description: `${salaries.length} salary records downloaded.` });
  };

  const handleViewBreakdown = (name: string, ctc: number, level: SalaryLevel) => {
    toast({
      title: `${name} — Salary Breakdown`,
      description: `CTC: ${fmtCTC(ctc)} · Level: ${level} · Basic 50% · HRA 20% · Allowances 20% · Variable 10%`,
    });
  };

  const handleReviseSalary = (id: string, name: string) => {
    setSalaries(prev => prev.map(s => s.id === id ? { ...s, revisionStatus: "Revised" as RevisionStatus, incrementPct: 15, lastRevision: "May 2026" } : s));
    toast({ title: "Salary revision initiated", description: `${name}'s revision workflow started. Finance & HR notified. Increment: +15%` });
    setExpanded(null);
  };

  const handleGenerateLetter = (name: string) => {
    toast({ title: "Letter generated", description: `Salary revision letter for ${name} generated and queued for e-signature.` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.role || !form.client || !form.ctcL) { toast({ title: "Fill in all required fields" }); return; }
    const ctcRaw = Math.round(parseFloat(form.ctcL) * 100000);
    if (isNaN(ctcRaw)) { toast({ title: "Enter a valid CTC (in Lakhs)" }); return; }
    const bench = LEVEL_BENCHMARKS[form.level];
    const takeHome = Math.round(ctcRaw / 12 * 0.7);
    const initials = form.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const newId = form.empId || `RUD-2026-${String(1000 + salaries.length).padStart(4, "0")}`;
    setSalaries(prev => [{
      id: newId, name: form.name, initials, client: form.client, role: form.role,
      level: form.level, ctc: ctcRaw, takeHome, lastRevision: "May 2026",
      revisionStatus: "Stable" as RevisionStatus, incrementPct: null, nextReviewMonth: "May 2027",
    }, ...prev]);
    setForm({ empId: "", name: "", role: "", client: "", level: "L4", ctcL: "" });
    setShowForm(false);
    toast({ title: "Salary record added", description: `${form.name} — ${fmtCTC(ctcRaw)} CTC added to roster.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Salary Roster" }]}
        eyebrow="Finance"
        title="Salary Roster"
        subtitle="Per-FTE compensation with full transparency to clients. CTC, take-home, increments and revisions tracked."
        actions={
          <>
            <button onClick={handleExportCSV} className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
              <Plus className="w-3.5 h-3.5" /> Add Record
            </button>
          </>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Total FTEs",      value: String(salaries.length), icon: Wallet,      accent: EMERALD, delta: "Active roster" },
          { label: "Avg CTC",         value: fmtCTC(avgCTC),          icon: BarChart3,   accent: VIOLET,  delta: "Across all levels" },
          { label: "Revisions Due",   value: String(dueCount),        icon: TrendingUp,  accent: GOLD,    delta: "Annual cycle Jun 2026" },
          { label: "On Bench",        value: String(onBench),         icon: FileText,    accent: "#dc2626",delta: "Undeployed FTEs" },
        ]} />

        <Card title="Salary Benchmarks by Level" action={<span className="text-[11px] text-slate-400">Updated Q1 FY26</span>}>
          <div className="grid grid-cols-4 gap-0 divide-x divide-slate-100">
            {(["L3","L4","L5","L6"] as SalaryLevel[]).map(l => {
              const b = LEVEL_BENCHMARKS[l];
              return (
                <div key={l} className="p-4 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{l}</div>
                  <div className="text-[18px] font-black text-slate-900">{fmtCTC(b.median)}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Median</div>
                  <div className="text-[10px] text-slate-500 mt-2">{fmtCTC(b.min)} – {fmtCTC(b.max)}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          <Filter className="w-3.5 h-3.5 ml-2 text-slate-400" />
          {(["All","L3","L4","L5","L6"] as const).map(l => (
            <button key={l} onClick={() => setLevelFilter(l)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${levelFilter === l ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={levelFilter === l ? { background: `linear-gradient(135deg, ${EMERALD}, #047857)` } : {}}>
              {l === "All" ? "All Levels" : l}
            </button>
          ))}
        </div>

        <Card title={`FTE Salary Roster (${visible.length})`}>
          <div className="divide-y divide-slate-100">
            {visible.map(s => {
              const isOpen = expanded === s.id;
              const bench = LEVEL_BENCHMARKS[s.level];
              const pctOfMedian = Math.round((s.ctc / bench.median) * 100);
              return (
                <div key={s.id} className="hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <Avatar initials={s.initials} accent={EMERALD} size={38} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-[13px] font-black text-slate-900">{s.name}</span>
                        <span className="text-[9px] font-mono text-slate-400">{s.id}</span>
                        <Pill color={STATUS_COLOR[s.revisionStatus]}>{s.revisionStatus}</Pill>
                      </div>
                      <p className="text-[12px] text-slate-500">{s.role} · {s.level} · {s.client}</p>
                    </div>
                    <div className="text-right shrink-0 w-24">
                      <p className="text-[10px] text-slate-400">CTC (Annual)</p>
                      <p className="text-[14px] font-black text-slate-900">{fmtCTC(s.ctc)}</p>
                      <p className="text-[9px] text-slate-400">our cost</p>
                    </div>
                    <div className="text-right shrink-0 w-24">
                      <p className="text-[10px] text-slate-400">Billed rate/mo</p>
                      <p className="text-[13px] font-bold" style={{ color: s.revisionStatus === "On Bench" ? "#94a3b8" : EMERALD }}>
                        {s.revisionStatus === "On Bench" ? "—" : fmtCTC(BILL_RATES[s.level])}
                      </p>
                      <p className="text-[9px] text-slate-400">client pays</p>
                    </div>
                    <div className="text-right shrink-0 w-24">
                      <p className="text-[10px] text-slate-400">Take-home/mo</p>
                      <p className="text-[13px] font-bold text-slate-700">₹{s.takeHome.toLocaleString()}</p>
                    </div>
                    <div className="shrink-0 w-20">
                      <p className="text-[10px] text-slate-400 mb-1">vs Median</p>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${Math.min(pctOfMedian, 150)}%`,
                          backgroundColor: pctOfMedian >= 100 ? EMERALD : pctOfMedian >= 85 ? GOLD : "#dc2626"
                        }} />
                      </div>
                      <p className="text-[9px] font-bold mt-0.5" style={{ color: pctOfMedian >= 100 ? EMERALD : GOLD }}>{pctOfMedian}%</p>
                    </div>
                    <button onClick={() => setExpanded(isOpen ? null : s.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                      className="p-1.5 rounded-lg hover:bg-slate-100">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-0">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                        <div className="grid grid-cols-4 gap-3 text-[12px]">
                          <div><span className="text-slate-400">Last Revision</span><p className="font-bold text-slate-800 mt-0.5">{s.lastRevision}</p></div>
                          <div><span className="text-slate-400">Increment</span>
                            <p className="font-bold mt-0.5" style={{ color: s.incrementPct ? EMERALD : "#d97706" }}>
                              {s.incrementPct ? `+${s.incrementPct}%` : "Pending"}
                            </p>
                          </div>
                          <div><span className="text-slate-400">Next Review</span><p className="font-bold text-slate-800 mt-0.5">{s.nextReviewMonth}</p></div>
                          <div><span className="text-slate-400">Level Benchmark</span><p className="font-bold text-slate-800 mt-0.5">{fmtCTC(bench.min)} – {fmtCTC(bench.max)}</p></div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleViewBreakdown(s.name, s.ctc, s.level)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white" style={{ backgroundColor: EMERALD }}>
                            View Breakdown
                          </button>
                          <button onClick={() => handleReviseSalary(s.id, s.name)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                            Revise Salary
                          </button>
                          <button onClick={() => handleGenerateLetter(s.name)}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                            Generate Letter
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </Section>

      {/* ── Add Salary Record slide-in ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-[15px] font-black text-slate-900">Add Salary Record</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Add a new FTE to the salary roster</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <Label>Employee ID</Label>
                <input type="text" placeholder="e.g. RUD-2026-0912 (auto-generated if blank)" value={form.empId}
                  onChange={e => setForm(f => ({ ...f, empId: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Full Name *</Label>
                <input type="text" required placeholder="e.g. Ravi Sharma" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Role / Designation *</Label>
                <input type="text" required placeholder="e.g. Performance Marketer" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <Label>Client *</Label>
                <select required value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} className={inputCls}>
                  <option value="">Select client…</option>
                  {CLIENTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Level *</Label>
                  <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value as SalaryLevel }))} className={inputCls}>
                    {(["L3","L4","L5","L6"] as SalaryLevel[]).map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <Label>CTC (₹ Lakhs) *</Label>
                  <input type="number" required step="0.1" min="0" placeholder="e.g. 28.0" value={form.ctcL}
                    onChange={e => setForm(f => ({ ...f, ctcL: e.target.value }))} className={inputCls} />
                </div>
              </div>
              {form.level && form.ctcL && !isNaN(parseFloat(form.ctcL)) && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-[12px]">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500">Benchmark for {form.level}</span>
                    <span className="font-bold text-slate-700">{fmtCTC(LEVEL_BENCHMARKS[form.level].min)} – {fmtCTC(LEVEL_BENCHMARKS[form.level].max)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">vs Median</span>
                    <span className="font-black" style={{ color: parseFloat(form.ctcL) * 100000 >= LEVEL_BENCHMARKS[form.level].median ? EMERALD : GOLD }}>
                      {Math.round(parseFloat(form.ctcL) * 100000 / LEVEL_BENCHMARKS[form.level].median * 100)}%
                    </span>
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 text-[12.5px] font-bold rounded-xl text-white shadow-md"
                  style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
