import prisma from "@/lib/prisma";
import { ADMISSION_STATUS } from "@/lib/constants";

export async function hasApprovedCourseAccess(studentId: number, courseSlug: string) {
  const admission = await prisma.admission.findFirst({
    where: {
      studentId,
      deletedAt: null,
      status: ADMISSION_STATUS.APPROVED,
      class: {
        active: true,
        deletedAt: null,
        course: {
          slug: courseSlug,
          active: true,
          deletedAt: null,
        },
      },
    },
    select: { id: true },
  });

  return admission !== null;
}

export async function getStudentCourses(studentId: number) {
  return prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      status: {
        in: [ADMISSION_STATUS.PENDING, ADMISSION_STATUS.APPROVED],
      },
      class: {
        active: true,
        deletedAt: null,
        course: {
          active: true,
          deletedAt: null,
        },
      },
    },
    orderBy: { registeredAt: "desc" },
    select: {
      id: true,
      status: true,
      class: {
        select: {
          id: true,
          name: true,
          weekdays: true,
          timeStart: true,
          timeEnd: true,
          course: {
            select: {
              title: true,
              slug: true,
              description: true,
            },
          },
        },
      },
    },
  });
}

export type StudentCourseAdmission = Awaited<ReturnType<typeof getStudentCourses>>[number];

function getCourseGroupKey(slug: string | null, title: string) {
  return slug ?? `title:${title}`;
}

export function groupAdmissionsByCourse(admissions: StudentCourseAdmission[]) {
  const courses = new Map<
    string,
    {
      title: string;
      slug: string | null;
      description: string | null;
      admissions: StudentCourseAdmission[];
    }
  >();

  for (const admission of admissions) {
    const { slug, title, description } = admission.class.course;
    const groupKey = getCourseGroupKey(slug, title);
    const existing = courses.get(groupKey);

    if (existing) {
      existing.admissions.push(admission);
    } else {
      courses.set(groupKey, { title, slug, description, admissions: [admission] });
    }
  }

  return Array.from(courses.values());
}
