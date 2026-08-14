import { Router } from "express";
import { db } from "@workspace/db";
import {
  payslipsTable,
  reimbursementsTable,
  salaryStructuresTable,
  payrollRunsTable,
  employeesTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";
import PDFDocument from "pdfkit";
import {
  GetPayslipParams,
  CreateReimbursementBody,
} from "@workspace/api-zod";
import { z } from "zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const mapPayslip = (p: typeof payslipsTable.$inferSelect) => ({
  ...p,
  grossSalary: Number(p.grossSalary),
  netSalary: Number(p.netSalary),
  basicSalary: Number(p.basicSalary),
  hra: Number(p.hra),
  specialAllowance: Number(p.specialAllowance),
  pf: Number(p.pf),
  tax: Number(p.tax),
});

const CreatePayrollRunBody = z.object({
  period: z.string().min(1),
  notes: z.string().optional(),
});

router.get("/payroll/overview", async (req, res) => {
  try {
    const empId = scopedEmployeeId(req);
    const [latest] = await db.select().from(payslipsTable)
      .where(eq(payslipsTable.employeeId, empId))
      .orderBy(payslipsTable.id).limit(1);
    // No payslips yet (e.g. a newly created employee): return a true empty
    // state instead of demo compensation figures.
    if (!latest) {
      return res.json({
        currentCTC: 0,
        takeHome: 0,
        ytdEarnings: 0,
        variablePay: 0,
        nextPayrollDate: null,
        taxDeducted: 0,
        pfContribution: 0,
      });
    }
    return res.json({
      currentCTC: Number(latest.grossSalary) * 12,
      takeHome: Number(latest.netSalary),
      ytdEarnings: Number(latest.netSalary) * 4,
      variablePay: 320000,
      nextPayrollDate: "2026-05-31",
      taxDeducted: Number(latest.tax),
      pfContribution: Number(latest.pf),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching payroll overview");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/payroll/payslips", async (req, res) => {
  try {
    const payslips = await db.select().from(payslipsTable)
      .where(eq(payslipsTable.employeeId, scopedEmployeeId(req)));
    return res.json(payslips.map(mapPayslip));
  } catch (err) {
    req.log.error({ err }, "Error listing payslips");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Salary structure / CTC breakdown for the logged-in employee
router.get("/payroll/salary-structure/me", async (req, res) => {
  try {
    const empId = scopedEmployeeId(req);
    const [structure] = await db.select().from(salaryStructuresTable)
      .where(eq(salaryStructuresTable.employeeId, empId));
    if (!structure) return res.status(404).json({ error: "Not found" });
    return res.json({
      ...structure,
      basic: Number(structure.basic),
      hra: Number(structure.hra),
      allowances: Number(structure.allowances),
      pfDeduction: Number(structure.pfDeduction),
      tax: Number(structure.tax),
      ctc: Number(structure.ctc),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching salary structure");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PDF download of a payslip — ownership scoped
router.get("/payroll/payslips/:id/download", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const where = req.user?.role === "admin"
      ? eq(payslipsTable.id, id)
      : and(eq(payslipsTable.id, id), eq(payslipsTable.employeeId, scopedEmployeeId(req)));
    const [payslip] = await db.select().from(payslipsTable).where(where);
    if (!payslip) return res.status(404).json({ error: "Not found" });

    const [employee] = await db.select().from(employeesTable)
      .where(eq(employeesTable.id, payslip.employeeId));
    const employeeName = employee
      ? `${employee.firstName} ${employee.lastName}`
      : `Employee #${payslip.employeeId}`;

    const gross = Number(payslip.grossSalary);
    const basic = Number(payslip.basicSalary);
    const hra = Number(payslip.hra);
    const special = Number(payslip.specialAllowance);
    const pf = Number(payslip.pf);
    const tax = Number(payslip.tax);
    const net = Number(payslip.netSalary);
    const inr = (n: number) => `INR ${n.toLocaleString("en-IN")}`;

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="payslip-${payslip.month}-${payslip.year}.pdf"`,
    );
    doc.pipe(res);

    doc.fontSize(20).text("Rudlyn Nexus", { align: "center" });
    doc.fontSize(11).text("Payslip", { align: "center" });
    doc.moveDown(1);

    doc.fontSize(11);
    doc.text(`Employee: ${employeeName}`);
    if (employee?.employeeId) doc.text(`Employee ID: ${employee.employeeId}`);
    if (employee?.designation) doc.text(`Designation: ${employee.designation}`);
    doc.text(`Pay Period: ${payslip.month} ${payslip.year}`);
    doc.moveDown(1);

    doc.fontSize(13).text("Earnings", { underline: true });
    doc.fontSize(11);
    doc.text(`Basic Salary: ${inr(basic)}`);
    doc.text(`HRA: ${inr(hra)}`);
    doc.text(`Special Allowance: ${inr(special)}`);
    doc.text(`Gross Salary: ${inr(gross)}`);
    doc.moveDown(0.5);

    doc.fontSize(13).text("Deductions", { underline: true });
    doc.fontSize(11);
    doc.text(`Provident Fund: ${inr(pf)}`);
    doc.text(`Tax (TDS): ${inr(tax)}`);
    doc.moveDown(0.5);

    doc.fontSize(13).text(`Net Salary: ${inr(net)}`, { underline: true });
    doc.moveDown(2);
    doc.fontSize(8).text(
      "This is a system-generated payslip and does not require a signature.",
      { align: "center" },
    );

    doc.end();
    return;
  } catch (err) {
    req.log.error({ err }, "Error generating payslip PDF");
    if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
    return;
  }
});

router.get("/payroll/payslips/:id", async (req, res) => {
  try {
    const { id } = GetPayslipParams.parse({ id: Number(req.params.id) });
    const [payslip] = await db.select().from(payslipsTable).where(eq(payslipsTable.id, id));
    if (!payslip) return res.status(404).json({ error: "Not found" });
    if (req.user?.role === "employee" && payslip.employeeId !== req.user.employeeId) {
      return res.status(404).json({ error: "Not found" });
    }
    return res.json(mapPayslip(payslip));
  } catch (err) {
    req.log.error({ err }, "Error fetching payslip");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/payroll/reimbursements", async (req, res) => {
  try {
    const reimbursements = await db.select().from(reimbursementsTable)
      .where(eq(reimbursementsTable.employeeId, scopedEmployeeId(req)));
    return res.json(reimbursements.map(r => ({ ...r, amount: Number(r.amount) })));
  } catch (err) {
    req.log.error({ err }, "Error listing reimbursements");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/payroll/reimbursements", async (req, res) => {
  try {
    const body = CreateReimbursementBody.parse(req.body);
    const [reimbursement] = await db.insert(reimbursementsTable).values({
      ...body,
      amount: body.amount.toString(),
      employeeId: scopedEmployeeId(req),
      submittedDate: new Date().toISOString().split("T")[0],
    }).returning();
    return res.status(201).json({ ...reimbursement, amount: Number(reimbursement.amount) });
  } catch (err) {
    req.log.error({ err }, "Error creating reimbursement");
    return res.status(400).json({ error: "Invalid request" });
  }
});

// ---- HR/admin only (guarded via path-prefixed middleware in routes/index.ts) ----

const mapRun = (r: typeof payrollRunsTable.$inferSelect) => ({
  ...r,
  totalAmount: Number(r.totalAmount),
});

router.get("/payroll/runs", async (req, res) => {
  try {
    const runs = await db.select().from(payrollRunsTable).orderBy(payrollRunsTable.id);
    return res.json(runs.map(mapRun));
  } catch (err) {
    req.log.error({ err }, "Error listing payroll runs");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/payroll/runs", async (req, res) => {
  try {
    const body = CreatePayrollRunBody.parse(req.body);
    const structures = await db.select().from(salaryStructuresTable);
    const totalAmount = structures.reduce((s, r) => s + Number(r.ctc) / 12, 0);
    const [run] = await db.insert(payrollRunsTable).values({
      period: body.period,
      notes: body.notes ?? null,
      status: "draft",
      totalAmount: Math.round(totalAmount).toString(),
      headcount: structures.length,
      createdBy: req.user?.email ?? null,
    }).returning();
    return res.status(201).json(mapRun(run));
  } catch (err) {
    req.log.error({ err }, "Error creating payroll run");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/payroll/runs/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const [run] = await db.select().from(payrollRunsTable).where(eq(payrollRunsTable.id, id));
    if (!run) return res.status(404).json({ error: "Not found" });
    if (run.status === "approved") {
      return res.status(409).json({ error: "Payroll run already approved" });
    }
    const [updated] = await db.update(payrollRunsTable).set({
      status: "approved",
      approvedBy: req.user?.email ?? null,
      approvedAt: new Date(),
    }).where(eq(payrollRunsTable.id, id)).returning();
    return res.json(mapRun(updated));
  } catch (err) {
    req.log.error({ err }, "Error approving payroll run");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/payroll/summary", async (req, res) => {
  try {
    const structures = await db.select().from(salaryStructuresTable);
    const headcount = structures.length;
    const totalCtc = structures.reduce((s, r) => s + Number(r.ctc), 0);
    const monthlyCost = Math.round(totalCtc / 12);
    const avgSalary = headcount > 0 ? Math.round(totalCtc / headcount) : 0;
    return res.json({
      totalPayrollCost: monthlyCost,
      annualPayrollCost: totalCtc,
      headcount,
      averageSalary: avgSalary,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching payroll summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
