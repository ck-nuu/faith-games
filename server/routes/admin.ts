import { Router } from "express";
import { storage } from "../storage";
import { isAdmin } from "../middleware/isAdmin";
import { z } from "zod";
import {
  insertMassPartSchema,
  insertLiturgicalObjectSchema,
  insertSacramentSchema,
  insertSaintSchema,
  insertMassResponseSchema,
  insertUserSchema,
} from "@shared/schema";
import { ObjectStorageService } from "../objectStorage";

const router = Router();

const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

router.use(isAdmin);

router.get("/mass-parts", async (_req, res) => {
  try {
    const massParts = await storage.getAllMassParts();
    res.json(massParts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch mass parts" });
  }
});

router.post("/mass-parts", async (req, res) => {
  try {
    const data = insertMassPartSchema.parse(req.body);
    const massPart = await storage.createMassPart(data);
    res.status(201).json(massPart);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create mass part" });
    }
  }
});

router.put("/mass-parts/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = insertMassPartSchema.partial().parse(req.body);
    const massPart = await storage.updateMassPart(id, data);
    
    if (!massPart) {
      return res.status(404).json({ error: "Mass part not found" });
    }
    
    res.json(massPart);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update mass part" });
    }
  }
});

router.delete("/mass-parts/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteMassPart(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "Mass part not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete mass part" });
    }
  }
});

router.get("/liturgical-objects", async (_req, res) => {
  try {
    const objects = await storage.getAllLiturgicalObjects();
    res.json(objects);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch liturgical objects" });
  }
});

router.post("/liturgical-objects", async (req, res) => {
  try {
    const data = insertLiturgicalObjectSchema.parse(req.body);
    const object = await storage.createLiturgicalObject(data);
    res.status(201).json(object);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create liturgical object" });
    }
  }
});

router.put("/liturgical-objects/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = insertLiturgicalObjectSchema.partial().parse(req.body);
    const object = await storage.updateLiturgicalObject(id, data);
    
    if (!object) {
      return res.status(404).json({ error: "Liturgical object not found" });
    }
    
    res.json(object);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update liturgical object" });
    }
  }
});

router.delete("/liturgical-objects/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteLiturgicalObject(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "Liturgical object not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete liturgical object" });
    }
  }
});

router.get("/sacraments", async (_req, res) => {
  try {
    const sacraments = await storage.getAllSacraments();
    res.json(sacraments);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sacraments" });
  }
});

router.post("/sacraments", async (req, res) => {
  try {
    const data = insertSacramentSchema.parse(req.body);
    const sacrament = await storage.createSacrament(data);
    res.status(201).json(sacrament);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create sacrament" });
    }
  }
});

router.put("/sacraments/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = insertSacramentSchema.partial().parse(req.body);
    const sacrament = await storage.updateSacrament(id, data);
    
    if (!sacrament) {
      return res.status(404).json({ error: "Sacrament not found" });
    }
    
    res.json(sacrament);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update sacrament" });
    }
  }
});

router.delete("/sacraments/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteSacrament(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "Sacrament not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete sacrament" });
    }
  }
});

router.get("/saints", async (_req, res) => {
  try {
    const saints = await storage.getAllSaints();
    res.json(saints);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch saints" });
  }
});

router.post("/saints", async (req, res) => {
  try {
    const data = insertSaintSchema.parse(req.body);
    const saint = await storage.createSaint(data);
    res.status(201).json(saint);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create saint" });
    }
  }
});

router.put("/saints/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = insertSaintSchema.partial().parse(req.body);
    const saint = await storage.updateSaint(id, data);
    
    if (!saint) {
      return res.status(404).json({ error: "Saint not found" });
    }
    
    res.json(saint);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update saint" });
    }
  }
});

router.delete("/saints/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteSaint(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "Saint not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete saint" });
    }
  }
});

router.get("/mass-responses", async (_req, res) => {
  try {
    const responses = await storage.getAllMassResponses();
    res.json(responses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch mass responses" });
  }
});

router.post("/mass-responses", async (req, res) => {
  try {
    const data = insertMassResponseSchema.parse(req.body);
    const response = await storage.createMassResponse(data);
    res.status(201).json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to create mass response" });
    }
  }
});

router.put("/mass-responses/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = insertMassResponseSchema.partial().parse(req.body);
    const response = await storage.updateMassResponse(id, data);
    
    if (!response) {
      return res.status(404).json({ error: "Mass response not found" });
    }
    
    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update mass response" });
    }
  }
});

router.delete("/mass-responses/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteMassResponse(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "Mass response not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete mass response" });
    }
  }
});

router.get("/users", async (_req, res) => {
  try {
    const users = await storage.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.put("/users/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const updateSchema = insertUserSchema.partial().pick({
      displayName: true,
      ageGroup: true,
      isAdmin: true,
    });
    const data = updateSchema.parse(req.body);
    const user = await storage.updateUser(id, data);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: error.errors });
    } else {
      res.status(500).json({ error: "Failed to update user" });
    }
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = await storage.deleteUser(id);
    
    if (!deleted) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid ID" });
    } else {
      res.status(500).json({ error: "Failed to delete user" });
    }
  }
});

// Image upload endpoints (admin-only)
router.post("/images/upload", async (_req, res) => {
  try {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  } catch (error) {
    console.error("Error getting upload URL:", error);
    res.status(500).json({ error: "Failed to get upload URL" });
  }
});

router.post("/images/normalize-path", async (req, res) => {
  try {
    const { path } = z.object({ path: z.string() }).parse(req.body);
    const objectStorageService = new ObjectStorageService();
    const normalizedPath = objectStorageService.normalizeObjectEntityPath(path);
    res.json({ normalizedPath });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid request", details: error.errors });
    } else {
      console.error("Error normalizing path:", error);
      res.status(500).json({ error: "Failed to normalize path" });
    }
  }
});

export default router;
