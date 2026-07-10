import { useAppStore } from "@/store/useAppStore";
import type {
  User,
  ApiUser,
  ApiCourse,
  ApiEnrollment,
  ApiTeamMember,
  ApiPlatformOverview,
  ApiPlatformCompany,
  ApiPlatformUsersResponse,
  ApiPlatformBilling,
  ApiPlatformAnalytics,
  ApiCertificate,
  ApiCompanyCertificate,
  ApiSubscription,
  ApiInvoice,
  ApiCompetency,
  ApiRequirement,
  ApiAssessment,
  ApiDeptGap,
  ApiTeamGap,
  ApiRecommendation,
  ApiCompany,
  ApiCourseDetail,
  ApiCompanyEnrollment,
  ApiLibraryItem,
  ApiQuizBuilder,
  ApiQuizTake,
  ApiQuizResult,
  ApiCourseAnalytics,
  ApiCompanySnapshot,
  ApiPlatformSnapshot,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const ORIGIN = BASE.replace(/\/api$/, "");

/* URL absolut untuk file statis yang diserve backend (/uploads/...) */
export function assetUrl(path: string | null | undefined) {
  if (!path) return null;
  return path.startsWith("http") ? path : `${ORIGIN}${path}`;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/* Fetch wrapper — pasang JWT dari store, parse envelope error backend */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAppStore.getState().token;

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = body?.error;
    throw new ApiError(res.status, err?.code ?? "ERROR", err?.message ?? "Terjadi kesalahan");
  }
  return body as T;
}

/* Upload multipart — biarkan browser set Content-Type boundary sendiri */
export async function apiUpload<T>(path: string, file: File): Promise<T> {
  const token = useAppStore.getState().token;
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = body?.error;
    throw new ApiError(res.status, err?.code ?? "ERROR", err?.message ?? "Upload gagal");
  }
  return body as T;
}

interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (data: Record<string, unknown>) =>
    apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const usersApi = {
  list: () => apiFetch<ApiUser[]>("/users"),
  team: () => apiFetch<ApiTeamMember[]>("/users/team"),
  streak: () => apiFetch<{ streak: number }>("/users/me/streak"),
  updateSelf: (name: string) =>
    apiFetch<ApiUser>("/users/me", { method: "PATCH", body: JSON.stringify({ name }) }),
};

export const coursesApi = {
  list: () => apiFetch<ApiCourse[]>("/courses"),
  get: (id: string) => apiFetch<ApiCourseDetail>(`/courses/${id}`),
  analyticsMine: () => apiFetch<ApiCourseAnalytics[]>("/courses/analytics/mine"),
  addModule: (courseId: string, data: { title: string; order?: number }) =>
    apiFetch<{ id: string }>(`/courses/${courseId}/modules`, { method: "POST", body: JSON.stringify(data) }),
  addLesson: (
    courseId: string,
    moduleId: string,
    data: { title: string; type?: "video" | "text" | "pdf" | "quiz"; durationMin?: number; order?: number },
  ) =>
    apiFetch<{ id: string }>(`/courses/${courseId}/modules/${moduleId}/lessons`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateLesson: (
    courseId: string,
    moduleId: string,
    lessonId: string,
    data: {
      title?: string;
      type?: "video" | "text" | "pdf" | "quiz";
      durationMin?: number;
      videoUrl?: string | null;
    },
  ) =>
    apiFetch<{ id: string }>(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  getCompetencies: (courseId: string) => apiFetch<string[]>(`/courses/${courseId}/competencies`),
  setCompetencies: (courseId: string, competencyIds: string[]) =>
    apiFetch<{ competencyId: string }[]>(`/courses/${courseId}/competencies`, {
      method: "PUT",
      body: JSON.stringify({ competencyIds }),
    }),
};

export interface CompetencyInput {
  name: string;
  category: string;
  description?: string;
}

export const competenciesApi = {
  list: () => apiFetch<ApiCompetency[]>("/competencies"),
  create: (data: CompetencyInput) =>
    apiFetch<ApiCompetency>("/competencies", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Partial<CompetencyInput>) =>
    apiFetch<ApiCompetency>(`/competencies/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<void>(`/competencies/${id}`, { method: "DELETE" }),

  requirements: () => apiFetch<ApiRequirement[]>("/competencies/requirements"),
  upsertRequirement: (data: { competencyId: string; department: string; requiredLevel: number }) =>
    apiFetch<ApiRequirement>("/competencies/requirements", { method: "POST", body: JSON.stringify(data) }),
  removeRequirement: (id: string) =>
    apiFetch<void>(`/competencies/requirements/${id}`, { method: "DELETE" }),

  assessments: () => apiFetch<ApiAssessment[]>("/competencies/assessments"),
  assess: (data: { userId: string; competencyId: string; actualLevel: number }) =>
    apiFetch<ApiAssessment>("/competencies/assessments", { method: "POST", body: JSON.stringify(data) }),
};

export const tnaApi = {
  gapsByDepartment: () => apiFetch<ApiDeptGap[]>("/tna/gaps"),
  gapsByMember: () => apiFetch<ApiTeamGap[]>("/tna/gaps"),
  gapsDrilldown: (department: string) =>
    apiFetch<ApiTeamGap[]>(`/tna/gaps?department=${encodeURIComponent(department)}`),
  recommendations: (userId: string) =>
    apiFetch<ApiRecommendation[]>(`/tna/recommendations?userId=${userId}`),
};

export const enrollmentsApi = {
  listMine: () => apiFetch<ApiEnrollment[]>("/enrollments/me"),
  listCompany: () => apiFetch<ApiCompanyEnrollment[]>("/enrollments"),
  updateProgress: (id: string, progress: number) =>
    apiFetch<ApiEnrollment>(`/enrollments/${id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ progress }),
    }),
  completeLesson: (id: string, lessonId: string) =>
    apiFetch<ApiEnrollment>(`/enrollments/${id}/lessons/${lessonId}/complete`, { method: "POST" }),
  assign: (courseId: string, userIds: string[], dueAt?: string) =>
    apiFetch<{ assigned: number }>("/enrollments", {
      method: "POST",
      body: JSON.stringify({ courseId, userIds, ...(dueAt ? { dueAt } : {}) }),
    }),
};

export const companiesApi = {
  me: () => apiFetch<ApiCompany>("/companies/me"),
  update: (data: { name?: string; industry?: string; website?: string }) =>
    apiFetch<ApiCompany>("/companies/me", { method: "PATCH", body: JSON.stringify(data) }),
  metricsMonthly: () => apiFetch<ApiCompanySnapshot[]>("/companies/me/metrics/monthly"),
  uploadLogo: (file: File) => apiUpload<ApiCompany>("/companies/me/logo", file),
  updateSettings: (entries: Record<string, string | boolean>) =>
    apiFetch<ApiCompany>("/companies/me/settings", { method: "PATCH", body: JSON.stringify(entries) }),
};

export const libraryApi = {
  list: () => apiFetch<ApiLibraryItem[]>("/library"),
  upload: (file: File) => apiUpload<ApiLibraryItem>("/library", file),
};

export interface QuizUpsertInput {
  passingScore: number;
  maxAttempts: number;
  timeLimitMin: number;
  shuffle: boolean;
  questions: { text: string; options: string[]; correctIndex: number; order?: number }[];
}

export const quizzesApi = {
  builder: (courseId: string) => apiFetch<ApiQuizBuilder | null>(`/courses/${courseId}/quiz`),
  upsert: (courseId: string, data: QuizUpsertInput) =>
    apiFetch<ApiQuizBuilder>(`/courses/${courseId}/quiz`, { method: "PUT", body: JSON.stringify(data) }),
  take: (courseId: string) => apiFetch<ApiQuizTake>(`/courses/${courseId}/quiz/take`),
  submit: (courseId: string, answers: { questionId: string; answerIndex: number }[]) =>
    apiFetch<ApiQuizResult>(`/courses/${courseId}/quiz/attempts`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
};

export const platformApi = {
  overview: () => apiFetch<ApiPlatformOverview>("/platform/overview"),
  companies: () => apiFetch<ApiPlatformCompany[]>("/platform/companies"),
  users: () => apiFetch<ApiPlatformUsersResponse>("/platform/users"),
  billing: () => apiFetch<ApiPlatformBilling>("/platform/billing"),
  analytics: () => apiFetch<ApiPlatformAnalytics>("/platform/analytics"),
  competencyTemplates: () => apiFetch<ApiCompetency[]>("/platform/competency-templates"),
  settings: () => apiFetch<Record<string, string>>("/platform/settings"),
  saveSettings: (entries: Record<string, string>) =>
    apiFetch<Record<string, string>>("/platform/settings", {
      method: "PUT",
      body: JSON.stringify(entries),
    }),
  metricsMonthly: () => apiFetch<ApiPlatformSnapshot[]>("/platform/metrics/monthly"),
};

export const certificatesApi = {
  listMine: () => apiFetch<ApiCertificate[]>("/certificates/me"),
  listCompany: () => apiFetch<ApiCompanyCertificate[]>("/certificates"),
};

export const billingApi = {
  subscription: () => apiFetch<ApiSubscription>("/billing/subscription"),
  invoices: () => apiFetch<ApiInvoice[]>("/billing/invoices"),
};
