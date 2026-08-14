// ── Shared promotion flow data ─────────────────────────────────────────────
// Single source of truth imported by all three portals.
// Module-scope array acts as an in-memory store during a session.

export type PromoStatus = "pending_hr" | "hr_review" | "approved" | "rejected";

export interface FullPromotion {
  id: string;
  empId: string; empName: string; empInitials: string;
  empEmail: string; empLocation: string;
  currentRole: string; currentLevel: string; currentCTC: number;
  proposedRole: string; proposedLevel: string; proposedCTC: number;
  hikePercent: number; effectiveDate: string;
  responsibilities: string[];
  justification: string;
  performanceScore: number; clientRating: number;
  raisedBy: string; raisedByRole: string; raisedOn: string;
  status: PromoStatus;
  hrReviewer?: string; hrComment?: string; hrDecidedOn?: string;
  employeeAccepted?: boolean;
}

const STORAGE_KEY = "rudlyn_promotions";
const STORAGE_VER = "v2";
const VER_KEY     = "rudlyn_promotions_ver";

// Seed data — used as fallback on first load or version bump.
const SEED: FullPromotion[] = [
  {
    id: "PR-2026-007",
    empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    empEmail: "arjun.patra@rudlyn.com", empLocation: "Mumbai",
    currentRole: "Sr. Marketing Manager", currentLevel: "L5", currentCTC: 1850000,
    proposedRole: "Associate Director — Marketing", proposedLevel: "L6", proposedCTC: 2650000,
    hikePercent: 43,
    effectiveDate: "2026-07-01",
    responsibilities: [
      "Own the end-to-end brand and performance marketing strategy for Horizon Foods across India and APAC",
      "Lead and mentor a team of 5 marketing professionals across creative, performance, and analytics",
      "Drive quarterly OKR planning and present results to the Horizon Foods executive leadership team",
      "Accountable for $3M+ annual paid media portfolio with a mandate to achieve ROAS ≥ 6.0x",
      "Represent Rudlyn in client strategic reviews, QBRs, and new-scope negotiations",
      "Establish the Horizon Foods center of excellence in MarTech, influencing platform adoption across other Rudlyn accounts",
    ],
    justification:
      "Arjun has consistently delivered at a level well above his current grade. He led the Horizon Foods Brand Refresh across 7 markets in 6 weeks, drove ROAS to 5.5x (vs 3.4x when he joined), manages 3 junior reportees informally, and has earned an Outstanding client rating for the past two consecutive quarters. He is the de facto Associate Director already — the title change recognises the reality of his contribution.",
    performanceScore: 92, clientRating: 4.8,
    raisedBy: "Sarah Mitchell", raisedByRole: "Client Manager · Horizon Foods, UK",
    raisedOn: "2026-05-08",
    status: "pending_hr",
    hrReviewer: "Neha Agarwal", hrComment: "", hrDecidedOn: "",
    employeeAccepted: false,
  },
  {
    id: "PR-2026-006",
    empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    empEmail: "priya.sharma@rudlyn.com", empLocation: "Bengaluru",
    currentRole: "Performance Marketing Lead", currentLevel: "L5", currentCTC: 2100000,
    proposedRole: "Head of Paid Media", proposedLevel: "L6", proposedCTC: 2950000,
    hikePercent: 40,
    effectiveDate: "2026-06-01",
    responsibilities: [
      "Define and own the paid media strategy across all Horizon Foods markets globally",
      "Lead a 3-person performance team and set the quarterly paid media OKRs",
      "Manage the $1.5M+ annual media budget with weekly performance steering",
      "Build the attribution and measurement framework for multi-touch paid channels",
      "Present paid media results and strategic shifts directly to Horizon Foods CMO",
    ],
    justification:
      "Priya scaled paid media from $743K to $1.49M while improving ROAS from 3.4x to 5.5x — a landmark result. She has taken on management responsibility for two junior team members and is already operating at Head-of level. Client has explicitly requested her elevation.",
    performanceScore: 95, clientRating: 4.9,
    raisedBy: "Sarah Mitchell", raisedByRole: "Client Manager · Horizon Foods, UK",
    raisedOn: "2026-05-02",
    status: "approved",
    hrReviewer: "Neha Agarwal",
    hrComment: "Fully supported. Priya's performance over the past 18 months has been exceptional. This promotion is overdue — approved with immediate effect from 1 Jun 2026. Increment letter to be issued by 28 May.",
    hrDecidedOn: "2026-05-10",
    employeeAccepted: true,
  },
  {
    id: "PR-2026-005",
    empId: "RUD-2024-0455", empName: "Neha Iyer", empInitials: "NI",
    empEmail: "neha.iyer@rudlyn.com", empLocation: "Mumbai",
    currentRole: "Social Media Manager", currentLevel: "L3", currentCTC: 1180000,
    proposedRole: "Sr. Social Media Manager", proposedLevel: "L4", proposedCTC: 1520000,
    hikePercent: 29,
    effectiveDate: "2026-05-15",
    responsibilities: [
      "Own Horizon Foods social media strategy across Instagram, LinkedIn, X, and YouTube",
      "Lead influencer partnerships and co-marketing campaigns for India",
      "Manage and mentor one junior social media executive",
      "Present monthly social performance and brand health metrics to the Horizon Foods marketing team",
    ],
    justification:
      "Neha drove 240% follower growth across Instagram & LinkedIn and led 4 viral campaigns including the #FreshWithHorizon challenge which reached 22M impressions organically.",
    performanceScore: 90, clientRating: 4.7,
    raisedBy: "Sarah Mitchell", raisedByRole: "Client Manager · Horizon Foods, UK",
    raisedOn: "2026-04-22",
    status: "approved",
    hrReviewer: "Neha Agarwal",
    hrComment: "Approved. Neha's growth in 23 months is remarkable. Well-deserved elevation. Letter to be issued.",
    hrDecidedOn: "2026-04-28",
    employeeAccepted: true,
  },
];

function load(): FullPromotion[] {
  try {
    const ver = localStorage.getItem(VER_KEY);
    if (ver !== STORAGE_VER) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VER_KEY, STORAGE_VER);
      return SEED.map(r => ({ ...r }));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as FullPromotion[];
  } catch { /* fallback */ }
  return SEED.map(r => ({ ...r }));
}

function save(data: FullPromotion[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* noop */ }
}

// Private module-scope store (localStorage-backed, version-guarded). Consumers
// must read via getPromos() so nothing can mutate state outside save()/emit().
let _store: FullPromotion[] = load();

export const PROMO_EVENT = "promotionStoreChange";
function emit() { window.dispatchEvent(new CustomEvent(PROMO_EVENT)); }

/** Returns a fresh snapshot (deep-copied) of all promotions. */
export function getPromos(): FullPromotion[] {
  return _store.map(p => ({ ...p }));
}

export function addPromo(p: FullPromotion) {
  _store = [p, ..._store];
  save(_store);
  emit();
}

export function updatePromoStatus(
  id: string, status: PromoStatus,
  hrComment?: string, hrDecidedOn?: string
) {
  _store = _store.map(p => p.id !== id ? p : {
    ...p,
    status,
    ...(hrComment   ? { hrComment }   : {}),
    ...(hrDecidedOn ? { hrDecidedOn } : {}),
  });
  save(_store);
  emit();
}

export function acceptPromo(id: string) {
  _store = _store.map(p => p.id !== id ? p : { ...p, employeeAccepted: true });
  save(_store);
  emit();
}
