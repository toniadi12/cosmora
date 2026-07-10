import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { env } from "@/config/env.js";

export interface AuthUser {
  userId: string;
  companyId: string | null;
  role: Role;
}

const EXPIRES_IN = "7d";

export const signToken = (payload: AuthUser) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: EXPIRES_IN });

export const verifyToken = (token: string): AuthUser =>
  jwt.verify(token, env.JWT_SECRET) as AuthUser;
