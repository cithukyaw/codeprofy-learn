import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import type {Metadata} from "next";
import prisma from "@/lib/prisma";
import {auth} from "@/lib/auth";
import {APP_NAME, PAYMENT_METHODS, STUDENT_PATH} from "@/lib/constants";
import {formatDate, formatPrice, formatTimeRange} from "@/lib/formatter.utils";
import {getWeekdays} from "@/lib/datetime.utils";
import PaymentForm from "./PaymentForm";
import {PaymentPageProps} from "@/types/students";
import {existsSync} from "fs";
import {join} from "path";
import {submitPayment} from "@/app/student/payments/admissions/[admissionId]/actions";
import {getClassType} from "@/lib/utils";

export const metadata: Metadata = {
  title: `Make Payment - ${APP_NAME}`,
  description: "Submit payment details for a pending admission.",
};

export default async function PaymentPage({ params }: PaymentPageProps) {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const { admissionId: admissionIdParam } = await params;
  const admissionId = Number.parseInt(admissionIdParam, 10);

  if (!Number.isFinite(admissionId)) {
    notFound();
  }

  const admission = await prisma.admission.findFirst({
    where: {
      id: admissionId,
      studentId: session.user.studentId,
      paymentRequest: true,
      deletedAt: null,
    },
    select: {
      id: true,
      registeredAt: true,
      class: {
        select: {
          name: true,
          price: true,
          type: true,
          startDate: true,
          endDate: true,
          weekdays: true,
          timeStart: true,
          timeEnd: true,
          course: {
            select: {
              title: true,
            },
          },
        },
      }
    },
  });

  if (!admission) {
    notFound();
  }

  const availableMethods = PAYMENT_METHODS.filter((pm) => {
    const env = process.env[`ACC_${pm.value}`.toUpperCase()];
    return !!env;
  });

  const accountInfo: Record<string, string> = {};
  for (const pm of availableMethods) {
    const env = process.env[`ACC_${pm.value}`.toUpperCase()];
    if (env) {
      accountInfo[pm.value] = env
    }
  }

  const qrCodes: Record<string, string> = {};
  for (const pm of availableMethods) {
    const qrPath = join(process.cwd(), 'public', 'qr', `${pm.value}.jpg`);
    if (existsSync(qrPath)) {
      qrCodes[pm.value] = `/qr/${pm.value}.jpg`
    }
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
              Payment Required
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Make Payment
            </h1>
          </div>
          <Link
            href={`/${STUDENT_PATH}dashboard`}
            className="inline-flex w-fit items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px]">
          <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
            <h2 className="text-xl font-bold text-white">Payment Details</h2>
            <PaymentForm
              action={submitPayment}
              admissionId={admission.id}
              amount={admission.class.price}
              paymentMethods={availableMethods}
              accountInfo={accountInfo}
              qrCodes={qrCodes}
            />
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
            <h2 className="text-xl font-bold text-white">Admission Summary</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Course</dt>
                <dd className="mt-1 font-bold text-white">{admission.class.course.title}</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Class</dt>
                <dd className="mt-1 text-slate-200">{admission.class.name}</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Type</dt>
                <dd className="mt-1 text-slate-200 capitalize">{getClassType(admission.class.type)}</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Start Date</dt>
                <dd className="mt-1 text-slate-200">
                  {admission.class.startDate && formatDate(admission.class.startDate)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Time</dt>
                <dd className="mt-1 text-slate-200">
                  {formatTimeRange(admission.class.timeStart, admission.class.timeEnd)}
                  <span className="ml-2">({getWeekdays(admission.class.weekdays)})</span>
                </dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Amount</dt>
                <dd className="mt-1 text-lg font-bold text-amber-300">{formatPrice(admission.class.price)}</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-slate-500">Registered</dt>
                <dd className="mt-1 text-slate-200">{formatDate(admission.registeredAt)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
