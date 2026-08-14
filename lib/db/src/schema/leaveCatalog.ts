import { pgTable, text, serial, integer, numeric } from "drizzle-orm/pg-core";

export const leaveTypesTable = pgTable("leave_types", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  defaultAllowance: numeric("default_allowance").notNull().default("0"),
  description: text("description"),
});

export const holidaysTable = pgTable("holidays", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  date: text("date").notNull(),
  year: integer("year").notNull(),
  type: text("type").notNull().default("public"),
});

export type LeaveType = typeof leaveTypesTable.$inferSelect;
export type Holiday = typeof holidaysTable.$inferSelect;
