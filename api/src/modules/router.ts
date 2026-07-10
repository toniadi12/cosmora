import { Router } from "express";
import { healthRoutes } from "./health/health.routes.js";
import { authRoutes } from "./auth/auth.routes.js";
import { companiesRoutes } from "./companies/companies.routes.js";
import { usersRoutes } from "./users/users.routes.js";
import { coursesRoutes } from "./courses/courses.routes.js";
import { enrollmentsRoutes } from "./enrollments/enrollments.routes.js";
import { quizzesRoutes } from "./quizzes/quizzes.routes.js";
import { certificatesRoutes } from "./certificates/certificates.routes.js";
import { billingRoutes } from "./billing/billing.routes.js";
import { platformRoutes } from "./platform/platform.routes.js";
import {
  competenciesRoutes,
  courseCompetenciesRoutes,
  tnaRoutes,
} from "./competencies/competencies.routes.js";
import { libraryRoutes } from "./library/library.routes.js";

/* Root API router — mount tiap modul di sini */
export const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/companies", companiesRoutes);
apiRouter.use("/users", usersRoutes);
apiRouter.use("/courses", coursesRoutes);
apiRouter.use("/enrollments", enrollmentsRoutes);
apiRouter.use("/courses/:courseId/quiz", quizzesRoutes);
apiRouter.use("/certificates", certificatesRoutes);
apiRouter.use("/billing", billingRoutes);
apiRouter.use("/platform", platformRoutes);
apiRouter.use("/competencies", competenciesRoutes);
apiRouter.use("/courses/:courseId/competencies", courseCompetenciesRoutes);
apiRouter.use("/tna", tnaRoutes);
apiRouter.use("/library", libraryRoutes);
