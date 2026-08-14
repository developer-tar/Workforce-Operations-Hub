import { Router } from "express";
import { db } from "@workspace/db";
import { announcementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { CreateAnnouncementBody } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

const UpdateAnnouncementBody = z
  .object({
    title: z.string().min(1).max(300).optional(),
    content: z.string().min(1).optional(),
    category: z.string().min(1).max(100).optional(),
    priority: z.string().min(1).max(50).optional(),
    targetAudience: z.string().min(1).max(100).optional(),
    pinned: z.boolean().optional(),
    imageUrl: z.string().max(2000).nullable().optional(),
  })
  .strict();

router.get("/announcements", async (req, res) => {
  try {
    const announcements = await db.select().from(announcementsTable)
      .orderBy(announcementsTable.pinned, announcementsTable.id);
    return res.json(announcements);
  } catch (err) {
    req.log.error({ err }, "Error listing announcements");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/announcements", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateAnnouncementBody.parse(req.body);
    const [announcement] = await db.insert(announcementsTable).values({
      ...body,
      pinned: body.pinned ?? false,
      publishedAt: new Date().toISOString(),
      author: req.user?.name ?? "HR Admin",
    }).returning();
    return res.status(201).json(announcement);
  } catch (err) {
    req.log.error({ err }, "Error creating announcement");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/announcements/:id", async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const [announcement] = await db.select().from(announcementsTable).where(eq(announcementsTable.id, id));
    if (!announcement) return res.status(404).json({ error: "Not found" });
    return res.json(announcement);
  } catch (err) {
    req.log.error({ err }, "Error fetching announcement");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/announcements/:id", requireRole("admin"), async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const body = UpdateAnnouncementBody.parse(req.body);
    const [updated] = await db
      .update(announcementsTable)
      .set(body)
      .where(eq(announcementsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating announcement");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/announcements/:id", requireRole("admin"), async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const [deleted] = await db
      .delete(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .returning();
    if (!deleted) return res.status(404).json({ error: "Not found" });
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error deleting announcement");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
