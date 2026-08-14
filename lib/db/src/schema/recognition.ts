import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const recognitionNominationsTable = pgTable("recognition_nominations", {
  id: serial("id").primaryKey(),
  nominatorId: integer("nominator_id").notNull(),
  nomineeId: integer("nominee_id").notNull(),
  awardType: text("award_type").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"),
  endorsedBy: integer("endorsed_by"),
  approvedBy: integer("approved_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const recognitionAwardsTable = pgTable("recognition_awards", {
  id: serial("id").primaryKey(),
  nominationId: integer("nomination_id"),
  employeeId: integer("employee_id").notNull(),
  awardType: text("award_type").notNull(),
  message: text("message"),
  points: integer("points").notNull().default(0),
  cashAmount: numeric("cash_amount").notNull().default("0"),
  awardedBy: integer("awarded_by"),
  awardedDate: text("awarded_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRecognitionNominationSchema = createInsertSchema(recognitionNominationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRecognitionNomination = z.infer<typeof insertRecognitionNominationSchema>;
export type RecognitionNomination = typeof recognitionNominationsTable.$inferSelect;

export const insertRecognitionAwardSchema = createInsertSchema(recognitionAwardsTable).omit({ id: true, createdAt: true });
export type InsertRecognitionAward = z.infer<typeof insertRecognitionAwardSchema>;
export type RecognitionAward = typeof recognitionAwardsTable.$inferSelect;
