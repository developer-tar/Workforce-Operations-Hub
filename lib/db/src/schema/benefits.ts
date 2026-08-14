import { pgTable, text, serial, timestamp, numeric, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const benefitPlansTable = pgTable("benefit_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description"),
  provider: text("provider"),
  coverageAmount: numeric("coverage_amount"),
  employeeContribution: numeric("employee_contribution").notNull().default("0"),
  employerContribution: numeric("employer_contribution").notNull().default("0"),
  mandatory: text("mandatory").notNull().default("false"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const benefitEnrollmentsTable = pgTable("benefit_enrollments", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  planId: integer("plan_id").notNull(),
  status: text("status").notNull().default("active"),
  enrolledDate: text("enrolled_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [unique("uq_benefit_enrollment_employee_plan").on(t.employeeId, t.planId)]);

export const benefitClaimsTable = pgTable("benefit_claims", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  planId: integer("plan_id").notNull(),
  amount: numeric("amount").notNull(),
  description: text("description").notNull(),
  receiptUrl: text("receipt_url"),
  status: text("status").notNull().default("pending"),
  claimDate: text("claim_date").notNull(),
  approvedDate: text("approved_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBenefitPlanSchema = createInsertSchema(benefitPlansTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBenefitPlan = z.infer<typeof insertBenefitPlanSchema>;
export type BenefitPlan = typeof benefitPlansTable.$inferSelect;

export const insertBenefitEnrollmentSchema = createInsertSchema(benefitEnrollmentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBenefitEnrollment = z.infer<typeof insertBenefitEnrollmentSchema>;
export type BenefitEnrollment = typeof benefitEnrollmentsTable.$inferSelect;

export const insertBenefitClaimSchema = createInsertSchema(benefitClaimsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBenefitClaim = z.infer<typeof insertBenefitClaimSchema>;
export type BenefitClaim = typeof benefitClaimsTable.$inferSelect;
