import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import type { NextFunction, Request, Response } from "express";
import api from "./routes/api.js";
import { ensureSeeded } from "./seed/ensureSeeded.js";

const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lifefit";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

async function main() {
  await mongoose.connect(MONGODB_URI);
  await ensureSeeded();

  const app = express();
  app.use(
    cors({
      origin: CLIENT_ORIGIN,
    })
  );
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", api);
  app.use("/api", (_req: Request, res: Response) => {
    res.status(404).json({ error: "Endpoint not found" });
  });
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // eslint-disable-next-line no-console
    console.error("Unhandled API error:", err);
    res.status(500).json({ error: "Internal server error" });
  });

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Lifefit API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
