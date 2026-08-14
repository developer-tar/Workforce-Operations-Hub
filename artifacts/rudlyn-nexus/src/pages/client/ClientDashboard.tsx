import EmpowerHome, { Tile, Slide, Pulse, NewsItem, Campaign } from "@/components/home/EmpowerHome";
import {
  Users, BarChart3, ClipboardCheck, Receipt, FileText, Briefcase, UserPlus,
  GraduationCap, ShieldCheck, TrendingUp, Award, Star, Bell, Building2, Wallet,
  Settings, LifeBuoy, Sparkles, ListChecks, Megaphone, FolderOpen, Mail, Handshake, Leaf,
} from "lucide-react";
import bgGlobal    from "@assets/stock_images/rn_hero_global.jpg";
import bgMartech   from "@assets/stock_images/rn_hero_martech.jpg";
import bgTeam      from "@assets/stock_images/rn_hero_team.jpg";
import bgPeople    from "@assets/stock_images/rn_hero_people.jpg";
import imgTownhall from "@assets/stock_images/rn_townhall_stage.jpg";
import imgIntro    from "@assets/stock_images/rn_client_intro.jpg";
import imgNation   from "@assets/stock_images/rn_campaign_nation.jpg";
import imgGreen    from "@assets/stock_images/rn_client_green.jpg";

const PULSES: Pulse[] = [
  {
    label: "Our promise to you", tone: "cyan", href: "/client/promise/outcomes",
    value: "Outcomes, not effort", hint: "We measure ourselves on what your brand ships",
    values: [
      { value: "Outcomes, not effort", hint: "We measure ourselves on what your brand ships" },
      { value: "Written promise",      hint: "Clear scope · clear price · clear outcomes" },
      { value: "Phased delivery",      hint: "Named owners and reviews at every gate" },
      { value: "Reviewed monthly",     hint: "Business reviews with the people doing the work" },
    ],
  },
  {
    label: "Your team, our duty", tone: "emerald", href: "/client/promise/care",
    value: "Care end-to-end", hint: "Global employment, payroll, growth, retention — all on Rudlyn",
    values: [
      { value: "Care end-to-end",      hint: "Global employment, payroll, growth, retention — all on Rudlyn" },
      { value: "Compliance handled",   hint: "PF · ESI · PT · LWF · gratuity · DPDP — by Rudlyn" },
      { value: "Growth on the clock",  hint: "Sponsored upskilling for every embedded FTE" },
      { value: "Retention by design",  hint: "Senior craft kept close to your brand" },
    ],
  },
  {
    label: "Built for the long run", tone: "gold", href: "/client/promise/partnership",
    value: "Partnership", hint: "We grow when your brand grows — not the other way",
    values: [
      { value: "Partnership",               hint: "We grow when your brand grows — not the other way" },
      { value: "Few brands at a time",      hint: "Premium by design — we stay close to your business" },
      { value: "Quarterly business reviews",hint: "Your PSM, your team lead, your numbers — together" },
      { value: "Renewals on outcomes",      hint: "We earn the next year, every year" },
    ],
  },
  {
    label: "Senior craft", tone: "violet", href: "/client/promise/craft",
    value: "L4+ professionals", hint: "Senior specialists embedded with your brand, daily",
    values: [
      { value: "L4+ professionals",        hint: "Senior specialists embedded with your brand, daily" },
      { value: "Domain-certified",         hint: "Certified specialists across your domain" },
      { value: "Long-tenure team",         hint: "Avg. 2+ yr tenure — built for continuity" },
      { value: "Mentored & growing",       hint: "Continuous development funded by Rudlyn" },
    ],
  },
];

const NEWS: NewsItem[] = [
  {
    kind: "townhall", featured: true,
    date: "Tue · 27 May 2026 · 11:00 AM IST",
    title: "Partner Connect — a candid review of how we're showing up for your brand",
    snippet: "Basanti and your Rudlyn lead walk you through how the partnership is shaping up, what we'd like to ship next, and where we'd love your input. 45 minutes, no slides for the sake of slides.",
    author: "Basanti Patra", authorRole: "Founder & CEO · Rudlyn",
    href: "/client/notifications",
    image: imgTownhall,
  },
  {
    kind: "news",
    date: "16 May 2026",
    title: "Why every Rudlyn engagement starts with a written promise to our partners",
    snippet: "Clear scope. Clear price. Clear outcomes. We put it on paper, and we hold ourselves to it — every month, every review, every conversation.",
    author: "Ishaan Verma", authorRole: "Partner Success Lead",
    href: "/client/promise/outcomes",
  },
  {
    kind: "leadership",
    date: "10 May 2026",
    title: "From Basanti: how Rudlyn stays accountable for outcomes — not effort",
    snippet: "A short note on the operating principles behind every Rudlyn engagement — and how we partner for the long run, not the next quarter.",
    author: "Basanti Patra", authorRole: "Founder & CEO",
    href: "/client/services",
  },
  {
    kind: "thought",
    date: "3 May 2026",
    title: "How Rudlyn keeps your GCC team growing while you focus on outcomes",
    snippet: "A short note from our Partner Operations team on how we proactively manage careers, learning paths and retention — so you never have to worry about talent attrition.",
    author: "Rohan Mehta", authorRole: "VP Partner Operations",
    href: "/client/development",
  },
];

const SLIDES: Slide[] = [
  {
    eyebrow: "Your Virtual GCC in India",
    title: "A dedicated India team — built exclusively around your brand",
    subtitle: "No physical GCC. No entity setup. No compliance headaches. Your embedded capability centre — running from Day One, powered by Rudlyn.",
    caption: "Virtual GCC · Zero entity overhead · Full control",
    partner: "GCC Without Borders", partnerSub: "India · Global Delivery · Your Brand",
    bg: bgGlobal,
    href: "/client/team",
    cta: "View my team",
  },
  {
    eyebrow: "Your Global Workforce Partner · Beyond an Agency",
    title: "We're not a vendor. We're the backbone of your India capability team.",
    subtitle: "Rudlyn is your Global Employer of Record — we employ, pay, grow and retain your dedicated offshore team in India, while they work exclusively for your brand, every day.",
    caption: "Virtual GCC · Offshore Team Management · Global Compliance",
    partner: "Global Workforce Partner", partnerSub: "Virtual GCC · India · Your Brand",
    bg: bgMartech,
    href: "/client/compliance",
    cta: "GCC Compliance",
  },
  {
    eyebrow: "Phased · Predictable · Promised",
    title: "Every milestone is written down. Every outcome is owned.",
    subtitle: "Phased delivery with named owners, regular reviews and outcomes you can see — not effort you have to chase.",
    caption: "Clear scope · Clear price · Clear outcomes",
    partner: "Delivered in Phases", partnerSub: "Written promise · Monthly review",
    bg: bgTeam,
    href: "/client/promise/outcomes",
    cta: "Our delivery promise",
  },
  {
    eyebrow: "Senior Specialist Craft",
    title: "The best specialist minds in India — working inside your brand, daily",
    subtitle: "Certified specialists across modern platforms, growing with your roadmap — trained, mentored and retained for the long run by Rudlyn.",
    caption: "Senior talent · Long careers · Shared values",
    partner: "Hand-picked", partnerSub: "Trained · Mentored · Retained",
    bg: bgPeople,
    href: "/client/development",
    cta: "Team development",
  },
];

const CAMPAIGNS: Campaign[] = [
  {
    tag: "Network",
    title: "Refer a brand like yours — grow our partnership circle",
    pitch: "Know a founder or business leader who'd benefit from Rudlyn's Virtual GCC model? Introduce them and we'll take it from there — warmly, on your behalf.",
    note: "Warm intros only",
    cta: "Make an intro",
    href: "/client/referral",
    icon: Handshake,
    image: imgIntro,
    tone: "cyan",
  },
  {
    tag: "Nation",
    title: "Rudlyn Shiksha — sponsor quality education for students who can't afford it",
    pitch: "Partner with Rudlyn to fund scholarships, digital learning kits and mentorship for students from low-income families across India. Every rupee is tracked, impact-reported and 80G-certified for your CSR filing.",
    note: "CSR · Education · 80G eligible",
    cta: "Support a student",
    href: "/client/csr/education",
    icon: GraduationCap,
    image: imgNation,
    tone: "gold",
  },
  {
    tag: "Social Impact",
    title: "Give Forward — donate to FCRA-verified NGOs doing real work across India",
    pitch: "Browse and contribute to Rudlyn-vetted NGOs in education, healthcare, environment and livelihood. Your company receives a CSR-eligible certificate within 7 days — ready for your annual filing.",
    note: "CSR · Social Work · Tax-deductible",
    cta: "Choose an NGO",
    href: "/client/csr/donations",
    icon: Leaf,
    image: imgGreen,
    tone: "magenta",
  },
];

const TILES: Tile[] = [
  { title: "My Team",             icon: Users,         href: "/client/team",             subtitle: "Your GCC talent",        desc: "All offshore specialists embedded with your brand — utilisation, ratings & compliance status" },
  { title: "Dashboards",          icon: BarChart3,     href: "/client/reports",          subtitle: "Insights & reports",     desc: "Workforce reports, billing analytics & business reviews" },
  { title: "Approvals",           icon: ClipboardCheck,href: "/client/approvals",        subtitle: "Approvals & tasks",      desc: "Pending timesheet, expense, leave and WFH approvals from your team" },
  { title: "Billing",             icon: Receipt,       href: "/client/billing",          subtitle: "Invoices & payments",    desc: "View, download and pay your monthly Rudlyn invoices in USD" },
  { title: "Contracts",           icon: FileText,      href: "/client/contracts",        subtitle: "MSA & SOWs",             desc: "Active contracts, addenda, renewals and signed documents" },
  { title: "Services",            icon: Briefcase,     href: "/client/services",         subtitle: "Active services",        desc: "Virtual GCC Operations · Global Team Management · Compliance — what Rudlyn manages for your brand" },
  { title: "Talent Sourcing",     icon: UserPlus,      href: "/client/talent-requests",  subtitle: "Grow your GCC",          desc: "Open requisitions, sourcing pipeline & raise a new role request" },
  { title: "Development",         icon: GraduationCap, href: "/client/development",      subtitle: "L&D programs",           desc: "Certifications, leadership programs & per-FTE learning leaderboard" },
  { title: "GCC Compliance",      icon: ShieldCheck,   href: "/client/compliance",       subtitle: "Global team posture",    desc: "Rudlyn as your Global Employer Partner · Payroll, PF, ESI, PT, LWF, gratuity & DPDP — fully managed" },
  { title: "Growth",              icon: TrendingUp,    href: "/client/growth",           subtitle: "GCC expansion",          desc: "Plan team expansion, new pillars & engagement uplift" },
  { title: "Promotions",          icon: Award,         href: "/client/promotions",       subtitle: "Promotion requests",     desc: "Promotion nominations, level reviews & approvals from your reportees" },
  { title: "Ratings",             icon: Star,          href: "/client/ratings",          subtitle: "Performance ratings",    desc: "Quarterly performance ratings & 360° feedback for embedded FTEs" },
  { title: "Notifications",       icon: Bell,          href: "/client/notifications",    subtitle: "Updates & alerts",       desc: "All Rudlyn communications, reports and reminders in one inbox" },
  { title: "Partnership Profile", icon: Building2,     href: "/client/profile",          subtitle: "Brand workspace",        desc: "Your company details, billing entities & key contacts" },
  { title: "Salary Roster",       icon: Wallet,        href: "/client/salaries",         subtitle: "FTE compensation (USD)", desc: "Per-FTE CTC breakdown, monthly billing and pay status" },
  { title: "Partner Success",     icon: LifeBuoy,      href: "/client/support",          subtitle: "Talk to your PSM",       desc: "Reach Ishaan Verma — escalations, advisory & quarterly reviews" },
  { title: "Settings",            icon: Settings,      href: "/client/settings",         subtitle: "Workspace settings",     desc: "Manage notifications, billing preferences & workspace controls" },
  { title: "Reports",             icon: FolderOpen,    href: "/client/reports",          subtitle: "Download centre",        desc: "Monthly statements, performance packs & compliance certificates" },
  { title: "Six-Phase Model",     icon: Sparkles,      href: "/client/services",         subtitle: "GCC build journey",      desc: "Sourcing → Onboarding → Integration → Operations → Development → Performance" },
  { title: "Action Items",        icon: ListChecks,    href: "/client/approvals",        subtitle: "What needs you",         desc: "Decisions awaiting your sign-off — approvals, invoices & promotions" },
  { title: "Announcements",       icon: Megaphone,     href: "/client/notifications",    subtitle: "Rudlyn updates",         desc: "Latest from Rudlyn leadership and your engagement team" },
  { title: "Contact PSM",         icon: Mail,          href: "/client/support",          subtitle: "Email Ishaan Verma",     desc: "Direct line to your Partner Success Manager — replies within 4 working hours" },
  { title: "Referral Program",   icon: Handshake,     href: "/client/referral",         subtitle: "Partner incentives",     desc: "Introduce a brand to Rudlyn · Earn Strategic Growth Credits scaled to engagement size" },
];

export default function ClientDashboard() {
  return (
    <EmpowerHome
      appCenterTitle="Rudlyn Partner Hub"
      slides={SLIDES}
      tiles={TILES}
      initiallyShown={14}
      pulses={PULSES}
      news={NEWS}
      newsHeading="Latest from Rudlyn"
      newsKicker="Town halls · News · What we're thinking"
      campaigns={CAMPAIGNS}
      campaignsHeading="Give back · Partner · Grow"
      campaignsKicker="Beyond the engagement"
    />
  );
}
