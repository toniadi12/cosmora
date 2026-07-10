import type { RequestHandler } from "express";
import { verifyToken } from "@/lib/jwt.js";
import { UnauthorizedError } from "@/lib/errors.js";

/* Verifikasi Bearer token, tempelkan payload ke req.user */
export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new UnauthorizedError("Token tidak ada"));
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    next(new UnauthorizedError("Token tidak valid atau kadaluarsa"));
  }
};
