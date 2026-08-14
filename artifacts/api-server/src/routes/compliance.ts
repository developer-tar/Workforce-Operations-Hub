import { Router } from "express";
import { db } from "@workspace/db";
import {
  compliancePoliciesTable,
  complianceAcknowledgementsTable,
  employeesTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CreatePolicyBody = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  document: z.string().optional(),
  description: z.string().optional(),
  mandatory: z.boolean().optional(),
  deadline: z.string().optional(),
  status: z.string().optional(),
});

const UpdatePolicyBody = z.object({
  title: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  document: z.string().optional(),
  description: z.string().optional(),
  mandatory: z.boolean().optional(),
  deadline: z.string().optional(),
  status: z.string().optional(),
});

const CreateAcknowledgementBody = z.object({
  policyId: z.number().int().positive(),
});

router.get("/compliance/policies", async (req, res) => {
  try {
    const policies = await db.select().from(compliancePoliciesTable).orderBy(compliancePoliciesTable.id);
    return res.json(policies);
  } catch (err) {
    req.log.error({ err }, "Error listing compliance policies");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/compliance/policies", requireRole("admin"), async (req, res) => {
  try {
    const body = CreatePolicyBody.parse(req.body);
    const [policy] = await db.insert(compliancePoliciesTable).values({
      ...body,
      publishedBy: req.user?.name ?? "HR Admin",
    }).returning();
    return res.status(201).json(policy);
  } catch (err) {
    req.log.error({ err }, "Error creating compliance policy");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/compliance/policies/:id", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = UpdatePolicyBody.parse(req.body);
    const [updated] = await db.update(compliancePoliciesTable)
      .set(body)
      .where(eq(compliancePoliciesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating compliance policy");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/compliance/acknowledgements", async (req, res) => {
  try {
    const acknowledgements = await db.select().from(complianceAcknowledgementsTable)
      .where(eq(complianceAcknowledgementsTable.employeeId, scopedEmployeeId(req)));
    return res.json(acknowledgements);
  } catch (err) {
    req.log.error({ err }, "Error listing compliance acknowledgements");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/compliance/acknowledgements", async (req, res) => {
  try {
    const body = CreateAcknowledgementBody.parse(req.body);
    const employeeId = scopedEmployeeId(req);
    const existing = await db.select().from(complianceAcknowledgementsTable)
      .where(and(
        eq(complianceAcknowledgementsTable.employeeId, employeeId),
        eq(complianceAcknowledgementsTable.policyId, body.policyId),
      ));
    if (existing.length > 0) return res.status(200).json(existing[0]);
    const [acknowledgement] = await db.insert(complianceAcknowledgementsTable).values({
      policyId: body.policyId,
      employeeId,
      acknowledged: true,
      acknowledgedAt: new Date().toISOString(),
    }).returning();
    return res.status(201).json(acknowledgement);
  } catch (err) {
    req.log.error({ err }, "Error creating compliance acknowledgement");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/compliance/status", requireRole("admin"), async (req, res) => {
  try {
    const policies = await db.select().from(compliancePoliciesTable)
      .where(eq(compliancePoliciesTable.status, "active"));
    const mandatory = policies.filter(p => p.mandatory);
    const employees = await db.select().from(employeesTable)
      .where(eq(employeesTable.status, "active"));
    const acknowledgements = await db.select().from(complianceAcknowledgementsTable);

    const policyStatus = policies.map(policy => {
      const acked = acknowledgements.filter(a => a.policyId === policy.id);
      const percent = employees.length > 0
        ? Math.round((acked.length / employees.length) * 100)
        : 0;
      const ackedIds = new Set(acked.map(a => a.employeeId));
      const nonCompliant = employees
        .filter(e => !ackedIds.has(e.id))
        .map(e => ({
          employeeId: e.id,
          name: `${e.firstName} ${e.lastName}`,
          department: e.department,
        }));
      return {
        policyId: policy.id,
        title: policy.title,
        category: policy.category,
        mandatory: policy.mandatory,
        acknowledgedCount: acked.length,
        totalEmployees: employees.length,
        acknowledgedPercent: percent,
        nonCompliant,
      };
    });

    const totalMandatory = mandatory.length * employees.length;
    const mandatoryAcked = acknowledgements.filter(a =>
      mandatory.some(p => p.id === a.policyId)).length;
    const overallPercent = totalMandatory > 0
      ? Math.round((mandatoryAcked / totalMandatory) * 100)
      : 0;

    return res.json({
      overallCompliancePercent: overallPercent,
      totalPolicies: policies.length,
      mandatoryPolicies: mandatory.length,
      totalEmployees: employees.length,
      policies: policyStatus,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching compliance status");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/compliance/dashboard", requireRole("admin"), async (req, res) => {
  try {
    const policies = await db.select().from(compliancePoliciesTable)
      .where(eq(compliancePoliciesTable.status, "active"));
    const mandatory = policies.filter(p => p.mandatory);
    const employees = await db.select().from(employeesTable)
      .where(eq(employeesTable.status, "active"));
    const acknowledgements = await db.select().from(complianceAcknowledgementsTable);

    // Overall acknowledged percentage across all mandatory policy/employee pairs.
    const totalMandatoryPairs = mandatory.length * employees.length;
    const mandatoryPolicyIds = new Set(mandatory.map(p => p.id));
    const mandatoryAcked = acknowledgements.filter(a => mandatoryPolicyIds.has(a.policyId)).length;
    const acknowledgedPct = totalMandatoryPairs > 0
      ? Math.round((mandatoryAcked / totalMandatoryPairs) * 100)
      : 0;

    // Employees with at least one unacknowledged mandatory policy.
    const overdue = employees
      .map(e => {
        const ackedPolicyIds = new Set(
          acknowledgements.filter(a => a.employeeId === e.id).map(a => a.policyId),
        );
        const outstanding = mandatory.filter(p => !ackedPolicyIds.has(p.id));
        if (outstanding.length === 0) return null;
        return {
          employeeId: e.id,
          name: `${e.firstName} ${e.lastName}`,
          department: e.department,
          unacknowledgedPolicies: outstanding.map(p => ({ policyId: p.id, title: p.title })),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return res.json({
      totalPolicies: policies.length,
      mandatoryPolicies: mandatory.length,
      totalEmployees: employees.length,
      acknowledgedPct,
      overdue,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching compliance dashboard");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
