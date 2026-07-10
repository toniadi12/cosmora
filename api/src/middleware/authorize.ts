import type { RequestHandler } from "express";
import type { Role } from "@prisma/client";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors.js";

/* Batasi akses ke role tertentu (dipakai setelah authenticate) */
export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(new UnauthorizedError());
    if (roles.length && !roles.includes(req.user.role)) {
      return next(new ForbiddenError("Role kamu tidak punya akses ke resource ini"));
    }
    next();
  };
