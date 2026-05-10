import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { updateStudent } from "../../actions";
import StudentSetupForm from "../StudentSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";
import type { StudentData, StudentSetupPageProps } from "@/types/students";

export async function generateMetadata({
  params,
}: StudentSetupPageProps): Promise<Metadata> {
  const { studentId: studentIdParam } = await params;
  const studentId = Number.parseInt(studentIdParam, 10);

  if (!Number.isFinite(studentId)) {
    return { title: `Edit Student - ${APP_NAME} Admin` };
  }

  const student = await prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
    select: { name: true, email: true },
  });

  return {
    title: student
      ? `Edit ${student.name ?? student.email ?? "Student"} - ${APP_NAME} Admin`
      : `Edit Student - ${APP_NAME} Admin`,
  };
}

export default async function StudentEditPage({ params }: StudentSetupPageProps) {
  const { studentId: studentIdParam } = await params;
  const studentId = Number.parseInt(studentIdParam, 10);

  if (!Number.isFinite(studentId)) notFound();

  const student = await prisma.student.findFirst({
    where: { id: studentId, deletedAt: null },
  });

  if (!student) notFound();

  const studentData: StudentData = {
    id: student.id,
    email: student.email,
    code: student.code,
    name: student.name,
    phone: student.phone,
    active: student.active,
  };

  return (
    <>
      <Title
        title="Edit Student"
        subtitle={student.name ?? student.email ?? student.code}
        backLink={
          <Link
            href={`/${ADMIN_PATH}students`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10z" clipRule="evenodd" />
            </svg>
            Back to Students
          </Link>
        }
      />
      <StudentSetupForm studentData={studentData} action={updateStudent} />
    </>
  );
}
