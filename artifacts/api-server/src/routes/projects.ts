import { Router } from "express";
import type { Request } from "express";
import { db } from "@workspace/db";
import { projectsTable, tasksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateProjectBody,
  GetProjectParams,
  UpdateProjectBody,
  UpdateProjectParams,
} from "@workspace/api-zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapProject = (p: typeof projectsTable.$inferSelect) => ({
  ...p,
  completionPercent: Number(p.completionPercent),
});

/**
 * Projects visible to the signed-in user:
 * - admin: all projects
 * - client: projects whose code matches their client code
 * - employee: projects they have tasks assigned on
 */
async function visibleProjects(req: Request): Promise<(typeof projectsTable.$inferSelect)[]> {
  const user = req.user;
  const all = await db.select().from(projectsTable);
  if (user?.role === "admin") return all;
  if (user?.role === "client") {
    if (!user.clientCode) return [];
    return all.filter(p => p.code === user.clientCode);
  }
  if (user?.role === "employee") {
    const ownId = scopedEmployeeId(req);
    if (ownId <= 0) return [];
    const myTasks = await db.select({ projectId: tasksTable.projectId })
      .from(tasksTable)
      .where(eq(tasksTable.assigneeId, ownId));
    const projectIds = new Set(myTasks.map(t => t.projectId));
    return all.filter(p => projectIds.has(p.id));
  }
  return [];
}

router.get("/projects/summary", async (req, res) => {
  try {
    const all = await visibleProjects(req);
    const summary = {
      total: all.length,
      active: all.filter(p => p.status === "active").length,
      atRisk: all.filter(p => p.healthStatus === "red").length,
      onHold: all.filter(p => p.status === "on_hold").length,
      completed: all.filter(p => p.status === "completed").length,
      totalEscalations: all.reduce((sum, p) => sum + (p.escalations ?? 0), 0),
    };
    return res.json(summary);
  } catch (err) {
    req.log.error({ err }, "Error fetching projects summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/projects", async (req, res) => {
  try {
    const projects = await visibleProjects(req);
    return res.json(projects.map(mapProject));
  } catch (err) {
    req.log.error({ err }, "Error listing projects");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/projects", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateProjectBody.parse(req.body);
    const [project] = await db.insert(projectsTable).values(body).returning();
    return res.status(201).json(mapProject(project));
  } catch (err) {
    req.log.error({ err }, "Error creating project");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/projects/:id", async (req, res) => {
  try {
    const { id } = GetProjectParams.parse({ id: Number(req.params.id) });
    const projects = await visibleProjects(req);
    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ error: "Not found" });
    return res.json(mapProject(project));
  } catch (err) {
    req.log.error({ err }, "Error fetching project");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/projects/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = UpdateProjectParams.parse({ id: Number(req.params.id) });
    const body = UpdateProjectBody.parse(req.body);
    const { completionPercent, ...rest } = body;
    const update = {
      ...rest,
      // numeric() columns are persisted as strings by drizzle
      ...(completionPercent !== undefined ? { completionPercent: String(completionPercent) } : {}),
    };
    const [updated] = await db.update(projectsTable).set(update).where(eq(projectsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapProject(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating project");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
