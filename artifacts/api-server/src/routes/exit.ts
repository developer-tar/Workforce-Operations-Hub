import { Router } from "express";
import { db } from "@workspace/db";
import {
  exitRequestsTable,
  exitInterviewsTable,
  exitClearancesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const NOTICE_PERIOD_DAYS = 60;

const mapRequest = (r: typeof exitRequestsTable.$inferSelect) => ({
  ...r,
  settledAmount: r.settledAmount === null ? null : Number(r.settledAmount),
});

const CreateExitRequestBody = z.object({
  reason: z.string().min(1),
  lastWorkingDay: z.string().min(1),
  resignationLetter: z.string().optional(),
});

const ApproveExitBody = z.object({
  status: z.enum(["accepted", "retention_discussion", "rejected"]).optional(),
  counterOffer: z.string().optional(),
});

const CompleteExitBody = z.object({
  finalSettlementDate: z.string().min(1),
  settledAmount: z.number(),
});

const CreateInterviewBody = z.object({
  exitId: z.number().int().positive(),
  employeeId: z.number().int().positive().optional(),
  interviewer: z.string().min(1),
  date: z.string().min(1),
  answers: z.record(z.string(), z.unknown()).optional(),
  notes: z.string().optional(),
});

const UpdateClearanceBody = z.object({
  cleared: z.boolean().optional(),
  remarks: z.string().optional(),
});

router.get("/exit/requests", async (req, res) => {
  try {
    let requests;
    if (req.user?.role === "admin") {
      requests = await db.select().from(exitRequestsTable).orderBy(exitRequestsTable.id);
    } else {
      requests = await db.select().from(exitRequestsTable)
        .where(eq(exitRequestsTable.employeeId, scopedEmployeeId(req)))
        .orderBy(exitRequestsTable.id);
    }
    return res.json(requests.map(mapRequest));
  } catch (err) {
    req.log.error({ err }, "Error listing exit requests");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/exit/requests", async (req, res) => {
  try {
    const body = CreateExitRequestBody.parse(req.body);
    const resignationDate = new Date().toISOString().split("T")[0];
    const [request] = await db.insert(exitRequestsTable).values({
      employeeId: scopedEmployeeId(req),
      reason: body.reason,
      resignationDate,
      lastWorkingDay: body.lastWorkingDay,
      noticePeriodDays: NOTICE_PERIOD_DAYS,
      resignationLetter: body.resignationLetter,
      status: "pending",
    }).returning();
    return res.status(201).json(mapRequest(request));
  } catch (err) {
    req.log.error({ err }, "Error creating exit request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/exit/requests/:id/approve", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = ApproveExitBody.parse(req.body);
    const [updated] = await db.update(exitRequestsTable)
      .set({
        status: body.status ?? "accepted",
        counterOffer: body.counterOffer,
      })
      .where(eq(exitRequestsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapRequest(updated));
  } catch (err) {
    req.log.error({ err }, "Error approving exit request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/exit/requests/:id/complete", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = CompleteExitBody.parse(req.body);
    const [updated] = await db.update(exitRequestsTable)
      .set({
        status: "completed",
        finalSettlementDate: body.finalSettlementDate,
        settledAmount: body.settledAmount.toString(),
      })
      .where(eq(exitRequestsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapRequest(updated));
  } catch (err) {
    req.log.error({ err }, "Error completing exit request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/exit/interviews", requireRole("admin"), async (req, res) => {
  try {
    const interviews = await db.select().from(exitInterviewsTable).orderBy(exitInterviewsTable.id);
    return res.json(interviews);
  } catch (err) {
    req.log.error({ err }, "Error listing exit interviews");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/exit/interviews", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateInterviewBody.parse(req.body);
    let employeeId = body.employeeId;
    if (!employeeId) {
      const [exit] = await db.select().from(exitRequestsTable)
        .where(eq(exitRequestsTable.id, body.exitId));
      if (!exit) return res.status(404).json({ error: "Exit request not found" });
      employeeId = exit.employeeId;
    }
    const [interview] = await db.insert(exitInterviewsTable).values({
      exitId: body.exitId,
      employeeId,
      interviewer: body.interviewer,
      interviewDate: body.date,
      answers: body.answers ? JSON.stringify(body.answers) : null,
      notes: body.notes,
    }).returning();
    return res.status(201).json(interview);
  } catch (err) {
    req.log.error({ err }, "Error creating exit interview");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/exit/clearances/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    if (req.user?.role !== "admin") {
      const [parent] = await db.select().from(exitRequestsTable).where(eq(exitRequestsTable.id, id));
      if (!parent || parent.employeeId !== scopedEmployeeId(req)) {
        return res.status(403).json({ error: "Forbidden" });
      }
    }
    const clearances = await db.select().from(exitClearancesTable)
      .where(eq(exitClearancesTable.exitId, id))
      .orderBy(exitClearancesTable.id);
    return res.json(clearances);
  } catch (err) {
    req.log.error({ err }, "Error listing exit clearances");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/exit/clearances/:id", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = UpdateClearanceBody.parse(req.body);
    const [updated] = await db.update(exitClearancesTable)
      .set({
        cleared: body.cleared === undefined ? undefined : (body.cleared ? "cleared" : "pending"),
        remarks: body.remarks,
        clearedBy: body.cleared ? (req.user?.name ?? "HR Admin") : undefined,
        clearedAt: body.cleared ? new Date().toISOString() : undefined,
      })
      .where(eq(exitClearancesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating exit clearance");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
