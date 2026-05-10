import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { updateCourse } from "../../actions";
import CourseSetupForm from "../CourseSetupForm";
import type { CourseData } from "../CourseSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";

type PageProps = { params: Promise<{ courseId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { courseId: courseIdParam } = await params;
  const courseId = Number.parseInt(courseIdParam, 10);

  if (!Number.isFinite(courseId)) {
    return { title: `Edit Course - ${APP_NAME} Admin` };
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { title: true },
  });

  return {
    title: course
      ? `Edit ${course.title} - ${APP_NAME} Admin`
      : `Edit Course - ${APP_NAME} Admin`,
  };
}

export default async function CourseEditPage({ params }: PageProps) {
  const { courseId: courseIdParam } = await params;
  const courseId = Number.parseInt(courseIdParam, 10);

  if (!Number.isFinite(courseId)) notFound();

  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
  });

  if (!course) notFound();

  const courseData: CourseData = {
    id:          course.id,
    title:       course.title,
    slug:        course.slug,
    description: course.description,
    outline:     course.outline,
    duration:    course.duration,
    price:       course.price?.toString() ?? null,
    repo:        course.repo,
    active:      course.active,
  };

  return (
    <>
      <Title
        title="Edit Course"
        subtitle={course.title}
        backLink={
          <Link
            href={`/${ADMIN_PATH}courses`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
          >
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            Back to Courses
          </Link>
        }
      />
      <CourseSetupForm courseData={courseData} action={updateCourse} />
    </>
  );
}
