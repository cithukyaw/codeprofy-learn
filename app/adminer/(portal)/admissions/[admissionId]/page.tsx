import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { formatDate, formatPrice, formatTimeRange } from "@/lib/formatter.utils";
import { getClassType } from "@/lib/utils";
import prisma from "@/lib/prisma";
import { updateAdmission, requestPayment } from "../actions";
import {ADMIN_PATH, ADMISSION_STATUS, APP_NAME} from "@/lib/constants";
import Title from "@/app/adminer/(portal)/components/Title";
import type { AdmissionDetailPageProps } from "@/types/admissions";

export async function generateMetadata({ params }: AdmissionDetailPageProps): Promise<Metadata> {
  const { admissionId: admissionIdParam } = await params;
  const admissionId = Number.parseInt(admissionIdParam, 10);

  if (!Number.isFinite(admissionId)) {
    return { title: `Admission - ${APP_NAME} Admin` };
  }

  const admission = await prisma.admission.findFirst({
    where: { id: admissionId, deletedAt: null },
    select: {
      student: { select: { name: true } },
      class: { select: { course: { select: { title: true } } } },
    },
  });

  return {
    title: admission
      ? `${admission.student.name ?? "Student"} - ${admission.class.course.title}`
      : `Admission - ${APP_NAME} Admin`,
  };
}

export default async function AdmissionPage({ params }: AdmissionDetailPageProps) {
  const { admissionId: admissionIdParam } = await params;
  const admissionId = Number.parseInt(admissionIdParam, 10);

  if (!Number.isFinite(admissionId)) {
    notFound();
  }

  const admission = await prisma.admission.findFirst({
    where: { id: admissionId, deletedAt: null },
    include: {
      student: true,
      class: {
        include: {
          course: true,
        },
      },
    },
  });

  if (!admission) {
    notFound();
  }

  return (
    <>
      <Title
        title="Admission Details"
        subtitle={`Registered on ${formatDate(admission.registeredAt)}`}
        backLink={
          <Link href={`/${ADMIN_PATH}admissions`} className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950">
            Back to admissions
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Admission</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Admission Code</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{admission.code}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Registered At</dt>
                <dd className="mt-1 text-sm text-slate-700">{formatDate(admission.registeredAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Student</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Name</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{admission.student.name ?? "Unnamed student"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Student ID</dt>
                <dd className="mt-1 text-sm text-slate-700">{admission.student.code}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</dt>
                <dd className="mt-1 text-sm text-slate-700">{admission.student.email ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm text-slate-700">{admission.student.phone ?? "-"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Course</h2>
            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Title</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{admission.class.course.title}</dd>
              </div>
              {admission.class.course.description && (
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</dt>
                  <dd className="mt-1 text-sm leading-6 text-slate-700">{admission.class.course.description}</dd>
                </div>
              )}
              {admission.class.course.duration && (
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Duration</dt>
                  <dd className="mt-1 text-sm text-slate-700">{admission.class.course.duration}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Class</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Name</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{admission.class.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Code</dt>
                <dd className="mt-1 text-sm text-slate-700">{admission.class.code}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Type</dt>
                <dd className="mt-1 text-sm text-slate-700">{getClassType(admission.class.type)}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Price</dt>
                <dd className="mt-1 text-sm text-slate-700">{formatPrice(admission.class.price)}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Start date</dt>
                <dd className="mt-1 text-sm text-slate-700">{admission.class.startDate ? formatDate(admission.class.startDate) : "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Class time</dt>
                <dd className="mt-1 text-sm text-slate-700">{formatTimeRange(admission.class.timeStart, admission.class.timeEnd)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Review</h2>
            <form action={updateAdmission} className="mt-5 space-y-5">
              <input type="hidden" name="admissionId" value={admission.id} />
              <div>
                <label htmlFor="status" className="text-sm font-semibold text-slate-700">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={admission.status}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold capitalize text-slate-950 outline-none transition-colors focus:border-slate-950"
                >
                  <option value={ADMISSION_STATUS.PENDING}>Pending</option>
                  <option value={ADMISSION_STATUS.APPROVED}>Approved</option>
                  <option value={ADMISSION_STATUS.CANCELLED}>Cancelled</option>
                </select>
              </div>
              <div>
                <label htmlFor="remarks" className="text-sm font-semibold text-slate-700">
                  Remarks
                </label>
                <textarea
                  id="remarks"
                  name="remarks"
                  defaultValue={admission.remarks ?? ""}
                  rows={6}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
              >
                Update
              </button>
            </form>
          </aside>
          {!admission.paymentRequest && (
            <form action={requestPayment}>
              <input type="hidden" name="admissionId" value={admission.id} />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-lg bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600"
              >
                Request Payment
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
