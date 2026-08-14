import { Router } from "express";
import { db } from "@workspace/db";
import {
  benefitPlansTable,
  benefitEnrollmentsTable,
  benefitClaimsTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapPlan = (p: typeof benefitPlansTable.$inferSelect) => ({
  ...p,
  coverageAmount: p.coverageAmount === null ? null : Number(p.coverageAmount),
  employeeContribution: Number(p.employeeContribution),
  employerContribution: Number(p.employerContribution),
});

const mapClaim = (c: typeof benefitClaimsTable.$inferSelect) => ({
  ...c,
  amount: Number(c.amount),
});

const EnrollBody = z.object({
  planId: z.number().int().positive(),
});

const UpdateEnrollmentBody = z.object({
  status: z.string().optional(),
});

const CreateClaimBody = z.object({
  planId: z.number().int().positive(),
  amount: z.number().positive(),
  description: z.string().min(1),
  receiptUrl: z.string().optional(),
  claimDate: z.string().min(1),
});

router.get("/benefits/plans", async (req, res) => {
  try {
    const plans = await db.select().from(benefitPlansTable).orderBy(benefitPlansTable.id);
    return res.json(plans.map(mapPlan));
  } catch (err) {
    req.log.error({ err }, "Error listing benefit plans");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/benefits/enrollments", async (req, res) => {
  try {
    const enrollments = await db.select().from(benefitEnrollmentsTable)
      .where(eq(benefitEnrollmentsTable.employeeId, scopedEmployeeId(req)));
    return res.json(enrollments);
  } catch (err) {
    req.log.error({ err }, "Error listing benefit enrollments");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/benefits/enrollments", async (req, res) => {
  try {
    const body = EnrollBody.parse(req.body);
    const [enrollment] = await db.insert(benefitEnrollmentsTable).values({
      employeeId: scopedEmployeeId(req),
      planId: body.planId,
      enrolledDate: new Date().toISOString().split("T")[0],
    }).returning();
    return res.status(201).json(enrollment);
  } catch (err) {
    req.log.error({ err }, "Error creating benefit enrollment");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/benefits/enrollments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const body = UpdateEnrollmentBody.parse(req.body);
    const [updated] = await db.update(benefitEnrollmentsTable).set(body)
      .where(
        req.user?.role === "admin"
          ? eq(benefitEnrollmentsTable.id, id)
          : and(eq(benefitEnrollmentsTable.id, id), eq(benefitEnrollmentsTable.employeeId, scopedEmployeeId(req))),
      ).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating benefit enrollment");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/benefits/claims", async (req, res) => {
  try {
    const claims = await db.select().from(benefitClaimsTable)
      .where(eq(benefitClaimsTable.employeeId, scopedEmployeeId(req)));
    return res.json(claims.map(mapClaim));
  } catch (err) {
    req.log.error({ err }, "Error listing benefit claims");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/benefits/claims", async (req, res) => {
  try {
    const body = CreateClaimBody.parse(req.body);
    const [claim] = await db.insert(benefitClaimsTable).values({
      ...body,
      amount: body.amount.toString(),
      employeeId: scopedEmployeeId(req),
    }).returning();
    return res.status(201).json(mapClaim(claim));
  } catch (err) {
    req.log.error({ err }, "Error creating benefit claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/benefits/claims/:id/approve", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const [updated] = await db.update(benefitClaimsTable).set({
      status: "approved",
      approvedDate: new Date().toISOString().split("T")[0],
    }).where(eq(benefitClaimsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapClaim(updated));
  } catch (err) {
    req.log.error({ err }, "Error approving benefit claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
