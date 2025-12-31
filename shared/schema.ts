import { pgTable, text, serial, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define the landmarks table schema
export const landmarks = pgTable("landmarks", {
  id: serial("id").primaryKey(),
  pageid: text("pageid").notNull().unique(),
  title: text("title").notNull(),
  lat: doublePrecision("lat").notNull(),
  lon: doublePrecision("lon").notNull(),
  description: text("description").notNull(),
  thumbnail: text("thumbnail"),
  image: text("image"),
  url: text("url").notNull(),
  address: text("address"),
  categories: jsonb("categories").$type<string[]>(),
});

// Create the insert schema
export const insertLandmarkSchema = createInsertSchema(landmarks).omit({
  id: true,
});

// Types
export type InsertLandmark = z.infer<typeof insertLandmarkSchema>;
export type Landmark = typeof landmarks.$inferSelect;
