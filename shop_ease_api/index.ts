import dotenv from "dotenv";
import express from "express";
import path from "path";
import { WebSocketServer, OPEN } from "ws";

import { connectDatabase } from "./config/db";
import { registerRoutes } from "./routes";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const publicDir = path.join(process.cwd(), "public");

const startServer = async () => {
  try {
    await connectDatabase();
    console.log("Connected to MongoDB");
  } catch (error: any) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }

  app.use(express.json());

  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, x-api-key"
    );

    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }

    next();
  });

  app.use((req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
      const duration = Date.now() - start;
      console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
      );
    });

    next();
  });

  app.use(express.static(publicDir));

  app.get("/", (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });

  registerRoutes(app);

  const wss = new WebSocketServer({ port: 8080 });
  const riders = new Set<any>();
  const users = new Set<any>();

  wss.on("connection", (ws) => {
    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());

        if (data.type === "identify") {
          if (data.role === "rider") {
            riders.add(ws);
            console.log("Rider connected");
          } else if (data.role === "user") {
            users.add(ws);
            console.log("User connected");
          }
        } else if (data.type === "locationUpdate") {
          const { orderId, latitude, longitude } = data;
          console.log(
            `Updated location for order ${orderId}: ${latitude}, ${longitude}`
          );

          users.forEach((client) => {
            if (client.readyState === OPEN) {
              client.send(
                JSON.stringify({
                  type: "locationUpdate",
                  orderId,
                  latitude,
                  longitude,
                })
              );
            }
          });
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error);
      }
    });

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
      riders.delete(ws);
      users.delete(ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
};

void startServer();
