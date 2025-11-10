import type { SelectMassPart, SelectLiturgicalObject, AgeGroup, InsertMassPart, InsertLiturgicalObject, SelectUser, InsertUser, SelectGameProgress, InsertGameProgress, UpsertUser } from "@shared/schema";
import { massParts, liturgicalObjects, users, gameProgress } from "@shared/schema";
import { db } from "../db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  getMassParts(ageGroup: AgeGroup): Promise<SelectMassPart[]>;
  getLiturgicalObjects(ageGroup: AgeGroup): Promise<SelectLiturgicalObject[]>;
  getAllMassParts(): Promise<SelectMassPart[]>;
  getAllLiturgicalObjects(): Promise<SelectLiturgicalObject[]>;
  createMassPart(data: InsertMassPart): Promise<SelectMassPart>;
  updateMassPart(id: number, data: Partial<InsertMassPart>): Promise<SelectMassPart>;
  deleteMassPart(id: number): Promise<void>;
  createLiturgicalObject(data: InsertLiturgicalObject): Promise<SelectLiturgicalObject>;
  updateLiturgicalObject(id: number, data: Partial<InsertLiturgicalObject>): Promise<SelectLiturgicalObject>;
  deleteLiturgicalObject(id: number): Promise<void>;
  getUser(replitId: string): Promise<SelectUser | undefined>;
  getUserById(id: number): Promise<SelectUser | undefined>;
  upsertUser(data: UpsertUser): Promise<SelectUser>;
  createUser(data: InsertUser): Promise<SelectUser>;
  saveGameProgress(data: InsertGameProgress): Promise<SelectGameProgress>;
  getUserProgress(userId: number): Promise<SelectGameProgress[]>;
  getLeaderboard(gameType: string, ageGroup?: AgeGroup): Promise<SelectGameProgress[]>;
}

export class DbStorage implements IStorage {
  async getMassParts(ageGroup: AgeGroup): Promise<SelectMassPart[]> {
    const results = await db.select().from(massParts).where(sql`${massParts.ageGroups} @> ${JSON.stringify([ageGroup])}::jsonb`);
    return results;
  }

  async getLiturgicalObjects(ageGroup: AgeGroup): Promise<SelectLiturgicalObject[]> {
    const results = await db.select().from(liturgicalObjects).where(sql`${liturgicalObjects.ageGroups} @> ${JSON.stringify([ageGroup])}::jsonb`);
    return results;
  }

  async getAllMassParts(): Promise<SelectMassPart[]> {
    return await db.select().from(massParts);
  }

  async getAllLiturgicalObjects(): Promise<SelectLiturgicalObject[]> {
    return await db.select().from(liturgicalObjects);
  }

  async createMassPart(data: InsertMassPart): Promise<SelectMassPart> {
    const [result] = await db.insert(massParts).values(data).returning();
    return result;
  }

  async updateMassPart(id: number, data: Partial<InsertMassPart>): Promise<SelectMassPart> {
    const [result] = await db.update(massParts).set(data).where(eq(massParts.id, id)).returning();
    return result;
  }

  async deleteMassPart(id: number): Promise<void> {
    await db.delete(massParts).where(eq(massParts.id, id));
  }

  async createLiturgicalObject(data: InsertLiturgicalObject): Promise<SelectLiturgicalObject> {
    const [result] = await db.insert(liturgicalObjects).values(data).returning();
    return result;
  }

  async updateLiturgicalObject(id: number, data: Partial<InsertLiturgicalObject>): Promise<SelectLiturgicalObject> {
    const [result] = await db.update(liturgicalObjects).set(data).where(eq(liturgicalObjects.id, id)).returning();
    return result;
  }

  async deleteLiturgicalObject(id: number): Promise<void> {
    await db.delete(liturgicalObjects).where(eq(liturgicalObjects.id, id));
  }

  async getUser(replitId: string): Promise<SelectUser | undefined> {
    const [user] = await db.select().from(users).where(eq(users.replitId, replitId));
    return user;
  }

  async getUserById(id: number): Promise<SelectUser | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<SelectUser> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        displayName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'User',
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.replitId,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          displayName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'User',
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(data: InsertUser): Promise<SelectUser> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async saveGameProgress(data: InsertGameProgress): Promise<SelectGameProgress> {
    const [progress] = await db.insert(gameProgress).values(data).returning();
    return progress;
  }

  async getUserProgress(userId: number): Promise<SelectGameProgress[]> {
    return await db.select().from(gameProgress).where(eq(gameProgress.userId, userId)).orderBy(desc(gameProgress.playedAt));
  }

  async getLeaderboard(gameType: string, ageGroup?: AgeGroup): Promise<SelectGameProgress[]> {
    let query = db.select().from(gameProgress).where(eq(gameProgress.gameType, gameType));
    
    if (ageGroup) {
      const results = await query;
      return results.filter(p => p.ageGroup === ageGroup).sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    return (await query).sort((a, b) => b.score - a.score).slice(0, 10);
  }
}

export const storage = new DbStorage();
