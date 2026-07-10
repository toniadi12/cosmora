import { z } from "zod";

export const claimSchema = z.object({
  courseId: z.string().min(1),
});

export type ClaimInput = z.infer<typeof claimSchema>;
