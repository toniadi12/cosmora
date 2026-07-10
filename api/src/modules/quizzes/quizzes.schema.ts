import { z } from "zod";

const questionInput = z.object({
  text: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().nonnegative(),
  order: z.number().int().nonnegative().default(0),
});

export const upsertQuizSchema = z
  .object({
    passingScore: z.number().int().min(0).max(100).default(70),
    maxAttempts: z.number().int().min(1).default(3),
    timeLimitMin: z.number().int().nonnegative().default(20),
    shuffle: z.boolean().default(true),
    questions: z.array(questionInput).min(1),
  })
  .refine((q) => q.questions.every((qq) => qq.correctIndex < qq.options.length), {
    message: "correctIndex melebihi jumlah opsi",
    path: ["questions"],
  });

export const submitAttemptSchema = z.object({
  // Jawaban diikat ke questionId (bukan urutan) agar aman terhadap shuffle
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answerIndex: z.number().int().nonnegative(),
      }),
    )
    .min(1),
});

export type UpsertQuizInput = z.infer<typeof upsertQuizSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
