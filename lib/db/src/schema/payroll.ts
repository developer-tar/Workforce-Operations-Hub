import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const payslipsTable = pgTable("payslips", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  month: text("month").notNull(),
  year: integer("year").notNull(),
  grossSalary: numeric("gross_salary").notNull(),
  netSalary: numeric("net_salary").notNull(),
  basicSalary: numeric("basic_salary").notNull(),
  hra: numeric("hra").notNull().default("0"),
  specialAllowance: numeric("special_allowance").notNull().default("0"),
  pf: numeric("pf").notNull().default("0"),
  tax: numeric("tax").notNull().default("0"),
  status: text("status").notNull().default("processed"),
  processedDate: text("processed_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reimbursementsTable = pgTable("reimbursements", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  category: text("category").notNull(),
  amount: numeric("amount").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("pending"),
  submittedDate: text("submitted_date").notNull(),
  approvedDate: text("approved_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPayslipSchema = createInsertSchema(payslipsTable).omit({ id: true, createdAt: true });
export type InsertPayslip = z.infer<typeof insertPayslipSchema>;
export type Payslip = typeof payslipsTable.$inferSelect;

export const insertReimbursementSchema = createInsertSchema(reimbursementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertReimbursement = z.infer<typeof insertReimbursementSchema>;
export type Reimbursement = typeof reimbursementsTable.$inferSelect;
