import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const threads = pgTable("threads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorEmail: text("author_email").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id").notNull(),
  content: text("content").notNull(),
  authorEmail: text("author_email").notNull(),
  youtubeUrl: text("youtube_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertThreadSchema = createInsertSchema(threads).omit({
  id: true,
  createdAt: true,
}).extend({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  content: z.string().min(1, "Content is required"),
  authorEmail: z.string().email("Invalid email address"),
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
}).extend({
  threadId: z.string(),
  content: z.string().min(1, "Comment cannot be empty"),
  authorEmail: z.string().email("Invalid email address"),
  youtubeUrl: z.string().optional(),
});

export type InsertThread = z.infer<typeof insertThreadSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Thread = typeof threads.$inferSelect & { commentCount: number };
export type Comment = typeof comments.$inferSelect;
