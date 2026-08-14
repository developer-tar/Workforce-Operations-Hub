// ── Performance Goal Store ─────────────────────────────────────────────────────
// Arjun's SMART goals — submitted via NewGoal, reviewed by Priya Menon.

export type GoalStatus = "On Track" | "At Risk" | "Achieved" | "Pending Review";

export interface PerformanceGoal {
  id: string;
  empId: string;
  title: string;
  description: string;
  category: string;
  measure: string;
  targetValue: string;
  baseline: string;
  weight: number;
  cycle: string;
  deadline: string;
  manager: string;
  status: GoalStatus;
  completionPercent: number;
  submittedOn: string;
  approvedOn?: string;
}

let _store: PerformanceGoal[] = [
  {
    id: "GOAL-2026-001", empId: "RUD-2024-0847",
    title: "Increase Horizon Foods campaign conversion by 18%",
    description: "Drive conversion rate from 2.4% to 2.83% through A/B testing and creative optimisation across paid channels.",
    category: "Business", measure: "Conversion Rate", targetValue: "2.83%", baseline: "2.4%",
    weight: 30, cycle: "FY27 H1", deadline: "2026-09-30", manager: "Priya Menon",
    status: "On Track", completionPercent: 62, submittedOn: "2026-04-05", approvedOn: "2026-04-08",
  },
  {
    id: "GOAL-2026-002", empId: "RUD-2024-0847",
    title: "Earn AWS Cloud Practitioner certification",
    description: "Complete the AWS CCP exam to strengthen cloud literacy for MarTech integration projects.",
    category: "Innovation", measure: "Certification Earned", targetValue: "Pass", baseline: "Not started",
    weight: 20, cycle: "FY27 H1", deadline: "2026-08-31", manager: "Priya Menon",
    status: "At Risk", completionPercent: 35, submittedOn: "2026-04-05", approvedOn: "2026-04-08",
  },
  {
    id: "GOAL-2026-003", empId: "RUD-2024-0847",
    title: "Mentor 2 junior associates in MarTech stack",
    description: "Conduct bi-weekly 1:1s and set a learning path for Priya Sharma and Karan Mehta on HubSpot + Braze.",
    category: "People & Leadership", measure: "Associates Mentored", targetValue: "2", baseline: "0",
    weight: 15, cycle: "FY27 H1", deadline: "2026-09-30", manager: "Priya Menon",
    status: "On Track", completionPercent: 55, submittedOn: "2026-04-05", approvedOn: "2026-04-08",
  },
  {
    id: "GOAL-2026-004", empId: "RUD-2024-0847",
    title: "Reduce campaign reporting turnaround to 24 hours",
    description: "Automate weekly performance decks using Looker Studio + Google Sheets connectors to cut manual effort.",
    category: "Operational Excellence", measure: "Report Turnaround Hours", targetValue: "24h", baseline: "72h",
    weight: 20, cycle: "FY27 H1", deadline: "2026-07-31", manager: "Priya Menon",
    status: "On Track", completionPercent: 80, submittedOn: "2026-04-05", approvedOn: "2026-04-08",
  },
  {
    id: "GOAL-2026-005", empId: "RUD-2024-0847",
    title: "Achieve client NPS of 72+ for Horizon Foods account",
    description: "Improve client satisfaction through faster response SLAs, proactive reporting, and QBR delivery.",
    category: "Customer", measure: "Client NPS Score", targetValue: "72", baseline: "66",
    weight: 15, cycle: "FY27 H1", deadline: "2026-09-30", manager: "Priya Menon",
    status: "On Track", completionPercent: 48, submittedOn: "2026-04-05", approvedOn: "2026-04-08",
  },
];

export function getGoals(empId?: string): PerformanceGoal[] {
  const all = [..._store];
  return empId ? all.filter(g => g.empId === empId) : all;
}

export function addGoal(goal: PerformanceGoal): void {
  _store = [goal, ..._store];
}

export function updateGoalProgress(id: string, pct: number): void {
  _store = _store.map(g =>
    g.id !== id ? g : {
      ...g,
      completionPercent: pct,
      status: pct >= 100 ? "Achieved" : pct >= 60 ? "On Track" : "At Risk",
    },
  );
}
