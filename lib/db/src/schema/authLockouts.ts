import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

/**
 * Cross-instance brute-force protection (P4-04/P5-03): failed login attempts
 * are counted in Postgres, which every backend instance shares — unlike
 * in-memory rate limiters, which autoscaling splits across pods.
 */
export const authLockoutsTable = pgTable("auth_lockouts", {
  email: text("email").primaryKey(),
  failedCount: integer("failed_count").notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});
