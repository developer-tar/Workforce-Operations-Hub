import { pgTable, text, serial, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";

export const compliancePoliciesTable = pgTable("compliance_policies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  document: text("document"),
  description: text("description"),
  mandatory: boolean("mandatory").notNull().default(true),
  deadline: text("deadline"),
  status: text("status").notNull().default("active"),
  publishedBy: text("published_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const complianceAcknowledgementsTable = pgTable("compliance_acknowledgements", {
  id: serial("id").primaryKey(),
  policyId: integer("policy_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  acknowledged: boolean("acknowledged").notNull().default(true),
  acknowledgedAt: text("acknowledged_at").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [unique("uq_compliance_ack_employee_policy").on(t.employeeId, t.policyId)]);

export type CompliancePolicy = typeof compliancePoliciesTable.$inferSelect;
export type NewCompliancePolicy = typeof compliancePoliciesTable.$inferInsert;
export type ComplianceAcknowledgement = typeof complianceAcknowledgementsTable.$inferSelect;
export type NewComplianceAcknowledgement = typeof complianceAcknowledgementsTable.$inferInsert;
