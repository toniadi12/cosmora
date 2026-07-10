import type { AuthUser } from "@/lib/jwt.js";
import { ForbiddenError } from "@/lib/errors.js";

/* Pastikan user terikat ke sebuah tenant. Super admin (companyId null) tidak
   boleh mengakses endpoint tenant-scoped — dia pakai modul platform terpisah. */
export function requireCompanyId(user: AuthUser): string {
  if (!user.companyId) {
    throw new ForbiddenError("Endpoint ini hanya untuk pengguna dalam sebuah perusahaan");
  }
  return user.companyId;
}
