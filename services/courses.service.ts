import prisma from "@/lib/prisma";

export async function getCourses() {
  return prisma.course.findMany({
    where: { deletedAt: null },
    orderBy: { title: "asc" },
    select: {
      id: true, title: true, slug: true, duration: true, price: true, active: true,
      _count: { select: { classes: true } },
    },
  });
}

export async function getCourseMeta(courseId: number) {
  return prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { title: true },
  });
}

export async function getCourseById(courseId: number) {
  return prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
  });
}

export async function getCourseBySlug(slug: string) {
  return prisma.course.findFirst({
    where: { slug, active: true, deletedAt: null },
    include: {
      classes: {
        where: { deletedAt: null },
        orderBy: { startDate: "asc" },
      },
    },
  });
}

export async function getCourseMetaBySlug(slug: string) {
  return prisma.course.findFirst({
    where: { slug, active: true, deletedAt: null },
  });
}

export async function getActiveCourses() {
  return prisma.course.findMany({
    where: { active: true, deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: { id: true, slug: true, title: true, description: true, duration: true },
  });
}

export async function getActiveCoursesForDropdown() {
  return prisma.course.findMany({
    where: { active: true, deletedAt: null },
    orderBy: { title: "asc" },
    select: { id: true, title: true },
  });
}

export async function createCourse(data: any) {
  return prisma.course.create({ data });
}

export async function updateCourse(courseId: number, data: any) {
  return prisma.course.update({ where: { id: courseId }, data });
}

export async function getCoursesToSync() {
  return prisma.course.findMany({
    where: { active: true, deletedAt: null, repo: { not: null } },
    orderBy: { createdAt: "asc" },
    select: { slug: true, repo: true },
  });
}
