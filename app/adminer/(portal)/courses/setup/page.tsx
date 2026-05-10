import type { Metadata } from "next";
import Link from "next/link";
import { createCourse } from "../actions";
import CourseSetupForm from "./CourseSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `New Course - ${APP_NAME} Admin`,
};

export default function CourseCreatePage() {
  return (
    <>
      <Title
        title="New Course"
        subtitle="Fill in the details below to create a new course"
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
      <CourseSetupForm action={createCourse} />
    </>
  );
}
