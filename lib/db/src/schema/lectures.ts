import { pgTable, serial, text, integer, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const lecturesTable = pgTable("lectures", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull(),
  title: text("title").notNull(),
  titleAr: text("title_ar"),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("upcoming"),
  scheduledAt: timestamp("scheduled_at"),
  duration: integer("duration"),
  recordingUrl: text("recording_url"),
  thumbnailUrl: text("thumbnail_url"),
  viewerCount: integer("viewer_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLectureSchema = createInsertSchema(lecturesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLecture = z.infer<typeof insertLectureSchema>;
export type Lecture = typeof lecturesTable.$inferSelect;
