import { pgTable, serial, integer, numeric, text, timestamp } from "drizzle-orm/pg-core";

export const salaryStructuresTable = pgTable("salary_structures", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().unique(),
  basic: numeric("basic").notNull().default("0"),
  hra: numeric("hra").notNull().default("0"),
  allowances: numeric("allowances").notNull().default("0"),
  pfDeduction: numeric("pf_deduction").notNull().default("0"),
  tax: numeric("tax").notNull().default("0"),
  ctc: numeric("ctc").notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const payrollRunsTable = pgTable("payroll_runs", {
  id: serial("id").primaryKey(),
  period: text("period").notNull(),
  status: text("status").notNull().default("draft"),
  totalAmount: numeric("total_amount").notNull().default("0"),
  headcount: integer("headcount").notNull().default(0),
  notes: text("notes"),
  createdBy: text("created_by"),
  approvedBy: text("approved_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
});

export type SalaryStructure = typeof salaryStructuresTable.$inferSelect;
export type PayrollRun = typeof payrollRunsTable.$inferSelect;
