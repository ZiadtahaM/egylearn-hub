import { pgTable, serial, integer, boolean, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const lectureProgressTable = pgTable("lecture_progress", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  lectureId: integer("lecture_id").notNull(),
  watched: boolean("watched").notNull().default(false),
  watchDuration: integer("watch_duration"),
  watchedAt: timestamp("watched_at"),
});

export const activitiesTable = pgTable("activities", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 50 }).notNull(),
  description: text("description").notNull(),
  descriptionAr: text("description_ar"),
  userId: integer("user_id").notNull(),
  courseId: integer("course_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProgressSchema = createInsertSchema(lectureProgressTable).omit({ id: true });
export type InsertProgress = z.infer<typeof insertProgressSchema>;
export type LectureProgress = typeof lectureProgressTable.$inferSelect;
