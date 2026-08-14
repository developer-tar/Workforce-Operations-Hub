// ── Recruitment Store — requisitions + candidate pipeline ────────────────────
// localStorage-backed store (version-guarded). Powers the Admin Recruitment
// pipeline AND the Client Talent Requests page (single source of truth so an
// admin-created requisition for a client shows up on that client's page).
// Consumers read via getters and subscribe to RECRUIT_EVENT with cleanup.

export type Stage = "Sourcing" | "Rudlyn Screen" | "Client Interview" | "Offer" | "Joined";

// Client-facing pipeline stage (superset used by ClientTalentRequests UI).
export type TalentStage =
  | "intake" | "sourcing" | "screening" | "shortlist" | "interview" | "offer" | "onboarding";

export interface Requisition {
  id: string;
  client: string;
  role: string;
  level: string;
  stage: Stage;
  candidates: number;
  open: string;
  sla: string;
  recruiter: string;
  budget: string;
  status: "open" | "closed";
  // ── Client-facing fields (ClientTalentRequests view) ──
  team: string;
  raisedOn: string;
  targetStart: string;
  monthlyBudget: number;        // ₹ per month for the seat
  talentStage: TalentStage;
  candidatesSourced: number;
  shortlisted: number;
  finalists: number;
  daysOpen: number;
  slaDays: number;
  priority: "high" | "medium" | "low";
}

export interface Candidate {
  name: string;
  initials: string;
  client: string;
  role: string;
  stage: Stage;
  ctc: string;
  eta: string;
}

const STAGES: Stage[] = ["Sourcing", "Rudlyn Screen", "Client Interview", "Offer", "Joined"];

// ── Admin-seeded requisitions ────────────────────────────────────────────────
const REQ_SEED: Requisition[] = [
  {
    id: "REQ-2026-0118", client: "HDFC Bank", role: "Performance Marketer", level: "L4",
    stage: "Client Interview", candidates: 6, open: "12 days", sla: "21 days", recruiter: "Neha G.",
    budget: "₹26L", status: "open",
    team: "Performance", raisedOn: "2026-05-02", targetStart: "2026-06-15", monthlyBudget: 216667,
    talentStage: "interview", candidatesSourced: 96, shortlisted: 12, finalists: 3, daysOpen: 12, slaDays: 21, priority: "high",
  },
  {
    id: "REQ-2026-0124", client: "Tata 1mg", role: "Sr. Data Analyst", level: "L4",
    stage: "Offer", candidates: 1, open: "8 days", sla: "21 days", recruiter: "Neha G.",
    budget: "₹28L", status: "open",
    team: "Analytics & Insights", raisedOn: "2026-05-06", targetStart: "2026-06-10", monthlyBudget: 233333,
    talentStage: "offer", candidatesSourced: 78, shortlisted: 5, finalists: 1, daysOpen: 8, slaDays: 21, priority: "high",
  },
  {
    id: "REQ-2026-0131", client: "Maruti Suzuki", role: "MarTech Engineer", level: "L5",
    stage: "Rudlyn Screen", candidates: 4, open: "6 days", sla: "30 days", recruiter: "Aman P.",
    budget: "₹42L", status: "open",
    team: "MarTech & Automation", raisedOn: "2026-05-08", targetStart: "2026-07-01", monthlyBudget: 350000,
    talentStage: "screening", candidatesSourced: 58, shortlisted: 6, finalists: 0, daysOpen: 6, slaDays: 30, priority: "medium",
  },
  {
    id: "REQ-2026-0140", client: "Tanishq", role: "Brand Strategist", level: "L4",
    stage: "Sourcing", candidates: 0, open: "3 days", sla: "21 days", recruiter: "Neha G.",
    budget: "₹26L", status: "open",
    team: "Creative & Design", raisedOn: "2026-05-11", targetStart: "2026-07-01", monthlyBudget: 216667,
    talentStage: "sourcing", candidatesSourced: 0, shortlisted: 0, finalists: 0, daysOpen: 3, slaDays: 21, priority: "low",
  },
  {
    id: "REQ-2026-0142", client: "Zomato", role: "CRM Lead", level: "L4",
    stage: "Client Interview", candidates: 3, open: "10 days", sla: "21 days", recruiter: "Aman P.",
    budget: "₹30L", status: "open",
    team: "MarTech & Automation", raisedOn: "2026-05-04", targetStart: "2026-06-20", monthlyBudget: 250000,
    talentStage: "interview", candidatesSourced: 88, shortlisted: 9, finalists: 3, daysOpen: 10, slaDays: 21, priority: "high",
  },
  {
    id: "REQ-2026-0145", client: "Swiggy", role: "Lifecycle PM", level: "L5",
    stage: "Rudlyn Screen", candidates: 5, open: "5 days", sla: "30 days", recruiter: "Neha G.",
    budget: "₹38L", status: "open",
    team: "MarTech & Automation", raisedOn: "2026-05-09", targetStart: "2026-06-25", monthlyBudget: 316667,
    talentStage: "screening", candidatesSourced: 64, shortlisted: 7, finalists: 0, daysOpen: 5, slaDays: 30, priority: "medium",
  },
];

// ── Client-seeded requisitions (Horizon Foods — preserves ClientTalentRequests
//    rows so they survive alongside admin requisitions). ──
function talentStageToStage(t: TalentStage): Stage {
  switch (t) {
    case "intake": case "sourcing": return "Sourcing";
    case "screening":               return "Rudlyn Screen";
    case "shortlist": case "interview": return "Client Interview";
    case "offer":                   return "Offer";
    case "onboarding":              return "Joined";
  }
}

// ── Canonical mapping: admin Stage → client-facing TalentStage ────────────────
// Every admin stage maps to exactly one client stage so the two views can never
// drift. Advancing/updating an admin requisition atomically re-derives
// talentStage from this function (see stage mutations below).
function stageToTalentStage(s: Stage): TalentStage {
  switch (s) {
    case "Sourcing":         return "sourcing";
    case "Rudlyn Screen":    return "screening";
    case "Client Interview": return "interview";
    case "Offer":            return "offer";
    case "Joined":           return "onboarding";
  }
}

const HORIZON_SEED: Requisition[] = [
  { id: "TR-2026-018", role: "Sr. CRM Architect — Salesforce Marketing Cloud", level: "L5", team: "MarTech & Automation",
    raisedOn: "2026-04-22", targetStart: "2026-06-01", monthlyBudget: 240000,
    talentStage: "shortlist", candidatesSourced: 142, shortlisted: 8, finalists: 3,
    daysOpen: 21, slaDays: 21, recruiter: "Meera Joshi", priority: "high" },
  { id: "TR-2026-017", role: "Lifecycle Marketing Manager — Braze", level: "L4", team: "MarTech & Automation",
    raisedOn: "2026-05-02", targetStart: "2026-06-15", monthlyBudget: 180000,
    talentStage: "interview", candidatesSourced: 96, shortlisted: 12, finalists: 5,
    daysOpen: 11, slaDays: 21, recruiter: "Meera Joshi", priority: "high" },
  { id: "TR-2026-016", role: "MarTech Solutions Architect — Adobe Experience Platform", level: "L6", team: "MarTech & Automation",
    raisedOn: "2026-04-14", targetStart: "2026-07-01", monthlyBudget: 320000,
    talentStage: "screening", candidatesSourced: 58, shortlisted: 6, finalists: 0,
    daysOpen: 29, slaDays: 35, recruiter: "Vikrant Bhalla", priority: "medium" },
  { id: "TR-2026-015", role: "Sr. Performance Marketer — DV360 / TheTradeDesk", level: "L4", team: "Performance",
    raisedOn: "2026-05-08", targetStart: "2026-06-20", monthlyBudget: 175000,
    talentStage: "sourcing", candidatesSourced: 32, shortlisted: 0, finalists: 0,
    daysOpen: 5, slaDays: 21, recruiter: "Meera Joshi", priority: "medium" },
  { id: "TR-2026-014", role: "Marketing Analytics Engineer — BigQuery / dbt", level: "L4", team: "Analytics & Insights",
    raisedOn: "2026-03-30", targetStart: "2026-05-25", monthlyBudget: 195000,
    talentStage: "offer", candidatesSourced: 78, shortlisted: 5, finalists: 2,
    daysOpen: 44, slaDays: 28, recruiter: "Vikrant Bhalla", priority: "high" },
  { id: "TR-2026-013", role: "Sr. Content Strategist — B2C Lifestyle", level: "L4", team: "Creative & Design",
    raisedOn: "2026-05-10", targetStart: "2026-07-01", monthlyBudget: 165000,
    talentStage: "intake", candidatesSourced: 0, shortlisted: 0, finalists: 0,
    daysOpen: 3, slaDays: 21, recruiter: "Meera Joshi", priority: "low" },
].map((t): Requisition => ({
  id: t.id,
  client: "Horizon Foods",
  role: t.role,
  level: t.level,
  stage: talentStageToStage(t.talentStage as TalentStage),
  candidates: t.shortlisted,
  open: `${t.daysOpen} days`,
  sla: `${t.slaDays} days`,
  recruiter: t.recruiter,
  budget: `$${Math.round((t.monthlyBudget / 84) / 1000)}K/mo`,
  status: "open",
  team: t.team,
  raisedOn: t.raisedOn,
  targetStart: t.targetStart,
  monthlyBudget: t.monthlyBudget,
  talentStage: t.talentStage as TalentStage,
  candidatesSourced: t.candidatesSourced,
  shortlisted: t.shortlisted,
  finalists: t.finalists,
  daysOpen: t.daysOpen,
  slaDays: t.slaDays,
  priority: t.priority as "high" | "medium" | "low",
}));

const REQ_FULL_SEED: Requisition[] = [...REQ_SEED, ...HORIZON_SEED];

const CAND_SEED: Candidate[] = [
  { name: "Devika Krishnan",  initials: "DK", client: "HDFC Bank",     role: "Performance Marketer L4", stage: "Client Interview", ctc: "₹24L → ₹28L", eta: "May 16" },
  { name: "Aniket Mukherjee", initials: "AM", client: "Tata 1mg",      role: "Sr. Data Analyst L4",     stage: "Offer",            ctc: "₹26L → ₹30L", eta: "May 14" },
  { name: "Rohit Verma",      initials: "RV", client: "Maruti Suzuki", role: "MarTech Engineer L5",     stage: "Rudlyn Screen",    ctc: "₹40L → ₹46L", eta: "May 19" },
  { name: "Shreya Banerjee",  initials: "SB", client: "Zomato",        role: "CRM Lead L4",             stage: "Client Interview", ctc: "₹28L → ₹32L", eta: "May 17" },
  { name: "Manish Sharma",    initials: "MS", client: "Swiggy",        role: "Lifecycle PM L5",         stage: "Rudlyn Screen",    ctc: "₹36L → ₹40L", eta: "May 22" },
  { name: "Pooja Reddy",      initials: "PR", client: "HDFC Bank",     role: "Performance Marketer L4", stage: "Client Interview", ctc: "₹22L → ₹26L", eta: "May 16" },
];

// ── Persistence ──────────────────────────────────────────────────────────────
const STORAGE_KEY = "rudlyn_recruitment";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_recruitment_ver";
const CAND_KEY    = "rudlyn_recruitment_candidates";

interface Persisted {
  requisitions: Requisition[];
  candidates: Candidate[];
}

// Self-heal records whose client-facing talentStage drifted from the admin
// stage (e.g. persisted by an older bundle without atomic stage sync). A
// talentStage is kept only when it is consistent with the stored admin stage
// (several talentStages map to one admin stage, so exact equality is too
// strict); otherwise it is re-derived from the admin stage.
function normalizeStages(r: Requisition): Requisition {
  const consistent = talentStageToStage(r.talentStage) === r.stage;
  return consistent ? r : { ...r, talentStage: stageToTalentStage(r.stage) };
}

function load(): Persisted {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CAND_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return { requisitions: REQ_FULL_SEED.map(r => ({ ...r })), candidates: CAND_SEED.map(c => ({ ...c })) };
    }
    const rawR = localStorage.getItem(STORAGE_KEY);
    const rawC = localStorage.getItem(CAND_KEY);
    return {
      requisitions: (rawR ? (JSON.parse(rawR) as Requisition[]) : REQ_FULL_SEED.map(r => ({ ...r })))
        .map(normalizeStages),
      candidates: rawC ? (JSON.parse(rawC) as Candidate[]) : CAND_SEED.map(c => ({ ...c })),
    };
  } catch {
    return { requisitions: REQ_FULL_SEED.map(r => ({ ...r })), candidates: CAND_SEED.map(c => ({ ...c })) };
  }
}

function save(data: Persisted) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.requisitions));
    localStorage.setItem(CAND_KEY, JSON.stringify(data.candidates));
  } catch { /* noop */ }
}

let _store: Persisted = load();

export const RECRUIT_EVENT = "recruitmentStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(RECRUIT_EVENT)); }

// ── Requisition getters ──────────────────────────────────────────────────────
export function getRequisitions(): Requisition[] {
  return _store.requisitions.map(r => ({ ...r }));
}

export function getRequisitionsForClient(client: string): Requisition[] {
  return _store.requisitions.filter(r => r.client === client).map(r => ({ ...r }));
}

// ── Requisition mutations ────────────────────────────────────────────────────
export function addRequisition(req: Requisition): void {
  _store = { ..._store, requisitions: [req, ..._store.requisitions] };
  save(_store);
  emit();
}

export function updateRequisitionStage(id: string, stage: Stage): void {
  _store = {
    ..._store,
    // Atomically keep the client-facing talentStage in sync so client cards
    // reflect admin progression instead of staying stuck.
    requisitions: _store.requisitions.map(r =>
      r.id === id ? { ...r, stage, talentStage: stageToTalentStage(stage) } : r),
  };
  save(_store);
  emit();
}

export function updateRequisitionStatus(id: string, status: "open" | "closed"): void {
  _store = {
    ..._store,
    // When a requisition is closed, surface it to the client as completed.
    requisitions: _store.requisitions.map(r =>
      r.id === id
        ? { ...r, status, ...(status === "closed" ? { talentStage: "onboarding" as TalentStage } : {}) }
        : r),
  };
  save(_store);
  emit();
}

export function advanceRequisitionStage(id: string): void {
  _store = {
    ..._store,
    requisitions: _store.requisitions.map(r => {
      if (r.id !== id) return r;
      const idx = STAGES.indexOf(r.stage);
      const nextStage = STAGES[Math.min(idx + 1, STAGES.length - 1)];
      // Derive talentStage from the new admin stage so the client view tracks it.
      return { ...r, stage: nextStage, talentStage: stageToTalentStage(nextStage) };
    }),
  };
  save(_store);
  emit();
}

export function addCandidateToRequisition(id: string): void {
  _store = {
    ..._store,
    requisitions: _store.requisitions.map(r =>
      r.id === id ? { ...r, candidates: r.candidates + 1 } : r),
  };
  save(_store);
  emit();
}

export function removeRequisition(id: string): void {
  _store = {
    ..._store,
    requisitions: _store.requisitions.filter(r => r.id !== id),
  };
  save(_store);
  emit();
}

// ── Candidate getters ────────────────────────────────────────────────────────
export function getCandidates(): Candidate[] {
  return _store.candidates.map(c => ({ ...c }));
}

// ── Candidate mutations ──────────────────────────────────────────────────────
export function moveCandidateStage(name: string): void {
  _store = {
    ..._store,
    candidates: _store.candidates.map(c => {
      if (c.name !== name) return c;
      const idx = STAGES.indexOf(c.stage);
      return idx < STAGES.length - 1 ? { ...c, stage: STAGES[idx + 1] } : c;
    }),
  };
  save(_store);
  emit();
}

export function removeCandidate(name: string): void {
  _store = {
    ..._store,
    candidates: _store.candidates.filter(c => c.name !== name),
  };
  save(_store);
  emit();
}

export const RECRUIT_STAGES = STAGES;
