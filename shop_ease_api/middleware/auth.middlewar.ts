import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  const jwtSecret = process.env.JWT_SECRET;

  if (!token) {
    return res.status(401).json({ error: "Authentication token is required" });
  }

  if (!jwtSecret) {
    return res.status(500).json({ error: "JWT secret is not configured" });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as Express.AuthUser;
    req.user = decoded;
    next();
  } catch (_error) {
    res.status(401).json({ error: "Invalid authentication token" });
  }
};

export default authMiddleware;
