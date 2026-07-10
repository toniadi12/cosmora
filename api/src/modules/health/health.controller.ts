import type { RequestHandler } from "express";
import { healthService } from "./health.service.js";

export const healthController: RequestHandler = async (_req, res) => {
  const result = await healthService.check();
  res.json(result);
};
