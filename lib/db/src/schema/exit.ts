import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";

export const exitRequestsTable = pgTable("exit_requests", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  reason: text("reason").notNull(),
  resignationDate: text("resignation_date").notNull(),
  lastWorkingDay: text("last_working_day").notNull(),
  noticePeriodDays: integer("notice_period_days").notNull().default(60),
  resignationLetter: text("resignation_letter"),
  counterOffer: text("counter_offer"),
  status: text("status").notNull().default("pending"),
  finalSettlementDate: text("final_settlement_date"),
  settledAmount: numeric("settled_amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const exitInterviewsTable = pgTable("exit_interviews", {
  id: serial("id").primaryKey(),
  exitId: integer("exit_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  interviewer: text("interviewer").notNull(),
  interviewDate: text("interview_date").notNull(),
  answers: text("answers"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const exitClearancesTable = pgTable("exit_clearances", {
  id: serial("id").primaryKey(),
  exitId: integer("exit_id").notNull(),
  department: text("department").notNull(),
  cleared: text("cleared").notNull().default("pending"),
  remarks: text("remarks"),
  clearedBy: text("cleared_by"),
  clearedAt: text("cleared_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type ExitRequest = typeof exitRequestsTable.$inferSelect;
export type NewExitRequest = typeof exitRequestsTable.$inferInsert;
export type ExitInterview = typeof exitInterviewsTable.$inferSelect;
export type NewExitInterview = typeof exitInterviewsTable.$inferInsert;
export type ExitClearance = typeof exitClearancesTable.$inferSelect;
export type NewExitClearance = typeof exitClearancesTable.$inferInsert;
