import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable } from "@workspace/db";
import { eq, like, and, or, ilike, sql, ne } from "drizzle-orm";
import { z } from "zod";
import {
  ListEmployeesQueryParams,
  CreateEmployeeBody,
  GetEmployeeParams,
  UpdateEmployeeBody,
  UpdateEmployeeParams,
} from "@workspace/api-zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

/** Limited/public-safe projection for non-admin consumers. */
function limitedFields(e: typeof employeesTable.$inferSelect) {
  return {
    id: e.id,
    name: `${e.firstName} ${e.lastName}`.trim(),
    designation: e.designation,
    department: e.department,
    email: e.email,
  };
}

function fullFields(e: typeof employeesTable.$inferSelect) {
  return {
    ...e,
    skills: e.skills ?? [],
    utilizationPercent: e.utilizationPercent ? Number(e.utilizationPercent) : null,
  };
}

router.get("/employees", async (req, res) => {
  try {
    const query = ListEmployeesQueryParams.safeParse(req.query);
    const employees = await db
      .select()
      .from(employeesTable)
      .where(ne(employeesTable.status, "inactive"));
    const isAdmin = req.user?.role === "admin";
    const ownId = scopedEmployeeId(req);
    return res.json(
      employees.map((e) => (isAdmin || e.id === ownId ? fullFields(e) : limitedFields(e))),
    );
  } catch (err) {
    req.log.error({ err }, "Error listing employees");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/employees", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateEmployeeBody.parse(req.body);
    const [employee] = await db.insert(employeesTable).values({
      ...body,
      skills: [],
    }).returning();
    return res.status(201).json({ ...employee, skills: employee.skills ?? [], utilizationPercent: null });
  } catch (err) {
    req.log.error({ err }, "Error creating employee");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// --- Specific routes MUST come before /employees/:id ---

router.get("/employees/search", async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q) return res.json([]);
    const pattern = `%${q}%`;
    const rows = await db
      .select()
      .from(employeesTable)
      .where(
        and(
          ne(employeesTable.status, "inactive"),
          or(
            ilike(sql`${employeesTable.firstName} || ' ' || ${employeesTable.lastName}`, pattern),
            ilike(employeesTable.email, pattern),
            ilike(employeesTable.designation, pattern),
            ilike(employeesTable.department, pattern),
          ),
        ),
      );
    const isAdmin = req.user?.role === "admin";
    return res.json(rows.map((e) => (isAdmin ? fullFields(e) : limitedFields(e))));
  } catch (err) {
    req.log.error({ err }, "Error searching employees");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/employees/me", async (req, res) => {
  try {
    const employee = await db.select().from(employeesTable)
      .where(eq(employeesTable.id, scopedEmployeeId(req))).limit(1);
    if (!employee[0]) return res.status(404).json({ error: "Not found" });
    return res.json(fullFields(employee[0]));
  } catch (err) {
    req.log.error({ err }, "Error fetching profile");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Whitelist of contact-ish fields an employee may self-edit.
const UpdateMeBody = z
  .object({
    phone: z.string().max(40).nullable().optional(),
  })
  .strict();

router.patch("/employees/me", async (req, res) => {
  try {
    const parsed = UpdateMeBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Only contact fields (phone) may be updated." });
    }
    const id = scopedEmployeeId(req);
    if (id <= 0) return res.status(404).json({ error: "Not found" });
    const [updated] = await db
      .update(employeesTable)
      .set(parsed.data)
      .where(eq(employeesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(fullFields(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating own profile");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/employees/org-chart", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(employeesTable)
      .where(ne(employeesTable.status, "inactive"));
    type Node = ReturnType<typeof limitedFields> & { managerId: number | null; reports: Node[] };
    const byId = new Map<number, Node>();
    for (const e of rows) {
      byId.set(e.id, { ...limitedFields(e), managerId: e.managerId ?? null, reports: [] });
    }
    const roots: Node[] = [];
    for (const node of byId.values()) {
      if (node.managerId && byId.has(node.managerId)) {
        byId.get(node.managerId)!.reports.push(node);
      } else {
        roots.push(node);
      }
    }
    return res.json(roots);
  } catch (err) {
    req.log.error({ err }, "Error building org chart");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/employees/:id", async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const { id } = GetEmployeeParams.parse({ id: Number(req.params.id) });
    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
    if (!employee) return res.status(404).json({ error: "Not found" });
    const isAdmin = req.user?.role === "admin";
    if (!isAdmin && employee.status === "inactive") {
      return res.status(404).json({ error: "Not found" });
    }
    // Non-admins see their own full record; other employees only as a limited directory entry.
    if (isAdmin || employee.id === scopedEmployeeId(req)) {
      return res.json(fullFields(employee));
    }
    return res.json(limitedFields(employee));
  } catch (err) {
    req.log.error({ err }, "Error fetching employee");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/employees/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = UpdateEmployeeParams.parse({ id: Number(req.params.id) });
    const body = UpdateEmployeeBody.parse(req.body);
    const [updated] = await db.update(employeesTable).set(body).where(eq(employeesTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(fullFields(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating employee");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// Admin(hr)-only soft-delete: set status='inactive'.
router.delete("/employees/:id", requireRole("admin"), async (req, res) => {
  try {
    if (!/^\d+$/.test(String(req.params.id))) return res.status(404).json({ error: "Not found" });
    const id = Number(req.params.id);
    const [updated] = await db
      .update(employeesTable)
      .set({ status: "inactive" })
      .where(and(eq(employeesTable.id, id), ne(employeesTable.status, "inactive")))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error deleting employee");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
