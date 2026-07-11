import express from "express";
import cors from "cors";
import { env } from "@/config/env.js";
import { apiRouter } from "@/modules/router.js";
import { errorHandler, notFoundHandler } from "@/middleware/error-handler.js";
import { UPLOADS_DIR } from "@/lib/upload.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());

  app.use("/uploads", express.static(UPLOADS_DIR));

  // Root — info singkat untuk yang membuka URL API langsung
  app.get("/", (_req, res) => {
    res.json({ name: "Cosmora API", status: "ok", health: "/api/health" });
  });

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
