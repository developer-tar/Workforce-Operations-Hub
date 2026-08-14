import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const auditLogsTable = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorEmail: text("actor_email"),
  actorRole: text("actor_role"),
  action: text("action").notNull(), // e.g. "PATCH /api/employees/1"
  method: text("method").notNull(),
  path: text("path").notNull(),
  resourceType: text("resource_type"),
  resourceId: text("resource_id"),
  statusCode: integer("status_code").notNull(),
  payload: jsonb("payload"),
  ip: text("ip"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AuditLog = typeof auditLogsTable.$inferSelect;
