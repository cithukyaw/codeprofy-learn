import type { Metadata } from "next";
import Link from "next/link";
import {formatDate, formatPrice, formatTimeRange} from "@/lib/formatter.utils";
import {getClassType} from "@/lib/utils";
import {getWeekdays} from "@/lib/datetime.utils";
import prisma from "@/lib/prisma";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";
import PlusIcon from "@/app/components/icons/PlusIcon";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";

export const metadata: Metadata = {
  title: `Classes - ${APP_NAME} Admin`,
};

export default async function ClassesPage() {
  const classes = await prisma.class.findMany({
    where: { deletedAt: null },
    orderBy: { startDate: "desc" },
    select: {
      id: true,
      code: true,
      name: true,
      type: true,
      live_link: true,
      startDate: true,
      weekdays: true,
      timeStart: true,
      timeEnd: true,
      price: true,
      active: true,
      course: { select: { title: true } },
      _count: { select: { admissions: true } },
    },
  });

  return (
    <>
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <Title title="Classes" subtitle={`${classes.length} class${classes.length === 1 ? "" : "es"}`} />
        <Link
          href={`/${ADMIN_PATH}classes/setup`}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold bg-green-800 text-white transition-colors hover:bg-green-700"
        >
          <PlusIcon />
          New Class
        </Link>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Class</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Course</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Schedule</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Price</th>
                <th className="px-5 py-3 text-centertext-xs font-bold uppercase tracking-wider text-slate-500">Registrations</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {classes.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No classes yet.{" "}
                    <Link
                      href={`/${ADMIN_PATH}classes/setup`}
                      className="font-semibold text-slate-950 underline underline-offset-2 hover:no-underline"
                    >
                      Create the first one.
                    </Link>
                  </td>
                </tr>
              ) : (
                classes.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <div className="font-semibold text-slate-950">{item.name}</div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>#{item.code}</span>
                        {item.live_link && (
                          <a
                            href={item.live_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Join live session"
                            className="text-slate-400 transition-colors hover:text-emerald-600"
                          >
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                              <path d="M3.25 4A2.25 2.25 0 0 0 1 6.25v7.5A2.25 2.25 0 0 0 3.25 16h8.5A2.25 2.25 0 0 0 14 13.75v-7.5A2.25 2.25 0 0 0 11.75 4h-8.5ZM19 4.75a.75.75 0 0 0-1.28-.53l-3 3a.75.75 0 0 0-.22.53v4.5c0 .199.079.39.22.53l3 3a.75.75 0 0 0 1.28-.53V4.75Z" />
                            </svg>
                            <span className="sr-only">Join live session</span>
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="min-w-56 px-5 py-4 text-sm text-slate-700">{item.course.title}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">{getClassType(item.type)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                      <div>{item.startDate ? formatDate(item.startDate) : "Date pending"}</div>
                      <div>{formatTimeRange(item.timeStart, item.timeEnd)} ({getWeekdays(item.weekdays)})</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700 text-right">{formatPrice(item.price)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700 text-center">{item._count.admissions}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                        item.active
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-slate-100 text-slate-600 ring-slate-200"
                      }`}>
                        {item.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm">
                      <ActionButton caption="Edit" link={`/${ADMIN_PATH}classes/setup/${item.id}`} />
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
