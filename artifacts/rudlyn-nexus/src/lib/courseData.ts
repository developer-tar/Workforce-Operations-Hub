// ── Course catalog seed data ──────────────────────────────────────────────────
// Used by: Courses.tsx, LearningHub.tsx, CourseDetail.tsx

export interface Course {
  id: number;
  title: string;
  category: string;
  provider: string;
  duration: number;
  durationUnit: string;
  completionPercent: number;
  creditHours: number;
  mandatory: boolean;
  status: "In Progress" | "Not Started" | "Completed";
  description: string;
}

export const COURSES: Course[] = [
  {
    id: 1, title: "AI for Marketers — Practical Foundations", category: "Data & AI",
    provider: "Rudlyn Academy", duration: 6, durationUnit: "hours",
    completionPercent: 70, creditHours: 6, mandatory: false, status: "In Progress",
    description: "Learn to leverage Generative AI, prompt engineering, and AI-powered analytics tools to supercharge marketing campaigns.",
  },
  {
    id: 2, title: "POSH Awareness & Prevention Training",   category: "Soft Skills",
    provider: "Rudlyn Compliance", duration: 2, durationUnit: "hours",
    completionPercent: 65, creditHours: 2, mandatory: true, status: "In Progress",
    description: "Mandatory training on the Prevention of Sexual Harassment Act, workplace conduct, and reporting mechanisms.",
  },
  {
    id: 3, title: "Data Privacy & GDPR Compliance",         category: "Security",
    provider: "Rudlyn Legal & Compliance", duration: 3, durationUnit: "hours",
    completionPercent: 0, creditHours: 3, mandatory: true, status: "Not Started",
    description: "Understand GDPR obligations, data subject rights, breach notification requirements, and Rudlyn's data handling policies.",
  },
  {
    id: 4, title: "AWS Solutions Architect — Associate Prep", category: "Cloud",
    provider: "Amazon Web Services", duration: 20, durationUnit: "hours",
    completionPercent: 35, creditHours: 20, mandatory: false, status: "In Progress",
    description: "Comprehensive preparation for the AWS Solutions Architect Associate exam, covering EC2, S3, VPC, IAM, and more.",
  },
  {
    id: 5, title: "Kubernetes Certified Admin (CKA) Prep", category: "Cloud",
    provider: "Linux Foundation", duration: 18, durationUnit: "hours",
    completionPercent: 0, creditHours: 18, mandatory: false, status: "Not Started",
    description: "Deep dive into Kubernetes administration, pod scheduling, cluster upgrades, and troubleshooting for the CKA exam.",
  },
  {
    id: 6, title: "Executive Presence & Influence",         category: "Leadership",
    provider: "Rudlyn Academy", duration: 4, durationUnit: "hours",
    completionPercent: 100, creditHours: 4, mandatory: false, status: "Completed",
    description: "Develop executive gravitas, storytelling skills, and influence techniques to lead with impact in senior stakeholder environments.",
  },
  {
    id: 7, title: "Advanced SQL for Data Analysts",         category: "Data & AI",
    provider: "DataCamp", duration: 8, durationUnit: "hours",
    completionPercent: 100, creditHours: 8, mandatory: false, status: "Completed",
    description: "Master window functions, CTEs, query optimization, and advanced SQL patterns for data engineering and analytics.",
  },
  {
    id: 8, title: "Certified Scrum Master (CSM) Prep",      category: "Agile",
    provider: "Scrum Alliance", duration: 10, durationUnit: "hours",
    completionPercent: 100, creditHours: 10, mandatory: false, status: "Completed",
    description: "Prepare for the CSM certification with Scrum theory, sprint ceremonies, product backlog refinement, and team dynamics.",
  },
  {
    id: 9, title: "Cybersecurity Fundamentals",             category: "Security",
    provider: "Rudlyn Compliance", duration: 5, durationUnit: "hours",
    completionPercent: 40, creditHours: 5, mandatory: false, status: "In Progress",
    description: "Essential cybersecurity concepts: threat landscape, phishing, endpoint security, password hygiene, and incident response.",
  },
  {
    id: 10, title: "HubSpot Marketing Hub Certification",   category: "Soft Skills",
    provider: "HubSpot Academy", duration: 6, durationUnit: "hours",
    completionPercent: 100, creditHours: 6, mandatory: false, status: "Completed",
    description: "Official HubSpot certification covering inbound marketing, email automation, social publishing, and CRM integration.",
  },
  {
    id: 11, title: "Generative AI for Professionals",       category: "Data & AI",
    provider: "Rudlyn Academy", duration: 6, durationUnit: "hours",
    completionPercent: 0, creditHours: 6, mandatory: false, status: "Not Started",
    description: "Explore LLM fundamentals, prompt engineering, RAG patterns, and enterprise AI governance for business professionals.",
  },
  {
    id: 12, title: "Manager Effectiveness 101",             category: "Leadership",
    provider: "Rudlyn People Team", duration: 5, durationUnit: "hours",
    completionPercent: 100, creditHours: 5, mandatory: false, status: "Completed",
    description: "Core management skills: giving feedback, running 1:1s, performance conversations, hiring, and team motivation.",
  },
  {
    id: 13, title: "Terraform & IaC Fundamentals",          category: "DevOps",
    provider: "HashiCorp", duration: 12, durationUnit: "hours",
    completionPercent: 0, creditHours: 12, mandatory: false, status: "Not Started",
    description: "Learn Infrastructure as Code with Terraform: state management, modules, remote backends, and multi-cloud provisioning.",
  },
  {
    id: 14, title: "Project Risk & Stakeholder Management", category: "Agile",
    provider: "Rudlyn Academy", duration: 7, durationUnit: "hours",
    completionPercent: 100, creditHours: 7, mandatory: false, status: "Completed",
    description: "Identify, assess, and mitigate project risks while managing diverse stakeholders using proven PMI and PRINCE2 techniques.",
  },
];

export function getCourseById(id: number): Course | undefined {
  return COURSES.find(c => c.id === id);
}

export function getCoursesInProgress(): Course[] {
  return COURSES.filter(c => c.status === "In Progress");
}
