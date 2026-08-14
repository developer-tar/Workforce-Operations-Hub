import { Router } from "express";
import { db } from "@workspace/db";
import { reimbursementClaimsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CATEGORIES = [
  "Travel & Conveyance",
  "Food & Entertainment",
  "Mobile/Internet",
  "Training & Certifications",
  "Medical",
  "Relocation",
  "WFH Office Supplies",
];

const mapClaim = (c: typeof reimbursementClaimsTable.$inferSelect) => ({
  ...c,
  amount: Number(c.amount),
});

const CreateClaimBody = z.object({
  category: z.string().min(1),
  amount: z.number().positive(),
  description: z.string().min(1),
  receiptUrl: z.string().optional(),
  expenseDate: z.string().min(1),
});

const CommentBody = z.object({
  comment: z.string().optional(),
});

const PayBody = z.object({
  paymentDate: z.string().min(1),
  transactionRef: z.string().min(1),
});

router.get("/reimbursements/claims", async (req, res) => {
  try {
    const claims = await db.select().from(reimbursementClaimsTable)
      .where(eq(reimbursementClaimsTable.employeeId, scopedEmployeeId(req)));
    return res.json(claims.map(mapClaim));
  } catch (err) {
    req.log.error({ err }, "Error listing reimbursement claims");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/reimbursements/claims", async (req, res) => {
  try {
    const body = CreateClaimBody.parse(req.body);
    const [claim] = await db.insert(reimbursementClaimsTable).values({
      ...body,
      amount: body.amount.toString(),
      employeeId: scopedEmployeeId(req),
      submittedDate: new Date().toISOString().split("T")[0],
    }).returning();
    return res.status(201).json(mapClaim(claim));
  } catch (err) {
    req.log.error({ err }, "Error creating reimbursement claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/reimbursements/claims/:id/approve", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const body = CommentBody.parse(req.body ?? {});
    const [updated] = await db.update(reimbursementClaimsTable).set({
      status: "approved",
      comment: body.comment,
      approvedDate: new Date().toISOString().split("T")[0],
    }).where(eq(reimbursementClaimsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapClaim(updated));
  } catch (err) {
    req.log.error({ err }, "Error approving reimbursement claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/reimbursements/claims/:id/reject", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const body = CommentBody.parse(req.body ?? {});
    const [updated] = await db.update(reimbursementClaimsTable).set({
      status: "rejected",
      comment: body.comment,
    }).where(eq(reimbursementClaimsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapClaim(updated));
  } catch (err) {
    req.log.error({ err }, "Error rejecting reimbursement claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/reimbursements/claims/:id/pay", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
    const body = PayBody.parse(req.body);
    const [updated] = await db.update(reimbursementClaimsTable).set({
      status: "paid",
      paymentDate: body.paymentDate,
      transactionRef: body.transactionRef,
    }).where(eq(reimbursementClaimsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapClaim(updated));
  } catch (err) {
    req.log.error({ err }, "Error paying reimbursement claim");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/reimbursements/categories", async (req, res) => {
  try {
    return res.json(CATEGORIES);
  } catch (err) {
    req.log.error({ err }, "Error listing reimbursement categories");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/reimbursements/summary", async (req, res) => {
  try {
    const claims = await db.select().from(reimbursementClaimsTable)
      .where(eq(reimbursementClaimsTable.employeeId, scopedEmployeeId(req)));
    const sum = (s: string) => claims.filter(c => c.status === s).reduce((a, c) => a + Number(c.amount), 0);
    return res.json({
      totalClaims: claims.length,
      pending: sum("pending"),
      approved: sum("approved"),
      paid: sum("paid"),
      rejected: sum("rejected"),
      totalAmount: claims.reduce((a, c) => a + Number(c.amount), 0),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching reimbursement summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
