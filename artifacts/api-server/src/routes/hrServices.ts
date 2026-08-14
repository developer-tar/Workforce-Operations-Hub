import { Router } from "express";
import { db } from "@workspace/db";
import {
  hrServiceRequestsTable,
  hrServiceDocumentsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const SERVICE_TYPES = [
  { value: "experience_letter", label: "Experience Letter" },
  { value: "relieving_letter", label: "Relieving Letter" },
  { value: "salary_certificate", label: "Salary Certificate" },
  { value: "form_16", label: "Form 16" },
  { value: "employment_verification", label: "Employment Verification" },
  { value: "address_proof", label: "Address Proof" },
  { value: "bank_noc", label: "Bank NOC" },
  { value: "visa_support", label: "Visa Support" },
  { value: "name_change", label: "Name Change" },
  { value: "policy_clarification", label: "Policy Clarification" },
];

const CreateRequestBody = z.object({
  type: z.string().min(1),
  reason: z.string().optional(),
  urgency: z.enum(["low", "normal", "high"]).optional(),
});

const UpdateRequestBody = z.object({
  status: z.enum(["pending", "in_progress", "completed", "rejected"]).optional(),
  documentUrl: z.string().optional(),
});

router.get("/hr-services/types", async (_req, res) => {
  return res.json(SERVICE_TYPES);
});

router.get("/hr-services/documents", async (req, res) => {
  try {
    const documents = await db.select().from(hrServiceDocumentsTable)
      .where(eq(hrServiceDocumentsTable.employeeId, scopedEmployeeId(req)))
      .orderBy(hrServiceDocumentsTable.id);
    return res.json(documents);
  } catch (err) {
    req.log.error({ err }, "Error listing hr service documents");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/hr-services/requests", async (req, res) => {
  try {
    let requests;
    if (req.user?.role === "admin") {
      requests = await db.select().from(hrServiceRequestsTable).orderBy(hrServiceRequestsTable.id);
    } else {
      requests = await db.select().from(hrServiceRequestsTable)
        .where(eq(hrServiceRequestsTable.employeeId, scopedEmployeeId(req)))
        .orderBy(hrServiceRequestsTable.id);
    }
    return res.json(requests);
  } catch (err) {
    req.log.error({ err }, "Error listing hr service requests");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/hr-services/requests", async (req, res) => {
  try {
    const body = CreateRequestBody.parse(req.body);
    const [request] = await db.insert(hrServiceRequestsTable).values({
      employeeId: scopedEmployeeId(req),
      type: body.type,
      reason: body.reason,
      urgency: body.urgency ?? "normal",
      status: "pending",
    }).returning();
    return res.status(201).json(request);
  } catch (err) {
    req.log.error({ err }, "Error creating hr service request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/hr-services/requests/:id", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = UpdateRequestBody.parse(req.body);
    const [updated] = await db.update(hrServiceRequestsTable)
      .set({
        status: body.status,
        documentUrl: body.documentUrl,
        processedBy: req.user?.name ?? "HR Admin",
      })
      .where(eq(hrServiceRequestsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating hr service request");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
