import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  companySettingsTable,
  notificationSettingsTable,
  userProfileSettingsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const UpdateCompanyBody = z.object({
  companyName: z.string().min(1).optional(),
  logoUrl: z.string().optional(),
  fiscalYearStart: z.string().optional(),
  locations: z.array(z.string()).optional(),
  timezone: z.string().optional(),
  currency: z.string().optional(),
});

const UpdateNotificationSettingsBody = z.object({
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  leaveUpdates: z.boolean().optional(),
  payrollUpdates: z.boolean().optional(),
  announcementUpdates: z.boolean().optional(),
  preferences: z.record(z.string(), z.unknown()).optional(),
});

const UpdateProfileBody = z.object({
  displayName: z.string().optional(),
  phone: z.string().optional(),
  language: z.string().optional(),
  theme: z.string().optional(),
  timezone: z.string().optional(),
});

router.get("/settings/company", async (req, res) => {
  try {
    const [settings] = await db.select().from(companySettingsTable).limit(1);
    return res.json(settings ?? null);
  } catch (err) {
    req.log.error({ err }, "Error fetching company settings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/settings/company", requireRole("admin"), async (req, res) => {
  try {
    const body = UpdateCompanyBody.parse(req.body);
    const [existing] = await db.select().from(companySettingsTable).limit(1);
    if (existing) {
      const [updated] = await db
        .update(companySettingsTable)
        .set(body)
        .where(eq(companySettingsTable.id, existing.id))
        .returning();
      return res.json(updated);
    }
    const [created] = await db
      .insert(companySettingsTable)
      .values({ companyName: body.companyName ?? "Rudlyn Nexus", ...body })
      .returning();
    return res.json(created);
  } catch (err) {
    req.log.error({ err }, "Error updating company settings");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/settings/notifications", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const [settings] = await db
      .select()
      .from(notificationSettingsTable)
      .where(eq(notificationSettingsTable.userEmail, email))
      .limit(1);
    return res.json(settings ?? null);
  } catch (err) {
    req.log.error({ err }, "Error fetching notification settings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/settings/notifications", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const body = UpdateNotificationSettingsBody.parse(req.body);
    const [existing] = await db
      .select()
      .from(notificationSettingsTable)
      .where(eq(notificationSettingsTable.userEmail, email))
      .limit(1);
    if (existing) {
      const [updated] = await db
        .update(notificationSettingsTable)
        .set(body)
        .where(eq(notificationSettingsTable.id, existing.id))
        .returning();
      return res.json(updated);
    }
    const [created] = await db
      .insert(notificationSettingsTable)
      .values({ userEmail: email, ...body })
      .returning();
    return res.json(created);
  } catch (err) {
    req.log.error({ err }, "Error updating notification settings");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/settings/profile", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const [settings] = await db
      .select()
      .from(userProfileSettingsTable)
      .where(eq(userProfileSettingsTable.userEmail, email))
      .limit(1);
    return res.json(settings ?? null);
  } catch (err) {
    req.log.error({ err }, "Error fetching profile settings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/settings/profile", async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ error: "Authentication required" });
    const body = UpdateProfileBody.parse(req.body);
    const [existing] = await db
      .select()
      .from(userProfileSettingsTable)
      .where(eq(userProfileSettingsTable.userEmail, email))
      .limit(1);
    if (existing) {
      const [updated] = await db
        .update(userProfileSettingsTable)
        .set(body)
        .where(eq(userProfileSettingsTable.id, existing.id))
        .returning();
      return res.json(updated);
    }
    const [created] = await db
      .insert(userProfileSettingsTable)
      .values({ userEmail: email, ...body })
      .returning();
    return res.json(created);
  } catch (err) {
    req.log.error({ err }, "Error updating profile settings");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
