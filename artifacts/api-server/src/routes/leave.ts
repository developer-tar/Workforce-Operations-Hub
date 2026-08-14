import { Router } from "express";
import { db } from "@workspace/db";
import {
  leaveApplicationsTable,
  leaveTypesTable,
  holidaysTable,
  employeesTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { ApplyLeaveBody } from "@workspace/api-zod";
import { z } from "zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapLeave = (l: typeof leaveApplicationsTable.$inferSelect) => ({
  ...l,
  days: Number(l.days),
});

const DecisionBody = z.object({ comment: z.string().optional() });

router.get("/leave/balance", async (req, res) => {
  try {
    const applications = await db.select().from(leaveApplicationsTable)
      .where(eq(leaveApplicationsTable.employeeId, scopedEmployeeId(req)));
    const approved = applications.filter(a => a.status === "approved");
    const annualUsed = approved.filter(a => a.leaveType === "annual").reduce((s, a) => s + Number(a.days), 0);
    const sickUsed = approved.filter(a => a.leaveType === "sick").reduce((s, a) => s + Number(a.days), 0);
    const casualUsed = approved.filter(a => a.leaveType === "casual").reduce((s, a) => s + Number(a.days), 0);

    res.json({
      annual: Math.max(0, 18 - annualUsed),
      sick: Math.max(0, 12 - sickUsed),
      casual: Math.max(0, 8 - casualUsed),
      compensatory: 2,
      maternity: 0,
      paternity: 0,
      totalAvailable: Math.max(0, 18 - annualUsed) + Math.max(0, 12 - sickUsed) + Math.max(0, 8 - casualUsed) + 2,
      totalUsed: annualUsed + sickUsed + casualUsed,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching leave balance");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leave/types", async (req, res) => {
  try {
    const types = await db.select().from(leaveTypesTable).orderBy(leaveTypesTable.id);
    res.json(types.map(t => ({ ...t, defaultAllowance: Number(t.defaultAllowance) })));
  } catch (err) {
    req.log.error({ err }, "Error listing leave types");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leave/holidays", async (req, res) => {
  try {
    const holidays = await db.select().from(holidaysTable)
      .where(eq(holidaysTable.year, 2026))
      .orderBy(holidaysTable.date);
    res.json(holidays);
  } catch (err) {
    req.log.error({ err }, "Error listing holidays");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leave/applications", async (req, res) => {
  try {
    const applications = await db.select().from(leaveApplicationsTable)
      .where(eq(leaveApplicationsTable.employeeId, scopedEmployeeId(req)));
    res.json(applications.map(mapLeave));
  } catch (err) {
    req.log.error({ err }, "Error listing leave applications");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/leave/applications", async (req, res) => {
  try {
    const body = ApplyLeaveBody.parse(req.body);
    const from = new Date(body.fromDate);
    const to = new Date(body.toDate);
    const days = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const [application] = await db.insert(leaveApplicationsTable).values({
      ...body,
      employeeId: scopedEmployeeId(req),
      days: days.toString(),
      appliedDate: new Date().toISOString().split("T")[0],
    }).returning();
    res.status(201).json(mapLeave(application));
  } catch (err) {
    req.log.error({ err }, "Error applying for leave");
    res.status(400).json({ error: "Invalid request" });
  }
});

// HR/admin: view all leave applications with employee names, optional ?status= filter
router.get("/leave/admin/all", async (req, res) => {
  try {
    const rows = await db.select({
      application: leaveApplicationsTable,
      firstName: employeesTable.firstName,
      lastName: employeesTable.lastName,
      employeeCode: employeesTable.employeeId,
    })
      .from(leaveApplicationsTable)
      .leftJoin(employeesTable, eq(leaveApplicationsTable.employeeId, employeesTable.id))
      .orderBy(leaveApplicationsTable.id);

    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const filtered = status ? rows.filter(r => r.application.status === status) : rows;

    res.json(filtered.map(r => ({
      ...mapLeave(r.application),
      employeeName: [r.firstName, r.lastName].filter(Boolean).join(" ") || null,
      employeeCode: r.employeeCode ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Error listing all leave applications");
    res.status(500).json({ error: "Internal server error" });
  }
});

// HR/admin: approve a pending application
router.patch("/leave/applications/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = DecisionBody.parse(req.body ?? {});
    const [application] = await db.select().from(leaveApplicationsTable)
      .where(eq(leaveApplicationsTable.id, id));
    if (!application) return res.status(404).json({ error: "Not found" });
    if (application.status !== "pending") {
      return res.status(409).json({ error: "Application already decided" });
    }
    const [updated] = await db.update(leaveApplicationsTable).set({
      status: "approved",
      approvedBy: req.user?.email ?? null,
      comments: body.comment ?? application.comments,
    }).where(eq(leaveApplicationsTable.id, id)).returning();
    return res.json(mapLeave(updated));
  } catch (err) {
    req.log.error({ err }, "Error approving leave application");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// HR/admin: reject a pending application
router.patch("/leave/applications/:id/reject", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const body = DecisionBody.parse(req.body ?? {});
    const [application] = await db.select().from(leaveApplicationsTable)
      .where(eq(leaveApplicationsTable.id, id));
    if (!application) return res.status(404).json({ error: "Not found" });
    if (application.status !== "pending") {
      return res.status(409).json({ error: "Application already decided" });
    }
    const [updated] = await db.update(leaveApplicationsTable).set({
      status: "rejected",
      approvedBy: req.user?.email ?? null,
      comments: body.comment ?? application.comments,
    }).where(eq(leaveApplicationsTable.id, id)).returning();
    return res.json(mapLeave(updated));
  } catch (err) {
    req.log.error({ err }, "Error rejecting leave application");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// Owner (or admin): cancel own pending application
router.patch("/leave/applications/:id/cancel", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const where = req.user?.role === "admin"
      ? eq(leaveApplicationsTable.id, id)
      : and(eq(leaveApplicationsTable.id, id), eq(leaveApplicationsTable.employeeId, scopedEmployeeId(req)));
    const [application] = await db.select().from(leaveApplicationsTable).where(where);
    if (!application) return res.status(404).json({ error: "Not found" });
    if (application.status !== "pending") {
      return res.status(409).json({ error: "Only pending applications can be cancelled" });
    }
    const [updated] = await db.update(leaveApplicationsTable).set({
      status: "cancelled",
    }).where(eq(leaveApplicationsTable.id, id)).returning();
    return res.json(mapLeave(updated));
  } catch (err) {
    req.log.error({ err }, "Error cancelling leave application");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
