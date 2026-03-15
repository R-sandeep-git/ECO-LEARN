import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  duration: text("duration").notNull(),
  ecoPoints: integer("eco_points").notNull().default(20),
  imageUrl: text("image_url"),
  participantsCount: integer("participants_count").notNull().default(0),
  steps: text("steps").notNull().default("[]"),
  materials: text("materials").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const projectParticipantsTable = pgTable("project_participants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  projectId: integer("project_id").notNull(),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, participantsCount: true, createdAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
