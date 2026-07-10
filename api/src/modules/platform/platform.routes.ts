import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { platformController } from "./platform.controller.js";
import { saveSettingsSchema } from "./platform.schema.js";
import { competenciesController } from "../competencies/competencies.controller.js";

export const platformRoutes = Router();

// Lintas-tenant — hanya super_admin
platformRoutes.use(authenticate, authorize("super_admin"));

platformRoutes.get("/overview", asyncHandler(platformController.overview));
platformRoutes.get("/companies", asyncHandler(platformController.companies));
platformRoutes.get("/users", asyncHandler(platformController.users));
platformRoutes.get("/billing", asyncHandler(platformController.billing));
platformRoutes.get("/analytics", asyncHandler(platformController.analytics));
platformRoutes.get("/competency-templates", asyncHandler(competenciesController.templates));
platformRoutes.get("/settings", asyncHandler(platformController.getSettings));
platformRoutes.put("/settings", validateBody(saveSettingsSchema), asyncHandler(platformController.saveSettings));
platformRoutes.get("/metrics/monthly", asyncHandler(platformController.monthlyMetrics));
