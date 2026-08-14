import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const employeeCertificationsTable = pgTable("employee_certifications", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  name: text("name").notNull(),
  issuingBody: text("issuing_body").notNull(),
  credentialId: text("credential_id"),
  category: text("category"),
  issueDate: text("issue_date"),
  expiryDate: text("expiry_date"),
  credentialUrl: text("credential_url"),
  status: text("status").notNull().default("active"),
  verified: boolean("verified").notNull().default(false),
  verifiedBy: text("verified_by"),
  verifiedAt: text("verified_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type EmployeeCertification = typeof employeeCertificationsTable.$inferSelect;
export type NewEmployeeCertification = typeof employeeCertificationsTable.$inferInsert;
