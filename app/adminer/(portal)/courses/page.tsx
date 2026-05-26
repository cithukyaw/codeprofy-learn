import type { Metadata } from "next";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/formatter.utils";
import Title from "@/app/adminer/(portal)/components/Title";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";
import PlusIcon from "@/app/components/icons/PlusIcon";
import SyncCourseContentsButton from "@/app/adminer/(portal)/courses/SyncCourseContentsButton";
import LinkIcon from "@/app/components/icons/LinkIcon";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Courses - ${APP_NAME} Admin`,
};

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    where: { deletedAt: null },
    orderBy: { title: "asc" },
    select: {
      id:       true,
      title:    true,
      slug:     true,
      duration: true,
      price:    true,
      active:   true,
      _count:   { select: { classes: true } },
    },
  });

  return (
    <>
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <Title
          title="Courses"
          subtitle={`${courses.length} course${courses.length === 1 ? "" : "s"}`}
        />
        <div className="flex shrink-0 flex-wrap items-start justify-end gap-2">
          <SyncCourseContentsButton />
          <Link
            href={`/${ADMIN_PATH}courses/setup`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-700"
          >
            <PlusIcon />
            New Course
          </Link>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  Course
                </th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  Duration
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                  Base Price
                </th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                  Classes
                </th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 bg-white">
              {courses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No courses yet.{" "}
                    <Link
                      href={`/${ADMIN_PATH}courses/setup`}
                      className="font-semibold text-slate-950 underline underline-offset-2 hover:no-underline"
                    >
                      Create the first one.
                    </Link>
                  </td>
                </tr>
              ) : (
                courses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50">

                    {/* Title + slug */}
                    <td className="px-5 py-4 text-sm">
                      <div className="font-semibold text-slate-950">
                        {course.title}
                      </div>
                      {course.slug && (
                        <a
                          href={`/viewer/courses/${course.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 hover:underline"
                        >
                          <LinkIcon />
                          /{course.slug}
                        </a>
                      )}
                    </td>

                    {/* Duration */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                      {course.duration ?? (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    {/* Price */}
                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-slate-600">
                      {course.price != null ? (
                        formatPrice(course.price)
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    {/* Classes count */}
                    <td className="whitespace-nowrap px-5 py-4 text-center text-sm text-slate-600">
                      {course._count.classes}
                    </td>

                    {/* Status badge */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                          course.active
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {course.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Edit action */}
                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm">
                      <ActionButton
                        caption="Edit"
                        link={`/${ADMIN_PATH}courses/setup/${course.id}`}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
