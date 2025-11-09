import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

const ageGroupSchema = z.enum(["children", "teens", "young-adults"]);

export async function registerRoutes(app: Express): Promise<Server> {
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

  const httpServer = createServer(app);

  return httpServer;
}
