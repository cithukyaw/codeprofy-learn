import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { updateClass } from "../../actions";
import ClassSetupForm from "../ClassSetupForm";
import type { ClassData } from "../ClassSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH } from "@/lib/constants";

type PageProps = { params: Promise<{ classId: string }> };

function formatTimeForInput(date: Date | null): string | null {
  if (!date) return null;
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

function formatDateForInput(date: Date | null): string | null {
  if (!date) return null;
  const y = date.getUTCFullYear();
  const mo = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = date.getUTCDate().toString().padStart(2, "0");
  return `${y}-${mo}-${d}`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);

  if (!Number.isFinite(classId)) {
    return { title: "Edit Class - Devgency School Admin" };
  }

  const cls = await prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
    select: { name: true },
  });

  return {
    title: cls
      ? `Edit ${cls.name} - Devgency School Admin`
      : "Edit Class - Devgency School Admin",
  };
}

export default async function ClassEditPage({ params }: PageProps) {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);

  if (!Number.isFinite(classId)) notFound();

  const [cls, courses] = await Promise.all([
    prisma.class.findFirst({
      where: { id: classId, deletedAt: null },
    }),
    prisma.course.findMany({
      where: { active: true, deletedAt: null },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
  ]);

  if (!cls) notFound();

  const classData: ClassData = {
    id: cls.id,
    courseId: cls.courseId,
    type: cls.type,
    code: cls.code,
    name: cls.name,
    description: cls.description,
    startDate: formatDateForInput(cls.startDate),
    endDate: formatDateForInput(cls.endDate),
    weekdays: cls.weekdays,
    timeStart: formatTimeForInput(cls.timeStart),
    timeEnd: formatTimeForInput(cls.timeEnd),
    price: cls.price.toString(),
    live_link: cls.live_link,
    active: cls.active,
  };

  return (
    <>
      <Title
        title="Edit Class"
        subtitle={cls.name}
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
        classData={classData}
        action={updateClass}
      />
    </>
  );
}
