import { pgTable, text, serial, timestamp, numeric, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  provider: text("provider").notNull(),
  duration: numeric("duration").notNull(),
  durationUnit: text("duration_unit").notNull().default("hours"),
  status: text("status").notNull().default("not_started"),
  mandatory: boolean("mandatory").notNull().default(false),
  completionPercent: numeric("completion_percent").notNull().default("0"),
  dueDate: text("due_date"),
  description: text("description"),
  creditHours: numeric("credit_hours").notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const certificationsTable = pgTable("certifications", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  name: text("name").notNull(),
  issuingBody: text("issuing_body").notNull(),
  status: text("status").notNull().default("active"),
  expiryDate: text("expiry_date"),
  earnedDate: text("earned_date"),
  credlyLink: text("credly_link"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const enrollmentsTable = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  courseId: integer("course_id").notNull(),
  status: text("status").notNull().default("in_progress"),
  progress: numeric("progress").notNull().default("0"),
  enrolledAt: text("enrolled_at").notNull(),
  completedAt: text("completed_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEnrollmentSchema = createInsertSchema(enrollmentsTable).omit({ id: true, createdAt: true });
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Enrollment = typeof enrollmentsTable.$inferSelect;

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;

export const insertCertificationSchema = createInsertSchema(certificationsTable).omit({ id: true, createdAt: true });
export type InsertCertification = z.infer<typeof insertCertificationSchema>;
export type Certification = typeof certificationsTable.$inferSelect;
