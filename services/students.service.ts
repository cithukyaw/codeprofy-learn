import prisma from "@/lib/prisma";

export async function getStudents() {
  return prisma.student.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, code: true, name: true, email: true, phone: true, active: true,
      _count: { select: { admissions: true } },
    },
  });
}

export async function getStudentMeta(studentId: number) {
  return prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
    select: { name: true, email: true },
  });
}

export async function getStudentById(studentId: number) {
  return prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
  });
}

export async function getStudentSettings(studentId: number) {
  return prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
    select: { code: true, email: true, name: true, phone: true },
  });
}

export async function updateStudent(studentId: number, data: any) {
  return prisma.student.update({ where: { id: studentId }, data });
}

export async function activateStudent(studentId: number) {
  return prisma.student.update({
    where: { id: studentId },
    data: { active: true },
  });
}

export async function findStudentByUserId(userId: string) {
  return prisma.student.findFirst({ where: { userId } });
}

export async function findStudentByUserIdOrEmail(userId: string, email?: string | null) {
  return prisma.student.findFirst({
    where: {
      OR: [
        { userId },
        ...(email ? [{ email }] : []),
      ],
    },
  });
}

export async function findStudentByEmail(email: string) {
  return prisma.student.findUnique({ where: { email } });
}

export async function createStudent(data: any) {
  return prisma.student.create({ data });
}

export async function isExistingStudent(studentId: number) {
  const student = await prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
    select: { id: true },
  });
  return student !== null;
}
