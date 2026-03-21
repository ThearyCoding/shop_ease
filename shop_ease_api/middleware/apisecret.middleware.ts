import { NextFunction, Request, Response } from "express";

const apiSecretMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = (req.headers["x-api-key"] as string) || "";

  if (apiKey !== process.env.API_SECRET) {
    return res.status(403).json({
      success: false,
      message: "Invalid API key",
    });
  }

  next();
};

export default apiSecretMiddleware;
