import { Router } from "express";
import { db } from "@workspace/db";
import { timesheetsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListTimesheetsQueryParams,
  CreateTimesheetBody,
  GetTimesheetParams,
  UpdateTimesheetBody,
  UpdateTimesheetParams,
} from "@workspace/api-zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapTimesheet = (t: typeof timesheetsTable.$inferSelect) => ({
  ...t,
  totalHours: Number(t.totalHours),
  billableHours: Number(t.billableHours),
  projectEntries: (t.projectEntries as any[]) ?? [],
});

router.get("/timesheets", async (req, res) => {
  try {
    const queryParams = ListTimesheetsQueryParams.safeParse(req.query);
    let timesheets = await db.select().from(timesheetsTable);
    if (req.user?.role === "employee") {
      const empId = scopedEmployeeId(req);
      timesheets = timesheets.filter(t => t.employeeId === empId);
    }
    if (queryParams.success) {
      const { employeeId, week } = queryParams.data;
      if (employeeId && req.user?.role !== "employee") timesheets = timesheets.filter(t => t.employeeId === employeeId);
      if (week) timesheets = timesheets.filter(t => t.weekStartDate === week);
    }
    return res.json(timesheets.map(mapTimesheet));
  } catch (err) {
    req.log.error({ err }, "Error listing timesheets");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/timesheets", async (req, res) => {
  try {
    const body = CreateTimesheetBody.parse(req.body);
    const [timesheet] = await db.insert(timesheetsTable).values({
      ...body,
      employeeId: scopedEmployeeId(req),
      employeeName: req.user?.name ?? "Arjun Sharma",
      totalHours: body.projectEntries.reduce((sum, e: any) => sum + (e.hours ?? 0), 0).toString(),
      billableHours: body.projectEntries.filter((e: any) => e.type === "billable").reduce((sum, e: any) => sum + (e.hours ?? 0), 0).toString(),
      projectEntries: body.projectEntries,
    }).returning();
    return res.status(201).json(mapTimesheet(timesheet));
  } catch (err) {
    req.log.error({ err }, "Error creating timesheet");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/timesheets/:id", async (req, res) => {
  try {
    const { id } = GetTimesheetParams.parse({ id: Number(req.params.id) });
    const [timesheet] = await db.select().from(timesheetsTable).where(eq(timesheetsTable.id, id));
    if (!timesheet) return res.status(404).json({ error: "Not found" });
    return res.json(mapTimesheet(timesheet));
  } catch (err) {
    req.log.error({ err }, "Error fetching timesheet");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/timesheets/:id", async (req, res) => {
  try {
    const { id } = UpdateTimesheetParams.parse({ id: Number(req.params.id) });
    const body = UpdateTimesheetBody.parse(req.body);
    const updateData: any = { ...body };
    if (body.projectEntries) updateData.projectEntries = body.projectEntries;
    const [updated] = await db.update(timesheetsTable).set(updateData).where(eq(timesheetsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapTimesheet(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating timesheet");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
