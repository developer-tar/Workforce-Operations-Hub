import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const employeesTable = pgTable("employees", {
  id: serial("id").primaryKey(),
  employeeId: text("employee_id").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  department: text("department").notNull(),
  designation: text("designation").notNull(),
  grade: text("grade").notNull(),
  location: text("location").notNull(),
  reportingManager: text("reporting_manager").notNull(),
  managerId: integer("manager_id"),
  status: text("status").notNull().default("active"),
  joinDate: text("join_date").notNull(),
  phone: text("phone"),
  skills: text("skills").array().notNull().default([]),
  projectAllocation: text("project_allocation"),
  utilizationPercent: numeric("utilization_percent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employeesTable.$inferSelect;
