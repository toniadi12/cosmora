import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { enrollmentsController } from "./enrollments.controller.js";
import { assignSchema, updateProgressSchema } from "./enrollments.schema.js";

export const enrollmentsRoutes = Router();

enrollmentsRoutes.use(authenticate);

// Employee: kursus yang di-assign ke dirinya + update progress
enrollmentsRoutes.get("/me", asyncHandler(enrollmentsController.listMine));
enrollmentsRoutes.patch(
  "/:id/progress",
  validateBody(updateProgressSchema),
  asyncHandler(enrollmentsController.updateProgress),
);
enrollmentsRoutes.post("/:id/lessons/:lessonId/complete", asyncHandler(enrollmentsController.completeLesson));

// Admin/Manager: assign + pantau
enrollmentsRoutes.post(
  "/",
  authorize("company_admin", "manager"),
  validateBody(assignSchema),
  asyncHandler(enrollmentsController.assign),
);
enrollmentsRoutes.get("/", authorize("company_admin", "manager"), asyncHandler(enrollmentsController.list));
