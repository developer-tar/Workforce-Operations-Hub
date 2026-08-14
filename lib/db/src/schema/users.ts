import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["employee", "client", "admin"] })
    .notNull()
    .default("employee"),
  adminRole: text("admin_role", {
    enum: ["full_admin", "recruiter", "hr", "finance"],
  }),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  org: text("org").notNull(),
  empId: text("emp_id"),
  designation: text("designation"),
  clientCode: text("client_code"),
  employeeId: integer("employee_id"),
  active: boolean("active").notNull().default(true),
  sessionVersion: integer("session_version").notNull().default(0),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
