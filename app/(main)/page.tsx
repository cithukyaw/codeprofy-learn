import Link from "next/link";
import prisma from "@/lib/prisma";
import HeroButton from "@/app/components/HeroButton";

async function getCourses() {
  return prisma.course.findMany({
    where: { active: true, deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      duration: true,
    },
  });
}

export default async function Home() {
  const courses = await getCourses();

  return (
    <>
      {/* ── Hero ── */}
      <section className="mx-auto max-w-6xl px-6 py-28 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-400 mb-8">
          Modern Web Development
        </div>
        <h1 className="text-5xl font-bold leading-tight tracking-tight text-white mb-6 sm:text-6xl">
          Learn.{" "}
          <span className="text-teal-400">Build.</span>{" "}
          Grow.
        </h1>
        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-400 mb-10">
          Explore our curated courses designed to take you from fundamentals to
          production-ready skills in modern web development.
        </p>
        <HeroButton />
      </section>

      {/* ── Course List ── */}
      <section id="courses" className="mx-auto max-w-6xl px-6 pb-24">
        {/* Section heading */}
        <div className="mb-10 flex items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">
              Available Courses
            </h2>
            <p className="text-slate-400 text-sm">
              {courses.length} course{courses.length !== 1 ? "s" : ""} available
            </p>
          </div>
          <div className="h-px flex-1 bg-white/10 hidden sm:block" />
        </div>

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="group flex flex-col rounded-2xl border border-white/10 bg-slate-800/60 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.3)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-[0_8px_32px_rgba(20,184,166,0.12)]"
              >
                {/* Body */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-3 leading-snug group-hover:text-teal-300 transition-colors duration-150">
                    {course.title}
                  </h3>
                  {course.description && (
                    <p className="text-slate-400 text-sm leading-relaxed">
                      {course.description}
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  {course.duration ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <svg
                        className="w-3.5 h-3.5 shrink-0 text-teal-500"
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
                      {course.duration}
                    </span>
                  ) : (
                    <span />
                  )}
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/15 px-4 py-1.5 text-sm font-medium text-teal-400 ring-1 ring-teal-500/30 transition-all duration-150 hover:bg-teal-500 hover:text-slate-900 hover:ring-teal-500 shrink-0"
                  >
                    View Details
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-slate-800/40 py-20 text-center">
            <div className="text-slate-600 mb-4">
              <svg className="mx-auto h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No courses available yet</h3>
            <p className="text-slate-500 text-sm">Check back soon for new course offerings.</p>
          </div>
        )}
      </section>
    </>
  );
}
