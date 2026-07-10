import type {
  User,
  Course,
  Employee,
  Module,
  QuizQuestion,
  Certificate,
  Deadline,
  TeamMember,
  Department,
  Invoice,
  CertificateRecord,
  LibraryItem,
  Company,
  PlatformUser,
} from "@/types";

export const mockUsers: User[] = [
  { id: "1", name: "Reza Pratama", email: "reza@cosmora.id", role: "super_admin" },
  { id: "2", name: "Siti Rahayu", email: "siti@ptmaju.id", role: "company_admin", companyId: "c1" },
  { id: "3", name: "Budi Santoso", email: "budi@ptmaju.id", role: "manager", companyId: "c1" },
  { id: "4", name: "Ayu Lestari", email: "ayu@ptmaju.id", role: "employee", companyId: "c1" },
  { id: "5", name: "Dian Kusuma", email: "dian@ptmaju.id", role: "instructor", companyId: "c1" },
];

export const mockCourses: Course[] = [
  { id: "c1", title: "Cybersecurity Fundamentals", category: "Teknis", thumbnail: "#2D3630", progress: 48, status: "published", duration: "4h 30m", enrolledCount: 124 },
  { id: "c2", title: "Leadership Essentials", category: "Leadership", thumbnail: "#4a5e52", progress: 100, status: "published", duration: "3h 15m", enrolledCount: 89 },
  { id: "c3", title: "Data Privacy & Compliance", category: "Compliance", thumbnail: "#576660", progress: 20, status: "published", duration: "2h 45m", enrolledCount: 203 },
  { id: "c4", title: "Effective Communication", category: "Soft Skills", thumbnail: "#3a5040", progress: 0, status: "published", duration: "2h 00m", enrolledCount: 67 },
];

export const mockEmployees: Employee[] = [
  { id: "e1", name: "Ayu Lestari", department: "Engineering", role: "Senior Engineer", coursesActive: 3, lastActive: "2 jam lalu", status: "active" },
  { id: "e2", name: "Fajar Nugroho", department: "Marketing", role: "Marketing Lead", coursesActive: 1, lastActive: "1 hari lalu", status: "active" },
  { id: "e3", name: "Maya Putri", department: "Finance", role: "Analyst", coursesActive: 2, lastActive: "3 hari lalu", status: "active" },
  { id: "e4", name: "Hendra Wijaya", department: "Operations", role: "Manager", coursesActive: 0, lastActive: "7 hari lalu", status: "inactive" },
];

export const mockModules: Module[] = [
  {
    id: "m1",
    title: "Pengenalan Cybersecurity",
    lessons: [
      { id: "l1", title: "Apa itu Cybersecurity", duration: "8 menit", state: "completed" },
      { id: "l2", title: "Jenis-jenis Ancaman", duration: "12 menit", state: "completed" },
      { id: "l3", title: "Prinsip CIA Triad", duration: "10 menit", state: "active" },
    ],
  },
  {
    id: "m2",
    title: "Keamanan Password & Autentikasi",
    lessons: [
      { id: "l4", title: "Membuat Password Kuat", duration: "9 menit", state: "locked" },
      { id: "l5", title: "Two-Factor Authentication", duration: "11 menit", state: "locked" },
    ],
  },
  {
    id: "m3",
    title: "Phishing & Social Engineering",
    lessons: [
      { id: "l6", title: "Mengenali Email Phishing", duration: "14 menit", state: "locked" },
      { id: "l7", title: "Kuis Akhir", duration: "20 menit", state: "locked" },
    ],
  },
];

export const mockQuiz: QuizQuestion[] = [
  {
    id: "q1",
    question: "Apa kepanjangan dari CIA dalam konteks keamanan informasi?",
    options: [
      "Confidentiality, Integrity, Availability",
      "Central Intelligence Agency",
      "Control, Inspect, Analyze",
      "Cyber, Internet, Access",
    ],
    correctIndex: 0,
  },
  {
    id: "q2",
    question: "Manakah yang merupakan ciri email phishing?",
    options: [
      "Dikirim dari kolega yang dikenal",
      "Meminta data sensitif dengan urgensi tinggi",
      "Tidak ada tautan sama sekali",
      "Menggunakan bahasa formal",
    ],
    correctIndex: 1,
  },
];

export const mockCertificates: Certificate[] = [
  { id: "cert1", courseTitle: "Leadership Essentials", issuedAt: "12 Mei 2026", score: 92 },
  { id: "cert2", courseTitle: "Effective Communication", issuedAt: "3 Apr 2026", score: 88 },
  { id: "cert3", courseTitle: "Data Privacy & Compliance", issuedAt: "18 Feb 2026", score: 95 },
];

export const mockDeadlines: Deadline[] = [
  { id: "d1", courseTitle: "Cybersecurity Fundamentals", due: "2 hari lagi", progress: 48 },
  { id: "d2", courseTitle: "Data Privacy & Compliance", due: "5 hari lagi", progress: 20 },
  { id: "d3", courseTitle: "Anti-Korupsi & Etika", due: "6 hari lagi", progress: 0 },
];

export const mockTeam: TeamMember[] = [
  { id: "t1", name: "Ayu Lestari", progress: 88, activeCourses: 3, status: "on_track" },
  { id: "t2", name: "Fajar Nugroho", progress: 42, activeCourses: 2, status: "overdue" },
  { id: "t3", name: "Maya Putri", progress: 100, activeCourses: 0, status: "completed" },
  { id: "t4", name: "Hendra Wijaya", progress: 61, activeCourses: 2, status: "on_track" },
  { id: "t5", name: "Rina Kartika", progress: 35, activeCourses: 1, status: "overdue" },
  { id: "t6", name: "Doni Saputra", progress: 74, activeCourses: 2, status: "on_track" },
];

export const mockDepartments: Department[] = [
  { name: "Engineering", progress: 88 },
  { name: "Operations", progress: 74 },
  { name: "Marketing", progress: 62 },
  { name: "Finance", progress: 91 },
];

export const mockInvoices: Invoice[] = [
  { id: "inv1", period: "Juni 2026", amount: "Rp 24.000.000", status: "paid" },
  { id: "inv2", period: "Mei 2026", amount: "Rp 24.000.000", status: "paid" },
  { id: "inv3", period: "April 2026", amount: "Rp 22.000.000", status: "paid" },
];

export const mockCertificateRecords: CertificateRecord[] = [
  { id: "cr1", employee: "Ayu Lestari", course: "Cybersecurity Fundamentals", date: "12 Jun 2026", score: 92 },
  { id: "cr2", employee: "Maya Putri", course: "Leadership Essentials", date: "8 Jun 2026", score: 88 },
  { id: "cr3", employee: "Doni Saputra", course: "Data Privacy & Compliance", date: "3 Jun 2026", score: 95 },
  { id: "cr4", employee: "Rina Kartika", course: "Effective Communication", date: "28 Mei 2026", score: 84 },
];

export const mockLibrary: LibraryItem[] = [
  { id: "lib1", name: "intro-cyber.mp4", type: "Video", size: "128 MB", usedIn: 3, color: "#2D3630" },
  { id: "lib2", name: "cia-triad-slides.pdf", type: "PDF", size: "4.2 MB", usedIn: 5, color: "#4a5e52" },
  { id: "lib3", name: "phishing-deck.pptx", type: "Slide", size: "12 MB", usedIn: 2, color: "#576660" },
  { id: "lib4", name: "diagram-network.png", type: "Gambar", size: "820 KB", usedIn: 7, color: "#3a5040" },
  { id: "lib5", name: "password-guide.mp4", type: "Video", size: "96 MB", usedIn: 1, color: "#2D3630" },
  { id: "lib6", name: "compliance-checklist.pdf", type: "PDF", size: "2.1 MB", usedIn: 4, color: "#4a5e52" },
];

export const mockCompanies: Company[] = [
  { id: "co1", name: "PT Maju Bersama", plan: "Enterprise", users: 1248, mrr: "Rp 24jt" },
  { id: "co2", name: "CV Teknologi Andal", plan: "Business", users: 340, mrr: "Rp 8.5jt" },
  { id: "co3", name: "PT Sinar Digital", plan: "Enterprise", users: 890, mrr: "Rp 18jt" },
  { id: "co4", name: "Startup Kreatif", plan: "Starter", users: 45, mrr: "Rp 1.2jt" },
  { id: "co5", name: "PT Global Solusi", plan: "Business", users: 520, mrr: "Rp 11jt" },
];

export const mockPlatformUsers: PlatformUser[] = [
  { id: "pu1", name: "Siti Rahayu", company: "PT Maju Bersama", role: "Company Admin", lastLogin: "5 menit lalu", status: "active" },
  { id: "pu2", name: "Budi Santoso", company: "CV Teknologi Andal", role: "Manager", lastLogin: "1 jam lalu", status: "active" },
  { id: "pu3", name: "Dian Kusuma", company: "PT Sinar Digital", role: "Instructor", lastLogin: "3 jam lalu", status: "active" },
  { id: "pu4", name: "Rudi Hartono", company: "Startup Kreatif", role: "Company Admin", lastLogin: "2 hari lalu", status: "suspended" },
];
