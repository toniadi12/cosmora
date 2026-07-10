import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { healthController } from "./health.controller.js";

export const healthRoutes = Router();

healthRoutes.get("/", asyncHandler(healthController));
