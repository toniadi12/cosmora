import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { certificatesController } from "./certificates.controller.js";
import { claimSchema } from "./certificates.schema.js";

export const certificatesRoutes = Router();

certificatesRoutes.use(authenticate);

certificatesRoutes.get("/me", asyncHandler(certificatesController.listMine));
certificatesRoutes.post("/claim", validateBody(claimSchema), asyncHandler(certificatesController.claim));
certificatesRoutes.get("/", authorize("company_admin"), asyncHandler(certificatesController.listCompany));
