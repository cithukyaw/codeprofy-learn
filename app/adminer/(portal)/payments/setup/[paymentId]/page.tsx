import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { formatDate, formatPrice, formatDateTime, formatPaymentMethod } from "@/lib/formatter.utils";
import prisma from "@/lib/prisma";
import {ADMIN_PATH, PAYMENT_STATUS, APP_NAME} from "@/lib/constants";
import Title from "@/app/adminer/(portal)/components/Title";
import type { PaymentDetailPageProps } from "@/types/payments";
import {updatePayment} from "@/app/adminer/(portal)/payments/actions";

export async function generateMetadata({ params }: PaymentDetailPageProps): Promise<Metadata> {
  const { paymentId: paymentIdParam } = await params;
  const paymentId = Number.parseInt(paymentIdParam, 10);

  if (!Number.isFinite(paymentId)) {
    return { title: `Payment - ${APP_NAME} Admin` };
  }

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    select: {
      admission: {
        select: {
          student: { select: { name: true } },
          class: { select: { course: { select: { title: true } } } },
        },
      },
    },
  });

  return {
    title: payment
      ? `${payment.admission?.student.name ?? "Student"} - Payment`
      : `Payment - ${APP_NAME} Admin`,
  };
}

export default async function PaymentPage({ params }: PaymentDetailPageProps) {
  const { paymentId: paymentIdParam } = await params;
  const paymentId = Number.parseInt(paymentIdParam, 10);

  if (!Number.isFinite(paymentId)) {
    notFound();
  }

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    include: {
      admission: {
        include: {
          student: true,
          class: {
            include: {
              course: true,
            },
          },
        },
      },
    },
  });

  if (!payment) {
    notFound();
  }

  const receiptSrc = payment.receipt ? `/api/admin/payments/${payment.id}/receipt` : null;

  return (
    <>
      <Title
        title="Payment Details"
        subtitle={`Received on ${formatDate(payment.createdAt)}`}
        backLink={
          <Link href={`/${ADMIN_PATH}payments`} className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950">
            Back to payments
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Student</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Name</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{payment.admission?.student.name ?? "Unknown"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Student ID</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.student.code ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.student.email ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.student.phone ?? "-"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Admission</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Admission Code</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{payment.admission?.code ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Registered At</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.registeredAt ? formatDateTime(payment.admission.registeredAt) : "-"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Course & Class</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Course</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">{payment.admission?.class.course.title ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Class</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.class.name ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Class Code</dt>
                <dd className="mt-1 text-sm text-slate-700">{payment.admission?.class.code ?? "-"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Payment Information</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <dl className="space-y-4">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Amount</dt>
                  <dd className="mt-1 text-sm font-bold text-slate-950">{formatPrice(payment.amount)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Payment Method</dt>
                  <dd className="mt-1 text-sm text-slate-700">{formatPaymentMethod(payment.method)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Payment Date/Time</dt>
                  <dd className="mt-1 text-sm text-slate-700">{formatDateTime(payment.createdAt)}</dd>
                </div>
                {payment.remarks && (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Student Remarks</dt>
                    <dd className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">{payment.remarks}</dd>
                  </div>
                )}
              </dl>
              {receiptSrc && (
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Receipt</dt>
                  <dd className="mt-1">
                    <img
                      src={receiptSrc}
                      alt="Payment receipt"
                      className="max-w-full rounded-lg border border-slate-200"
                    />
                    <div className="mt-2">
                      <Link
                        href={receiptSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Open in new tab
                      </Link>
                    </div>
                  </dd>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-950">Review Payment</h2>
          <form action={updatePayment} className="mt-5 space-y-5">
            <input type="hidden" name="paymentId" value={payment.id} />
            <div>
              <label htmlFor="status" className="text-sm font-semibold text-slate-700">
                Status
              </label>
              <select
                id="status"
                name="status"
                defaultValue={payment.status}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold capitalize text-slate-950 outline-none transition-colors focus:border-slate-950"
              >
                <option value={PAYMENT_STATUS.PENDING}>Pending</option>
                <option value={PAYMENT_STATUS.COMPLETED}>Completed</option>
                <option value={PAYMENT_STATUS.REFUNDED}>Refunded</option>
                <option value={PAYMENT_STATUS.CANCELLED}>Cancelled</option>
              </select>
            </div>
            <div>
              <label htmlFor="admin_notes" className="text-sm font-semibold text-slate-700">
                Admin Notes
              </label>
              <textarea
                id="admin_notes"
                name="admin_notes"
                defaultValue={payment.adminNotes ?? ""}
                rows={6}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950"
                placeholder="Add notes about this payment..."
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              Update Payment
            </button>
          </form>
        </aside>
      </div>
    </>
  );
}
