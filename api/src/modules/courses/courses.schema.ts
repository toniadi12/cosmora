import { z } from "zod";

const lessonInput = z.object({
  title: z.string().min(1),
  type: z.enum(["video", "text", "pdf", "quiz"]).default("video"),
  durationMin: z.number().int().nonnegative().default(0),
  order: z.number().int().nonnegative().default(0),
});

const moduleInput = z.object({
  title: z.string().min(1),
  order: z.number().int().nonnegative().default(0),
  lessons: z.array(lessonInput).default([]),
});

export const createCourseSchema = z.object({
  title: z.string().min(2),
  category: z.string().min(1),
  description: z.string().optional(),
  thumbnail: z.string().default("#2D3630"),
  status: z.enum(["draft", "published"]).default("draft"),
  durationMin: z.number().int().nonnegative().default(0),
  passingScore: z.number().int().min(0).max(100).default(70),
  instructorId: z.string().optional(),
  modules: z.array(moduleInput).optional(),
});

export const updateCourseSchema = z.object({
  title: z.string().min(2).optional(),
  category: z.string().min(1).optional(),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  durationMin: z.number().int().nonnegative().optional(),
  passingScore: z.number().int().min(0).max(100).optional(),
  instructorId: z.string().nullable().optional(),
});

export const listCoursesQuery = z.object({
  status: z.enum(["draft", "published"]).optional(),
  category: z.string().optional(),
});

export const moduleBodySchema = z.object({
  title: z.string().min(1),
  order: z.number().int().nonnegative().default(0),
});

export const lessonBodySchema = z.object({
  title: z.string().min(1),
  type: z.enum(["video", "text", "pdf", "quiz"]).default("video"),
  durationMin: z.number().int().nonnegative().default(0),
  order: z.number().int().nonnegative().default(0),
  videoUrl: z
    .string()
    .regex(/^(\/uploads\/|https?:\/\/)/, "videoUrl harus path /uploads/ atau URL http(s)")
    .nullable()
    .optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesQuery>;
export type ModuleBody = z.infer<typeof moduleBodySchema>;
export type LessonBody = z.infer<typeof lessonBodySchema>;
