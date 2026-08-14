import { Router } from "express";
import { db } from "@workspace/db";
import { approvalsTable, activityFeedTable, meetingsTable, complianceItemsTable, tasksTable, leaveApplicationsTable, coursesTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res) => {
  try {
    // Pending-approvals count uses the same owner scope as /approvals.
    let pendingApprovalsCount = 0;
    if (req.user?.role === "admin") {
      const [row] = await db.select({ count: count() }).from(approvalsTable).where(eq(approvalsTable.status, "pending"));
      pendingApprovalsCount = Number(row?.count ?? 0);
    } else if (req.user?.userId) {
      const [row] = await db.select({ count: count() }).from(approvalsTable)
        .where(and(eq(approvalsTable.status, "pending"), eq(approvalsTable.requestedByUserId, req.user.userId)));
      pendingApprovalsCount = Number(row?.count ?? 0);
    }
    const [tasksDue] = await db.select({ count: count() }).from(tasksTable).where(eq(tasksTable.status, "open"));
    const [learningDeadlines] = await db.select({ count: count() }).from(coursesTable).where(eq(coursesTable.mandatory, true));
    const [pendingLeave] = await db.select({ count: count() }).from(leaveApplicationsTable).where(eq(leaveApplicationsTable.status, "pending"));
    const [complianceAlerts] = await db.select({ count: count() }).from(complianceItemsTable).where(eq(complianceItemsTable.status, "overdue"));

    res.json({
      pendingApprovals: pendingApprovalsCount,
      activeProgrammes: 8,
      meetingsToday: 3,
      complianceAlerts: Number(complianceAlerts?.count ?? 0),
      learningDeadlines: Number(learningDeadlines?.count ?? 0),
      tasksDue: Number(tasksDue?.count ?? 0),
      openEscalations: 2,
      utilizationPercent: 87.5,
      deliveryRisks: 3,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching dashboard summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/activity", async (req, res) => {
  try {
    const items = await db.select().from(activityFeedTable).orderBy(activityFeedTable.createdAt).limit(20);
    res.json(items.map(i => ({
      id: i.id,
      type: i.type,
      title: i.title,
      description: i.description,
      timestamp: i.timestamp,
      actor: i.actor,
      module: i.module,
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching activity feed");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/approvals-pending", async (req, res) => {
  try {
    // Owner scope is applied in the query, before LIMIT, so a non-admin's
    // approvals are never pushed out of the window by other users' rows.
    let items: (typeof approvalsTable.$inferSelect)[] = [];
    if (req.user?.role === "admin") {
      items = await db.select().from(approvalsTable)
        .where(eq(approvalsTable.status, "pending")).limit(10);
    } else if (req.user?.userId) {
      items = await db.select().from(approvalsTable)
        .where(and(eq(approvalsTable.status, "pending"), eq(approvalsTable.requestedByUserId, req.user.userId)))
        .limit(10);
    }
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Error fetching pending approvals");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/meetings-today", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const items = await db.select().from(meetingsTable).where(eq(meetingsTable.meetingDate, today));
    res.json(items.map(m => ({
      id: m.id,
      title: m.title,
      startTime: m.startTime,
      endTime: m.endTime,
      organizer: m.organizer,
      platform: m.platform,
      attendeesCount: m.attendeesCount,
      link: m.link,
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching today's meetings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/compliance-tracker", async (req, res) => {
  try {
    const items = await db.select().from(complianceItemsTable).limit(10);
    res.json(items.map(c => ({
      id: c.id,
      title: c.title,
      category: c.category,
      status: c.status,
      dueDate: c.dueDate,
      completionPercent: Number(c.completionPercent),
      mandatory: c.mandatory,
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching compliance tracker");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
