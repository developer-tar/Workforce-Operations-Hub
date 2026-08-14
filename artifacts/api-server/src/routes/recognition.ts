import { Router } from "express";
import { db } from "@workspace/db";
import {
  recognitionNominationsTable,
  recognitionAwardsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const BADGES = [
  "Star of the Month",
  "Innovation Champion",
  "Client Hero",
  "Team Player",
  "Learning Leader",
  "Delivery Excellence",
  "Spot Award",
];

const mapAward = (a: typeof recognitionAwardsTable.$inferSelect) => ({
  ...a,
  cashAmount: Number(a.cashAmount),
});

const CreateNominationBody = z.object({
  nomineeId: z.number().int().positive(),
  awardType: z.string().min(1),
  message: z.string().min(1),
});

const SpotAwardBody = z.object({
  employeeId: z.number().int().positive(),
  awardType: z.string().min(1),
  message: z.string().optional(),
  cashAmount: z.number().nonnegative().default(0),
  points: z.number().int().nonnegative().default(0),
});

router.get("/recognition/nominations", async (req, res) => {
  try {
    const nominations = await db.select().from(recognitionNominationsTable)
      .orderBy(recognitionNominationsTable.id);
    return res.json(nominations);
  } catch (err) {
    req.log.error({ err }, "Error listing nominations");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/recognition/nominations", async (req, res) => {
  try {
    const body = CreateNominationBody.parse(req.body);
    const [nomination] = await db.insert(recognitionNominationsTable).values({
      nominatorId: scopedEmployeeId(req),
      nomineeId: body.nomineeId,
      awardType: body.awardType,
      message: body.message,
    }).returning();
    return res.status(201).json(nomination);
  } catch (err) {
    req.log.error({ err }, "Error creating nomination");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/recognition/nominations/:id/endorse", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const [updated] = await db.update(recognitionNominationsTable).set({
      status: "endorsed",
      endorsedBy: scopedEmployeeId(req),
    }).where(eq(recognitionNominationsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error endorsing nomination");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/recognition/nominations/:id/approve", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const approverId = scopedEmployeeId(req);
    const [existing] = await db.select().from(recognitionNominationsTable)
      .where(eq(recognitionNominationsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });
    if (existing.status === "approved") {
      return res.status(409).json({ error: "Nomination already approved" });
    }
    const [updated] = await db.update(recognitionNominationsTable).set({
      status: "approved",
      approvedBy: approverId,
    }).where(eq(recognitionNominationsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    const [award] = await db.insert(recognitionAwardsTable).values({
      nominationId: updated.id,
      employeeId: updated.nomineeId,
      awardType: updated.awardType,
      message: updated.message,
      points: 100,
      awardedBy: approverId,
      awardedDate: new Date().toISOString().split("T")[0],
    }).returning();
    return res.json({ nomination: updated, award: mapAward(award) });
  } catch (err) {
    req.log.error({ err }, "Error approving nomination");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/recognition/awards", async (req, res) => {
  try {
    const awards = await db.select().from(recognitionAwardsTable)
      .orderBy(recognitionAwardsTable.id);
    return res.json(awards.map(mapAward));
  } catch (err) {
    req.log.error({ err }, "Error listing awards");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recognition/badges", async (req, res) => {
  try {
    return res.json(BADGES);
  } catch (err) {
    req.log.error({ err }, "Error listing badges");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recognition/leaderboard", async (req, res) => {
  try {
    const awards = await db.select().from(recognitionAwardsTable);
    const totals = new Map<number, { employeeId: number; points: number; awards: number }>();
    for (const a of awards) {
      const cur = totals.get(a.employeeId) ?? { employeeId: a.employeeId, points: 0, awards: 0 };
      cur.points += a.points;
      cur.awards += 1;
      totals.set(a.employeeId, cur);
    }
    const leaderboard = Array.from(totals.values()).sort((a, b) => b.points - a.points);
    return res.json(leaderboard);
  } catch (err) {
    req.log.error({ err }, "Error fetching leaderboard");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/recognition/spot-awards", requireRole("admin"), async (req, res) => {
  try {
    const body = SpotAwardBody.parse(req.body);
    const [award] = await db.insert(recognitionAwardsTable).values({
      employeeId: body.employeeId,
      awardType: body.awardType,
      message: body.message,
      points: body.points,
      cashAmount: body.cashAmount.toString(),
      awardedBy: scopedEmployeeId(req),
      awardedDate: new Date().toISOString().split("T")[0],
    }).returning();
    return res.status(201).json(mapAward(award));
  } catch (err) {
    req.log.error({ err }, "Error creating spot award");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
