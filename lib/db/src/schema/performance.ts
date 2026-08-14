import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const performanceGoalsTable = pgTable("performance_goals", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  status: text("status").notNull().default("in_progress"),
  targetDate: text("target_date").notNull(),
  completionPercent: numeric("completion_percent").notNull().default("0"),
  reviewCycle: text("review_cycle").notNull(),
  weightage: numeric("weightage").notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const performanceCyclesTable = pgTable("performance_cycles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPerformanceCycleSchema = createInsertSchema(performanceCyclesTable).omit({ id: true, createdAt: true });
export type InsertPerformanceCycle = z.infer<typeof insertPerformanceCycleSchema>;
export type PerformanceCycle = typeof performanceCyclesTable.$inferSelect;

export const performanceReviewsTable = pgTable("performance_reviews", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  cycleId: integer("cycle_id"),
  reviewCycle: text("review_cycle").notNull(),
  period: text("period").notNull(),
  status: text("status").notNull().default("open"),
  selfRating: numeric("self_rating"),
  selfComments: text("self_comments"),
  managerRating: numeric("manager_rating"),
  managerComments: text("manager_comments"),
  calibrationStatus: text("calibration_status").notNull().default("pending"),
  promotionReadiness: text("promotion_readiness"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPerformanceGoalSchema = createInsertSchema(performanceGoalsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPerformanceGoal = z.infer<typeof insertPerformanceGoalSchema>;
export type PerformanceGoal = typeof performanceGoalsTable.$inferSelect;

export const insertPerformanceReviewSchema = createInsertSchema(performanceReviewsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPerformanceReview = z.infer<typeof insertPerformanceReviewSchema>;
export type PerformanceReview = typeof performanceReviewsTable.$inferSelect;
