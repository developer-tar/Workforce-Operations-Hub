import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const clientsTable = pgTable("clients", {
  id: serial("id").primaryKey(),
  clientCode: text("client_code").notNull().unique(),
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  location: text("location").notNull(),
  accountManager: text("account_manager"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const talentRequestsTable = pgTable("talent_requests", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  role: text("role").notNull(),
  skills: text("skills").array().notNull().default([]),
  experience: integer("experience").notNull().default(0),
  count: integer("count").notNull().default(1),
  startDate: text("start_date"),
  duration: text("duration"),
  status: text("status").notNull().default("open"),
  shortlistedEmployeeIds: jsonb("shortlisted_employee_ids").notNull().default([]),
  approvedIds: jsonb("approved_ids").notNull().default([]),
  rejectedIds: jsonb("rejected_ids").notNull().default([]),
  feedback: text("feedback"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const talentAllocationsTable = pgTable("talent_allocations", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  clientId: integer("client_id").notNull(),
  projectName: text("project_name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  allocationPercent: integer("allocation_percent").notNull().default(100),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertClientSchema = createInsertSchema(clientsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clientsTable.$inferSelect;

export const insertTalentRequestSchema = createInsertSchema(talentRequestsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTalentRequest = z.infer<typeof insertTalentRequestSchema>;
export type TalentRequest = typeof talentRequestsTable.$inferSelect;

export const insertTalentAllocationSchema = createInsertSchema(talentAllocationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTalentAllocation = z.infer<typeof insertTalentAllocationSchema>;
export type TalentAllocation = typeof talentAllocationsTable.$inferSelect;
