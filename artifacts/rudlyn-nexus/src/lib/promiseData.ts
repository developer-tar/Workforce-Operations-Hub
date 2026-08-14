import {
  Briefcase, Coffee, GraduationCap, HeartHandshake,
  CheckCircle2, ShieldCheck, Handshake, Sparkles,
  type LucideIcon,
} from "lucide-react";

export type PromiseTone = "cyan" | "gold" | "magenta" | "emerald" | "violet";

export type PromiseSection = {
  title: string;
  body: string;
  bullets?: string[];
  icon: LucideIcon;
};

export type PromiseDef = {
  slug: string;
  audience: "employee" | "client";
  tone: PromiseTone;
  eyebrow: string;
  title: string;
  subtitle: string;
  intro: string;
  sections: PromiseSection[];
  signedBy: { name: string; role: string };
  cta: { label: string; href: string };
  metaLabel: string;
};

export const TONE_BG: Record<PromiseTone, string> = {
  cyan:    "linear-gradient(135deg, #0a579f 0%, #22d3ee 100%)",
  gold:    "linear-gradient(135deg, #b8860b 0%, #f4b740 100%)",
  magenta: "linear-gradient(135deg, #7c2d52 0%, #e11d74 100%)",
  emerald: "linear-gradient(135deg, #065f46 0%, #10b981 100%)",
  violet:  "linear-gradient(135deg, #312e81 0%, #7c3aed 100%)",
};

export const TONE_TEXT: Record<PromiseTone, string> = {
  cyan:    "#0a579f",
  gold:    "#b8860b",
  magenta: "#be185d",
  emerald: "#047857",
  violet:  "#5b21b6",
};

const ANIKA = { name: "Basanti Patra", role: "Founder & CEO · Rudlyn Technology Pvt. Ltd." };
const VIKRAM = { name: "Vikram Iyer", role: "Chief People Officer · Rudlyn" };
const ISHAAN = { name: "Ishaan Verma", role: "Head of Client Success · Rudlyn" };

// ─── Employee promises ───────────────────────────────────────────────
const EMP: PromiseDef[] = [
  {
    slug: "career", audience: "employee", tone: "cyan",
    eyebrow: "Our promise · Your career here",
    title: "We protect your career — long roles, real growth, no shortcuts",
    subtitle: "Job security and a healthy growth curve are not perks at Rudlyn. They are the contract we sign with every Rudlyner.",
    intro: "We hire slowly and we keep our people. We promise long roles, fair levels, transparent promotions and the kind of mentorship that actually moves a career forward — not buzzwords on a slide.",
    metaLabel: "Career charter · FY 2026",
    sections: [
      { icon: Briefcase, title: "Built to last",
        body: "We design every role to be a long role. We do not hire for short cycles, and we do not let teams be reshuffled to chase quarterly noise.",
        bullets: ["Role charters reviewed annually with you, not at you", "Long-tenure recognition built into the operating model", "No silent reorgs — changes are explained directly, with full reasoning"] },
      { icon: Sparkles, title: "Sponsored mobility",
        body: "Your craft can change as you grow. We make it easy to move across teams, geographies and disciplines without losing your level or your seat at the table.",
        bullets: ["Internal first — every open role is shared with Rudlyners before the market", "Cross-craft swaps with full coaching support", "Geo moves with relocation handled by Rudlyn"] },
      { icon: HeartHandshake, title: "Coached, not pushed",
        body: "Every Rudlyner is paired with a senior mentor in a different team. They are here to coach your career, not your project.",
        bullets: ["Quarterly mentor 1:1s on the company calendar", "Skip-level conversations available on request", "External coaching for senior tracks, sponsored by Rudlyn"] },
      { icon: CheckCircle2, title: "Promotions, twice a year",
        body: "Two clear windows a year — May and November. Criteria are written, levels are public, and your manager owns walking you through where you stand.",
        bullets: ["Public level rubrics across crafts", "Calibrated by a cross-team panel — not a single voice", "Outcome shared directly by your manager, with written reasoning"] },
    ],
    signedBy: VIKRAM, cta: { label: "Back to my workspace", href: "/dashboard" },
  },
  {
    slug: "balance", audience: "employee", tone: "emerald",
    eyebrow: "Our promise · Work-life balance",
    title: "A healthy week is the only kind of week we work",
    subtitle: "Real boundaries, real evenings, real weekends. We measure ourselves on the careers our people sustain — not the hours they burn.",
    intro: "Burnout is not a culture. Long hours are not a strategy. We protect your time as carefully as we protect your output, because one cannot exist without the other.",
    metaLabel: "Work-life charter · FY 2026",
    sections: [
      { icon: Coffee, title: "Real boundaries",
        body: "We do not normalise late nights, weekend ‘heroics' or always-on availability. Engagements are scoped, staffed and reviewed to fit a healthy week.",
        bullets: ["40-hour standard week, planned in advance", "Crunch is rare, owned by leadership and time-boxed", "Compensatory time off when crunch happens"] },
      { icon: ShieldCheck, title: "Right to disconnect",
        body: "After hours and on weekends, your time is yours. It is policy, not a poster, and managers are coached to respect it.",
        bullets: ["No Rudlyn-channel pings outside working hours", "On-call rotations are paid, opt-in and shared fairly", "Out-of-office is honoured — no \"quick questions\""] },
      { icon: Sparkles, title: "Hybrid by trust",
        body: "Work where you do your best craft. We invest in offices Rudlyners want to come to, and trust you to choose the right place for the work.",
        bullets: ["No fixed in-office mandate", "Quiet spaces, deep-work rooms and seat booking via eFACILITY", "Travel between Rudlyn offices supported on Rudlyn"] },
      { icon: HeartHandshake, title: "Sabbaticals welcome",
        body: "Long careers need long breaths. After three years at Rudlyn, you can apply for a paid sabbatical — for study, family, recovery or simply life.",
        bullets: ["Up to 12 weeks, fully approved through People Office", "Role kept warm, return plan agreed up front", "Sabbatical does not affect promotion eligibility"] },
    ],
    signedBy: VIKRAM, cta: { label: "Visit Wellness", href: "/wellness" },
  },
  {
    slug: "learning", audience: "employee", tone: "gold",
    eyebrow: "Our promise · Always learning",
    title: "Your growth is fully sponsored — every quarter, every year",
    subtitle: "We sponsor every Rudlyner's learning because the only edge worth keeping is the one that compounds.",
    intro: "Marketing technology shifts every twelve months. Your career should not have to keep up alone — Rudlyn does that part of the work with you, on the company tab.",
    metaLabel: "Learning charter · FY 2026",
    sections: [
      { icon: GraduationCap, title: "Sponsored by Rudlyn",
        body: "Certifications, courses, conferences and books — if it makes you better at your craft, it goes on Rudlyn. Approval lives with your manager, not with finance.",
        bullets: ["Annual learning budget per Rudlyner", "Manager-approved, not finance-bottlenecked", "Books and subscriptions reimbursed on submission"] },
      { icon: Sparkles, title: "Adobe · GA4 · Marketo",
        body: "We sponsor full platform certifications across the modern MarTech stack. You ship better work; your CV gets stronger; the brand wins.",
        bullets: ["Adobe Experience Cloud certifications", "GA4 and modern analytics tracks", "Marketo, Braze, Segment and Tealium specialisations"] },
      { icon: Briefcase, title: "AI · Cloud · Data",
        body: "Advanced learning tracks for senior Rudlyners across AI engineering, cloud architecture and data craft — taught by practitioners, not by slides.",
        bullets: ["AI agent and LLM application engineering", "Cloud architecture (AWS, GCP, Azure) tracks", "Modern data stack — Snowflake, dbt, observability"] },
      { icon: CheckCircle2, title: "Learn on the clock",
        body: "Learning is not weekend homework. We protect a few hours every week so you can grow without trading your evenings for it.",
        bullets: ["Protected learning hours every week", "Quarterly cohorts and peer-learning circles", "Manager 1:1s include a learning conversation, every time"] },
    ],
    signedBy: VIKRAM, cta: { label: "Open the Learning Hub", href: "/learning" },
  },
  {
    slug: "family", audience: "employee", tone: "violet",
    eyebrow: "Our promise · Family first",
    title: "We care for the people you go home to — from day one",
    subtitle: "Your family is part of your career here. Their health, their leave, their wellbeing all sit with Rudlyn alongside yours.",
    intro: "We know that a great workplace is not just about the person at the desk. It is about the people they live with, raise, care for, and come home to. We protect all of them.",
    metaLabel: "Family charter · FY 2026",
    sections: [
      { icon: HeartHandshake, title: "From day one",
        body: "Wellbeing benefits, leave entitlements and family cover begin on day one of your employment — not after a probation period.",
        bullets: ["No probation gate on benefits", "Joining bonus paid with first salary", "Onboarding includes a family welcome pack"] },
      { icon: ShieldCheck, title: "Family health cover",
        body: "Comprehensive health insurance for you, your spouse, your children and your parents — included in compensation, day one.",
        bullets: ["Group medical cover with cashless network", "Top-up options at corporate rates", "Outpatient and mental health add-ons available"] },
      { icon: Briefcase, title: "Parental & adoption leave",
        body: "Generous, equal parental leave for primary and secondary caregivers. Adoption is treated identically to birth. No questions, no awkward forms.",
        bullets: ["26 weeks primary caregiver, 12 weeks secondary", "Phased return with reduced hours for the first month", "Adoption leave equal in every respect"] },
      { icon: Sparkles, title: "Confidential EAP",
        body: "Confidential counselling, financial advisory and legal advisory for you and your immediate family. Always free, always private.",
        bullets: ["Counselling sessions for you and family members", "Financial planning and tax advisory", "Legal helpdesk for everyday matters"] },
    ],
    signedBy: VIKRAM, cta: { label: "Open Benefits", href: "/benefits" },
  },
];

// ─── Client promises ─────────────────────────────────────────────────
const CLI: PromiseDef[] = [
  {
    slug: "outcomes", audience: "client", tone: "cyan",
    eyebrow: "Our promise to you",
    title: "We are accountable for outcomes — not effort",
    subtitle: "Every Rudlyn engagement is judged by what we ship for your brand. Hours are an input. Outcomes are the contract.",
    intro: "Most agencies sell you their team's calendar. We sell you the work that team produces. That is the difference between effort and outcomes — and it is the only difference that should matter to your business.",
    metaLabel: "Engagement promise · FY 2026",
    sections: [
      { icon: CheckCircle2, title: "Outcomes, not effort",
        body: "Every workstream has a stated outcome agreed with you up front. Reviews ask one question first: did we deliver what we said we would?",
        bullets: ["Outcomes documented in the engagement charter", "Reviewed monthly with named owners on both sides", "Misses owned in writing, with a recovery plan"] },
      { icon: Handshake, title: "Written promise",
        body: "Clear scope. Clear price. Clear outcomes. We put it on paper at the start of every engagement and we hold ourselves to it.",
        bullets: ["Master Service Agreement plus a per-pillar SOW", "Change requests in writing, with revised price up front", "No \"surprise\" line items at month-end"] },
      { icon: Briefcase, title: "Phased delivery",
        body: "Engagements run in named phases — Sourcing, Onboarding, Integration, Operations, Development, Performance. Each phase has owners and a gate.",
        bullets: ["Six-phase model with explicit gates and owners", "Stage-end review with you before moving on", "Phase artefacts shared in your client workspace"] },
      { icon: Sparkles, title: "Reviewed monthly",
        body: "Business reviews are run by the people doing the work — not a separate sales team. You hear directly from the team that ships your brand.",
        bullets: ["Monthly business review with engagement lead", "Quarterly leadership review with Rudlyn CSM", "Annual partnership review with founder office"] },
    ],
    signedBy: ANIKA, cta: { label: "Back to my workspace", href: "/client" },
  },
  {
    slug: "care", audience: "client", tone: "emerald",
    eyebrow: "Your team, our duty",
    title: "We are the Employer of Record — the dozen invisible things sit with us",
    subtitle: "Payroll, statutory care, growth, healthcare and the dozen invisible things that make a great workplace — all of it sits with Rudlyn, so your brand can focus on growth.",
    intro: "Embedding senior MarTech talent inside your brand should not come with employment risk. We carry that, completely, so your team can focus on the work and your brand can focus on growth.",
    metaLabel: "EOR charter · FY 2026",
    sections: [
      { icon: HeartHandshake, title: "Care end-to-end",
        body: "From offer letter to monthly payslip, learning to leave, performance to off-boarding — every part of the employee experience is handled by Rudlyn.",
        bullets: ["Full HR lifecycle on Rudlyn's books", "Single point of contact for your engagement lead", "Embedded teams feel like one team, run by one operator"] },
      { icon: ShieldCheck, title: "Compliance handled",
        body: "Statutory contributions and data-protection obligations sit with Rudlyn as the legal employer and processor — so your brand stays clean by design.",
        bullets: ["PF · ESI · PT · LWF · gratuity processed monthly", "DPDP-compliant data processing agreements in place", "Statutory certificates available in your client workspace"] },
      { icon: GraduationCap, title: "Growth on the clock",
        body: "Every embedded Rudlyner gets sponsored upskilling — paid for by Rudlyn, planned around your engagement so it never disrupts delivery.",
        bullets: ["Quarterly learning plan per embedded FTE", "Platform certifications across modern MarTech", "Visible learning leaderboard in your dashboard"] },
      { icon: Sparkles, title: "Retention by design",
        body: "We design our team for long tenures with your brand. That is how craft compounds — and how your engagement gets better year on year.",
        bullets: ["Long-tenure incentives built into our model", "Backups identified and trained for every key role", "Continuity plans reviewed in every business review"] },
    ],
    signedBy: ISHAAN, cta: { label: "Open EOR & Compliance", href: "/client/compliance" },
  },
  {
    slug: "partnership", audience: "client", tone: "gold",
    eyebrow: "Built for the long run",
    title: "We grow when your brand grows — never the other way around",
    subtitle: "We work with a small number of brands at a time. That's how we stay close to your business and bring real craft to every brief.",
    intro: "We deliberately limit how many brands we partner with. Volume is not our strategy. Closeness is. That choice is what allows us to keep premium craft inside every engagement.",
    metaLabel: "Partnership charter · FY 2026",
    sections: [
      { icon: Handshake, title: "Partnership over volume",
        body: "Every Rudlyn engagement starts with a long horizon in mind. Quarter-to-quarter chasing is not how we operate; multi-year partnerships are.",
        bullets: ["Engagement plan written for 24+ months", "No volume targets passed down from leadership", "We say no to engagements we cannot do justice to"] },
      { icon: Briefcase, title: "Few brands at a time",
        body: "Our portfolio is intentionally small. That is why your CSM knows your business, not just your contract.",
        bullets: ["Capacity gated by senior craft, not headcount", "Named CSM and engagement lead for every brand", "Founder office personally reviews every brand annually"] },
      { icon: Sparkles, title: "Quarterly business reviews",
        body: "Your CSM, your team lead and your numbers — reviewed together on one agenda. We do not delegate strategic conversations.",
        bullets: ["QBR slides drafted with you, not for you", "Findings actionable inside the next sprint", "Roadmap revisited at every QBR — not annually"] },
      { icon: CheckCircle2, title: "Renewals on outcomes",
        body: "We earn the next year of the partnership on the outcomes of the last year. There is no auto-renewal politics — only a clear conversation about value.",
        bullets: ["Renewal pack shared 90 days ahead of term", "Outcomes vs charter explicitly reviewed", "Pricing recalibrated transparently — up or down"] },
    ],
    signedBy: ANIKA, cta: { label: "Open Services", href: "/client/services" },
  },
  {
    slug: "craft", audience: "client", tone: "violet",
    eyebrow: "Premium by design",
    title: "Senior MarTech craft — embedded with your brand, every day",
    subtitle: "Every Rudlyner placed with your brand is a senior practitioner — trained, mentored and retained for the long run.",
    intro: "Premium is not a price tag. It is who shows up to the work. Every Rudlyner inside your engagement is a senior craftsperson who chose us, and stayed with us, for the long career we promise them.",
    metaLabel: "Craft charter · FY 2026",
    sections: [
      { icon: Sparkles, title: "Senior craft",
        body: "We do not bench juniors against your brand to pad margin. The people in your engagement are the people you interviewed — and they stay.",
        bullets: ["Minimum 5+ years experience for embedded roles", "Named team in the SOW — no silent swaps", "Senior craft retained on Rudlyn's growth model"] },
      { icon: GraduationCap, title: "Adobe · Marketo · GA4",
        body: "Certified specialists across the modern MarTech stack — kept current through Rudlyn-sponsored learning every quarter.",
        bullets: ["Platform certifications maintained on company tab", "Quarterly recertification cadence", "Learning leaderboard visible in your dashboard"] },
      { icon: Briefcase, title: "Composable MarTech",
        body: "We build composable stacks — not monoliths — so your marketing technology grows with your brand instead of locking you in.",
        bullets: ["Segment · Tealium · Snowflake · Braze · more", "Vendor-agnostic architecture by default", "Migration playbooks for every major platform"] },
      { icon: CheckCircle2, title: "AI-ready operating model",
        body: "Our operating model is built for the agent era of marketing. We embed AI into campaign ops, audience design and attribution — carefully, with you.",
        bullets: ["AI literacy programme for every embedded FTE", "Agent patterns codified in our delivery playbook", "Joint AI roadmap reviewed in every QBR"] },
    ],
    signedBy: ANIKA, cta: { label: "Open Services", href: "/client/services" },
  },
];

const ALL: PromiseDef[] = [...EMP, ...CLI];

export function getPromise(audience: "employee" | "client", slug: string | undefined): PromiseDef | undefined {
  if (!slug) return undefined;
  return ALL.find(p => p.audience === audience && p.slug === slug);
}
