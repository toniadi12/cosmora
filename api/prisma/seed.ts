import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Semua akun seed pakai password sama untuk memudahkan testing
const DEFAULT_PASSWORD = "password123";

async function main() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  // Bersihkan agar seed idempotent
  await prisma.$transaction([
    prisma.competencyAssessment.deleteMany(),
    prisma.competencyRequirement.deleteMany(),
    prisma.courseCompetency.deleteMany(),
    prisma.lessonProgress.deleteMany(),
    prisma.certificate.deleteMany(),
    prisma.enrollment.deleteMany(),
    prisma.question.deleteMany(),
    prisma.quiz.deleteMany(),
    prisma.lesson.deleteMany(),
    prisma.module.deleteMany(),
    prisma.libraryItem.deleteMany(),
    prisma.invoice.deleteMany(),
    prisma.course.deleteMany(),
    prisma.user.deleteMany(),
    prisma.company.deleteMany(),
  ]);

  await prisma.user.create({
    data: {
      name: "Reza Pratama",
      email: "super@cosmora.id",
      passwordHash,
      role: "super_admin",
    },
  });

  const company = await prisma.company.create({
    data: {
      name: "PT Maju Bersama",
      industry: "Teknologi",
      website: "majubersama.id",
      plan: "Enterprise",
    },
  });

  await prisma.user.create({
    data: {
      name: "Siti Rahayu",
      email: "admin@ptmaju.id",
      passwordHash,
      role: "company_admin",
      department: "HR",
      companyId: company.id,
    },
  });

  const instructor = await prisma.user.create({
    data: {
      name: "Dian Kusuma",
      email: "dian@ptmaju.id",
      passwordHash,
      role: "instructor",
      department: "L&D",
      companyId: company.id,
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Budi Santoso",
      email: "budi@ptmaju.id",
      passwordHash,
      role: "manager",
      department: "Engineering",
      companyId: company.id,
    },
  });

  const employees = await Promise.all(
    [
      { name: "Ayu Lestari", email: "ayu@ptmaju.id", department: "Engineering", jobTitle: "Senior Engineer" },
      { name: "Fajar Nugroho", email: "fajar@ptmaju.id", department: "Marketing", jobTitle: "Marketing Lead" },
      { name: "Maya Putri", email: "maya@ptmaju.id", department: "Finance", jobTitle: "Analyst" },
    ].map((e) =>
      prisma.user.create({
        data: { ...e, passwordHash, role: "employee", companyId: company.id, managerId: manager.id },
      }),
    ),
  );

  const course = await prisma.course.create({
    data: {
      title: "Cybersecurity Fundamentals",
      category: "Teknis",
      description:
        "Kursus ini membekali dasar keamanan siber: mengenali ancaman, melindungi data, dan menerapkan kebiasaan aman di tempat kerja.",
      thumbnail: "#2D3630",
      status: "published",
      durationMin: 270,
      companyId: company.id,
      instructorId: instructor.id,
      modules: {
        create: [
          {
            title: "Pengenalan Cybersecurity",
            order: 0,
            lessons: {
              create: [
                { title: "Apa itu Cybersecurity", type: "video", durationMin: 8, order: 0 },
                { title: "Jenis-jenis Ancaman", type: "video", durationMin: 12, order: 1 },
                { title: "Prinsip CIA Triad", type: "video", durationMin: 10, order: 2 },
              ],
            },
          },
          {
            title: "Keamanan Password & Autentikasi",
            order: 1,
            lessons: {
              create: [
                { title: "Membuat Password Kuat", type: "video", durationMin: 9, order: 0 },
                { title: "Two-Factor Authentication", type: "video", durationMin: 11, order: 1 },
              ],
            },
          },
        ],
      },
      quiz: {
        create: {
          passingScore: 70,
          maxAttempts: 3,
          timeLimitMin: 20,
          questions: {
            create: [
              {
                text: "Apa kepanjangan dari CIA dalam konteks keamanan informasi?",
                options: [
                  "Confidentiality, Integrity, Availability",
                  "Central Intelligence Agency",
                  "Control, Inspect, Analyze",
                  "Cyber, Internet, Access",
                ],
                correctIndex: 0,
              },
              {
                text: "Manakah yang merupakan ciri email phishing?",
                options: [
                  "Dikirim dari kolega yang dikenal",
                  "Meminta data sensitif dengan urgensi tinggi",
                  "Tidak ada tautan sama sekali",
                  "Menggunakan bahasa formal",
                ],
                correctIndex: 1,
              },
            ],
          },
        },
      },
    },
  });

  const DAY = 24 * 60 * 60 * 1000;
  const lessons = await prisma.lesson.findMany({
    where: { module: { courseId: course.id } },
    orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
    select: { id: true },
  });

  // Progress konsisten dgn tracking per-lesson: Ayu 2/5=40%, Fajar 5/5=100%, Maya 1/5=20%
  // Ayu: deadline 7 hari lagi; Maya: lewat 2 hari (overdue) — untuk uji deadline
  const [enrAyu, enrFajar, enrMaya] = await Promise.all([
    prisma.enrollment.create({
      data: { userId: employees[0].id, courseId: course.id, progress: 40, status: "in_progress", dueAt: new Date(Date.now() + 7 * DAY) },
    }),
    prisma.enrollment.create({
      data: { userId: employees[1].id, courseId: course.id, progress: 100, status: "completed" },
    }),
    prisma.enrollment.create({
      data: { userId: employees[2].id, courseId: course.id, progress: 20, status: "in_progress", dueAt: new Date(Date.now() - 2 * DAY) },
    }),
  ]);

  await prisma.lessonProgress.createMany({
    data: [
      ...lessons.slice(0, 2).map((l) => ({ enrollmentId: enrAyu.id, lessonId: l.id })),
      ...lessons.map((l) => ({ enrollmentId: enrFajar.id, lessonId: l.id })),
      ...lessons.slice(0, 1).map((l) => ({ enrollmentId: enrMaya.id, lessonId: l.id })),
    ],
  });

  await prisma.certificate.create({
    data: { userId: employees[1].id, courseId: course.id, score: 92 },
  });

  // ── TNA: competencies, requirements, course mapping, assessment ──
  const [cyber, leadership, dataAnalysis] = await Promise.all([
    prisma.competency.create({
      data: { name: "Cybersecurity Awareness", category: "Security", companyId: company.id },
    }),
    prisma.competency.create({
      data: { name: "Leadership", category: "Management", companyId: company.id },
    }),
    prisma.competency.create({
      data: { name: "Data Analysis", category: "Analytics", companyId: company.id },
    }),
  ]);

  // Template global (companyId null) milik super admin
  await prisma.competency.create({
    data: { name: "Communication", category: "Soft Skills" },
  });

  await prisma.competencyRequirement.createMany({
    data: [
      { companyId: company.id, competencyId: cyber.id, department: "Engineering", requiredLevel: 4 },
      { companyId: company.id, competencyId: dataAnalysis.id, department: "Engineering", requiredLevel: 3 },
      { companyId: company.id, competencyId: leadership.id, department: "Management", requiredLevel: 4 },
    ],
  });

  await prisma.courseCompetency.create({
    data: { courseId: course.id, competencyId: cyber.id },
  });

  // Ayu (Engineering) dinilai manager: Cybersecurity aktual 2 → gap 2
  await prisma.competencyAssessment.create({
    data: {
      userId: employees[0].id,
      competencyId: cyber.id,
      actualLevel: 2,
      source: "manager",
      assessedById: manager.id,
    },
  });

  await prisma.invoice.createMany({
    data: [
      { companyId: company.id, period: "Juni 2026", amountIdr: BigInt(24_000_000), status: "paid" },
      { companyId: company.id, period: "Mei 2026", amountIdr: BigInt(24_000_000), status: "paid" },
    ],
  });

  await prisma.libraryItem.createMany({
    data: [
      { name: "intro-cyber.mp4", type: "video", sizeBytes: BigInt(134_217_728), color: "#2D3630", usedInCount: 3, companyId: company.id },
      { name: "cia-triad-slides.pdf", type: "pdf", sizeBytes: BigInt(4_404_019), color: "#4a5e52", usedInCount: 5, companyId: company.id },
    ],
  });

  console.log("Seed selesai:", {
    company: company.name,
    users: employees.length + 2,
    course: course.title,
    competencies: 4,
    requirements: 3,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
