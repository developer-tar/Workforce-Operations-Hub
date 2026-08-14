import { Router } from "express";
import { db } from "@workspace/db";
import { employeeCertificationsTable } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CreateCertificationBody = z.object({
  name: z.string().min(1),
  issuingBody: z.string().min(1),
  credentialId: z.string().optional(),
  category: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  credentialUrl: z.string().optional(),
  status: z.string().optional(),
});

const UpdateCertificationBody = z.object({
  name: z.string().min(1).optional(),
  issuingBody: z.string().min(1).optional(),
  credentialId: z.string().optional(),
  category: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  credentialUrl: z.string().optional(),
  status: z.string().optional(),
});

router.get("/certifications", async (req, res) => {
  try {
    const certifications = await db.select().from(employeeCertificationsTable)
      .where(eq(employeeCertificationsTable.employeeId, scopedEmployeeId(req)))
      .orderBy(employeeCertificationsTable.id);
    return res.json(certifications);
  } catch (err) {
    req.log.error({ err }, "Error listing certifications");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/certifications", async (req, res) => {
  try {
    const body = CreateCertificationBody.parse(req.body);
    const [certification] = await db.insert(employeeCertificationsTable).values({
      ...body,
      employeeId: scopedEmployeeId(req),
    }).returning();
    return res.status(201).json(certification);
  } catch (err) {
    req.log.error({ err }, "Error adding certification");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/certifications/expiring-soon", async (req, res) => {
  try {
    const certifications = await db.select().from(employeeCertificationsTable)
      .where(eq(employeeCertificationsTable.employeeId, scopedEmployeeId(req)));
    const now = new Date();
    const withDays = certifications
      .filter(c => c.expiryDate)
      .map(c => {
        const expiry = new Date(c.expiryDate as string);
        const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return { ...c, daysUntilExpiry };
      })
      .filter(c => c.daysUntilExpiry <= 90 && c.daysUntilExpiry >= 0)
      .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
    return res.json(withDays);
  } catch (err) {
    req.log.error({ err }, "Error listing expiring certifications");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/certifications/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = UpdateCertificationBody.parse(req.body);
    const [updated] = await db.update(employeeCertificationsTable)
      .set(body)
      .where(
        req.user?.role === "admin"
          ? eq(employeeCertificationsTable.id, id)
          : and(eq(employeeCertificationsTable.id, id), eq(employeeCertificationsTable.employeeId, scopedEmployeeId(req))),
      )
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating certification");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/certifications/:id/verify", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const [updated] = await db.update(employeeCertificationsTable)
      .set({
        verified: true,
        verifiedBy: req.user?.name ?? "HR Admin",
        verifiedAt: new Date().toISOString(),
      })
      .where(eq(employeeCertificationsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error verifying certification");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/certifications/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const [deleted] = await db.delete(employeeCertificationsTable)
      .where(
        req.user?.role === "admin"
          ? eq(employeeCertificationsTable.id, id)
          : and(eq(employeeCertificationsTable.id, id), eq(employeeCertificationsTable.employeeId, scopedEmployeeId(req))),
      )
      .returning();
    if (!deleted) return res.status(404).json({ error: "Not found" });
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting certification");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
