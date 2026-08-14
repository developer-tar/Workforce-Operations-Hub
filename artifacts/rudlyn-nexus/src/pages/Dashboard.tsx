import EmpowerHome, { Tile, Slide, Pulse, NewsItem, Campaign } from "@/components/home/EmpowerHome";
import {
  User, BarChart3, Clock, ClipboardCheck, Calendar, CalendarDays, Sparkles,
  HelpCircle, Settings, Gift, Shield, Award, Target, GraduationCap, Receipt,
  MessageSquare, UserPlus, FileText, HeartPulse, Network, FolderOpen, Briefcase,
  Megaphone, Bell, Building2, ListChecks, Zap, HeartHandshake, Flag
} from "lucide-react";
import bgTeam      from "@assets/stock_images/rn_hero_team.jpg";
import bgMartech   from "@assets/stock_images/rn_hero_martech.jpg";
import bgGlobal    from "@assets/stock_images/rn_hero_global.jpg";
import bgPeople    from "@assets/stock_images/rn_hero_people.jpg";
import imgTownhall from "@assets/stock_images/rn_townhall_stage.jpg";
import imgRefer    from "@assets/stock_images/rn_campaign_refer.jpg";
import imgNation   from "@assets/stock_images/rn_campaign_nation.jpg";
import imgCommunity from "@assets/stock_images/rn_campaign_community.jpg";

const PULSES: Pulse[] = [
  {
    label: "Your career here", tone: "cyan", href: "/promise/career",
    value: "Built to last", hint: "Long roles, real growth — no shortcuts",
    values: [
      { value: "Built to last",      hint: "Long roles, real growth — no shortcuts" },
      { value: "Sponsored mobility", hint: "Move across teams, geographies & crafts" },
      { value: "Coached, not pushed",hint: "Senior mentors paired with every Rudlyner" },
      { value: "Promotions, twice a year", hint: "Two clear windows — transparent, on merit" },
    ],
  },
  {
    label: "Work-life balance", tone: "emerald", href: "/promise/balance",
    value: "Real boundaries", hint: "Healthy weeks, real evenings, real weekends",
    values: [
      { value: "Real boundaries",   hint: "Healthy weeks, real evenings, real weekends" },
      { value: "Right to disconnect", hint: "No pings after hours — it's policy, not a poster" },
      { value: "Hybrid by trust",    hint: "Work where you do your best craft" },
      { value: "Sabbaticals welcome",hint: "Long careers need long breaths too" },
    ],
  },
  {
    label: "Always learning", tone: "gold", href: "/promise/learning",
    value: "Sponsored", hint: "Upskill every quarter — fully on Rudlyn",
    values: [
      { value: "Sponsored",            hint: "Upskill every quarter — fully on Rudlyn" },
      { value: "Certifications",            hint: "Domain and platform certifications on Rudlyn's tab" },
      { value: "AI · Cloud · Data",    hint: "Advanced tracks for every craft path" },
      { value: "Learn on the clock",   hint: "Protected hours every week for growth" },
    ],
  },
  {
    label: "Family first", tone: "violet", href: "/promise/family",
    value: "From day one", hint: "Wellbeing, leave & care for the people you love",
    values: [
      { value: "From day one",       hint: "Wellbeing, leave & care for the people you love" },
      { value: "Family health cover",hint: "Spouse, kids & parents on day one" },
      { value: "Parental & adoption leave", hint: "Generous, equal, no questions asked" },
      { value: "Confidential EAP",   hint: "Counselling, financial & legal advisory" },
    ],
  },
];

const NEWS: NewsItem[] = [
  {
    kind: "townhall", featured: true,
    date: "Thu · 22 May 2026 · 4:00 PM IST",
    title: "Where we're headed — our vision to take Rudlyn global, together",
    snippet: "Basanti opens our first all-hands of FY26 with the vision: a global workforce and people firm built from Hyderabad, where every Rudlyner has a long, healthy and growing career. Live Q&A at the end.",
    author: "Basanti Patra", authorRole: "Founder & CEO",
    href: "/announcements",
    image: imgTownhall,
  },
  {
    kind: "news",
    date: "14 May 2026",
    title: "How we hire — slow, careful, and with respect for your time",
    snippet: "Why we keep our hiring process small, transparent and human — and what that means for the people we welcome and the team you get to work alongside.",
    author: "People Office",
    href: "/announcements",
  },
  {
    kind: "leadership",
    date: "9 May 2026",
    title: "Note from Vikram: the only career we want to build with you",
    snippet: "On why upskilling is fully sponsored at Rudlyn, why we say no to 60-hour weeks, and how a healthy team is the only kind of team that goes the distance.",
    author: "Vikram Iyer", authorRole: "Chief People Officer",
    href: "/learning",
  },
  {
    kind: "thought",
    date: "5 May 2026",
    title: "What we're thinking: how AI will reshape HR operations over the next 18 months",
    snippet: "A short read from our product team on how AI-assisted workflows in payroll, leave, performance and onboarding will save hours for every employee and every people team.",
    author: "Rohan Mehta", authorRole: "VP Engineering",
    href: "/innovation",
  },
];

const CAMPAIGNS: Campaign[] = [
  {
    tag: "Talent",
    title: "Refer like you — bring a Rudlyner home",
    pitch: "Know an exceptional professional who'd thrive at Rudlyn? Refer them — they get a fast-track interview and you get to shape the team you work with.",
    note: "Open to all Rudlyners",
    cta: "Refer now",
    href: "/jobs/refer",
    icon: UserPlus,
    image: imgRefer,
    tone: "cyan",
  },
  {
    tag: "Nation",
    title: "Building for the Nation — mentor a future Rudlyner",
    pitch: "Volunteer a few hours a month to mentor students from Tier-2 & Tier-3 colleges. Help us put more young Indians on a global technology career path.",
    note: "Mentorship · 4 hrs / month",
    cta: "Pledge hours",
    href: "/nation",
    icon: GraduationCap,
    image: imgNation,
    tone: "gold",
  },
  {
    tag: "Community",
    title: "Rudlyn Cares — give back where you live",
    pitch: "Pick a cause — education, environment or wellbeing. Rudlyn stands shoulder-to-shoulder with you on time and resources, towards the NGO of your choice.",
    note: "All causes welcome",
    cta: "Join the cause",
    href: "/cares",
    icon: HeartHandshake,
    image: imgCommunity,
    tone: "magenta",
  },
];

const SLIDES: Slide[] = [
  {
    eyebrow: "Our Vision",
    title: "Building a global workforce firm — from Hyderabad to the world",
    subtitle: "We are early. That is the point. Every Rudlyner shapes how we grow, what we build, and the standards we set for our craft.",
    caption: "Rise Without Limits — together",
    partner: "Vision · 2030", partnerSub: "Global by design · Indian at heart",
    bg: bgGlobal,
  },
  {
    eyebrow: "Our Promise",
    title: "We protect your career — long roles, real growth, no shortcuts",
    subtitle: "Job security and a healthy work life are not perks at Rudlyn. They are the contract. We honour it, every single day.",
    caption: "People first · Always",
    partner: "Built for keeps", partnerSub: "Long careers · Real growth",
    bg: bgTeam,
  },
  {
    eyebrow: "Investment Window Open",
    title: "Annual investment declaration is now open — submit by 31 May",
    subtitle: "Plan your tax for FY 2026–27. Use the in-app calculator to compare old and new regimes and lock declarations in three clicks.",
    caption: "Pay & Tax · Declarations close 31 May 2026",
    partner: "FY 2026–27", partnerSub: "Old vs New regime",
    bg: bgPeople,
  },
  {
    eyebrow: "Wellbeing",
    title: "Your wellbeing is part of your job — and ours too",
    subtitle: "Confidential counselling, family support, financial and legal advisory — for you and the people you go home to.",
    caption: "Health · Mind · Family · Time",
    partner: "Rudlyn Mind", partnerSub: "Care that comes with the job",
    bg: bgMartech,
  },
];

const TILES: Tile[] = [
  { title: "My Rudlyn",       icon: User,         href: "/profile",              subtitle: "Know yourself",        desc: "Your profile, bank, ID & employment details" },
  { title: "Dashboards",       icon: BarChart3,    href: "/workforce-analytics",  subtitle: "Insights & reports",   desc: "Access dashboards and reports to monitor KPI progress" },
  { title: "CheckIn",          icon: Clock,        href: "/timesheet",            subtitle: "Enter your time",      desc: "Enter and submit your daily working hours from here" },
  { title: "Actions",          icon: ClipboardCheck, href: "/approvals",          subtitle: "Approvals & tasks",    desc: "Pending approvals & tasks. View and manage approvals from your reportees" },
  { title: "Attendance",       icon: Calendar,     href: "/leave",                subtitle: "Leave & attendance",   desc: "Absence / WFH / LOP reversals. Record the hours you worked" },
  { title: "Calendar",         icon: CalendarDays, href: "/leave",                subtitle: "Today's schedule",     desc: "Holidays, all-hands, observances & company events" },
  { title: "AI Workspace",     icon: Sparkles,     href: "/ai-workspace",         subtitle: "Productivity tools",   desc: "All your AI productivity tools in one place — chat, docs, drive" },
  { title: "Help center",      icon: HelpCircle,   href: "/helpdesk",             subtitle: "Tickets & user-guides",desc: "A centralized space to submit support tickets and access user guides" },
  { title: "Self service",     icon: Settings,     href: "/hr-services",          subtitle: "Employee self-service",   desc: "Update your profile, bank details, contact info and employment records" },
  { title: "Benefit box",      icon: Gift,         href: "/benefits",             subtitle: "Special benefits",     desc: "Explore exclusive perks and discounts available only for Rudlyn employees" },
  { title: "Insurance",        icon: Shield,       href: "/benefits",             subtitle: "Your safety net",      desc: "Insurance — your safety net and it helps you worry less" },
  { title: "Recognition",      icon: Award,        href: "/performance",          subtitle: "Rewards & recognition",desc: "You have been recognised — see your awards & nominations" },
  { title: "Talent success",   icon: Target,       href: "/performance",          subtitle: "Goals and performance",desc: "View and track your performance details, including goals" },
  { title: "Travel & Visa",    icon: Briefcase,    href: "/travel",               subtitle: "Request & create travels", desc: "Create a travel / visa request for client engagements" },
  { title: "Expenses",         icon: Receipt,      href: "/reimbursements",       subtitle: "Raise an expense",     desc: "Raise, track, and get your expense claims approved with ease" },
  { title: "Rudlyn evolve",    icon: GraduationCap,href: "/learning",             subtitle: "Learning & growth",    desc: "Discover opportunities, grow your skills, and shape your career at Rudlyn" },
  { title: "Feedback for IT",  icon: MessageSquare,href: "/feedback",             subtitle: "IT helpdesk feedback", desc: "Your feedback will help us improve!" },
  { title: "Rudlyn referral",  icon: UserPlus,     href: "/jobs/refer",           subtitle: "Talent referral",      desc: "Refer talent like you to join Rudlyn and earn rewards" },
  { title: "My profile",       icon: User,         href: "/profile",              subtitle: "Me",                   desc: "View and edit your profile, photo and contact details" },
  { title: "eFACILITY",        icon: Building2,    href: "/facility",             subtitle: "Book your seat",       desc: "Reserve your workspace or meeting seat at any Rudlyn office" },
  { title: "Policies",         icon: FileText,     href: "/policies",             subtitle: "Company policies",     desc: "Access Rudlyn rules, guidelines, and policies in one place for quick reference" },
  { title: "Wellness",         icon: HeartPulse,   href: "/wellness",             subtitle: "Mind & body",          desc: "EAP, gym, annual health check & wellness programs" },
  { title: "Org Chart",        icon: Network,      href: "/org-chart",            subtitle: "Company structure",    desc: "Explore reporting lines, BUs and leadership across Rudlyn" },
  { title: "Documents",        icon: FolderOpen,   href: "/documents",            subtitle: "Letters & documents",  desc: "Generate and download letters, certificates & employment documents" },
  { title: "Announcements",    icon: Megaphone,    href: "/announcements",        subtitle: "Company updates",      desc: "Stay informed with the latest from Rudlyn leadership" },
  { title: "Notifications",    icon: Bell,         href: "/notifications",        subtitle: "Your alerts",          desc: "All your platform notifications and updates in one inbox" },
  { title: "My Tasks",         icon: ListChecks,   href: "/tasks",                subtitle: "What's on my plate",   desc: "Track your sprint tasks, due dates and dependencies" },
  { title: "Innovation Lab",   icon: Zap,          href: "/innovation",           subtitle: "Ideas & experiments",  desc: "Submit ideas, vote on experiments and join hackathons" },
];

export default function Dashboard() {
  return (
    <EmpowerHome
      appCenterTitle="Rudlyn app center"
      slides={SLIDES}
      tiles={TILES}
      initiallyShown={14}
      pulses={PULSES}
      news={NEWS}
      campaigns={CAMPAIGNS}
      newsHeading="Latest from Rudlyn"
      newsKicker="Town halls · News · What we're thinking"
      campaignsHeading="Rudlyn Initiatives"
      campaignsKicker="Referrals · Mentorship · Community"
    />
  );
}
