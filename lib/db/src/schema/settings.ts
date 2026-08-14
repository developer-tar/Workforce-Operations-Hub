import { pgTable, text, serial, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const companySettingsTable = pgTable("company_settings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  logoUrl: text("logo_url"),
  fiscalYearStart: text("fiscal_year_start").notNull().default("April"),
  locations: text("locations").array().notNull().default([]),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  currency: text("currency").notNull().default("INR"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const notificationSettingsTable = pgTable("notification_settings", {
  id: serial("id").primaryKey(),
  userEmail: text("user_email").notNull().unique(),
  emailEnabled: boolean("email_enabled").notNull().default(true),
  pushEnabled: boolean("push_enabled").notNull().default(true),
  leaveUpdates: boolean("leave_updates").notNull().default(true),
  payrollUpdates: boolean("payroll_updates").notNull().default(true),
  announcementUpdates: boolean("announcement_updates").notNull().default(true),
  preferences: jsonb("preferences").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const userProfileSettingsTable = pgTable("user_profile_settings", {
  id: serial("id").primaryKey(),
  userEmail: text("user_email").notNull().unique(),
  displayName: text("display_name"),
  phone: text("phone"),
  language: text("language").notNull().default("en"),
  theme: text("theme").notNull().default("light"),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCompanySettingsSchema = createInsertSchema(companySettingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type CompanySettings = typeof companySettingsTable.$inferSelect;

export const insertNotificationSettingsSchema = createInsertSchema(notificationSettingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertNotificationSettings = z.infer<typeof insertNotificationSettingsSchema>;
export type NotificationSettings = typeof notificationSettingsTable.$inferSelect;

export const insertUserProfileSettingsSchema = createInsertSchema(userProfileSettingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProfileSettings = z.infer<typeof insertUserProfileSettingsSchema>;
export type UserProfileSettings = typeof userProfileSettingsTable.$inferSelect;
