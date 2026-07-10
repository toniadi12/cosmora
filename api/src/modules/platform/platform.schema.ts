import { z } from "zod";

export const saveSettingsSchema = z.record(z.string(), z.string());

export type SaveSettingsInput = z.infer<typeof saveSettingsSchema>;
