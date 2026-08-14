import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const hrServiceRequestsTable = pgTable("hr_service_requests", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  type: text("type").notNull(),
  reason: text("reason"),
  urgency: text("urgency").notNull().default("normal"),
  status: text("status").notNull().default("pending"),
  documentUrl: text("document_url"),
  processedBy: text("processed_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const hrServiceDocumentsTable = pgTable("hr_service_documents", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  requestId: integer("request_id"),
  type: text("type").notNull(),
  title: text("title").notNull(),
  documentUrl: text("document_url").notNull(),
  issuedDate: text("issued_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type HrServiceRequest = typeof hrServiceRequestsTable.$inferSelect;
export type NewHrServiceRequest = typeof hrServiceRequestsTable.$inferInsert;
export type HrServiceDocument = typeof hrServiceDocumentsTable.$inferSelect;
export type NewHrServiceDocument = typeof hrServiceDocumentsTable.$inferInsert;
