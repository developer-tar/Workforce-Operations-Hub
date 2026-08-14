// ── Client portal mock data (premium MNC-grade richness) ────────────────────
// Used by the Client portal pages. All client-facing currency displayed in USD.

export const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const fmtCr  = (n: number) => `₹${(n / 1e7).toFixed(2)} Cr`;
export const fmtLk  = (n: number) => `₹${(n / 1e5).toFixed(2)} L`;

// USD display helpers — all client-facing monetary values show in USD
export const USD_RATE = 84;    // 1 USD = ₹84 INR
export const fmtUSD  = (n: number) => `$${Math.round(n / USD_RATE).toLocaleString("en-US")}`;
export const fmtUSDK = (n: number) => `$${((n / USD_RATE) / 1_000).toFixed(1)}K`;
export const fmtUSDM = (n: number) => `$${((n / USD_RATE) / 1_000_000).toFixed(2)}M`;

// ── Fixed-fee-per-FTE rate card (monthly billed rate per FTE, INR) ──────────
// Invoicing is a pure function of engaged FTEs × their level rate.
// Logged/timesheet hours have NO effect on the amount billed.
export const BILL_RATES: Record<"L3" | "L4" | "L5" | "L6", number> = {
  L3: 150000,
  L4: 250000,
  L5: 370000,
  L6: 580000,
};

export interface OnboardedEmployee {
  id: string;
  name: string;
  initials: string;
  role: string;
  team: string;
  level: string;
  onboarded: string;          // ISO date
  startDate: string;          // ISO date the FTE joined the client engagement
  ctcAnnual: number;          // ₹ per year (our cost / CTC)
  monthlyBill: number;        // ₹ per month billed to client = BILL_RATES[level]
  utilization: number;        // 0-100%
  performance: number;        // 0-100
  status: "active" | "on-leave" | "notice";
  payStatus: "paid" | "processing" | "scheduled";
  rating: number;             // 0-5
  promotionEligible: boolean;
  email: string;
  location: string;
  tenureMonths: number;
  certs: string[];            // platform certifications (SFMC, Adobe, etc.)
  eorStatus: "compliant" | "renewal-due" | "action-needed";
}

export const ONBOARDED: OnboardedEmployee[] = [
  { id: "RUD-2024-0847", name: "Arjun Patra", initials: "AP", role: "Sr. Marketing Manager", team: "Brand & Performance", level: "L5",
    onboarded: "2025-06-01", startDate: "2025-06-01", ctcAnnual: 3850000, monthlyBill: BILL_RATES.L5, utilization: 96, performance: 92,
    status: "active", payStatus: "processing", rating: 4.8, promotionEligible: true,
    email: "arjun.patra@rudlyn.com", location: "Mumbai", tenureMonths: 25,
    certs: ["Google Ads · Search", "Meta Blueprint", "GA4 Certified"], eorStatus: "compliant" },
  { id: "RUD-2023-0512", name: "Priya Sharma", initials: "PS", role: "Performance Marketing Lead", team: "Performance", level: "L4",
    onboarded: "2025-06-01", startDate: "2025-06-01", ctcAnnual: 2400000, monthlyBill: BILL_RATES.L4, utilization: 100, performance: 95,
    status: "active", payStatus: "paid", rating: 4.9, promotionEligible: true,
    email: "priya.sharma@rudlyn.com", location: "Bengaluru", tenureMonths: 33,
    certs: ["Google Ads · All", "Meta Blueprint", "DV360", "TheTradeDesk Edge"], eorStatus: "compliant" },
  { id: "RUD-2024-1102", name: "Karan Mehta", initials: "KM", role: "Sr. UI/UX Designer", team: "Creative & Design", level: "L4",
    onboarded: "2025-06-01", startDate: "2025-06-01", ctcAnnual: 2400000, monthlyBill: BILL_RATES.L4, utilization: 88, performance: 87,
    status: "active", payStatus: "paid", rating: 4.6, promotionEligible: false,
    email: "karan.mehta@rudlyn.com", location: "Pune", tenureMonths: 20,
    certs: ["Figma Advanced", "Adobe XD", "Webflow Expert"], eorStatus: "compliant" },
  { id: "RUD-2025-0233", name: "Sneha Reddy", initials: "SR", role: "Sr. Data Analyst", team: "Analytics & Insights", level: "L4",
    onboarded: "2025-06-01", startDate: "2025-06-01", ctcAnnual: 2400000, monthlyBill: BILL_RATES.L4, utilization: 92, performance: 89,
    status: "active", payStatus: "scheduled", rating: 4.5, promotionEligible: false,
    email: "sneha.reddy@rudlyn.com", location: "Hyderabad", tenureMonths: 15,
    certs: ["GA4 Certified", "Mixpanel Pro", "Looker Studio", "BigQuery Associate"], eorStatus: "compliant" },
  { id: "RUD-2023-0891", name: "Vikram Singhania", initials: "VS", role: "Sr. Copywriter", team: "Creative & Design", level: "L4",
    onboarded: "2025-08-01", startDate: "2025-08-01", ctcAnnual: 2400000, monthlyBill: BILL_RATES.L4, utilization: 84, performance: 84,
    status: "on-leave", payStatus: "paid", rating: 4.3, promotionEligible: false,
    email: "vikram.singhania@rudlyn.com", location: "Delhi NCR", tenureMonths: 30,
    certs: ["HubSpot Content", "SEMrush SEO Toolkit"], eorStatus: "renewal-due" },
  { id: "RUD-2024-0455", name: "Neha Iyer", initials: "NI", role: "Social Media Manager", team: "Brand & Performance", level: "L3",
    onboarded: "2025-11-01", startDate: "2025-11-01", ctcAnnual: 1400000, monthlyBill: BILL_RATES.L3, utilization: 95, performance: 90,
    status: "active", payStatus: "paid", rating: 4.7, promotionEligible: true,
    email: "neha.iyer@rudlyn.com", location: "Mumbai", tenureMonths: 23,
    certs: ["Meta Blueprint", "LinkedIn Marketing", "Sprout Social"], eorStatus: "compliant" },
  { id: "RUD-2025-0418", name: "Rohan Khanna", initials: "RK", role: "MarTech Engineer", team: "MarTech & Automation", level: "L4",
    onboarded: "2026-01-01", startDate: "2026-01-01", ctcAnnual: 2400000, monthlyBill: BILL_RATES.L4, utilization: 91, performance: 88,
    status: "active", payStatus: "scheduled", rating: 4.5, promotionEligible: false,
    email: "rohan.khanna@rudlyn.com", location: "Bengaluru", tenureMonths: 13,
    certs: ["Adobe Marketo Architect", "Salesforce SFMC", "Segment CDP", "Braze Expert"], eorStatus: "compliant" },
  { id: "RUD-2023-0277", name: "Ananya Nair", initials: "AN", role: "Sr. Brand Strategist", team: "Brand Strategy", level: "L5",
    onboarded: "2026-04-01", startDate: "2026-04-01", ctcAnnual: 3500000, monthlyBill: BILL_RATES.L5, utilization: 89, performance: 94,
    status: "active", payStatus: "paid", rating: 4.9, promotionEligible: true,
    email: "ananya.nair@rudlyn.com", location: "Mumbai", tenureMonths: 36,
    certs: ["IPA Foundation", "WARC Strategy", "Kantar BrandZ"], eorStatus: "compliant" },
];

// Fixed monthly bill = Σ level rates across the engaged roster (independent of hours).
export const MONTHLY_BILL_TOTAL = ONBOARDED.reduce((s, e) => s + e.monthlyBill, 0);

// ── Billing-period helpers (fixed-fee-per-FTE) ──────────────────────────────
// A billing month is represented by its first-of-month ISO date (e.g. "2026-04-01").
// An FTE is billable in that month if its engagement startDate is on/before it.
export type BillLevel = "L3" | "L4" | "L5" | "L6";

// Return the Horizon roster active (engaged) in a given billing month.
export function horizonRosterForMonth(monthISO: string): OnboardedEmployee[] {
  const cutoff = new Date(monthISO).getTime();
  return ONBOARDED.filter(e => new Date(e.startDate).getTime() <= cutoff);
}

// Plausible level-count mixes for non-Horizon clients (dedicated rosters).
export const CLIENT_LEVEL_MIXES: Record<string, Partial<Record<BillLevel, number>>> = {
  "Zomato":        { L3: 2, L4: 3, L5: 1 },
  "Maruti Suzuki": { L4: 2, L5: 2, L6: 1 },
  "Tanishq":       { L3: 1, L4: 2, L5: 1 },
};

export interface BillLine {
  label: string;
  level: BillLevel;
  qty: number;
  rate: number;   // ₹/FTE/month
  amount: number; // qty × rate
}

// Build itemised fixed-fee lines for any client + billing month.
// Horizon uses the real ONBOARDED roster filtered by startDate; others use presets.
export function buildBillLines(client: string, monthISO: string): BillLine[] {
  if (client === "Horizon Foods") {
    return horizonRosterForMonth(monthISO).map(e => ({
      label: `${e.name} — ${e.level} · Dedicated FTE (fixed monthly rate)`,
      level: e.level as BillLevel,
      qty: 1,
      rate: BILL_RATES[e.level as BillLevel],
      amount: BILL_RATES[e.level as BillLevel],
    }));
  }
  const mix = CLIENT_LEVEL_MIXES[client] ?? {};
  return (["L3", "L4", "L5", "L6"] as BillLevel[])
    .filter(l => (mix[l] ?? 0) > 0)
    .map(l => {
      const qty = mix[l]!;
      const rate = BILL_RATES[l];
      return { label: `${l} · Dedicated FTE (fixed monthly rate)`, level: l, qty, rate, amount: qty * rate };
    });
}

// Map a display period label (e.g. "Apr 2026") to its first-of-month ISO date.
const MONTH_ABBR: Record<string, string> = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};
export function periodToISO(period: string): string {
  const [mon, yr] = period.split(" ");
  return `${yr}-${MONTH_ABBR[mon] ?? "01"}-01`;
}

export const TEAMS = [
  { name: "Brand & Performance",   count: 2, lead: "Arjun Patra",     color: "#0a579f" },
  { name: "Performance",           count: 1, lead: "Priya Sharma",    color: "#10b981" },
  { name: "Creative & Design",     count: 2, lead: "Karan Mehta",     color: "#e11d74" },
  { name: "Analytics & Insights",  count: 1, lead: "Sneha Reddy",     color: "#7c3aed" },
  { name: "MarTech & Automation",  count: 1, lead: "Rohan Khanna",    color: "#22d3ee" },
  { name: "Brand Strategy",        count: 1, lead: "Ananya Nair",     color: "#f4b740" },
];

// ── Approval requests (timesheet, leave, finance, expense) ─────────────────
export type ApprovalKind = "timesheet" | "leave" | "expense" | "wfh" | "training";
export interface ApprovalRequest {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  kind: ApprovalKind;
  title: string;
  detail: string;
  amount?: number;
  days?: number;
  raisedOn: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "approved" | "rejected";
}

export const APPROVALS: ApprovalRequest[] = [
  { id: "AP-2026-0142", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    kind: "timesheet", title: "Week 19 timesheet · 47.5 hrs", detail: "Sprint 19 brand campaign — 12 hrs deep work, 8 hrs strategy, 27.5 hrs delivery",
    raisedOn: "2026-05-12", priority: "high", status: "pending" },
  { id: "AP-2026-0141", empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    kind: "expense", title: "Google Ads media spend top-up", detail: "Q2 performance campaign · paid media replenishment · GST invoice attached",
    amount: 285000, raisedOn: "2026-05-12", priority: "high", status: "pending" },
  { id: "AP-2026-0140", empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    kind: "leave", title: "Casual leave — 2 days", detail: "May 18–19 · prior approval from team lead · sprint handover complete",
    days: 2, raisedOn: "2026-05-11", priority: "medium", status: "pending" },
  { id: "AP-2026-0139", empId: "RUD-2025-0233", empName: "Sneha Reddy", empInitials: "SR",
    kind: "expense", title: "Mixpanel annual licence renewal", detail: "Analytics tooling renewal for FY27 · pre-approved in MSA Schedule B",
    amount: 162000, raisedOn: "2026-05-11", priority: "medium", status: "pending" },
  { id: "AP-2026-0138", empId: "RUD-2024-0455", empName: "Neha Iyer", empInitials: "NI",
    kind: "wfh", title: "Work-from-home — 5 days", detail: "May 15–19 · medical reason · doctor's note attached · deliverables on track",
    days: 5, raisedOn: "2026-05-10", priority: "low", status: "pending" },
  { id: "AP-2026-0137", empId: "RUD-2025-0418", empName: "Rohan Khanna", empInitials: "RK",
    kind: "training", title: "Adobe Marketo Engage certification", detail: "Advanced Marketo Architect cert · $815 · 3-day live programme · billable to L&D",
    amount: 68460, raisedOn: "2026-05-09", priority: "medium", status: "pending" },
  { id: "AP-2026-0135", empId: "RUD-2023-0277", empName: "Ananya Nair", empInitials: "AN",
    kind: "timesheet", title: "Week 18 timesheet · 45 hrs", detail: "Brand strategy refresh · 18 hrs workshops, 12 hrs deck build, 15 hrs stakeholder reviews",
    raisedOn: "2026-05-08", priority: "low", status: "approved" },
  { id: "AP-2026-0134", empId: "RUD-2023-0891", empName: "Vikram Singhania", empInitials: "VS",
    kind: "leave", title: "Earned leave — 4 days", detail: "May 5–8 · planned · backup writer assigned",
    days: 4, raisedOn: "2026-05-04", priority: "low", status: "approved" },
];

// ── Subscription, billing, invoices ────────────────────────────────────────
export const SUBSCRIPTION = {
  plan: "Rudlyn Enterprise — Workforce OS",
  tier: "Platinum",
  startDate: "2024-04-01",
  renewalDate: "2028-04-01",
  monthlyRetainer: MONTHLY_BILL_TOTAL,  // = Σ(BILL_RATES[level]) across roster = ₹21.4L (8 FTEs)
  fteCount: ONBOARDED.length,
  msaValue: 34800000,        // 24-month MSA value
  billingBasis: "Fixed monthly rate per engaged FTE — independent of hours logged",
  paymentTerms: "Net 30 · Wire Transfer",
  gstNumber: "27AABCR1234X1ZK",
  panNumber: "AABCR1234X",
  csm: { name: "Ishaan Verma", role: "Sr. Customer Success Manager", email: "ishaan.verma@rudlyn.com", phone: "+91 98200 41872" },
};

export interface Invoice {
  number: string;
  period: string;
  issued: string;
  due: string;
  amount: number;
  gst: number;
  total: number;
  status: "paid" | "due" | "overdue" | "scheduled";
  paidOn?: string;
  utr?: string;
  lineItems: { label: string; qty: number; rate: number; amount: number }[];
}

// Build per-employee "Dedicated FTE (fixed monthly rate)" line items for a roster.
function fteLineItems(members: { name: string; level: string }[]): Invoice["lineItems"] {
  return members.map(m => {
    const rate = BILL_RATES[m.level as keyof typeof BILL_RATES];
    return {
      label: `${m.name} — ${m.level} · Dedicated FTE (fixed monthly rate)`,
      qty: 1,
      rate,
      amount: rate,
    };
  });
}

// Rosters active in each billed month (fixed-fee per FTE; hours have no effect).
const ROSTER_6 = [
  { name: "Arjun Patra", level: "L5" }, { name: "Priya Sharma", level: "L4" },
  { name: "Karan Mehta", level: "L4" }, { name: "Sneha Reddy", level: "L4" },
  { name: "Vikram Singhania", level: "L4" }, { name: "Neha Iyer", level: "L3" },
]; // Dec 2025 — 6 FTEs — ₹15.2L
const ROSTER_7 = [...ROSTER_6, { name: "Rohan Khanna", level: "L4" }]; // Jan–Mar — 7 FTEs — ₹17.7L
const ROSTER_8 = [...ROSTER_7, { name: "Ananya Nair", level: "L5" }];  // Apr–May — 8 FTEs — ₹21.4L

function makeInvoice(
  base: Omit<Invoice, "amount" | "gst" | "total" | "lineItems">,
  roster: { name: string; level: string }[],
): Invoice {
  const lineItems = fteLineItems(roster);
  const amount = lineItems.reduce((s, li) => s + li.amount, 0);
  const gst = Math.round(amount * 0.18);
  return { ...base, amount, gst, total: amount + gst, lineItems };
}

export const INVOICES: Invoice[] = [
  makeInvoice({ number: "RDL-INV-2026-0512", period: "May 2026", issued: "2026-05-01", due: "2026-05-31", status: "due" }, ROSTER_8),
  makeInvoice({ number: "RDL-INV-2026-0411", period: "Apr 2026", issued: "2026-04-01", due: "2026-04-30", status: "paid", paidOn: "2026-04-22", utr: "AXISN426091872341" }, ROSTER_8),
  makeInvoice({ number: "RDL-INV-2026-0310", period: "Mar 2026", issued: "2026-03-01", due: "2026-03-31", status: "paid", paidOn: "2026-03-18", utr: "HDFCN032618845210" }, ROSTER_7),
  makeInvoice({ number: "RDL-INV-2026-0209", period: "Feb 2026", issued: "2026-02-01", due: "2026-02-28", status: "paid", paidOn: "2026-02-19", utr: "ICICN022019776541" }, ROSTER_7),
  makeInvoice({ number: "RDL-INV-2026-0108", period: "Jan 2026", issued: "2026-01-01", due: "2026-01-31", status: "paid", paidOn: "2026-01-24", utr: "SBINN012427198734" }, ROSTER_7),
  makeInvoice({ number: "RDL-INV-2025-1207", period: "Dec 2025", issued: "2025-12-01", due: "2025-12-31", status: "paid", paidOn: "2025-12-22", utr: "AXISN122210982376" }, ROSTER_6),
];

// ── Contracts / SOWs ────────────────────────────────────────────────────────
export interface Contract {
  number: string;
  type: "MSA" | "SOW" | "NDA" | "DPA";
  title: string;
  signedOn: string;
  validTill: string;
  value: number;
  status: "active" | "renewing" | "expired";
  signedBy: string;
  // Agreed fixed monthly billed rate per FTE by level (₹/month). Present on MSA/SOWs.
  rateCard?: { L3: number; L4: number; L5: number; L6: number };
}

export const CONTRACTS: Contract[] = [
  { number: "RDL-MSA-2024-001", type: "MSA", title: "Master Services Agreement — 24 months (renewed Apr 2026)",
    signedOn: "2026-04-01", validTill: "2028-04-01", value: 34800000, status: "active",
    signedBy: "Arvind Bhatia, CEO · Rudlyn", rateCard: BILL_RATES },
  { number: "RDL-SOW-2026-014", type: "SOW", title: "SOW #14 — Q2 FY27 Brand Refresh & Performance",
    signedOn: "2026-04-15", validTill: "2026-09-30", value: 8700000, status: "active",
    signedBy: "Ishaan Verma, CSM · Rudlyn", rateCard: BILL_RATES },
  { number: "RDL-SOW-2026-013", type: "SOW", title: "SOW #13 — MarTech Stack Implementation (Adobe)",
    signedOn: "2026-01-10", validTill: "2026-06-30", value: 4200000, status: "active",
    signedBy: "Ishaan Verma, CSM · Rudlyn", rateCard: BILL_RATES },
  { number: "RDL-DPA-2024-001", type: "DPA", title: "Data Processing Agreement — DPDP Act compliant (renewed Apr 2026)",
    signedOn: "2026-04-01", validTill: "2028-04-01", value: 0, status: "active",
    signedBy: "Arvind Bhatia, CEO · Rudlyn" },
  { number: "RDL-NDA-2024-001", type: "NDA", title: "Mutual Non-Disclosure Agreement",
    signedOn: "2024-03-25", validTill: "2029-03-25", value: 0, status: "active",
    signedBy: "Arvind Bhatia, CEO · Rudlyn" },
];

// ── Services taken ──────────────────────────────────────────────────────────
// Workforce Operations: the full Rudlyn infrastructure layer for your offshore team.
export type ServicePillar = "Workforce Operations";

export interface ClientService {
  name: string;
  pillar: ServicePillar;
  category: string;
  since: string;
  spend: number;            // lifetime spend on this stream (₹)
  sla: string;
  status: "active" | "paused";
  lead: string;
  description: string;
}

export const SERVICES: ClientService[] = [
  // — Workforce Operations (the Rudlyn "infrastructure" layer) —
  { name: "Dedicated Offshore Workforce",
    pillar: "Workforce Operations", category: "Embedded Team",
    since: "2024-04", spend: 0, sla: "Embedded team · senior professionals", status: "active",
    lead: "Ishaan Verma · CSM",
    description: "Full-time senior professionals embedded into your organisation — not contractors, not shared resources. Your dedicated India-based team, fully managed by Rudlyn." },
  { name: "Global Employer Partnership",
    pillar: "Workforce Operations", category: "Compliance",
    since: "2024-04", spend: 0, sla: "Compliance handled end-to-end", status: "active",
    lead: "Rudlyn People Ops",
    description: "Rudlyn is your Global Employer of Record in India — payroll, PF, ESI, gratuity, TDS, global labour-law compliance, all fully managed. Your offshore team runs from day one — no entity needed." },
  { name: "Talent Sourcing & Recruitment",
    pillar: "Workforce Operations", category: "Sourcing",
    since: "2024-04", spend: 0, sla: "21-day median fill", status: "active",
    lead: "Rudlyn Talent Network",
    description: "Hand-picked senior talent — sourced with care, vetted rigorously, brought into your organisation to grow and stay for the long run." },
  { name: "Continuous Talent Development",
    pillar: "Workforce Operations", category: "L&D",
    since: "2024-04", spend: 0, sla: "40 L&D hrs / FTE / quarter", status: "active",
    lead: "Rudlyn L&D Council",
    description: "Ongoing upskilling, certifications and career development — funded by Rudlyn, structured to match your team's domain and growth roadmap." },
  { name: "Operational Governance",
    pillar: "Workforce Operations", category: "Governance",
    since: "2024-04", spend: 0, sla: "Monthly QBR + live OS", status: "active",
    lead: "Ishaan Verma · CSM",
    description: "Performance management, SLA tracking, approvals, escalations — run through Rudlyn Nexus with a dedicated Customer Success Manager." },

];

// ── Workforce performance trend (monthly) ────────────────────────────────────
export const MONTHLY_KPIS = [
  { month: "Jun 2025", headcount: 4, avgPerformance: 78, trainingHrs: 48,  sla: 94, retention: 100 },
  { month: "Jul 2025", headcount: 4, avgPerformance: 81, trainingHrs: 56,  sla: 96, retention: 100 },
  { month: "Aug 2025", headcount: 5, avgPerformance: 83, trainingHrs: 32,  sla: 95, retention: 100 },
  { month: "Sep 2025", headcount: 5, avgPerformance: 85, trainingHrs: 72,  sla: 97, retention: 100 },
  { month: "Oct 2025", headcount: 5, avgPerformance: 88, trainingHrs: 40,  sla: 96, retention: 100 },
  { month: "Nov 2025", headcount: 6, avgPerformance: 89, trainingHrs: 88,  sla: 98, retention: 100 },
  { month: "Dec 2025", headcount: 6, avgPerformance: 91, trainingHrs: 24,  sla: 95, retention: 100 },
  { month: "Jan 2026", headcount: 7, avgPerformance: 90, trainingHrs: 64,  sla: 97, retention: 100 },
  { month: "Feb 2026", headcount: 7, avgPerformance: 92, trainingHrs: 56,  sla: 98, retention: 100 },
  { month: "Mar 2026", headcount: 7, avgPerformance: 93, trainingHrs: 80,  sla: 99, retention: 100 },
  { month: "Apr 2026", headcount: 8, avgPerformance: 94, trainingHrs: 96,  sla: 98, retention: 100 },
  { month: "May 2026", headcount: 8, avgPerformance: 96, trainingHrs: 48,  sla: 97, retention: 100 },
];

// ── Promotion requests (raised by client) ───────────────────────────────────
export interface PromotionRequest {
  id: string;
  empId: string;
  empName: string;
  fromLevel: string;
  toLevel: string;
  fromCtc: number;
  toCtc: number;
  reason: string;
  raisedOn: string;
  status: "pending" | "approved" | "in-review";
  reviewer: string;
}

export const PROMOTIONS: PromotionRequest[] = [
  { id: "PR-2026-007", empId: "RUD-2024-0847", empName: "Arjun Patra",
    fromLevel: "L5 · Sr. Marketing Manager", toLevel: "L6 · Associate Director — Marketing",
    fromCtc: 1850000, toCtc: 2650000,
    reason: "Consistent 90+ performance, led Brand Refresh delivering ROAS 5.5x, manages 3 reportees",
    raisedOn: "2026-05-08", status: "in-review", reviewer: "Rudlyn Talent Council" },
  { id: "PR-2026-006", empId: "RUD-2023-0512", empName: "Priya Sharma",
    fromLevel: "L5 · Performance Marketing Lead", toLevel: "L6 · Head of Paid Media",
    fromCtc: 2100000, toCtc: 2950000,
    reason: "Scaled paid media spend $743K → $1.49M while improving ROAS 3.4x → 5.5x",
    raisedOn: "2026-05-02", status: "approved", reviewer: "Rudlyn Talent Council" },
  { id: "PR-2026-005", empId: "RUD-2024-0455", empName: "Neha Iyer",
    fromLevel: "L3 · Social Media Manager", toLevel: "L4 · Sr. Social Media Manager",
    fromCtc: 1180000, toCtc: 1520000,
    reason: "Drove 240% follower growth across Instagram & LinkedIn, led 4 viral campaigns",
    raisedOn: "2026-04-22", status: "approved", reviewer: "Rudlyn Talent Council" },
];

// ── Notifications ──────────────────────────────────────────────────────────
export const CLIENT_NOTIFICATIONS = [
  { id: "n1", type: "approval", title: "6 pending approvals need your review", time: "2h ago", unread: true,
    detail: "Timesheets, expenses, leave requests from your Rudlyn team" },
  { id: "n2", type: "invoice", title: "Invoice RDL-INV-2026-0512 issued", time: "12h ago", unread: true,
    detail: "$24,519 · Due 31 May 2026 · Wire transfer to Rudlyn Technology" },
  { id: "n3", type: "promotion", title: "Promotion request approved · Priya Sharma", time: "Yesterday", unread: true,
    detail: "Promoted to L6 · Head of Paid Media · effective 1 Jun 2026" },
  { id: "n4", type: "report", title: "April 2026 performance report ready", time: "2 days ago", unread: false,
    detail: "ROAS 5.3x · 2,895 leads · 94% performance index" },
  { id: "n5", type: "contract", title: "MSA renewed for a further 24 months", time: "5 days ago", unread: false,
    detail: "Your MSA was renewed effective 1 Apr 2026 · next renewal 1 Apr 2028" },
];

// ── Engagement phase (Rudlyn's six-phase model from rudlyn.com/our-model) ──
export type PhaseStatus = "complete" | "active" | "upcoming";
export interface EngagementPhase {
  step: number;
  name: string;
  description: string;
  status: PhaseStatus;
  progress: number;        // 0-100
  startedOn?: string;
  completedOn?: string;
  owner: string;
}

export const ENGAGEMENT_PHASES: EngagementPhase[] = [
  { step: 1, name: "Talent Sourcing",
    description: "Identify elite MarTech professionals through Rudlyn's proprietary talent network and platform-specific candidate pools.",
    status: "complete", progress: 100, startedOn: "2024-02-10", completedOn: "2024-03-22",
    owner: "Rudlyn Talent Network" },
  { step: 2, name: "Onboarding",
    description: "Background verification, employment paperwork, global team onboarding, equipment provisioning, and first-day orientation.",
    status: "complete", progress: 100, startedOn: "2024-03-22", completedOn: "2024-04-12",
    owner: "Rudlyn People Ops" },
  { step: 3, name: "Integration",
    description: "Embed the Rudlyn team into your tools, processes, rituals and culture so they operate as direct hires.",
    status: "complete", progress: 100, startedOn: "2024-04-12", completedOn: "2024-06-30",
    owner: "Ishaan Verma · CSM" },
  { step: 4, name: "Operations",
    description: "Day-to-day delivery — sprints, timesheets, approvals, payroll, SLA tracking, all run through Rudlyn Nexus.",
    status: "active", progress: 88, startedOn: "2024-07-01",
    owner: "Ishaan Verma · CSM" },
  { step: 5, name: "Continuous Development",
    description: "Ongoing upskilling on the latest MarTech platforms, AI integrations, and certifications.",
    status: "active", progress: 72, startedOn: "2024-07-01",
    owner: "Rudlyn L&D Council" },
  { step: 6, name: "Performance & Growth",
    description: "Quarterly business reviews, performance management, promotions, and engagement scaling.",
    status: "active", progress: 64, startedOn: "2024-10-01",
    owner: "Ishaan Verma · CSM" },
];

// ── Talent sourcing pipeline (open requisitions raised by client) ──────────
export type TalentStage = "intake" | "sourcing" | "screening" | "shortlist" | "interview" | "offer" | "onboarding";
export interface TalentRequest {
  id: string;
  role: string;
  level: string;
  team: string;
  raisedOn: string;
  targetStart: string;
  monthlyBudget: number;       // ₹ per month for the seat
  stage: TalentStage;
  candidatesSourced: number;
  shortlisted: number;
  finalists: number;
  daysOpen: number;
  slaDays: number;
  recruiter: string;
  priority: "high" | "medium" | "low";
}

export const TALENT_REQUESTS: TalentRequest[] = [
  { id: "TR-2026-018", role: "Sr. CRM Architect — Salesforce Marketing Cloud", level: "L5", team: "MarTech & Automation",
    raisedOn: "2026-04-22", targetStart: "2026-06-01", monthlyBudget: 240000,
    stage: "shortlist", candidatesSourced: 142, shortlisted: 8, finalists: 3,
    daysOpen: 21, slaDays: 21, recruiter: "Meera Joshi", priority: "high" },
  { id: "TR-2026-017", role: "Lifecycle Marketing Manager — Braze", level: "L4", team: "MarTech & Automation",
    raisedOn: "2026-05-02", targetStart: "2026-06-15", monthlyBudget: 180000,
    stage: "interview", candidatesSourced: 96, shortlisted: 12, finalists: 5,
    daysOpen: 11, slaDays: 21, recruiter: "Meera Joshi", priority: "high" },
  { id: "TR-2026-016", role: "MarTech Solutions Architect — Adobe Experience Platform", level: "L6", team: "MarTech & Automation",
    raisedOn: "2026-04-14", targetStart: "2026-07-01", monthlyBudget: 320000,
    stage: "screening", candidatesSourced: 58, shortlisted: 6, finalists: 0,
    daysOpen: 29, slaDays: 35, recruiter: "Vikrant Bhalla", priority: "medium" },
  { id: "TR-2026-015", role: "Sr. Performance Marketer — DV360 / TheTradeDesk", level: "L4", team: "Performance",
    raisedOn: "2026-05-08", targetStart: "2026-06-20", monthlyBudget: 175000,
    stage: "sourcing", candidatesSourced: 32, shortlisted: 0, finalists: 0,
    daysOpen: 5, slaDays: 21, recruiter: "Meera Joshi", priority: "medium" },
  { id: "TR-2026-014", role: "Marketing Analytics Engineer — BigQuery / dbt", level: "L4", team: "Analytics & Insights",
    raisedOn: "2026-03-30", targetStart: "2026-05-25", monthlyBudget: 195000,
    stage: "offer", candidatesSourced: 78, shortlisted: 5, finalists: 2,
    daysOpen: 44, slaDays: 28, recruiter: "Vikrant Bhalla", priority: "high" },
  { id: "TR-2026-013", role: "Sr. Content Strategist — B2C Lifestyle", level: "L4", team: "Creative & Design",
    raisedOn: "2026-05-10", targetStart: "2026-07-01", monthlyBudget: 165000,
    stage: "intake", candidatesSourced: 0, shortlisted: 0, finalists: 0,
    daysOpen: 3, slaDays: 21, recruiter: "Meera Joshi", priority: "low" },
];

// ── Continuous Talent Development (upskilling per FTE) ─────────────────────
export type DevStatus = "in-progress" | "scheduled" | "completed";
export interface DevelopmentProgram {
  id: string;
  empId: string;
  empName: string;
  empInitials: string;
  program: string;
  vendor: string;
  category: "Platform Cert" | "AI/ML" | "Leadership" | "Domain";
  hours: number;
  cost: number;             // ₹ borne by Rudlyn / billed to L&D pool
  startedOn: string;
  expectedCompletion: string;
  progress: number;         // 0-100
  status: DevStatus;
}

export const DEVELOPMENT_PROGRAMS: DevelopmentProgram[] = [
  { id: "DEV-2026-021", empId: "RUD-2025-0418", empName: "Rohan Khanna", empInitials: "RK",
    program: "Adobe Marketo Engage Architect", vendor: "Adobe", category: "Platform Cert",
    hours: 24, cost: 68000, startedOn: "2026-04-20", expectedCompletion: "2026-06-15",
    progress: 65, status: "in-progress" },
  { id: "DEV-2026-020", empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
    program: "AI for Marketing Leaders", vendor: "Kellogg Executive", category: "AI/ML",
    hours: 32, cost: 145000, startedOn: "2026-03-10", expectedCompletion: "2026-06-30",
    progress: 78, status: "in-progress" },
  { id: "DEV-2026-019", empId: "RUD-2023-0512", empName: "Priya Sharma", empInitials: "PS",
    program: "Advanced People Management", vendor: "Rudlyn Academy", category: "Leadership",
    hours: 40, cost: 0, startedOn: "2026-04-01", expectedCompletion: "2026-07-15",
    progress: 55, status: "in-progress" },
  { id: "DEV-2026-018", empId: "RUD-2025-0233", empName: "Sneha Reddy", empInitials: "SR",
    program: "BigQuery Professional Data Engineer", vendor: "Google Cloud", category: "Platform Cert",
    hours: 36, cost: 58000, startedOn: "2026-02-15", expectedCompletion: "2026-05-30",
    progress: 92, status: "in-progress" },
  { id: "DEV-2026-017", empId: "RUD-2025-0418", empName: "Rohan Khanna", empInitials: "RK",
    program: "Salesforce SFMC Consultant", vendor: "Salesforce", category: "Platform Cert",
    hours: 28, cost: 84000, startedOn: "2025-11-01", expectedCompletion: "2026-02-15",
    progress: 100, status: "completed" },
  { id: "DEV-2026-016", empId: "RUD-2024-1102", empName: "Karan Mehta", empInitials: "KM",
    program: "Generative AI for Designers", vendor: "Rudlyn Academy", category: "AI/ML",
    hours: 20, cost: 0, startedOn: "2026-06-01", expectedCompletion: "2026-08-15",
    progress: 0, status: "scheduled" },
  { id: "DEV-2026-015", empId: "RUD-2024-0455", empName: "Neha Iyer", empInitials: "NI",
    program: "Influencer Marketing Mastery", vendor: "Sprout Social", category: "Domain",
    hours: 16, cost: 32000, startedOn: "2025-12-10", expectedCompletion: "2026-02-20",
    progress: 100, status: "completed" },
  { id: "DEV-2026-014", empId: "RUD-2023-0277", empName: "Ananya Nair", empInitials: "AN",
    program: "Strategic Brand Stewardship", vendor: "WARC Strategy", category: "Domain",
    hours: 30, cost: 92000, startedOn: "2026-01-15", expectedCompletion: "2026-04-30",
    progress: 100, status: "completed" },
];

// ── GCC Compliance posture (what Rudlyn handles for the client's offshore team) ──────────
export const EOR_COMPLIANCE = {
  legalEmployer: "Rudlyn MarTech Solutions Pvt. Ltd.",
  jurisdiction: "India · DPDP Act + Information Technology Act 2000",
  lastAudit: "2026-04-18",
  nextAudit: "2026-10-15",
  items: [
    { area: "Provident Fund (EPFO)",        status: "compliant",   detail: "Filed for May 2026 · UAN linked for all 8 FTEs",         lastFiled: "2026-05-10" },
    { area: "ESI (where applicable)",       status: "compliant",   detail: "Filed for May 2026 · 2 FTEs eligible",                    lastFiled: "2026-05-10" },
    { area: "Professional Tax",             status: "compliant",   detail: "State-wise (MH, KA, TN, TG) · current",                   lastFiled: "2026-05-08" },
    { area: "TDS · Salary (Sec 192)",       status: "compliant",   detail: "Q4 FY26 deposited · Form 24Q filed",                      lastFiled: "2026-04-30" },
    { area: "Gratuity Provision",           status: "compliant",   detail: "Actuarial valuation done · funded with LIC",              lastFiled: "2026-03-31" },
    { area: "Shops & Establishment",        status: "compliant",   detail: "Active in 5 states · renewals tracked",                   lastFiled: "2026-02-28" },
    { area: "POSH Act (Sexual Harassment)", status: "compliant",   detail: "ICC constituted · annual report filed · training current", lastFiled: "2026-01-31" },
    { area: "DPDP Act · Data Processing",   status: "compliant",   detail: "DPA signed with client · Rudlyn acts as data processor on the client's behalf", lastFiled: "2026-04-01" },
    { area: "Information security",         status: "compliant",   detail: "Controls implemented end-to-end · DPA signed with your brand", lastFiled: "2026-04-18" },
    { area: "Labour Welfare Fund",          status: "renewal-due", detail: "Karnataka renewal due in 18 days · CSM tracking",         lastFiled: "2025-11-15" },
  ] as const,
};
