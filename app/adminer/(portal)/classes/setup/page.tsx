import type {Metadata} from "next";
import Link from "next/link";
import prisma from "@/lib/prisma";
import {getNextBatchByCourseId} from "@/lib/class-batch";
import {createClass} from "../actions";
import ClassSetupForm from "./ClassSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import {ADMIN_PATH, APP_NAME} from "@/lib/constants";

export const metadata: Metadata = {
  title: `New Class - ${APP_NAME} Admin`,
};

export default async function ClassCreatePage() {
  const [courses, nextBatchByCourseId] = await Promise.all([
    prisma.course.findMany({
      where: { active: true, deletedAt: null },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
    getNextBatchByCourseId(),
  ]);

  return (
    <>
      <Title
        title="New Class"
        subtitle="Fill in the details below to create a new class"
        backLink={
          <Link
            href={`/${ADMIN_PATH}classes`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
            Back to Classes
          </Link>
        }
      />
      <ClassSetupForm
        courses={courses}
        nextBatchByCourseId={nextBatchByCourseId}
        action={createClass}
      />
    </>
  );
}
