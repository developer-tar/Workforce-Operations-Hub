import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { talentRequestsTable, talentAllocationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const CreateTalentRequestBody = z.object({
  clientId: z.number().int().positive(),
  role: z.string().min(1),
  skills: z.array(z.string()).optional(),
  experience: z.number().int().min(0).optional(),
  count: z.number().int().positive().optional(),
  startDate: z.string().optional(),
  duration: z.string().optional(),
});

const UpdateTalentRequestBody = z.object({
  status: z.string().optional(),
  shortlistedEmployeeIds: z.array(z.number().int()).optional(),
  approvedIds: z.array(z.number().int()).optional(),
  rejectedIds: z.array(z.number().int()).optional(),
  feedback: z.string().optional(),
});

const CreateAllocationBody = z.object({
  employeeId: z.number().int().positive(),
  clientId: z.number().int().positive(),
  projectName: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
  allocationPercent: z.number().int().min(0).max(100).optional(),
  status: z.string().optional(),
});

router.get("/talent/requests", async (req, res) => {
  try {
    const clientId = Number(req.query.clientId);
    const requests = Number.isInteger(clientId) && clientId > 0
      ? await db.select().from(talentRequestsTable).where(eq(talentRequestsTable.clientId, clientId))
      : await db.select().from(talentRequestsTable);
    return res.json(requests);
  } catch (err) {
    req.log.error({ err }, "Error listing talent requests");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/talent/requests", requireRole("admin", "client"), async (req, res) => {
  try {
    const body = CreateTalentRequestBody.parse(req.body);
    const [request] = await db.insert(talentRequestsTable).values({
      ...body,
      skills: body.skills ?? [],
    }).returning();
    return res.status(201).json(request);
  } catch (err) {
    req.log.error({ err }, "Error creating talent request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/talent/requests/:id", requireRole("admin"), async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const body = UpdateTalentRequestBody.parse(req.body);
    const [updated] = await db.update(talentRequestsTable).set(body).where(eq(talentRequestsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating talent request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/talent/allocations", async (req, res) => {
  try {
    const clientId = Number(req.query.clientId);
    const allocations = Number.isInteger(clientId) && clientId > 0
      ? await db.select().from(talentAllocationsTable).where(eq(talentAllocationsTable.clientId, clientId))
      : await db.select().from(talentAllocationsTable);
    return res.json(allocations);
  } catch (err) {
    req.log.error({ err }, "Error listing talent allocations");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/talent/allocations", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateAllocationBody.parse(req.body);
    const [allocation] = await db.insert(talentAllocationsTable).values(body).returning();
    return res.status(201).json(allocation);
  } catch (err) {
    req.log.error({ err }, "Error creating talent allocation");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
