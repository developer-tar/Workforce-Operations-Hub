import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable } from "@workspace/db";
import { ne, sql, count } from "drizzle-orm";

const router = Router();

router.get("/departments", async (req, res) => {
  try {
    const rows = await db
      .select({
        department: employeesTable.department,
        employeeCount: count(),
      })
      .from(employeesTable)
      .where(ne(employeesTable.status, "inactive"))
      .groupBy(employeesTable.department)
      .orderBy(employeesTable.department);
    return res.json(
      rows.map((r) => ({
        department: r.department,
        employeeCount: Number(r.employeeCount),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Error listing departments");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
