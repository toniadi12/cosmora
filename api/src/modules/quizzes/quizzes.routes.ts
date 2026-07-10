import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { quizzesController } from "./quizzes.controller.js";
import { upsertQuizSchema, submitAttemptSchema } from "./quizzes.schema.js";

// mergeParams agar :courseId dari mount path tersedia di handler
export const quizzesRoutes = Router({ mergeParams: true });

quizzesRoutes.use(authenticate);

// Builder (admin/instructor)
quizzesRoutes.get("/", authorize("company_admin", "instructor"), asyncHandler(quizzesController.getForBuilder));
quizzesRoutes.put("/", authorize("company_admin", "instructor"), validateBody(upsertQuizSchema), asyncHandler(quizzesController.upsert));

// Peserta
quizzesRoutes.get("/take", asyncHandler(quizzesController.getForTaking));
quizzesRoutes.post("/attempts", validateBody(submitAttemptSchema), asyncHandler(quizzesController.submit));
quizzesRoutes.get("/attempts/me", asyncHandler(quizzesController.myAttempts));
