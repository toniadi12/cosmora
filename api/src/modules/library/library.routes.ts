import { Router } from "express";
import { asyncHandler } from "@/middleware/error-handler.js";
import { authenticate } from "@/middleware/authenticate.js";
import { authorize } from "@/middleware/authorize.js";
import { libraryController } from "./library.controller.js";
import { upload } from "@/lib/upload.js";

export const libraryRoutes = Router();

libraryRoutes.use(authenticate);
libraryRoutes.get("/", authorize("company_admin", "instructor"), asyncHandler(libraryController.list));
libraryRoutes.post(
  "/",
  authorize("company_admin", "instructor"),
  upload.single("file"),
  asyncHandler(libraryController.upload),
);
