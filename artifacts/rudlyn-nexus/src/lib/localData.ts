// ── Static local seed data — replaces all failing API hooks ──────────────────
// All data is keyed to Arjun Patra (RUD-2024-0847) and Horizon Foods/Nexus Alpha.

// ── Dashboard summary (AppCenter, AIWorkspace) ────────────────────────────────
export const LOCAL_SUMMARY = {
  utilizationPercent: 87,
  pendingApprovals: 2,
  tasksDue: 3,
};

// ── Leave balance (Leave, AppCenter) ─────────────────────────────────────────
export const LOCAL_LEAVE_BALANCE = {
  annual: 13,
  sick: 8,
  casual: 5,
  compensatory: 2,
};

// ── Today's meetings (RightRail, AppCenter) ───────────────────────────────────
export const LOCAL_MEETINGS = [
  { id: 1, title: "Sprint 14 Planning — Nexus Alpha",    startTime: "10:00 AM", endTime: "11:00 AM", attendeesCount: 8 },
  { id: 2, title: "Client Sync — Sarah Mitchell (Horizon Foods)", startTime: "12:30 PM", endTime: "01:00 PM", attendeesCount: 5 },
  { id: 3, title: "Quarterly Business Review — Horizon Foods", startTime: "03:00 PM", endTime: "04:00 PM", attendeesCount: 12 },
  { id: 4, title: "1:1 with Priya Menon",               startTime: "05:00 PM", endTime: "05:30 PM", attendeesCount: 2 },
];

// ── Compliance tracker (RightRail, AppCenter) ─────────────────────────────────
export const LOCAL_COMPLIANCE = [
  { id: 1, title: "POSH Awareness Training FY26",       status: "in_progress", mandatory: true,  completionPercent: 65 },
  { id: 2, title: "Data Privacy & GDPR Refresher",      status: "pending",     mandatory: true,  completionPercent: 0  },
  { id: 3, title: "Cybersecurity Annual Certification", status: "in_progress", mandatory: false, completionPercent: 40 },
];

// ── Activity feed (RightRail, AppCenter, AIWorkspace) ─────────────────────────
export const LOCAL_ACTIVITIES = [
  { id: 1, actor: "Arjun Patra",    description: "submitted Sprint 13 timesheet for approval",     timestamp: "2h ago" },
  { id: 2, actor: "Priya Menon",    description: "approved leave request for May 20–22",            timestamp: "3h ago" },
  { id: 3, actor: "Sarah Mitchell", description: "added a new comment to Project Nexus Alpha",      timestamp: "4h ago" },
  { id: 4, actor: "Neha Agarwal",   description: "approved reimbursement claim ₹2,150",             timestamp: "Yesterday" },
  { id: 5, actor: "Arjun Patra",    description: "completed Cybersecurity awareness module 2 of 5", timestamp: "Yesterday" },
  { id: 6, actor: "Priya Sharma",   description: "submitted peer feedback for Arjun Patra",         timestamp: "May 14" },
];

// ── Announcements (Announcements.tsx, AppCenter) ──────────────────────────────
export const LOCAL_ANNOUNCEMENTS = [
  {
    id: 1, pinned: true, category: "Company News",
    title: "Rudlyn Achieves 'Great Place to Work' Certification for FY 2025–26",
    content: "We are proud to announce that Rudlyn Technology has been awarded the Great Place to Work® certification for the third consecutive year. This recognition reflects our commitment to employee wellbeing, inclusive culture, and career growth. Thank you to every Rudlynite who made this possible.",
    author: "Basanti Patra", authorRole: "Founder & CEO", date: "May 15, 2026", reads: 1240,
  },
  {
    id: 2, pinned: true, category: "HR Policy",
    title: "Updated Leave & Attendance Policy Effective June 1, 2026",
    content: "The People Operations team has released the updated Leave & Attendance Policy incorporating amendments to the Maternity Benefit Act, Paternity Leave enhancements (10 days), and Earned Leave carry-forward cap revisions. All employees must acknowledge receipt by May 31.",
    author: "Neha Agarwal", authorRole: "HR Manager", date: "May 12, 2026", reads: 892,
  },
  {
    id: 3, pinned: false, category: "Health & Wellbeing",
    title: "Wellness Week May 20–24 — EAP Sessions, Yoga & Mental Health Talks",
    content: "Rudlyn's annual Wellness Week kicks off on May 20 with a lineup of activities: certified yoga sessions, mental health talks by Minds India, EAP counselling slots, and a step-count challenge with prizes. Register your slot on the Wellness portal.",
    author: "Wellness Team", authorRole: "People Operations", date: "May 10, 2026", reads: 674,
  },
  {
    id: 4, pinned: false, category: "Compliance",
    title: "POSH Awareness Workshop — Mandatory for All Employees",
    content: "A mandatory POSH (Prevention of Sexual Harassment) awareness workshop will be conducted on May 22 from 3–5 PM via Zoom. All employees must attend. A recording will be available for those on approved leave. Completion is tracked for annual compliance certification.",
    author: "POSH Committee", authorRole: "Compliance", date: "May 08, 2026", reads: 1100,
  },
  {
    id: 5, pinned: false, category: "IT Updates",
    title: "Scheduled IT Infrastructure Upgrade — May 18, 11 PM to 2 AM",
    content: "Our IT team will perform scheduled infrastructure maintenance on May 18, 2026 from 11 PM to 2 AM IST. HRMS, payroll portal, and internal wikis will be unavailable during this window. Please save your work and log out before the maintenance window begins.",
    author: "IT Operations", authorRole: "IT Department", date: "May 07, 2026", reads: 521,
  },
  {
    id: 6, pinned: false, category: "Benefits",
    title: "Open Enrolment: Choose Your FY27 Health & Life Insurance Plan",
    content: "Annual benefits open enrolment is now live for FY 2026–27. Employees can update health insurance tiers, add dependants, enrol in NPS top-up, and opt into the new Group Term Life enhancement. The window closes on May 31. Review your options in the Benefits module.",
    author: "Sunita Reddy", authorRole: "HR Manager", date: "May 05, 2026", reads: 768,
  },
  {
    id: 7, pinned: false, category: "HR",
    title: "Investment Declaration Window Open — Close Date May 31",
    content: "The Investment Declaration window for FY 2026–27 is open until May 31. Submit proofs for 80C (ELSS, PPF, LIC), 80D (health insurance), NPS contributions, and HRA documents in the Payroll module. Late submissions will not be accepted for this assessment cycle.",
    author: "Rashmi Gupta", authorRole: "Payroll Manager", date: "May 03, 2026", reads: 1432,
  },
  {
    id: 8, pinned: false, category: "Learning",
    title: "Learning Month — Complete 2 Courses in May and Earn a Badge",
    content: "Rudlyn's Learning Month challenge is live! Complete any 2 courses on the LMS during May 2026 and earn the exclusive 'May Learner' digital badge. Top 10 learners by credit hours will receive Amazon vouchers. Check the Learning Hub for eligible courses.",
    author: "L&D Team", authorRole: "People Operations", date: "May 01, 2026", reads: 598,
  },
];

// ── Certifications (Certifications.tsx) ───────────────────────────────────────
export const LOCAL_CERTS = [
  { id: 1, name: "AWS Solutions Architect — Associate",     provider: "Amazon Web Services", status: "Active",  issuedDate: "2022-08-15", expiryDate: "2025-08-15" },
  { id: 2, name: "AWS Solutions Architect — Professional",  provider: "Amazon Web Services", status: "Active",  issuedDate: "2024-03-10", expiryDate: "2027-03-10" },
  { id: 3, name: "Google Cloud Professional Data Engineer", provider: "Google Cloud",         status: "Active",  issuedDate: "2024-07-20", expiryDate: "2026-07-20" },
  { id: 4, name: "CSM — Certified Scrum Master",            provider: "Scrum Alliance",       status: "Active",  issuedDate: "2023-02-14", expiryDate: "2025-02-14" },
  { id: 5, name: "TOGAF 9.2 — Enterprise Architect",        provider: "The Open Group",       status: "Active",  issuedDate: "2023-11-01", expiryDate: "2026-11-01" },
  { id: 6, name: "Salesforce Marketing Cloud Specialist",   provider: "Salesforce",           status: "Expired", issuedDate: "2021-06-01", expiryDate: "2023-06-01" },
];

// ── Reviews (Reviews.tsx) ─────────────────────────────────────────────────────
export const LOCAL_REVIEWS = [
  {
    id: 1,
    cycle: "H1 FY25",
    overallRating: 4.5,
    managerRating: 4.4,
    selfRating: 4.3,
    peerRating: 4.5,
    clientRating: 5.0,
    band: "Outstanding",
    status: "Completed",
    completedDate: "2025-11-15",
    selfNotes: "Successfully delivered Project Nexus Alpha Phase 1 ahead of schedule. Mentored two junior associates. Achieved AWS Architect Professional certification. Area to grow: executive-level communication and cross-functional stakeholder influence.",
    managerNotes: "Arjun consistently exceeds expectations. Strong technical delivery. Recommend for Staff Engineer track consideration.",
    promotionRecommended: true,
  },
];

// ── Payslips (Payroll.tsx) ────────────────────────────────────────────────────
export const LOCAL_PAYSLIPS = [
  { id: 1, month: "May",  year: 2026, netSalary: 72300 },
  { id: 2, month: "Apr",  year: 2026, netSalary: 71800 },
  { id: 3, month: "Mar",  year: 2026, netSalary: 72100 },
  { id: 4, month: "Feb",  year: 2026, netSalary: 71200 },
];

// ── Arjun's profile (Profile.tsx) ─────────────────────────────────────────────
export const LOCAL_PROFILE = {
  firstName: "Arjun",
  lastName: "Patra",
  email: "arjun.patra@rudlyn.com",
  phone: "+91 98765 43210",
  empId: "RUD-2024-0847",
  designation: "Sr. Marketing Manager",
  department: "Brand & Performance Marketing",
  location: "Mumbai, Maharashtra · India",
  dateOfJoining: "2021-06-15",
  reportingTo: "Priya Menon",
  grade: "L5",
};

// ── Learning stats (LearningHub.tsx) ─────────────────────────────────────────
export const LOCAL_LEARNING_STATS = {
  totalCourses: 14,
  inProgress: 3,
  mandatoryPending: 2,
  completed: 9,
};
