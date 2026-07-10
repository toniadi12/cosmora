export type Role =
  | "super_admin"
  | "company_admin"
  | "manager"
  | "employee"
  | "instructor";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  companyId?: string;
  avatar?: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  progress?: number;
  status: "published" | "draft";
  duration: string;
  enrolledCount?: number;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  coursesActive: number;
  lastActive: string;
  status: "active" | "inactive" | "suspended";
}

export type LessonState = "completed" | "active" | "locked";

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  state: LessonState;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Certificate {
  id: string;
  courseTitle: string;
  issuedAt: string;
  score: number;
}

export interface Deadline {
  id: string;
  courseTitle: string;
  due: string;
  progress: number;
}

export type TeamStatus = "on_track" | "overdue" | "completed";

export interface TeamMember {
  id: string;
  name: string;
  progress: number;
  activeCourses: number;
  status: TeamStatus;
}

export interface Department {
  name: string;
  progress: number;
}

export interface Invoice {
  id: string;
  period: string;
  amount: string;
  status: "paid" | "pending";
}

export interface CertificateRecord {
  id: string;
  employee: string;
  course: string;
  date: string;
  score: number;
}

export type Plan = "Enterprise" | "Business" | "Starter";

export interface Company {
  id: string;
  name: string;
  plan: Plan;
  users: number;
  mrr: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  company: string;
  role: string;
  lastLogin: string;
  status: "active" | "suspended";
}

// ─── Bentuk respons dari backend (cosmora/api) ──────────────
export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "inactive" | "suspended";
  department: string | null;
  jobTitle: string | null;
  managerId: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface ApiCourse {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  status: "draft" | "published";
  durationMin: number;
  instructor: { id: string; name: string } | null;
  _count: { modules: number; enrollments: number };
}

export interface ApiPlatformOverview {
  companies: number;
  learners: number;
  activeLearners: number;
  mrrIdr: number;
}

export interface ApiPlatformCompany {
  id: string;
  name: string;
  plan: Plan;
  userCount: number;
  courseCount: number;
  mrrIdr: number;
}

export interface ApiPlatformUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended";
  lastLoginAt: string | null;
  company: { name: string } | null;
}

export interface ApiPlatformUsersResponse {
  kpis: { total: number; active: number; admins: number; suspended: number };
  users: ApiPlatformUser[];
}

export interface ApiTeamMember {
  id: string;
  name: string;
  department: string | null;
  progress: number;
  activeCourses: number;
  status: TeamStatus;
}

export interface ApiUsageMetric {
  used: number;
  limit: number | null;
}

export interface ApiSubscription {
  plan: Plan;
  priceIdr: number;
  usage: { users: ApiUsageMetric; courses: ApiUsageMetric; storageBytes: ApiUsageMetric };
}

export interface ApiInvoice {
  id: string;
  period: string;
  amountIdr: number;
  status: "paid" | "pending";
  createdAt: string;
}

export interface ApiPlatformBilling {
  mrrIdr: number;
  arrIdr: number;
  planDistribution: { plan: Plan; companies: number }[];
}

export interface ApiCertificate {
  id: string;
  courseId: string;
  score: number;
  issuedAt: string;
  course: { id: string; title: string; category: string };
}

export interface ApiCompanyCertificate {
  id: string;
  score: number;
  issuedAt: string;
  course: { id: string; title: string; category: string };
  user: { id: string; name: string; department: string | null };
}

export interface ApiPlatformAnalytics {
  completionByTier: { plan: Plan; avgProgress: number }[];
}

export interface ApiEnrollment {
  id: string;
  progress: number;
  status: "not_started" | "in_progress" | "completed";
  dueAt: string | null;
  createdAt: string;
  completedLessonIds: string[];
  course: { id: string; title: string; category: string; thumbnail: string; durationMin: number };
}

export interface ApiCompetency {
  id: string;
  name: string;
  category: string;
  description: string | null;
  companyId: string | null;
  createdAt: string;
}

export interface ApiRequirement {
  id: string;
  competencyId: string;
  department: string;
  requiredLevel: number;
  competency: { id: string; name: string; category: string };
}

export interface ApiAssessment {
  id: string;
  userId: string;
  competencyId: string;
  actualLevel: number;
  source: "self" | "manager" | "quiz";
  assessedAt: string;
  competency: { id: string; name: string };
  user: { id: string; name: string; department: string | null };
}

export interface ApiDeptGapRow {
  competency: { id: string; name: string; category: string };
  requiredLevel: number;
  avgActual: number;
  avgGap: number;
  usersAssessed: number;
  usersTotal: number;
}

export interface ApiDeptGap {
  department: string;
  competencies: ApiDeptGapRow[];
}

export interface ApiMemberGapRow {
  competency: { id: string; name: string; category: string };
  requiredLevel: number;
  actualLevel: number | null;
  gap: number;
}

export interface ApiTeamGap {
  user: { id: string; name: string; department: string | null };
  gaps: ApiMemberGapRow[];
}

export interface ApiRecommendation {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  durationMin: number;
  coversCompetencyIds: string[];
}

export interface ApiCompany {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  logoUrl: string | null;
  settings: Record<string, string | boolean>;
  plan: Plan;
}

export interface ApiLessonDetail {
  id: string;
  title: string;
  type: "video" | "text" | "pdf" | "quiz";
  durationMin: number;
  order: number;
  videoUrl: string | null;
}

export interface ApiModuleDetail {
  id: string;
  title: string;
  order: number;
  lessons: ApiLessonDetail[];
}

export interface ApiCourseDetail {
  id: string;
  title: string;
  category: string;
  description: string | null;
  thumbnail: string;
  status: "draft" | "published";
  durationMin: number;
  passingScore: number;
  instructor: { id: string; name: string } | null;
  modules: ApiModuleDetail[];
}

export interface ApiCompanyEnrollment {
  id: string;
  progress: number;
  status: "not_started" | "in_progress" | "completed";
  dueAt: string | null;
  createdAt: string;
  course: { id: string; title: string; category: string; thumbnail: string; durationMin: number };
  user: { id: string; name: string; department: string | null };
}

export interface ApiLibraryItem {
  id: string;
  name: string;
  type: "video" | "pdf" | "slide" | "image";
  sizeBytes: number;
  color: string;
  url: string | null;
  usedInCount: number;
}

export interface ApiQuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  order: number;
}

export interface ApiQuizBuilder {
  id: string;
  passingScore: number;
  maxAttempts: number;
  timeLimitMin: number;
  shuffle: boolean;
  questions: ApiQuizQuestion[];
}

export interface ApiQuizTake {
  id: string;
  passingScore: number;
  maxAttempts: number;
  timeLimitMin: number;
  shuffle: boolean;
  attemptsUsed: number;
  questions: { id: string; text: string; options: string[] }[];
}

export interface ApiQuizResult {
  score: number;
  passed: boolean;
  correct: number;
  total: number;
  attemptsUsed: number;
  maxAttempts: number;
}

export interface ApiCompanySnapshot {
  month: string;
  avgProgress: number;
  activeLearners: number;
}

export interface ApiPlatformSnapshot {
  month: string;
  avgProgress: number;
  activeLearners: number;
  mrrIdr: number;
}

export interface ApiCourseAnalytics {
  id: string;
  title: string;
  status: "draft" | "published";
  enrolled: number;
  avgProgress: number;
  completed: number;
  passRate: number | null;
}

export type LibraryType = "Video" | "PDF" | "Slide" | "Gambar";

export interface LibraryItem {
  id: string;
  name: string;
  type: LibraryType;
  size: string;
  usedIn: number;
  color: string;
}
