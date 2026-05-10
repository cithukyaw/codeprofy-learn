import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import Title from "@/app/adminer/(portal)/components/Title";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";
import { ADMIN_PATH, APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Students - ${APP_NAME} Admin`,
};

export default async function StudentsPage() {
  const students = await prisma.student.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      name: true,
      email: true,
      phone: true,
      active: true,
      _count: { select: { admissions: true } },
    },
  });

  return (
    <>
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <Title
          title="Students"
          subtitle={`${students.length} student${students.length === 1 ? "" : "s"}`}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Student</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Code</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Email</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Phone</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Admissions</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <p className="text-sm font-semibold text-slate-950">No students found</p>
                    <p className="mt-1 text-sm text-slate-500">Students will appear here after they register.</p>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <div className="font-semibold text-slate-950">{student.name ?? "Unnamed student"}</div>
                      <div className="text-xs text-slate-400">ID: {student.id}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{student.code}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{student.email ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{student.phone ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-center text-sm text-slate-600">{student._count.admissions}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                          student.active
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {student.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm">
                      <ActionButton caption="Edit" link={`/${ADMIN_PATH}students/setup/${student.id}`} />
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
