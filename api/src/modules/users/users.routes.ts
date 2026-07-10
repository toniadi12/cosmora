import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { usersController } from "./users.controller.js";
import { inviteUserSchema, updateUserSchema, updateSelfSchema } from "./users.schema.js";

export const usersRoutes = Router();

usersRoutes.use(authenticate);

// Diri sendiri (semua role) — deklarasi sebelum "/:id"
usersRoutes.get("/me/streak", asyncHandler(usersController.streak));
usersRoutes.patch("/me", validateBody(updateSelfSchema), asyncHandler(usersController.updateSelf));

// Manager: anggota tim sendiri
usersRoutes.get("/team", authorize("manager", "company_admin"), asyncHandler(usersController.team));

// Company Admin: kelola seluruh user tenant
usersRoutes.get("/", authorize("company_admin"), asyncHandler(usersController.list));
usersRoutes.post("/", authorize("company_admin"), validateBody(inviteUserSchema), asyncHandler(usersController.invite));
usersRoutes.get("/:id", authorize("company_admin", "manager"), asyncHandler(usersController.get));
usersRoutes.patch("/:id", authorize("company_admin"), validateBody(updateUserSchema), asyncHandler(usersController.update));
