import type { RequestHandler } from "express";
import type { ZodTypeAny, z } from "zod";

/* Validasi body request terhadap schema Zod, ganti req.body dengan hasil parse */
export const validateBody =
  <T extends ZodTypeAny>(schema: T): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(result.error);
    req.body = result.data as z.infer<T>;
    next();
  };
