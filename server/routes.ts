import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertGameProgressSchema, type AgeGroup } from "@shared/schema";
import adminRouter from "./routes/admin";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

const ageGroupSchema = z.enum(["children", "teens", "young-adults"]);

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/api/admin", adminRouter);
  app.get("/api/me", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.json({ user: null });
    }

    const userClaims = (req.user as any).claims;
    if (!userClaims?.sub) {
      return res.json({ user: null });
    }

    try {
      const user = await storage.getUser(userClaims.sub);
      if (user) {
        res.json({
          user: {
            id: user.id,
            replitId: user.replitId,
            email: user.email,
            displayName: user.displayName,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImageUrl: user.profileImageUrl,
            isAdmin: user.isAdmin,
          },
        });
      } else {
        res.json({ user: null });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/mass/:ageGroup", async (req, res) => {
    try {
      const ageGroup = ageGroupSchema.parse(req.params.ageGroup);
      const massParts = await storage.getMassParts(ageGroup);
      res.json(massParts);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid age group" });
      } else {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.get("/api/objects/:ageGroup", async (req, res) => {
    try {
      const ageGroup = ageGroupSchema.parse(req.params.ageGroup);
      const objects = await storage.getLiturgicalObjects(ageGroup);
      res.json(objects);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid age group" });
      } else {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.post("/api/progress", isAuthenticated, async (req, res) => {
    try {
      const userClaims = (req.user as any).claims;
      const user = await storage.getUser(userClaims.sub);
      
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const progressData = insertGameProgressSchema.parse({
        ...req.body,
        userId: user.id,
      });

      const progress = await storage.saveGameProgress(progressData);
      res.json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid progress data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save progress" });
      }
    }
  });

  app.get("/api/progress/:userId", isAuthenticated, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const userClaims = (req.user as any).claims;
      const currentUser = await storage.getUser(userClaims.sub);

      if (!currentUser || currentUser.id !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.get("/api/leaderboard/:gameType", async (req, res) => {
    try {
      const gameType = req.params.gameType;
      const ageGroup = req.query.ageGroup as AgeGroup | undefined;
      const leaderboard = await storage.getLeaderboard(gameType, ageGroup);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Object storage endpoints for image uploads
  app.post("/api/images/upload", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
