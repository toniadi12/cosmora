import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { validateBody } from "@/middleware/validate.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authController } from "./auth.controller.js";
import { registerSchema, loginSchema } from "./auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/register", validateBody(registerSchema), asyncHandler(authController.register));
authRoutes.post("/login", validateBody(loginSchema), asyncHandler(authController.login));
authRoutes.get("/me", authenticate, authController.me);
