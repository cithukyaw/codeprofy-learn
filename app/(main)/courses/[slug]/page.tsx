import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import EnrollButton from "./components/EnrollButton";

async function getCourseBySlug(slug: string) {
  return prisma.course.findFirst({
    where: {
      slug,
      active: true,
      deletedAt: null,
    },
    include: {
      classes: {
        where: { deletedAt: null },
        orderBy: { startDate: "asc" },
      },
    },
  });
}

export default async function CourseDetailPage({ params, }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <>
      {/* ── Hero Section ── */}
      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-slate-400 hover:text-teal-400 transition-colors duration-150"
          >
            Home
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-slate-300">{course.title}</span>
        </div>

        {/* Hero Content */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-400 mb-6">
            Course Details
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight text-white mb-4">
            {course.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mb-8">
            {course.duration && (
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-teal-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
                  />
                </svg>
                <span className="text-slate-300 font-medium">{course.duration}</span>
              </div>
            )}

            {course.price && (
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-teal-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-slate-300 font-medium">
                  {course.price.toLocaleString()} MMK
                </span>
              </div>
            )}
          </div>

          {course.description && (
            <p className="text-lg leading-relaxed text-slate-400 max-w-3xl">
              {course.description}
            </p>
          )}
        </div>

        {/* Enroll Button */}
        <div className="flex flex-col sm:flex-row gap-4">
          <EnrollButton
            courseId={course.id}
            isLoggedIn={isLoggedIn}
            availableClasses={course.classes.length}
          />
          <Link
            href="/#courses"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-6 py-3 text-sm font-medium text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/5"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Courses
          </Link>
        </div>
      </section>

      {/* ── Course Information ── */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-2xl font-bold text-white mb-6">Course Outline</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Outline */}
            {course.outline && (
              <div className="mb-10">
                <div className="rounded-2xl border border-white/10 bg-slate-800/40 p-8">
                  <div className="prose prose-invert max-w-none">
                    <div
                      dangerouslySetInnerHTML={{ __html: course.outline }}
                      className="text-slate-300 leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Info Card */}
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-6 backdrop-blur-sm sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-6">Course Info</h3>

              <div className="space-y-6">
                {/* Duration */}
                {course.duration && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                      Duration
                    </p>
                    <p className="text-slate-300 font-medium">{course.duration}</p>
                  </div>
                )}

                {/* Price */}
                {course.price && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                      Price
                    </p>
                    <p className="text-2xl font-bold text-teal-400">
                      {course.price.toLocaleString()} MMK
                    </p>
                  </div>
                )}

                {/* Available Classes */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                    Available Classes
                  </p>
                  <p className="text-slate-300 font-medium">
                    {course.classes.length} class{course.classes.length !== 1 ? "es" : ""}
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className="my-6 h-px bg-white/10" />

              {/* Enroll Button in Sidebar */}
              <EnrollButton
                courseId={course.id}
                isLoggedIn={isLoggedIn}
                availableClasses={course.classes.length}
                variant="full"
              />
            </div>
          </div>
        </div>

        {/* Available Classes Section */}
        {course.classes.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">Available Classes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {course.classes.map((classItem) => (
                <div
                  key={classItem.id}
                  className="rounded-2xl border border-white/10 bg-slate-800/40 p-6 hover:border-teal-500/40 transition-all duration-150"
                >
                  <h3 className="text-lg font-semibold text-white mb-4">{classItem.name}</h3>

                  <div className="space-y-3 mb-6">
                    {classItem.startDate && (
                      <div className="flex items-start gap-3">
                        <svg
                          className="w-5 h-5 text-teal-400 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <div>
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                            Start Date
                          </p>
                          <p className="text-slate-300">
                            {new Date(classItem.startDate).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    )}

                    {classItem.endDate && (
                      <div className="flex items-start gap-3">
                        <svg
                          className="w-5 h-5 text-teal-400 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <div>
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                            End Date
                          </p>
                          <p className="text-slate-300">
                            {new Date(classItem.endDate).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    )}

                    {classItem.timeStart && (
                      <div className="flex items-start gap-3">
                        <svg
                          className="w-5 h-5 text-teal-400 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 8v4l3 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
                          />
                        </svg>
                        <div>
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                            Class Time
                          </p>
                          <p className="text-slate-300">
                            {new Date(`2000-01-01T${classItem.timeStart}`).toLocaleTimeString(
                              "en-US",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}{" "}
                            {classItem.timeEnd &&
                              `- ${new Date(`2000-01-01T${classItem.timeEnd}`).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}`}
                          </p>
                        </div>
                      </div>
                    )}

                    {classItem.price && (
                      <div className="flex items-start gap-3">
                        <svg
                          className="w-5 h-5 text-teal-400 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <div>
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                            Price
                          </p>
                          <p className="text-slate-300 font-medium">
                            ${(Number(classItem.price) / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
