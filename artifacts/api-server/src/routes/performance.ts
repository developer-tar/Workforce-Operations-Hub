import { Router } from "express";
import { db } from "@workspace/db";
import {
  performanceGoalsTable,
  performanceReviewsTable,
  performanceCyclesTable,
  employeesTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { CreateGoalBody } from "@workspace/api-zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CreateReviewBody = z.object({
  cycleId: z.number().int().positive(),
  selfRating: z.number().min(0).max(5).optional(),
  selfComments: z.string().max(4000).optional(),
});

const UpdateReviewBody = z.object({
  managerRating: z.number().min(0).max(5).optional(),
  managerComments: z.string().max(4000).optional(),
  status: z.string().max(60).optional(),
  calibrationStatus: z.string().max(60).optional(),
  promotionReadiness: z.string().max(60).optional(),
});

const mapGoal = (g: typeof performanceGoalsTable.$inferSelect) => ({
  ...g,
  completionPercent: Number(g.completionPercent),
  weightage: Number(g.weightage),
});

const mapReview = (r: typeof performanceReviewsTable.$inferSelect) => ({
  ...r,
  selfRating: r.selfRating ? Number(r.selfRating) : null,
  managerRating: r.managerRating ? Number(r.managerRating) : null,
});

router.get("/performance/goals", async (req, res) => {
  try {
    const goals = await db.select().from(performanceGoalsTable).where(eq(performanceGoalsTable.employeeId, scopedEmployeeId(req)));
    res.json(goals.map(mapGoal));
  } catch (err) {
    req.log.error({ err }, "Error listing goals");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/performance/goals", async (req, res) => {
  try {
    const body = CreateGoalBody.parse(req.body);
    const [goal] = await db.insert(performanceGoalsTable).values({
      ...body,
      employeeId: scopedEmployeeId(req),
      weightage: body.weightage?.toString() ?? "10",
    }).returning();
    res.status(201).json(mapGoal(goal));
  } catch (err) {
    req.log.error({ err }, "Error creating goal");
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/performance/reviews", async (req, res) => {
  try {
    const reviews = await db.select().from(performanceReviewsTable).where(eq(performanceReviewsTable.employeeId, scopedEmployeeId(req)));
    res.json(reviews.map(mapReview));
  } catch (err) {
    req.log.error({ err }, "Error listing reviews");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/performance/overview", async (req, res) => {
  try {
    const goals = await db.select().from(performanceGoalsTable).where(eq(performanceGoalsTable.employeeId, scopedEmployeeId(req)));
    const completed = goals.filter(g => g.status === "completed").length;
    const reviews = await db.select().from(performanceReviewsTable).where(eq(performanceReviewsTable.employeeId, scopedEmployeeId(req)));
    const latest = reviews[reviews.length - 1];

    res.json({
      currentRating: latest?.managerRating ? Number(latest.managerRating) : null,
      reviewCycleStatus: latest?.status ?? "not_started",
      goalsCompleted: completed,
      goalsTotal: goals.length,
      promotionEligibility: "eligible",
      nextReviewDate: "2026-06-30",
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching performance overview");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/performance/cycles", async (req, res) => {
  try {
    const cycles = await db.select().from(performanceCyclesTable).orderBy(performanceCyclesTable.id);
    res.json(cycles);
  } catch (err) {
    req.log.error({ err }, "Error listing performance cycles");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/performance/reviews", async (req, res) => {
  try {
    const parsed = CreateReviewBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const employeeId = scopedEmployeeId(req);
    const [cycle] = await db.select().from(performanceCyclesTable).where(eq(performanceCyclesTable.id, parsed.data.cycleId));
    if (!cycle) return res.status(404).json({ error: "Cycle not found" });

    const existing = await db.select().from(performanceReviewsTable).where(and(
      eq(performanceReviewsTable.employeeId, employeeId),
      eq(performanceReviewsTable.cycleId, parsed.data.cycleId),
    ));
    if (existing.length > 0) {
      return res.status(409).json({ error: "A review for this employee and cycle already exists" });
    }

    const [review] = await db.insert(performanceReviewsTable).values({
      employeeId,
      cycleId: cycle.id,
      reviewCycle: cycle.name,
      period: `${cycle.startDate} - ${cycle.endDate}`,
      status: "self_submitted",
      selfRating: parsed.data.selfRating != null ? parsed.data.selfRating.toString() : null,
      selfComments: parsed.data.selfComments ?? null,
    }).returning();
    return res.status(201).json(mapReview(review));
  } catch (err) {
    req.log.error({ err }, "Error creating review");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// PATCH is guarded hr/admin-only via path-prefix middleware in routes/index.ts
router.patch("/performance/reviews/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateReviewBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const { managerRating, ...rest } = parsed.data;
    const updateData: Record<string, unknown> = { ...rest };
    if (managerRating != null) updateData.managerRating = managerRating.toString();
    const [updated] = await db.update(performanceReviewsTable)
      .set(updateData)
      .where(eq(performanceReviewsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapReview(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating review");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// GET calibration is guarded hr/admin-only via path-prefix middleware in routes/index.ts
router.get("/performance/calibration", async (req, res) => {
  try {
    const reviews = await db.select().from(performanceReviewsTable);
    const employees = await db.select().from(employeesTable);
    const deptById = new Map(employees.map(e => [e.id, e.department]));

    const distribution: Record<string, Record<string, number>> = {};
    for (const r of reviews) {
      const dept = deptById.get(r.employeeId) ?? "Unassigned";
      const rating = r.managerRating != null ? Math.round(Number(r.managerRating)).toString() : "unrated";
      distribution[dept] ??= {};
      distribution[dept][rating] = (distribution[dept][rating] ?? 0) + 1;
    }

    const byDepartment = Object.entries(distribution).map(([department, ratings]) => ({
      department,
      ratings,
      total: Object.values(ratings).reduce((a, b) => a + b, 0),
    }));

    res.json({ byDepartment });
  } catch (err) {
    req.log.error({ err }, "Error fetching calibration");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
