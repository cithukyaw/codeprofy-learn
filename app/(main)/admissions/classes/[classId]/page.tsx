import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import type {Metadata} from "next";
import {auth} from "@/lib/auth";
import {formatDate, formatTimeRange} from "@/lib/formatter.utils";
import ClassPrice from "@/app/components/ClassPrice";
import {getClassType} from "@/lib/utils";
import {getWeekdays} from "@/lib/datetime.utils";
import CalendarIcon from "@/app/components/icons/CalendarIcon";
import ClockIcon from "@/app/components/icons/ClockIcon";
import DollarIcon from "@/app/components/icons/DollarIcon";
import AdmissionForm from "./AdmissionForm";
import ComputerIcon from "@/app/components/icons/ComputerIcon";
import { APP_NAME } from "@/lib/constants";
import { getStudentClassAdmission } from "@/services/admissions.service";
import { getClassWithCourse, getActiveClassWithActiveCourse } from "@/services/classes.service";
import type { AdmissionClassPageProps } from "@/types/admissions";

export async function generateMetadata({
  params,
}: AdmissionClassPageProps): Promise<Metadata> {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);
  if (!Number.isFinite(classId)) {
    return { title: `Register - ${APP_NAME}` };
  }

  const classMeta = await getClassWithCourse(classId);

  if (!classMeta?.course) {
    return { title: `Register - ${APP_NAME}` };
  }

  return {
    title: `Register: ${classMeta.name} - ${APP_NAME}`,
    description: `Complete registration for ${classMeta.name} — ${classMeta.course.title}.`,
  };
}

export default async function ClassAdmissionPage({ params }: AdmissionClassPageProps) {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);
  if (!Number.isFinite(classId)) {
    notFound();
  }

  const session = await auth();
  if (!session?.user) {
    notFound();
  }

  if (!session.user.studentId) {
    notFound();
  }

  const existingAdmission = await getStudentClassAdmission(session.user.studentId, classId);

  if (existingAdmission) {
    redirect(`/admissions/classes/${classId}/complete`);
  }

  const classRecord = await getActiveClassWithActiveCourse(classId);

  if (!classRecord) {
    notFound();
  }

  const { course } = classRecord;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <div className="mb-10">
        <Link
          href={course.slug ? `/courses/${course.slug}` : "/#courses"}
          className="text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
        >
          ← Back to Course
        </Link>
      </div>

      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-400">
        Class registration
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-2">
        {classRecord.name}
      </h1>
      {classRecord.description && (
        <p className="text-lg text-slate-400 mb-10">
          {classRecord.description}
        </p>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-slate-800/60 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white mb-6">
            Your Contact Details
          </h2>
          <AdmissionForm
            classId={classId}
            defaultEmail={session.user.email}
            defaultFullName={session.user.name}
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-slate-800/40 p-6 sm:p-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-4">
            Summary
          </h2>
          <dl className="space-y-4 text-slate-300">
            <div>
              <dt className="text-sm text-slate-500 mb-1">Course</dt>
              <dd className="font-medium text-white">{course.title}</dd>
            </div>
            {course.duration && (
            <div>
              <dt className="text-sm text-slate-500 mb-1">Duration</dt>
              <dd className="font-medium text-white">{course.duration}</dd>
            </div>
            )}
            {classRecord.startDate && (
              <div className="flex items-start gap-3">
                <CalendarIcon />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    Start date
                  </dt>
                  <dd className="mt-1">{formatDate(classRecord.startDate)}</dd>
                </div>
              </div>
            )}
            {classRecord.timeStart && (
              <div className="flex items-start gap-3">
                <ClockIcon />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    Class time
                  </dt>
                  <dd className="mt-1">
                    {formatTimeRange(classRecord.timeStart, classRecord.timeEnd)}
                    <span className="text-slate-400 pl-2">({getWeekdays(classRecord.weekdays)})</span>
                  </dd>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <ComputerIcon />
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                  Class Type
                </p>
                <p className="text-slate-300 font-medium">
                  {getClassType(classRecord.type)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <DollarIcon />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Class price
                </dt>
                <dd className="mt-1 font-medium text-teal-400">
                  <ClassPrice
                    price={classRecord.price}
                    discountPrice={classRecord.discountPrice}
                    originalClassName="line-through text-slate-500"
                  />
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>

    </section>
  );
}
