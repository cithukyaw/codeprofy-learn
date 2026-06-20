import { checkApprovedCourseAccess, getStudentAdmissions } from "@/services/admissions.service";

export async function hasApprovedCourseAccess(studentId: number, courseSlug: string) {
  return checkApprovedCourseAccess(studentId, courseSlug);
}

export async function getStudentCourses(studentId: number) {
  return getStudentAdmissions(studentId);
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
