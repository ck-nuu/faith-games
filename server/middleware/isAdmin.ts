import type { RequestHandler } from "express";
import { storage } from "../storage";

export const isAdmin: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user?.claims?.sub) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const dbUser = await storage.getUser(user.claims.sub);
    
    if (!dbUser || !dbUser.isAdmin) {
      return res.status(403).json({ message: "Forbidden - Admin access required" });
    }

    (req as any).dbUser = dbUser;
    next();
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
