import Link from "next/link";
import type {Metadata} from "next";
import {APP_NAME, STUDENT_PATH} from "@/lib/constants";

export const metadata: Metadata = {
  title: `Payment Submitted - ${APP_NAME}`,
  description: "Your payment has been submitted successfully.",
};

type PageProps = {
  params: Promise<{ admissionId: string }>;
};

export default async function PaymentCompletePage({ params }: PageProps) {
  const { admissionId: _admissionId } = await params;

  return (
    <div className="pt-28">
    <section className="mx-auto max-w-2xl px-6 py-16 sm:py-24 text-center rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
      <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-500/20 text-3xl">
        ✓
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-4">
        Thank you
      </h1>
      <p className="text-lg text-slate-400 mb-8">
        Thank you for your payment. The admin will confirm your registration.
      </p>
      <Link
        href={`/${STUDENT_PATH}dashboard`}
        className="inline-flex rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400"
      >
        Go to Dashboard
      </Link>
    </section>
    </div>
  );
}
