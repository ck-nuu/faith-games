import { z } from "zod";

// Age groups for the platform
export type AgeGroup = "children" | "teens" | "young-adults";

// Order of Mass game data
export interface MassPart {
  id: string;
  name: string;
  order: number;
  description: string;
  ageGroups: AgeGroup[];
  category?: string;
}

export const massPartSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  description: z.string(),
  ageGroups: z.array(z.enum(["children", "teens", "young-adults"])),
  category: z.string().optional(),
});

export type SelectMassPart = z.infer<typeof massPartSchema>;

// Liturgical object for matching game
export interface LiturgicalObject {
  id: string;
  name: string;
  description: string;
  funFact?: string;
  imageUrl: string;
  ageGroups: AgeGroup[];
}

export const liturgicalObjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  funFact: z.string().optional(),
  imageUrl: z.string(),
  ageGroups: z.array(z.enum(["children", "teens", "young-adults"])),
});

export type SelectLiturgicalObject = z.infer<typeof liturgicalObjectSchema>;

// Game result for feedback
export interface GameResult {
  correct: boolean;
  correctCount?: number;
  totalCount?: number;
  feedback: string;
  encouragement: string;
}
