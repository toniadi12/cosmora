import { z } from "zod";

// Role yang boleh di-assign admin dalam tenant (super_admin dikecualikan)
const tenantRole = z.enum(["company_admin", "manager", "employee", "instructor"]);

export const inviteUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: tenantRole.default("employee"),
  department: z.string().optional(),
  jobTitle: z.string().optional(),
  managerId: z.string().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: tenantRole.optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
  department: z.string().optional(),
  jobTitle: z.string().optional(),
  managerId: z.string().nullable().optional(),
});

export const updateSelfSchema = z.object({
  name: z.string().min(2),
});

export const listUsersQuery = z.object({
  role: tenantRole.optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
  department: z.string().optional(),
});

export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuery>;
