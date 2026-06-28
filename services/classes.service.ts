import prisma from "@/lib/prisma";
import { courseTypeBatchKey } from "@/lib/class-naming";
import type { NextBatchByCourseAndType } from "@/types/classes";

export async function getClasses() {
  return prisma.class.findMany({
    where: { deletedAt: null },
    orderBy: { startDate: "desc" },
    select: {
      id: true, code: true, name: true, type: true, live_link: true,
      startDate: true, weekdays: true, timeStart: true, timeEnd: true,
      price: true, discountPrice: true, active: true,
      course: { select: { title: true } },
      _count: { select: { admissions: true } },
    },
  });
}

export async function getClassMeta(classId: number) {
  return prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
    select: { name: true },
  });
}

export async function getClassById(classId: number) {
  return prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
  });
}

export async function getClassWithCourse(classId: number) {
  return prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
    include: { course: true },
  });
}

export async function getActiveClassWithCourse(classId: number) {
  return prisma.class.findFirst({
    where: { id: classId, active: true, deletedAt: null },
  });
}

export async function getActiveClassWithActiveCourse(classId: number) {
  return prisma.class.findFirst({
    where: {
      id: classId, active: true, deletedAt: null,
      course: { active: true, deletedAt: null },
    },
    include: { course: true },
  });
}

export async function createClass(data: any) {
  return prisma.class.create({ data });
}

export async function updateClass(classId: number, data: any) {
  return prisma.class.update({ where: { id: classId }, data });
}

export async function getNextBatchByCourseId(): Promise<NextBatchByCourseAndType> {
  const rows = await prisma.class.groupBy({
    by: ["courseId", "type"],
    where: { deletedAt: null },
    _max: { batch: true },
  });

  const next: NextBatchByCourseAndType = {};
  for (const row of rows) {
    next[courseTypeBatchKey(row.courseId, row.type)] =
      (row._max.batch ?? 0) + 1;
  }
  return next;
}
