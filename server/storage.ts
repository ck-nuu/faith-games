import type { SelectMassPart, SelectLiturgicalObject, SelectSacrament, SelectSaint, SelectMassResponse, AgeGroup, InsertMassPart, InsertLiturgicalObject, InsertSacrament, InsertSaint, InsertMassResponse, SelectUser, InsertUser, SelectGameProgress, InsertGameProgress, UpsertUser } from "@shared/schema";
import { massParts, liturgicalObjects, sacraments, saints, massResponses, users, gameProgress } from "@shared/schema";
import { db } from "../db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  getMassParts(ageGroup: AgeGroup): Promise<SelectMassPart[]>;
  getLiturgicalObjects(ageGroup: AgeGroup): Promise<SelectLiturgicalObject[]>;
  getAllMassParts(): Promise<SelectMassPart[]>;
  getAllLiturgicalObjects(): Promise<SelectLiturgicalObject[]>;
  createMassPart(data: InsertMassPart): Promise<SelectMassPart>;
  updateMassPart(id: number, data: Partial<InsertMassPart>): Promise<SelectMassPart | undefined>;
  deleteMassPart(id: number): Promise<SelectMassPart | undefined>;
  createLiturgicalObject(data: InsertLiturgicalObject): Promise<SelectLiturgicalObject>;
  updateLiturgicalObject(id: number, data: Partial<InsertLiturgicalObject>): Promise<SelectLiturgicalObject | undefined>;
  deleteLiturgicalObject(id: number): Promise<SelectLiturgicalObject | undefined>;
  getAllSacraments(): Promise<SelectSacrament[]>;
  createSacrament(data: InsertSacrament): Promise<SelectSacrament>;
  updateSacrament(id: number, data: Partial<InsertSacrament>): Promise<SelectSacrament | undefined>;
  deleteSacrament(id: number): Promise<SelectSacrament | undefined>;
  getAllSaints(): Promise<SelectSaint[]>;
  createSaint(data: InsertSaint): Promise<SelectSaint>;
  updateSaint(id: number, data: Partial<InsertSaint>): Promise<SelectSaint | undefined>;
  deleteSaint(id: number): Promise<SelectSaint | undefined>;
  getAllMassResponses(): Promise<SelectMassResponse[]>;
  createMassResponse(data: InsertMassResponse): Promise<SelectMassResponse>;
  updateMassResponse(id: number, data: Partial<InsertMassResponse>): Promise<SelectMassResponse | undefined>;
  deleteMassResponse(id: number): Promise<SelectMassResponse | undefined>;
  getAllUsers(): Promise<SelectUser[]>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<SelectUser | undefined>;
  deleteUser(id: number): Promise<SelectUser | undefined>;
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

  async updateMassPart(id: number, data: Partial<InsertMassPart>): Promise<SelectMassPart | undefined> {
    const [result] = await db.update(massParts).set(data).where(eq(massParts.id, id)).returning();
    return result;
  }

  async deleteMassPart(id: number): Promise<SelectMassPart | undefined> {
    const [result] = await db.delete(massParts).where(eq(massParts.id, id)).returning();
    return result;
  }

  async createLiturgicalObject(data: InsertLiturgicalObject): Promise<SelectLiturgicalObject> {
    const [result] = await db.insert(liturgicalObjects).values(data).returning();
    return result;
  }

  async updateLiturgicalObject(id: number, data: Partial<InsertLiturgicalObject>): Promise<SelectLiturgicalObject | undefined> {
    const [result] = await db.update(liturgicalObjects).set(data).where(eq(liturgicalObjects.id, id)).returning();
    return result;
  }

  async deleteLiturgicalObject(id: number): Promise<SelectLiturgicalObject | undefined> {
    const [result] = await db.delete(liturgicalObjects).where(eq(liturgicalObjects.id, id)).returning();
    return result;
  }

  async getAllSacraments(): Promise<SelectSacrament[]> {
    return await db.select().from(sacraments);
  }

  async createSacrament(data: InsertSacrament): Promise<SelectSacrament> {
    const [result] = await db.insert(sacraments).values(data).returning();
    return result;
  }

  async updateSacrament(id: number, data: Partial<InsertSacrament>): Promise<SelectSacrament | undefined> {
    const [result] = await db.update(sacraments).set(data).where(eq(sacraments.id, id)).returning();
    return result;
  }

  async deleteSacrament(id: number): Promise<SelectSacrament | undefined> {
    const [result] = await db.delete(sacraments).where(eq(sacraments.id, id)).returning();
    return result;
  }

  async getAllSaints(): Promise<SelectSaint[]> {
    return await db.select().from(saints);
  }

  async createSaint(data: InsertSaint): Promise<SelectSaint> {
    const [result] = await db.insert(saints).values(data).returning();
    return result;
  }

  async updateSaint(id: number, data: Partial<InsertSaint>): Promise<SelectSaint | undefined> {
    const [result] = await db.update(saints).set(data).where(eq(saints.id, id)).returning();
    return result;
  }

  async deleteSaint(id: number): Promise<SelectSaint | undefined> {
    const [result] = await db.delete(saints).where(eq(saints.id, id)).returning();
    return result;
  }

  async getAllMassResponses(): Promise<SelectMassResponse[]> {
    return await db.select().from(massResponses);
  }

  async createMassResponse(data: InsertMassResponse): Promise<SelectMassResponse> {
    const [result] = await db.insert(massResponses).values(data).returning();
    return result;
  }

  async updateMassResponse(id: number, data: Partial<InsertMassResponse>): Promise<SelectMassResponse | undefined> {
    const [result] = await db.update(massResponses).set(data).where(eq(massResponses.id, id)).returning();
    return result;
  }

  async deleteMassResponse(id: number): Promise<SelectMassResponse | undefined> {
    const [result] = await db.delete(massResponses).where(eq(massResponses.id, id)).returning();
    return result;
  }

  async getAllUsers(): Promise<SelectUser[]> {
    return await db.select().from(users);
  }

  async updateUser(id: number, data: Partial<InsertUser>): Promise<SelectUser | undefined> {
    const [result] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return result;
  }

  async deleteUser(id: number): Promise<SelectUser | undefined> {
    const [result] = await db.delete(users).where(eq(users.id, id)).returning();
    return result;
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
