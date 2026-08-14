import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import auditLogsRouter from "./auditLogs";
import dashboardRouter from "./dashboard";
import employeesRouter from "./employees";
import departmentsRouter from "./departments";
import adminUsersRouter from "./adminUsers";
import projectsRouter from "./projects";
import tasksRouter from "./tasks";
import timesheetsRouter from "./timesheets";
import payrollRouter from "./payroll";
import learningRouter from "./learning";
import performanceRouter from "./performance";
import leaveRouter from "./leave";
import announcementsRouter from "./announcements";
import approvalsRouter from "./approvals";
import helpdeskRouter from "./helpdesk";
import openaiRouter from "./openai";
import onboardingRouter from "./onboarding";
import reimbursementsRouter from "./reimbursements";
import benefitsRouter from "./benefits";
import recognitionRouter from "./recognition";
import complianceRouter from "./compliance";
import certificationsRouter from "./certifications";
import exitRouter from "./exit";
import hrServicesRouter from "./hrServices";
import analyticsRouter from "./analytics";
import clientsRouter from "./clients";
import talentRouter from "./talent";
import notificationsRouter from "./notifications";
import settingsRouter from "./settings";
import { requireAuth, requireRole } from "../middlewares/auth";
import { auditLogger } from "../middlewares/audit";

const router: IRouter = Router();

// Public: health check
router.use(healthRouter);

// P4-06: public read-only API spec (development only; production stays private)
if (process.env.NODE_ENV !== "production") {
  router.get("/openapi.yaml", async (_req, res) => {
    const { readFile } = await import("node:fs/promises");
    const { resolve } = await import("node:path");
    const candidates = [
      resolve(process.cwd(), "../../lib/api-spec/openapi.yaml"),
      resolve(process.cwd(), "lib/api-spec/openapi.yaml"),
    ];
    for (const p of candidates) {
      try {
        const spec = await readFile(p, "utf8");
        return res.type("text/yaml").send(spec);
      } catch {
        // try next candidate
      }
    }
    return res.status(404).json({ error: "Spec not found" });
  });
}

// SEC-12: record every mutation, including auth ones (passwords are redacted)
router.use(auditLogger);

// Auth endpoints (login/logout public; me/change-password/register guard themselves)
router.use(authRouter);

// SEC-01..05: everything below requires a valid, active session
router.use(requireAuth);

router.use(auditLogsRouter);
router.use(dashboardRouter);

// HR / personal data — no client access (guards scoped to path prefixes)
const hrOnly = requireRole("admin", "employee");
// hr/admin-only sub-routes must be guarded BEFORE the broader hrOnly prefix
// so the stricter guard runs first (Express runs matching middleware in order).
const adminOnly = requireRole("admin");
router.use("/performance/calibration", adminOnly);
router.use("/performance/reviews/:id", (req, res, next) => {
  // Manager rating/comments (PATCH) is admin-only; self-assessment reads stay open to hrOnly.
  if (req.method === "PATCH") return adminOnly(req, res, next);
  return next();
});
router.use("/employees", hrOnly);
router.use("/timesheets", hrOnly);
router.use("/payroll", hrOnly);
router.use("/learning", hrOnly);
router.use("/performance", hrOnly);
router.use("/leave", hrOnly);
router.use("/onboarding", hrOnly);
router.use("/reimbursements", hrOnly);
router.use("/benefits", hrOnly);
router.use("/recognition", hrOnly);
router.use("/compliance", hrOnly);
router.use("/certifications", hrOnly);
router.use("/exit", hrOnly);
router.use("/hr-services", hrOnly);

// HR/admin-only sub-paths (payroll runs, org-wide summaries, leave administration).
// Mounted as path-prefixed middleware so they only guard these routes.
// (adminOnly declared above.)
router.use("/payroll/runs", adminOnly);
router.use("/payroll/summary", adminOnly);
router.use("/leave/admin", adminOnly);
router.use("/leave/applications/:id/approve", adminOnly);
router.use("/leave/applications/:id/reject", adminOnly);

router.use(employeesRouter);
router.use(departmentsRouter);
router.use(adminUsersRouter);
router.use(timesheetsRouter);
router.use(payrollRouter);
router.use(learningRouter);
router.use(performanceRouter);
router.use(leaveRouter);

router.use(projectsRouter);
router.use(tasksRouter);
router.use(announcementsRouter);
router.use(approvalsRouter);
router.use(helpdeskRouter);
router.use(openaiRouter);

// New audit modules
router.use(onboardingRouter);
router.use(reimbursementsRouter);
router.use(benefitsRouter);
router.use(recognitionRouter);
router.use(complianceRouter);
router.use(certificationsRouter);
router.use(exitRouter);
router.use(hrServicesRouter);
router.use(analyticsRouter);
router.use(clientsRouter);
router.use(talentRouter);
router.use(notificationsRouter);
router.use(settingsRouter);

export default router;
