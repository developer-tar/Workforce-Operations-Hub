import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db";
import { and, eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/notifications", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const notifications = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userEmail, email))
      .orderBy(desc(notificationsTable.createdAt));
    return res.json(notifications);
  } catch (err) {
    req.log.error({ err }, "Error listing notifications");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/notifications/read-all", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const updated = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.userEmail, email))
      .returning();
    return res.json({ updated: updated.length });
  } catch (err) {
    req.log.error({ err }, "Error marking all notifications read");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/notifications/:id/read", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    if (!/^\d+$/.test(req.params.id)) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const [updated] = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userEmail, email)))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error marking notification read");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/notifications/:id", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    if (!/^\d+$/.test(req.params.id)) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const [deleted] = await db
      .delete(notificationsTable)
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userEmail, email)))
      .returning();
    if (!deleted) return res.status(404).json({ error: "Not found" });
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error deleting notification");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
