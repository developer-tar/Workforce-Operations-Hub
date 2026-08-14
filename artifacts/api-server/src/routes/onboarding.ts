import { Router } from "express";
import { db } from "@workspace/db";
import {
  onboardingTasksTable,
  onboardingChecklistsTable,
  employeesTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CreateChecklistBody = z.object({
  name: z.string().min(1),
  assignedTo: z.string().min(1),
  description: z.string().optional(),
});

const UpdateTaskBody = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  assignedTo: z.string().optional(),
  status: z.string().optional(),
  dueDate: z.string().optional(),
});

const StartOnboardingBody = z.object({
  employeeId: z.number().int().positive(),
});

const DEFAULT_TASKS = [
  { title: "Provision laptop & IT assets", assignedTo: "IT" },
  { title: "Create email & system accounts", assignedTo: "IT" },
  { title: "Fill personal & bank details", assignedTo: "employee" },
  { title: "Submit emergency contact & documents", assignedTo: "employee" },
  { title: "POSH acknowledgement", assignedTo: "employee" },
  { title: "Issue ID card & assign buddy", assignedTo: "HR" },
  { title: "Add to payroll & set leave balance", assignedTo: "Finance" },
];

router.get("/onboarding/tasks", async (req, res) => {
  try {
    const empId = scopedEmployeeId(req);
    const assignedTo = typeof req.query.assignedTo === "string" ? req.query.assignedTo : undefined;
    let tasks = await db.select().from(onboardingTasksTable)
      .where(eq(onboardingTasksTable.employeeId, empId));
    if (assignedTo) tasks = tasks.filter(t => t.assignedTo === assignedTo);
    return res.json(tasks);
  } catch (err) {
    req.log.error({ err }, "Error listing onboarding tasks");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/onboarding/tasks", requireRole("admin"), async (req, res) => {
  try {
    const body = UpdateTaskBody.parse(req.body);
    const id = Number(req.query.id ?? req.body.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const [updated] = await db.update(onboardingTasksTable).set(body)
      .where(eq(onboardingTasksTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating onboarding task");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/onboarding/tasks/:id/complete", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const [updated] = await db.update(onboardingTasksTable).set({
      status: "completed",
      completedDate: new Date().toISOString().split("T")[0],
    }).where(
      req.user?.role === "admin"
        ? eq(onboardingTasksTable.id, id)
        : and(eq(onboardingTasksTable.id, id), eq(onboardingTasksTable.employeeId, scopedEmployeeId(req))),
    ).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error completing onboarding task");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/onboarding/checklists", async (req, res) => {
  try {
    const checklists = await db.select().from(onboardingChecklistsTable)
      .orderBy(onboardingChecklistsTable.id);
    return res.json(checklists);
  } catch (err) {
    req.log.error({ err }, "Error listing onboarding checklists");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/onboarding/checklists", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateChecklistBody.parse(req.body);
    const [checklist] = await db.insert(onboardingChecklistsTable).values(body).returning();
    return res.status(201).json(checklist);
  } catch (err) {
    req.log.error({ err }, "Error creating onboarding checklist");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/onboarding/employees", async (req, res) => {
  try {
    const employees = await db.select().from(employeesTable)
      .where(eq(employeesTable.status, "onboarding"));
    return res.json(employees.map(e => ({
      ...e,
      utilizationPercent: e.utilizationPercent === null ? null : Number(e.utilizationPercent),
    })));
  } catch (err) {
    req.log.error({ err }, "Error listing onboarding employees");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/onboarding/start", requireRole("admin"), async (req, res) => {
  try {
    const body = StartOnboardingBody.parse(req.body);
    const today = new Date().toISOString().split("T")[0];
    const created = await db.insert(onboardingTasksTable).values(
      DEFAULT_TASKS.map(t => ({
        employeeId: body.employeeId,
        title: t.title,
        assignedTo: t.assignedTo,
        status: "pending",
        dueDate: today,
      })),
    ).returning();
    return res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Error starting onboarding");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
