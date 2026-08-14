import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reimbursementClaimsTable = pgTable("reimbursement_claims", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  category: text("category").notNull(),
  amount: numeric("amount").notNull(),
  description: text("description").notNull(),
  receiptUrl: text("receipt_url"),
  expenseDate: text("expense_date").notNull(),
  status: text("status").notNull().default("pending"),
  comment: text("comment"),
  submittedDate: text("submitted_date").notNull(),
  approvedDate: text("approved_date"),
  paymentDate: text("payment_date"),
  transactionRef: text("transaction_ref"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertReimbursementClaimSchema = createInsertSchema(reimbursementClaimsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertReimbursementClaim = z.infer<typeof insertReimbursementClaimSchema>;
export type ReimbursementClaim = typeof reimbursementClaimsTable.$inferSelect;
