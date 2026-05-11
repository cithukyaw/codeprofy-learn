import Link from "next/link";
import type {Metadata} from "next";
import type {PaymentStatus} from "@/generated/prisma/enums";
import prisma from "@/lib/prisma";
import {ADMIN_PATH, PAYMENT_STATUS, APP_NAME} from "@/lib/constants";
import Title from "@/app/adminer/(portal)/components/Title";
import ActionButton from "@/app/adminer/(portal)/components/ActionButton";
import type { PaymentsPageProps, PaymentStatusFilter } from "@/types/payments";
import {formatPrice, formatDate, formatDateTime, formatPaymentMethod} from "@/lib/formatter.utils";
import LinkIcon from "@/app/components/icons/LinkIcon";

export const metadata: Metadata = {
  title: `Payments - ${APP_NAME} Admin`,
  description: "Review and manage student payments.",
};

const filters = [
  PAYMENT_STATUS.PENDING,
  PAYMENT_STATUS.COMPLETED,
  PAYMENT_STATUS.REFUNDED,
  PAYMENT_STATUS.CANCELLED,
  PAYMENT_STATUS.ALL
] as const;

function normalizeStatus(value: string | undefined): PaymentStatus {
  if (filters.includes(value as PaymentStatusFilter)) return value as PaymentStatus;
  return PAYMENT_STATUS.PENDING;
}

function statusBadgeClass(status: PaymentStatus) {
  if (status === PAYMENT_STATUS.COMPLETED) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === PAYMENT_STATUS.REFUNDED) return "bg-blue-50 text-blue-700 ring-blue-200";
  if (status === PAYMENT_STATUS.CANCELLED) return "bg-rose-50 text-rose-700 ring-rose-200";
  return "bg-amber-50 text-amber-700 ring-amber-200";
}

export default async function PaymentsPage({ searchParams }: PaymentsPageProps) {
  const { status: statusParam } = await searchParams;
  const status = normalizeStatus(statusParam);

  const payments = await prisma.payment.findMany({
    where: {
      deletedAt: null,
      ...(status === PAYMENT_STATUS.ALL.toString() ? {} : { status }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      amount: true,
      method: true,
      receipt: true,
      remarks: true,
      createdAt: true,
      admission: {
        select: {
          id: true,
          code: true,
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
              id: true,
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
      },
    },
  });

  return (
    <>
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Title title="Payments" subtitle={`${payments.length} payment${payments.length === 1 ? "" : "s"}`} />

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => {
            const isActive = item === status;
            return (
              <Link
                key={item}
                href={item === PAYMENT_STATUS.PENDING ? `/${ADMIN_PATH}payments` : `/${ADMIN_PATH}payments?status=${item}`}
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
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Contact</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Class</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Method</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Date</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-950">
                    {payment.admission ? (
                      <Link
                        href={`/${ADMIN_PATH}admissions/${payment.admission.id}`}
                        className="flex items-center gap-1 hover:text-blue-600 hover:underline"
                        target="_blank"
                      >
                        {payment.admission.code}
                        <LinkIcon />
                      </Link>
                    ) : "-"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-950">
                    <div>{payment.admission?.student.name ?? "Unknown"}</div>
                    <div className="text-slate-400">ID: {payment.admission?.student.code ?? "-"}</div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                    <div>{payment.admission?.student.email}</div>
                    <div>{payment.admission?.student.phone}</div>
                  </td>
                  <td className="min-w-48 px-5 py-4 text-sm text-slate-700">
                    <div className="font-medium text-slate-950">
                      {payment.admission?.class ? (
                        <Link
                          href={`/${ADMIN_PATH}classes/setup/${payment.admission.class.id}`}
                          className="flex items-center gap-1 hover:text-blue-600 hover:underline"
                          target="_blank"
                        >
                          {payment.admission.class.name}
                          <LinkIcon />
                        </Link>
                      ) : "-"}
                    </div>
                    <div className="text-sm text-slate-400">#{payment.admission?.class.code ?? "-"}</div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-950">
                    {formatPrice(payment.amount)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                    {formatPaymentMethod(payment.method)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                    {formatDateTime(payment.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ring-1 ring-inset ${statusBadgeClass(payment.status)}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-sm">
                    <ActionButton caption="View" link={`/${ADMIN_PATH}payments/setup/${payment.id}`} />
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-5 py-16 text-center">
                    <p className="text-sm font-semibold text-slate-950">No payments found</p>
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
