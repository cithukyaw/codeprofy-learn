import Link from "next/link";
import {redirect} from "next/navigation";
import type {Metadata} from "next";
import prisma from "@/lib/prisma";
import {auth} from "@/lib/auth";
import {formatDate, formatPrice, formatTimeRange} from "@/lib/formatter.utils";
import {getOccurrenceStart} from "@/lib/datetime.utils";
import {getWeekdays} from "@/lib/datetime.utils";
import CalendarCard from "./CalendarCard";
import {ADMISSION_STATUS, UPCOMING_CLASS, APP_NAME} from "@/lib/constants";
import {addDays, endOfDay, startOfDay} from "@/lib/datetime.utils";

export const metadata: Metadata = {
  title: `Dashboard - ${APP_NAME}`,
  description: "Student dashboard for courses, upcoming classes, and calendar.",
};

async function getPaymentRequiredAdmissions(studentId: number) {
  return prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      paymentRequest: true,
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
      registeredAt: true,
      class: {
        select: {
          id: true,
          name: true,
          price: true,
          course: {
            select: {
              title: true,
              slug: true,
            },
          },
        },
      },
    },
  });
}

async function getStudentCourses(studentId: number) {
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
            },
          },
        },
      },
    },
  });
}

function getWindowWeekdays(startDate: Date) {
  return Array.from({ length: UPCOMING_CLASS.DAYS }, (_, offset) => addDays(startDate, offset).getDay());
}

async function getUpcomingClasses(studentId: number) {
  const today = startOfDay(new Date());
  const windowEnd = endOfDay(addDays(today, UPCOMING_CLASS.DAYS - 1));
  const windowWeekdays = getWindowWeekdays(today);
  const now = new Date();

  const approvedAdmissions = await prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      status: ADMISSION_STATUS.APPROVED,
      class: {
        active: true,
        deletedAt: null,
        startDate: { not: null, lte: windowEnd },
        weekdays: { hasSome: windowWeekdays },
        OR: [
          { endDate: null },
          { endDate: { gte: today } },
        ],
        course: {
          active: true,
          deletedAt: null,
        },
      },
    },
    select: {
      id: true,
      class: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          weekdays: true,
          timeStart: true,
          timeEnd: true,
          course: {
            select: {
              title: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  return approvedAdmissions
    .flatMap((admission) => {
      const classStart = admission.class.startDate ? startOfDay(admission.class.startDate) : null;
      const classEnd = admission.class.endDate ? endOfDay(admission.class.endDate) : null;

      return Array.from({ length: UPCOMING_CLASS.DAYS }, (_, offset) => {
        const occurrenceDate = startOfDay(addDays(today, offset));
        const startsAt = getOccurrenceStart(occurrenceDate, admission.class.timeStart);

        if (!admission.class.weekdays.includes(occurrenceDate.getDay())) return null;
        if (classStart && occurrenceDate < classStart) return null;
        if (classEnd && occurrenceDate > classEnd) return null;
        if (startsAt < now) return null;

        return {
          admissionId: admission.id,
          classId: admission.class.id,
          className: admission.class.name,
          courseName: admission.class.course.title,
          courseSlug: admission.class.course.slug,
          date: occurrenceDate,
          startsAt,
          timeStart: admission.class.timeStart,
          timeEnd: admission.class.timeEnd,
        };
      });
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
    .slice(0, UPCOMING_CLASS.LIMIT);
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const [paymentRequiredAdmissions, admissions, upcomingClasses] = await Promise.all([
    getPaymentRequiredAdmissions(session.user.studentId),
    getStudentCourses(session.user.studentId),
    getUpcomingClasses(session.user.studentId),
  ]);

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-400">
              Student Portal
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Dashboard
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 4.43" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.33-1.33" />
            </svg>
            Home
          </Link>
        </div>

        <section className="mb-6 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-5 shadow-2xl shadow-black/20 sm:p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Payment Required</h2>
              <p className="mt-1 text-sm text-amber-100/80">
                {paymentRequiredAdmissions.length} pending admission{paymentRequiredAdmissions.length === 1 ? "" : "s"} awaiting payment
              </p>
            </div>
          </div>

          {paymentRequiredAdmissions.length > 0 ? (
            <div>
              {paymentRequiredAdmissions.map((admission) => (
                <article
                  key={admission.id}
                  className="flex flex-col gap-4 rounded-xl border border-amber-400/20 bg-slate-900/70 p-5 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-white">
                      {admission.class.course.title}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-amber-200">
                      {admission.class.name}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-300">
                      <span className="rounded-full bg-white/5 px-3 py-1">
                        Amount: {formatPrice(admission.class.price)}
                      </span>
                      <span className="rounded-full bg-white/5 px-3 py-1">
                        Registered: {formatDate(admission.registeredAt)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/payments/admissions/${admission.id}`}
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300"
                  >
                    Make Payment
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-amber-400/20 bg-slate-900/40 px-5 py-8 text-center">
              <p className="text-base font-semibold text-white">No payments required</p>
              <p className="mt-2 text-sm text-slate-400">
                Pending admissions that need payment will appear here.
              </p>
            </div>
          )}
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            {/*My Courses*/}
            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white">My Courses</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {admissions.length} active enrollment{admissions.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              {admissions.length > 0 ? (
                <div className="space-y-4">
                  {admissions.map((admission) => {
                    const courseHref = admission.status === ADMISSION_STATUS.APPROVED
                      ? `/reader/courses/${admission.class.course.slug}`
                      : `/courses/${admission.class.course.slug}`;

                    return (
                      <article
                        key={admission.id}
                        className="flex flex-col gap-5 rounded-xl border border-white/10 bg-slate-800/70 p-5 transition-colors hover:border-teal-500/40 md:flex-row md:items-center md:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-lg font-bold text-white">
                            {admission.class.course.title}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-teal-300">
                            {admission.class.name}
                          </p>
                          <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                            <span className="inline-flex items-center gap-2">
                              <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
                              </svg>
                              {getWeekdays(admission.class.weekdays)}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
                              </svg>
                              {formatTimeRange(admission.class.timeStart, admission.class.timeEnd)}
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
                          { admission.status === ADMISSION_STATUS.APPROVED ?
                            <Link
                              href="#"
                              className="inline-flex items-center justify-center rounded-lg bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition-colors hover:bg-teal-400"
                            >
                              Join now
                            </Link>
                            : <span className="inline-flex items-center justify-center rounded-lg bg-red-800 px-4 py-2 text-sm font-bold shadow-lg shadow-red-500/20">Pending</span>
                          }
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/10 bg-slate-800/40 px-5 py-12 text-center">
                  <p className="text-base font-semibold text-white">No enrolled courses yet</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Enrolled classes will appear here after admission is completed.
                  </p>
                </div>
              )}
            </section>
            {/*Upcoming Classes*/}
            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
              <h2 className="text-xl font-bold text-white">Upcoming Classes</h2>
              <div className="mt-5 grid lg:grid-cols-2 gap-6">
                {upcomingClasses.length > 0 ? upcomingClasses.map((item) => (
                  <article key={`${item.admissionId}-${item.classId}-${item.startsAt.toISOString()}`} className="rounded-xl border border-white/10 bg-slate-800/70 p-4">
                    <p className="font-semibold text-white">{item.className}</p>
                    <p className="mt-1 text-sm text-teal-300">{item.courseName}</p>
                    <p className="mt-3 text-sm text-slate-400">
                      {formatDate(item.date)} • {formatTimeRange(item.timeStart, item.timeEnd)}
                    </p>
                    <Link
                      href="#"
                      className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-teal-400"
                    >
                      Join now
                    </Link>
                  </article>
                )) : (
                  <div className="rounded-xl border border-dashed border-white/10 bg-slate-800/40 px-5 py-10 text-center lg:col-span-2">
                    <p className="text-base font-semibold text-white">No upcoming classes</p>
                    <p className="mt-2 text-sm text-slate-400">
                      Approved classes scheduled in the next 7 days will appear here.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
              <h2 className="mb-5 text-xl font-bold text-white">Calendar</h2>
              <CalendarCard />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
