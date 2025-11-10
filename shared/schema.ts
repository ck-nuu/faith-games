import { pgTable, serial, varchar, text, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export type AgeGroup = "children" | "teens" | "young-adults";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [sql`CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON ${table} (${table.expire})`],
);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  replitId: varchar("replit_id", { length: 255 }).unique(),
  email: varchar("email", { length: 255 }),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  displayName: varchar("display_name", { length: 255 }),
  ageGroup: varchar("age_group", { length: 50 }).$type<AgeGroup>(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const upsertUserSchema = z.object({
  replitId: z.string(),
  email: z.string().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  profileImageUrl: z.string().nullable(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type SelectUser = typeof users.$inferSelect;

export const massParts = pgTable("mass_parts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  order: integer("order").notNull(),
  description: text("description").notNull(),
  ageGroups: jsonb("age_groups").$type<AgeGroup[]>().notNull(),
  category: varchar("category", { length: 100 }),
});

export const insertMassPartSchema = createInsertSchema(massParts).omit({ id: true });
export type InsertMassPart = z.infer<typeof insertMassPartSchema>;
export type SelectMassPart = typeof massParts.$inferSelect;

export const liturgicalObjects = pgTable("liturgical_objects", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  funFact: text("fun_fact"),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  ageGroups: jsonb("age_groups").$type<AgeGroup[]>().notNull(),
});

export const insertLiturgicalObjectSchema = createInsertSchema(liturgicalObjects).omit({ id: true });
export type InsertLiturgicalObject = z.infer<typeof insertLiturgicalObjectSchema>;
export type SelectLiturgicalObject = typeof liturgicalObjects.$inferSelect;

export const sacraments = pgTable("sacraments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  matter: text("matter"),
  form: text("form"),
  minister: text("minister"),
  effects: text("effects"),
  ageGroups: jsonb("age_groups").$type<AgeGroup[]>().notNull(),
});

export const insertSacramentSchema = createInsertSchema(sacraments).omit({ id: true });
export type InsertSacrament = z.infer<typeof insertSacramentSchema>;
export type SelectSacrament = typeof sacraments.$inferSelect;

export const saints = pgTable("saints", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  feastDay: varchar("feast_day", { length: 100 }),
  patronOf: text("patron_of"),
  biography: text("biography").notNull(),
  miracle: text("miracle"),
  imageUrl: varchar("image_url", { length: 500 }),
  ageGroups: jsonb("age_groups").$type<AgeGroup[]>().notNull(),
});

export const insertSaintSchema = createInsertSchema(saints).omit({ id: true });
export type InsertSaint = z.infer<typeof insertSaintSchema>;
export type SelectSaint = typeof saints.$inferSelect;

export const massResponses = pgTable("mass_responses", {
  id: serial("id").primaryKey(),
  priestPhrase: text("priest_phrase").notNull(),
  correctResponse: text("correct_response").notNull(),
  wrongOptions: jsonb("wrong_options").$type<string[]>().notNull(),
  explanation: text("explanation"),
  audioUrl: varchar("audio_url", { length: 500 }),
  ageGroups: jsonb("age_groups").$type<AgeGroup[]>().notNull(),
});

export const insertMassResponseSchema = createInsertSchema(massResponses).omit({ id: true });
export type InsertMassResponse = z.infer<typeof insertMassResponseSchema>;
export type SelectMassResponse = typeof massResponses.$inferSelect;

export const gameProgress = pgTable("game_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  gameType: varchar("game_type", { length: 100 }).notNull(),
  ageGroup: varchar("age_group", { length: 50 }).$type<AgeGroup>().notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  timeSeconds: integer("time_seconds"),
  hintsUsed: integer("hints_used").default(0).notNull(),
  completed: boolean("completed").default(true).notNull(),
  playedAt: timestamp("played_at").defaultNow().notNull(),
});

export const gameProgressRelations = relations(gameProgress, ({ one }) => ({
  user: one(users, {
    fields: [gameProgress.userId],
    references: [users.id],
  }),
}));

export const insertGameProgressSchema = createInsertSchema(gameProgress).omit({ id: true, playedAt: true });
export type InsertGameProgress = z.infer<typeof insertGameProgressSchema>;
export type SelectGameProgress = typeof gameProgress.$inferSelect;

export const usersRelations = relations(users, ({ many }) => ({
  gameProgress: many(gameProgress),
}));

export interface GameResult {
  correct: boolean;
  correctCount?: number;
  totalCount?: number;
  feedback: string;
  encouragement: string;
}
