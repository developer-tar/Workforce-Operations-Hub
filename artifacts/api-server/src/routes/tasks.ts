import { Router } from "express";
import type { Request } from "express";
import { db } from "@workspace/db";
import { tasksTable, projectsTable, employeesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListTasksQueryParams,
  CreateTaskBody,
  GetTaskParams,
  UpdateTaskBody,
  UpdateTaskParams,
} from "@workspace/api-zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapTask = (t: typeof tasksTable.$inferSelect) => ({
  ...t,
  labels: t.labels ?? [],
});

/**
 * Tasks visible to the signed-in user:
 * - admin: all tasks
 * - employee: tasks assigned to them
 * - client: tasks belonging to their projects (matched by client code)
 */
async function visibleTasks(req: Request): Promise<(typeof tasksTable.$inferSelect)[]> {
  const user = req.user;
  const all = await db.select().from(tasksTable);
  if (user?.role === "admin") return all;
  if (user?.role === "employee") {
    const ownId = scopedEmployeeId(req);
    if (ownId <= 0) return [];
    return all.filter(t => t.assigneeId === ownId);
  }
  if (user?.role === "client") {
    if (!user.clientCode) return [];
    const clientProjects = await db.select({ id: projectsTable.id })
      .from(projectsTable)
      .where(eq(projectsTable.code, user.clientCode));
    const projectIds = new Set(clientProjects.map(p => p.id));
    return all.filter(t => projectIds.has(t.projectId));
  }
  return [];
}

/** True when the signed-in user may modify this task (admin or its assignee). */
function canEditTask(req: Request, task: typeof tasksTable.$inferSelect): boolean {
  if (req.user?.role === "admin") return true;
  if (req.user?.role === "employee") {
    const ownId = scopedEmployeeId(req);
    return ownId > 0 && task.assigneeId === ownId;
  }
  return false;
}

router.get("/tasks", async (req, res) => {
  try {
    const queryParams = ListTasksQueryParams.safeParse(req.query);
    let tasks = await visibleTasks(req);
    if (queryParams.success) {
      const { projectId, status, assigneeId } = queryParams.data;
      if (projectId) tasks = tasks.filter(t => t.projectId === projectId);
      if (status) tasks = tasks.filter(t => t.status === status);
      if (assigneeId) tasks = tasks.filter(t => t.assigneeId === assigneeId);
    }
    return res.json(tasks.map(mapTask));
  } catch (err) {
    req.log.error({ err }, "Error listing tasks");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/tasks", async (req, res) => {
  try {
    const body = CreateTaskBody.parse(req.body);
    // Admins may create tasks for anyone; employees only for themselves and
    // only on projects they are already assigned to.
    if (req.user?.role !== "admin") {
      const ownId = scopedEmployeeId(req);
      if (req.user?.role !== "employee" || ownId <= 0 || body.assigneeId !== ownId) {
        return res.status(403).json({ error: "Insufficient permissions" });
      }
      const existing = await db.select({ projectId: tasksTable.projectId })
        .from(tasksTable)
        .where(eq(tasksTable.assigneeId, ownId));
      if (!existing.some(t => t.projectId === body.projectId)) {
        return res.status(403).json({ error: "Insufficient permissions" });
      }
    }
    // Resolve denormalized names server-side from the referenced records.
    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, body.projectId));
    if (!project) return res.status(400).json({ error: "Unknown project" });
    const [assignee] = await db.select().from(employeesTable).where(eq(employeesTable.id, body.assigneeId));
    if (!assignee) return res.status(400).json({ error: "Unknown assignee" });
    const [task] = await db.insert(tasksTable).values({
      ...body,
      projectName: project.name,
      assigneeName: `${assignee.firstName} ${assignee.lastName}`.trim(),
      labels: [],
    }).returning();
    return res.status(201).json(mapTask(task));
  } catch (err) {
    req.log.error({ err }, "Error creating task");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/tasks/:id", async (req, res) => {
  try {
    const { id } = GetTaskParams.parse({ id: Number(req.params.id) });
    const tasks = await visibleTasks(req);
    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: "Not found" });
    return res.json(mapTask(task));
  } catch (err) {
    req.log.error({ err }, "Error fetching task");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/tasks/:id", async (req, res) => {
  try {
    const { id } = UpdateTaskParams.parse({ id: Number(req.params.id) });
    const body = UpdateTaskBody.parse(req.body);
    const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id));
    if (!task) return res.status(404).json({ error: "Not found" });
    if (!canEditTask(req, task)) return res.status(403).json({ error: "Insufficient permissions" });
    // Non-admin assignees may only report progress on their own task (status).
    // Title, priority, due date and reassignment are project-management
    // decisions reserved for admins.
    if (req.user?.role !== "admin") {
      const attempted = Object.keys(body).filter(k => (body as Record<string, unknown>)[k] !== undefined);
      if (attempted.some(k => k !== "status")) {
        return res.status(403).json({ error: "Insufficient permissions" });
      }
    }
    const [updated] = await db.update(tasksTable).set(body).where(eq(tasksTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapTask(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating task");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
