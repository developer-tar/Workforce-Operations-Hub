import { Router, type IRouter } from "express";
import { desc, and, eq, gte, lte, type SQL } from "drizzle-orm";
import { db, auditLogsTable } from "@workspace/db";
import { requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/audit-logs", requireRole("admin"), async (req, res) => {
  try {
    const limitRaw = Number(req.query.limit);
    const limit = Number.isInteger(limitRaw) && limitRaw > 0 && limitRaw <= 500 ? limitRaw : 100;

    const conditions: SQL[] = [];
    const actor = req.query.actor;
    if (typeof actor === "string" && actor.length > 0) {
      conditions.push(eq(auditLogsTable.actorEmail, actor));
    }
    const resourceType = req.query.resourceType;
    if (typeof resourceType === "string" && resourceType.length > 0) {
      conditions.push(eq(auditLogsTable.resourceType, resourceType));
    }
    const from = req.query.from;
    if (typeof from === "string" && from.length > 0) {
      const fromDate = new Date(from);
      if (!Number.isNaN(fromDate.getTime())) conditions.push(gte(auditLogsTable.createdAt, fromDate));
    }
    const to = req.query.to;
    if (typeof to === "string" && to.length > 0) {
      const toDate = new Date(to);
      if (!Number.isNaN(toDate.getTime())) conditions.push(lte(auditLogsTable.createdAt, toDate));
    }

    const logs = await db
      .select()
      .from(auditLogsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(auditLogsTable.createdAt))
      .limit(limit);
    return res.json(logs);
  } catch (err) {
    req.log.error({ err }, "Error fetching audit logs");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
