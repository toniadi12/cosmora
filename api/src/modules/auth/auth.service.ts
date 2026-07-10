import { authRepository } from "./auth.repository.js";
import type { RegisterInput, LoginInput } from "./auth.schema.js";
import { hashPassword, verifyPassword } from "@/lib/password.js";
import { signToken, type AuthUser } from "@/lib/jwt.js";
import { ConflictError, UnauthorizedError } from "@/lib/errors.js";

interface AuthResult {
  token: string;
  user: { id: string; name: string; email: string; role: string; companyId: string | null };
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) throw new ConflictError("Email sudah terdaftar");

    const passwordHash = await hashPassword(input.password);
    const company = await authRepository.createTenantWithAdmin({
      companyName: input.companyName,
      industry: input.industry,
      website: input.website,
      adminName: input.name,
      adminEmail: input.email,
      passwordHash,
    });

    const admin = company.users[0];
    return this.buildResult(admin.id, admin.companyId, admin.role, admin.name, admin.email);
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await authRepository.findByEmail(input.email);
    if (!user) throw new UnauthorizedError("Email atau password salah");

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError("Email atau password salah");

    await authRepository.updateLastLogin(user.id);
    return this.buildResult(user.id, user.companyId, user.role, user.name, user.email);
  },

  buildResult(
    id: string,
    companyId: string | null,
    role: AuthUser["role"],
    name: string,
    email: string,
  ): AuthResult {
    const token = signToken({ userId: id, companyId, role });
    return { token, user: { id, name, email, role, companyId } };
  },
};
