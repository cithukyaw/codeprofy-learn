import Link from "next/link";
import type {Metadata} from "next";
import type {AdmissionStatus} from "@/generated/prisma/enums";
import prisma from "@/lib/prisma";
import {ADMIN_PATH, ADMISSION_STATUS, APP_NAME} from "@/lib/constants";
import Title from "@/app/adminer/(portal)/components/Title";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";
import type { AdmissionsPageProps, AdmissionStatusFilter } from "@/types/admissions";

export const metadata: Metadata = {
  title: `Admissions - ${APP_NAME} Admin`,
  description: "Review and manage student class registrations.",
};

const filters = [
  ADMISSION_STATUS.PENDING,
  ADMISSION_STATUS.APPROVED,
  ADMISSION_STATUS.CANCELLED,
  ADMISSION_STATUS.ALL
] as const;

function normalizeStatus(value: string | undefined): AdmissionStatus {
  if (filters.includes(value as AdmissionStatusFilter)) return value as AdmissionStatus;
  return ADMISSION_STATUS.PENDING;
}

function statusBadgeClass(status: AdmissionStatus) {
  if (status === ADMISSION_STATUS.APPROVED) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === ADMISSION_STATUS.CANCELLED) return "bg-rose-50 text-rose-700 ring-rose-200";
  return "bg-amber-50 text-amber-700 ring-amber-200";
}

export default async function AdmissionsPage({ searchParams }: AdmissionsPageProps) {
  const { status: statusParam } = await searchParams;
  const status = normalizeStatus(statusParam);

  const admissions = await prisma.admission.findMany({
    where: {
      deletedAt: null,
      ...(status === ADMISSION_STATUS.ALL.toString() ? {} : { status }),
    },
    orderBy: { registeredAt: "desc" },
    select: {
      id: true,
      code: true,
      status: true,
      paymentRequest: true,
      registeredAt: true,
      student: {
        select: {
          code: true,
          name: true,
          email: true,
          phone: true,
        },
      },
      class: {
        select: {
          code: true,
          name: true,
          course: {
            select: {
              title: true,
            },
          },
        },
      },
    },
  });

  return (
    <>
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Title title="Admissions" subtitle={`${admissions.length} registration${admissions.length === 1 ? "" : "s"}`} />

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => {
            const isActive = item === status;
            return (
              <Link
                key={item}
                href={item === ADMISSION_STATUS.PENDING ? `/${ADMIN_PATH}admissions` : `/${ADMIN_PATH}admissions?status=${item}`}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition-colors ${
                  isActive
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {item}
              </Link>
            );
          })}
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Admission Code</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Student</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Email</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Course</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Class</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {admissions.map((admission) => (
                <tr key={admission.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-950">
                    {admission.code}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-950">
                    <div>{admission.student.name ?? "Unnamed student"}</div>
                    <div className="text-slate-500">ID: {admission.student.code}</div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                    <div>{admission.student.email}</div>
                    <div>{admission.student.phone}</div>
                  </td>
                  <td className="min-w-56 px-5 py-4 text-sm text-slate-700">
                    {admission.class.course.title}
                  </td>
                  <td className="min-w-48 px-5 py-4 text-sm text-slate-700">
                    <span className="font-medium text-slate-950">{admission.class.name}</span>
                    <span className="ml-2 text-slate-400">#{admission.class.code}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ring-1 ring-inset ${statusBadgeClass(admission.status)}`}>
                      {admission.status}
                    </span>
                    {admission.paymentRequest && (
                      <div>
                        <span className="mt-1 inline-flex rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white ring-1 ring-inset ring-red-600">
                          Payment Requested
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-sm">
                    <ActionButton caption="View" link={`/${ADMIN_PATH}admissions/${admission.id}`} />
                  </td>
                </tr>
              ))}
              {admissions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <p className="text-sm font-semibold text-slate-950">No registrations found</p>
                    <p className="mt-1 text-sm text-slate-500">Try changing the status filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
