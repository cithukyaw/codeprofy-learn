import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import {APP_NAME, ADMISSION_STATUS, STUDENT_PATH} from "@/lib/constants";
import { formatTimeRange } from "@/lib/formatter.utils";
import { getWeekdays } from "@/lib/datetime.utils";
import { getStudentCourses, groupAdmissionsByCourse } from "@/lib/student-courses";

export const metadata: Metadata = {
  title: `My Courses - ${APP_NAME}`,
  description: "Courses and classes you are enrolled in.",
};

export default async function StudentCoursesPage() {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/courses");
  }

  const admissions = await getStudentCourses(session.user.studentId);
  const courses = groupAdmissionsByCourse(admissions);

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-400">
              Student Portal
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">My Courses</h1>
            <p className="mt-2 text-sm text-slate-400">
              {admissions.length} active enrollment{admissions.length === 1 ? "" : "s"} across{" "}
              {courses.length} course{courses.length === 1 ? "" : "s"}
            </p>
          </div>
          <Link
            href={`/${STUDENT_PATH}dashboard`}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            Back to Dashboard
          </Link>
        </div>

        <section>
          {courses.length > 0 ? (
            <div className="space-y-6">
              {courses.map((course) => (
                <article
                  key={course.slug ?? course.title}
                  className="rounded-xl border border-white/10 bg-slate-800/70 p-5"
                >
                  <h2 className="text-lg font-bold text-white">{course.title}</h2>
                  {course.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {course.description}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-slate-500">
                    {course.admissions.length} enrolled class
                    {course.admissions.length === 1 ? "" : "es"}
                  </p>

                  <div className="mt-4 space-y-4">
                    {course.admissions.map((admission) => {
                      const slug = admission.class.course.slug;
                      const courseHref = slug
                        ? admission.status === ADMISSION_STATUS.APPROVED
                          ? `/viewer/courses/${slug}`
                          : `/courses/${slug}`
                        : "/#courses";

                      return (
                        <div
                          key={admission.id}
                          className="flex flex-col gap-5 rounded-xl border border-white/10 bg-slate-900/60 p-5 transition-colors hover:border-teal-500/40 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-base font-semibold text-teal-300">
                              {admission.class.name}
                            </p>
                            <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                              <span className="inline-flex items-center gap-2">
                                <svg
                                  viewBox="0 0 24 24"
                                  className="h-4 w-4 text-slate-500"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  aria-hidden="true"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                                  />
                                </svg>
                                {getWeekdays(admission.class.weekdays)}
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <svg
                                  viewBox="0 0 24 24"
                                  className="h-4 w-4 text-slate-500"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  aria-hidden="true"
                                >
                                  <circle cx="12" cy="12" r="9" />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 7v5l3 2"
                                  />
                                </svg>
                                {formatTimeRange(
                                  admission.class.timeStart,
                                  admission.class.timeEnd,
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 gap-3">
                            <Link
                              href={courseHref}
                              target="_blank"
                              className="inline-flex items-center justify-center rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/5"
                            >
                              View Course
                            </Link>
                            {admission.status === ADMISSION_STATUS.APPROVED ? (
                              <Link
                                href="#"
                                className="inline-flex items-center justify-center rounded-lg bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition-colors hover:bg-teal-400"
                              >
                                Join now
                              </Link>
                            ) : (
                              <span className="inline-flex items-center justify-center rounded-lg bg-red-800 px-4 py-2 text-sm font-bold shadow-lg shadow-red-500/20">
                                Pending
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-slate-800/40 px-5 py-12 text-center">
              <p className="text-base font-semibold text-white">No enrolled courses yet</p>
              <p className="mt-2 text-sm text-slate-400">
                Enrolled classes will appear here after admission is completed.
              </p>
              <Link
                href="/#courses"
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-teal-400"
                target="_blank"
              >
                Browse courses
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
