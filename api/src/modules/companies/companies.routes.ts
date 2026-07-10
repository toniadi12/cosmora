import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { companiesController } from "./companies.controller.js";
import { updateCompanySchema, updateCompanySettingsSchema } from "./companies.schema.js";
import { upload } from "@/lib/upload.js";

export const companiesRoutes = Router();

companiesRoutes.use(authenticate);

companiesRoutes.get("/me", asyncHandler(companiesController.getCurrent));
companiesRoutes.get(
  "/me/metrics/monthly",
  authorize("company_admin", "manager"),
  asyncHandler(companiesController.monthlyMetrics),
);
companiesRoutes.patch(
  "/me",
  authorize("company_admin"),
  validateBody(updateCompanySchema),
  asyncHandler(companiesController.update),
);
companiesRoutes.post(
  "/me/logo",
  authorize("company_admin"),
  upload.single("file"),
  asyncHandler(companiesController.setLogo),
);
companiesRoutes.patch(
  "/me/settings",
  authorize("company_admin"),
  validateBody(updateCompanySettingsSchema),
  asyncHandler(companiesController.updateSettings),
);
