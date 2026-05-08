import type { Metadata } from "next";
import Link from "next/link";
import {formatDate, formatPrice, formatTimeRange} from "@/lib/formatter.utils";
import {getClassType} from "@/lib/utils";
import {getWeekdays} from "@/lib/datetime.utils";
import prisma from "@/lib/prisma";
import Title from "@/app/adminer/(portal)/components/Title";
import { ADMIN_PATH } from "@/lib/constants";
import PlusIcon from "@/app/components/icons/PlusIcon";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";

export const metadata: Metadata = {
  title: "Classes - Devgency School Admin",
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
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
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
              {classes.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 text-sm">
                    <div className="font-semibold text-slate-950">{item.name}</div>
                    <div className="text-slate-500">#{item.code}</div>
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
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
