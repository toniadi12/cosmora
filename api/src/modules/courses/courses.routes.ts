import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { coursesController } from "./courses.controller.js";
import {
  createCourseSchema,
  updateCourseSchema,
  moduleBodySchema,
  lessonBodySchema,
} from "./courses.schema.js";

export const coursesRoutes = Router();

const canBuild = authorize("company_admin", "instructor");

coursesRoutes.use(authenticate);

// Baca: semua user tenant (employee butuh katalog)
coursesRoutes.get("/", asyncHandler(coursesController.list));
// Analytics — deklarasi sebelum "/:id" agar tidak tertangkap param
coursesRoutes.get("/analytics/mine", canBuild, asyncHandler(coursesController.analyticsMine));
coursesRoutes.get("/:id", asyncHandler(coursesController.get));

// Tulis: admin / instructor (ownership dicek di service)
coursesRoutes.post("/", canBuild, validateBody(createCourseSchema), asyncHandler(coursesController.create));
coursesRoutes.patch("/:id", canBuild, validateBody(updateCourseSchema), asyncHandler(coursesController.update));
coursesRoutes.delete("/:id", canBuild, asyncHandler(coursesController.remove));

coursesRoutes.post("/:id/modules", canBuild, validateBody(moduleBodySchema), asyncHandler(coursesController.addModule));
coursesRoutes.patch("/:id/modules/:moduleId", canBuild, validateBody(moduleBodySchema.partial()), asyncHandler(coursesController.updateModule));
coursesRoutes.delete("/:id/modules/:moduleId", canBuild, asyncHandler(coursesController.removeModule));

coursesRoutes.post("/:id/modules/:moduleId/lessons", canBuild, validateBody(lessonBodySchema), asyncHandler(coursesController.addLesson));
coursesRoutes.patch("/:id/modules/:moduleId/lessons/:lessonId", canBuild, validateBody(lessonBodySchema.partial()), asyncHandler(coursesController.updateLesson));
coursesRoutes.delete("/:id/modules/:moduleId/lessons/:lessonId", canBuild, asyncHandler(coursesController.removeLesson));
