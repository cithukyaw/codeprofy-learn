import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateClass } from "../../actions";
import ClassSetupForm from "../ClassSetupForm";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";
import { getActiveCoursesForDropdown } from "@/services/courses.service";
import { getClassMeta, getClassById } from "@/services/classes.service";
import type { ClassData, ClassSetupPageProps } from "@/types/classes";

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
}: ClassSetupPageProps): Promise<Metadata> {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);

  if (!Number.isFinite(classId)) {
    return { title: `Edit Class - ${APP_NAME} Admin` };
  }

  const clsMeta = await getClassMeta(classId);

  return {
    title: clsMeta
      ? `Edit ${clsMeta.name} - ${APP_NAME} Admin`
      : `Edit Class - ${APP_NAME} Admin`,
  };
}

export default async function ClassEditPage({ params }: ClassSetupPageProps) {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);

  if (!Number.isFinite(classId)) notFound();

  const [cls, courses] = await Promise.all([
    getClassById(classId),
    getActiveCoursesForDropdown(),
  ]);

  if (!cls) notFound();

  const classData: ClassData = {
    id: cls.id,
    courseId: cls.courseId,
    type: cls.type,
    batch: cls.batch,
    code: cls.code,
    name: cls.name,
    description: cls.description,
    startDate: formatDateForInput(cls.startDate),
    endDate: formatDateForInput(cls.endDate),
    weekdays: cls.weekdays,
    timeStart: formatTimeForInput(cls.timeStart),
    timeEnd: formatTimeForInput(cls.timeEnd),
    price: cls.price.toString(),
    discount_price: cls.discountPrice?.toString() ?? "",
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
