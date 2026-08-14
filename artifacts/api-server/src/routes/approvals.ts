import { Router } from "express";
import { db } from "@workspace/db";
import { approvalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ListApprovalsQueryParams, ApprovalActionParams, ApprovalActionBody } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

router.get("/approvals", async (req, res) => {
  try {
    const queryParams = ListApprovalsQueryParams.safeParse(req.query);
    let approvals = await db.select().from(approvalsTable).orderBy(approvalsTable.id);
    // Non-admins only see approvals they requested themselves (matched by
    // immutable user id; legacy rows without an owner stay admin-only).
    if (req.user?.role !== "admin") {
      const userId = req.user?.userId;
      approvals = userId
        ? approvals.filter(a => a.requestedByUserId != null && a.requestedByUserId === userId)
        : [];
    }
    if (queryParams.success && queryParams.data.status) {
      approvals = approvals.filter(a => a.status === queryParams.data.status);
    }
    return res.json(approvals);
  } catch (err) {
    req.log.error({ err }, "Error listing approvals");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Approving/rejecting requests is a managerial action — admins only.
router.post("/approvals/:id/action", requireRole("admin"), async (req, res) => {
  try {
    const { id } = ApprovalActionParams.parse({ id: Number(req.params.id) });
    const body = ApprovalActionBody.parse(req.body);
    const status = body.action === "approve" ? "approved" : "rejected";
    const [updated] = await db.update(approvalsTable)
      .set({ status, comments: body.comments })
      .where(eq(approvalsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error processing approval action");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
