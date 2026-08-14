import { useState } from "react";
import { BarChart3, GraduationCap, Target, TrendingUp, Star, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { ONBOARDED } from "@/lib/clientData";

type Rating = "Exceptional" | "Exceeds" | "Meets" | "Below" | "PIP";
type IDPStatus = "On Track" | "At Risk" | "Completed" | "Not Started";

type FTE = {
  id: string; name: string; initials: string; client: string; role: string; level: string;
  rating: Rating; score: number; idpStatus: IDPStatus; nextReview: string; manager: string; certifications: number;
};

// Map a canonical performance score (0-100) to a rating label.
function ratingFromPerformance(p: number): Rating {
  if (p >= 93) return "Exceptional";
  if (p >= 88) return "Exceeds";
  if (p >= 80) return "Meets";
  if (p >= 70) return "Below";
  return "PIP";
}

// Per-employee review metadata (not part of the canonical roster).
// Keyed by canonical employee id from clientData.ts.
const REVIEW_META: Record<string, Pick<FTE, "idpStatus" | "nextReview" | "manager">> = {
  "RUD-2024-0847": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Priya Menon" },
  "RUD-2023-0512": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Priya Menon" },
  "RUD-2024-1102": { idpStatus: "At Risk",   nextReview: "Jun 2026", manager: "Sunita Reddy" },
  "RUD-2025-0233": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Sunita Reddy" },
  "RUD-2023-0891": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Priya Menon" },
  "RUD-2024-0455": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Priya Menon" },
  "RUD-2025-0418": { idpStatus: "On Track",  nextReview: "Jul 2026", manager: "Sunita Reddy" },
  "RUD-2023-0277": { idpStatus: "Completed", nextReview: "Oct 2026", manager: "Priya Menon" },
};

// Canonical Horizon Foods roster — derived from clientData.ts (single source of truth).
const HORIZON_FTEs: FTE[] = ONBOARDED.map(e => {
  const meta = REVIEW_META[e.id] ?? { idpStatus: "On Track" as IDPStatus, nextReview: "Jul 2026", manager: "Priya Menon" };
  return {
    id: e.id, name: e.name, initials: e.initials, client: "Horizon Foods", role: e.role, level: e.level,
    rating: ratingFromPerformance(e.performance), score: e.rating, certifications: e.certs.length,
    ...meta,
  };
});

// Non-Horizon filler rows (other engagements). Distinct ids/names — must not
// contradict any canonical employee.
const FILLER_FTEs: FTE[] = [
  { id: "RUD-2024-0614", name: "Aditya Kumar",   initials: "AK", client: "Maruti Suzuki",  role: "Brand Strategist",           level: "L4", rating: "Below",        score: 2.9, idpStatus: "At Risk",    nextReview: "Jun 2026", manager: "Priya Menon",  certifications: 1 },
  { id: "RUD-2022-0108", name: "Meera Joshi",    initials: "MJ", client: "Tata 1mg",       role: "Analytics Lead",             level: "L5", rating: "Exceptional",  score: 4.9, idpStatus: "Completed",  nextReview: "Oct 2026", manager: "Sunita Reddy", certifications: 6 },
  { id: "RUD-2025-0417", name: "Rohit Bansal",   initials: "RB", client: "Swiggy",         role: "Lifecycle Marketer",         level: "L3", rating: "PIP",          score: 2.1, idpStatus: "At Risk",    nextReview: "May 2026", manager: "Priya Menon",  certifications: 0 },
];

const FTEs_INIT: FTE[] = [...HORIZON_FTEs, ...FILLER_FTEs];

const RATING_COLOR: Record<Rating, "emerald" | "cyan" | "violet" | "amber" | "rose"> = {
  Exceptional: "emerald", Exceeds: "cyan", Meets: "violet", Below: "amber", PIP: "rose",
};

const IDP_COLOR: Record<IDPStatus, "emerald" | "rose" | "slate" | "amber"> = {
  "On Track": "emerald", "At Risk": "rose", "Completed": "slate", "Not Started": "amber",
};

function StarBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map(n => (
        <div key={n} className="w-5 h-1.5 rounded-full" style={{ backgroundColor: n <= Math.round(score) ? GOLD : "#e2e8f0" }} />
      ))}
      <span className="text-[11px] font-black text-slate-700 ml-1">{score}</span>
    </div>
  );
}

const LEARNING_PROGRAMS = [
  { name: "MarTech Mastery — CDP & CRM",  enrolled: 42, completed: 29, level: "L3–L4", provider: "Rudlyn Evolve" },
  { name: "Leadership Foundations",        enrolled: 18, completed: 11, level: "L5–L6", provider: "Rudlyn Evolve" },
  { name: "GA4 & BigQuery Analytics",     enrolled: 61, completed: 45, level: "L3–L5", provider: "Google + Rudlyn" },
  { name: "Privacy & Data Ethics (DPDP)", enrolled: 248,completed: 218,level: "All",   provider: "Compliance" },
  { name: "Adobe Experience Cloud",       enrolled: 23, completed: 14, level: "L4–L5", provider: "Adobe" },
];

export default function AdminPerformance() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"ratings" | "idp" | "learning">("ratings");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [ftes, setFTEs] = useState<FTE[]>(FTEs_INIT);

  const exceptional = ftes.filter(f => f.rating === "Exceptional" || f.rating === "Exceeds").length;
  const atRisk      = ftes.filter(f => f.rating === "Below" || f.rating === "PIP").length;
  const avgScore    = (ftes.reduce((s, f) => s + f.score, 0) / ftes.length).toFixed(1);
  const idpOnTrack  = ftes.filter(f => f.idpStatus === "On Track").length;

  const handleStartReviewCycle = () => {
    toast({ title: "Review cycle started", description: "Q1 FY27 performance review cycle initiated. Managers notified to begin calibrations." });
  };

  const handleViewIDP = (name: string, idpStatus: IDPStatus) => {
    toast({ title: `${name} — Individual Development Plan`, description: `IDP Status: ${idpStatus} · Goals, learning plan and milestones loaded.` });
  };

  const handleUpdateRating = (id: string, name: string) => {
    setFTEs(prev => prev.map(f => {
      if (f.id !== id) return f;
      const ratings: Rating[] = ["Exceptional", "Exceeds", "Meets", "Below", "PIP"];
      const idx = ratings.indexOf(f.rating);
      const next = ratings[Math.max(0, idx - 1)];
      return { ...f, rating: next, score: Math.min(f.score + 0.2, 5.0) };
    }));
    toast({ title: "Rating updated", description: `${name}'s Q4 FY25 rating updated. Calibration log recorded.` });
  };

  const handlePIPActionPlan = (name: string) => {
    toast({ title: "PIP action plan", description: `30/60/90-day PIP plan for ${name} opened. Manager and HR notified.` });
  };

  const handleViewDetails = (programName: string, completed: number, enrolled: number) => {
    toast({ title: programName, description: `${completed}/${enrolled} FTEs completed (${Math.round(completed/enrolled*100)}%). Click to see full attendance report.` });
  };

  const handleOpenIDP = (name: string) => {
    toast({ title: `${name} — IDP opened`, description: `Individual Development Plan loaded with current goals and learning milestones.` });
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Performance & L&D" }]}
        eyebrow="Workforce"
        title="Performance & Learning"
        subtitle="Quarterly performance ratings, calibrations, IDPs and Rudlyn Evolve learning programs across all FTEs."
        actions={
          <button onClick={handleStartReviewCycle} className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
            style={{ background: `linear-gradient(135deg, ${EMERALD}, #047857)` }}>
            <Plus className="w-3.5 h-3.5" /> Start Review Cycle
          </button>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "High Performers",  value: String(exceptional), icon: Star,         accent: GOLD,    delta: "Exceptional + Exceeds" },
          { label: "Avg Rating",       value: `${avgScore}/5`,     icon: BarChart3,    accent: VIOLET,  delta: "Q4 FY25 calibration" },
          { label: "IDPs On Track",    value: String(idpOnTrack),  icon: Target,       accent: EMERALD, delta: `${ftes.length} total FTEs` },
          { label: "At Risk / PIP",    value: String(atRisk),      icon: TrendingUp,   accent: "#dc2626",delta: "Needs intervention" },
        ]} />

        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
          {([["ratings","Performance Ratings"],["idp","Individual Dev. Plans"],["learning","Learning Programs"]] as const).map(([k,l]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-lg text-[12px] font-bold transition-all ${tab === k ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={tab === k ? { background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` } : {}}>
              {l}
            </button>
          ))}
        </div>

        {tab === "ratings" && (
          <Card title={`Q4 FY25 Ratings — ${ftes.length} FTEs`}>
            <div className="divide-y divide-slate-100">
              {ftes.map(f => {
                const isOpen = expanded === f.id;
                return (
                  <div key={f.id} className="hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-center gap-4 px-5 py-4">
                      <Avatar initials={f.initials} accent={VIOLET} size={38} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-[13px] font-black text-slate-900">{f.name}</span>
                          <span className="text-[9px] font-mono text-slate-400">{f.id}</span>
                          <Pill color={RATING_COLOR[f.rating]}>{f.rating}</Pill>
                        </div>
                        <p className="text-[12px] text-slate-500">{f.role} · {f.level} · {f.client}</p>
                      </div>
                      <div className="shrink-0"><StarBar score={f.score} /></div>
                      <Pill color={IDP_COLOR[f.idpStatus]}>{f.idpStatus}</Pill>
                      <div className="text-[11px] text-slate-500 shrink-0 w-24 text-right">
                        Next: <span className="font-bold text-slate-700">{f.nextReview}</span>
                      </div>
                      <button onClick={() => setExpanded(isOpen ? null : f.id)} aria-label={isOpen ? "Collapse" : "Expand"}
                        className="p-1.5 rounded-lg hover:bg-slate-100">
                        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>
                    </div>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-0">
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                          <div className="grid grid-cols-3 gap-3 text-[12px]">
                            <div><span className="text-slate-400">Manager</span><p className="font-bold text-slate-800 mt-0.5">{f.manager}</p></div>
                            <div><span className="text-slate-400">IDP Status</span><p className="font-bold mt-0.5" style={{ color: f.idpStatus === "On Track" ? EMERALD : "#dc2626" }}>{f.idpStatus}</p></div>
                            <div><span className="text-slate-400">Certifications</span><p className="font-bold text-slate-800 mt-0.5">{f.certifications} completed</p></div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleViewIDP(f.name, f.idpStatus)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg text-white" style={{ backgroundColor: VIOLET }}>
                              View IDP
                            </button>
                            <button onClick={() => handleUpdateRating(f.id, f.name)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                              Update Rating
                            </button>
                            {(f.rating === "PIP" || f.rating === "Below") && (
                              <button onClick={() => handlePIPActionPlan(f.name)}
                                className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50">
                                PIP Action Plan
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {tab === "learning" && (
          <Card title="Rudlyn Evolve — Active Learning Programs">
            <div className="divide-y divide-slate-100">
              {LEARNING_PROGRAMS.map(p => (
                <div key={p.name} className="px-5 py-4 hover:bg-slate-50/60 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: EMERALD + "18" }}>
                    <GraduationCap className="w-5 h-5" style={{ color: EMERALD }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">{p.provider} · {p.level}</p>
                  </div>
                  <div className="w-40 shrink-0">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">{p.completed}/{p.enrolled} completed</span>
                      <span className="font-bold text-slate-700">{Math.round(p.completed/p.enrolled*100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.round(p.completed/p.enrolled*100)}%`, backgroundColor: EMERALD }} />
                    </div>
                  </div>
                  <button onClick={() => handleViewDetails(p.name, p.completed, p.enrolled)}
                    className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0">
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab === "idp" && (
          <Card title="Individual Development Plans">
            <div className="divide-y divide-slate-100">
              {ftes.map(f => (
                <div key={f.id} className="px-5 py-4 hover:bg-slate-50/60 flex items-center gap-4">
                  <Avatar initials={f.initials} accent={VIOLET} size={36} />
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-slate-900">{f.name} <span className="text-slate-400 font-normal text-[11px]">· {f.role}</span></p>
                    <p className="text-[11px] text-slate-500">{f.client} · Next review: {f.nextReview}</p>
                  </div>
                  <Pill color={IDP_COLOR[f.idpStatus]}>{f.idpStatus}</Pill>
                  <div className="text-[11px] font-bold" style={{ color: GOLD }}>{f.certifications} certs</div>
                  <button onClick={() => handleOpenIDP(f.name)}
                    className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                    Open IDP
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </Section>
    </div>
  );
}
