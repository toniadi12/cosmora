import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { billingController } from "./billing.controller.js";
import { changePlanSchema } from "./billing.schema.js";

export const billingRoutes = Router();

// Semua endpoint billing hanya untuk Company Admin
billingRoutes.use(authenticate, authorize("company_admin"));

billingRoutes.get("/subscription", asyncHandler(billingController.getSubscription));
billingRoutes.patch("/subscription", validateBody(changePlanSchema), asyncHandler(billingController.changePlan));
billingRoutes.get("/invoices", asyncHandler(billingController.listInvoices));
