import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { validateBody } from "@/middleware/validate.js";
import { competenciesController } from "./competencies.controller.js";
import {
  createCompetencySchema,
  updateCompetencySchema,
  requirementSchema,
  assessmentSchema,
  courseCompetenciesSchema,
} from "./competencies.schema.js";

export const competenciesRoutes = Router();
competenciesRoutes.use(authenticate);

// Requirements (deklarasi sebelum "/:id" agar tidak tertangkap param)
competenciesRoutes.get("/requirements", authorize("company_admin", "manager"), asyncHandler(competenciesController.listRequirements));
competenciesRoutes.post("/requirements", authorize("company_admin"), validateBody(requirementSchema), asyncHandler(competenciesController.upsertRequirement));
competenciesRoutes.delete("/requirements/:id", authorize("company_admin"), asyncHandler(competenciesController.removeRequirement));

// Assessments
competenciesRoutes.get("/assessments", authorize("company_admin", "manager"), asyncHandler(competenciesController.listAssessments));
competenciesRoutes.post("/assessments", authorize("company_admin", "manager"), validateBody(assessmentSchema), asyncHandler(competenciesController.createAssessment));

// Competency CRUD
// Tulis: admin = kompetensi tenant; super_admin = template global (companyId null)
competenciesRoutes.get("/", authorize("company_admin", "manager", "instructor"), asyncHandler(competenciesController.list));
competenciesRoutes.post("/", authorize("company_admin", "super_admin"), validateBody(createCompetencySchema), asyncHandler(competenciesController.create));
competenciesRoutes.patch("/:id", authorize("company_admin", "super_admin"), validateBody(updateCompetencySchema), asyncHandler(competenciesController.update));
competenciesRoutes.delete("/:id", authorize("company_admin", "super_admin"), asyncHandler(competenciesController.remove));

// ── TNA reports (dipakai Task 6 & 7) ──
export const tnaRoutes = Router();
tnaRoutes.use(authenticate);
tnaRoutes.get("/gaps", authorize("company_admin", "manager"), asyncHandler(competenciesController.gaps));
tnaRoutes.get("/recommendations", authorize("company_admin", "manager"), asyncHandler(competenciesController.recommendations));

// ── Course → competency mapping (dipakai Task 5), mergeParams untuk :courseId ──
export const courseCompetenciesRoutes = Router({ mergeParams: true });
courseCompetenciesRoutes.use(authenticate);
courseCompetenciesRoutes.get("/", authorize("company_admin", "instructor"), asyncHandler(competenciesController.getCourseCompetencies));
courseCompetenciesRoutes.put("/", authorize("company_admin", "instructor"), validateBody(courseCompetenciesSchema), asyncHandler(competenciesController.setCourseCompetencies));
