import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

/** full_admin-only guard (assumes requireAuth already ran). */
function requireFullAdmin(req: Request, res: Response, next: NextFunction): void {
  const u = req.user;
  if (!u) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (u.role !== "admin" || u.adminRole !== "full_admin") {
    res.status(403).json({ error: "Insufficient permissions" });
    return;
  }
  next();
}

function sanitize(u: typeof usersTable.$inferSelect) {
  const { passwordHash, ...rest } = u;
  return rest;
}

router.get("/admin/users", requireFullAdmin, async (req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(usersTable.id);
    return res.json(users.map(sanitize));
  } catch (err) {
    req.log.error({ err }, "Error listing users");
    return res.status(500).json({ error: "Internal server error" });
  }
});

const UpdateUserBody = z
  .object({
    active: z.boolean().optional(),
    isActive: z.boolean().optional(),
    role: z.enum(["employee", "client", "admin"]).optional(),
    adminRole: z.enum(["full_admin", "recruiter", "hr", "finance"]).nullable().optional(),
  })
  .strict();

router.patch("/admin/users/:id", requireFullAdmin, async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const parsed = UpdateUserBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    }
    const body = parsed.data;

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });

    const active = body.active ?? body.isActive;

    // Prevent deactivating your own account.
    if (active === false && id === req.user!.userId) {
      return res.status(400).json({ error: "You cannot deactivate your own account." });
    }

    const update: Partial<typeof usersTable.$inferInsert> = { updatedAt: new Date() };
    if (active !== undefined) update.active = active;
    if (body.role !== undefined) update.role = body.role;
    if (body.adminRole !== undefined) update.adminRole = body.adminRole;

    // Bump session version to revoke existing sessions when role/adminRole changes.
    const roleChanged =
      (body.role !== undefined && body.role !== existing.role) ||
      (body.adminRole !== undefined && body.adminRole !== existing.adminRole);
    if (roleChanged) {
      update.sessionVersion = existing.sessionVersion + 1;
    }

    const [updated] = await db
      .update(usersTable)
      .set(update)
      .where(eq(usersTable.id, id))
      .returning();
    return res.json(sanitize(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating user");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
