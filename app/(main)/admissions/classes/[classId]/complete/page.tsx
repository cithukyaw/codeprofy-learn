import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import prisma from "@/lib/prisma";
import { APP_NAME } from "@/lib/constants";
import type { AdmissionClassPageProps } from "@/types/admissions";

export const metadata: Metadata = {
  title: `Thank you - ${APP_NAME}`,
  description: "Your class registration was received.",
};

export default async function AdmissionCompletePage({ params }: AdmissionClassPageProps) {
  const { classId: classIdParam } = await params;
  const classId = Number.parseInt(classIdParam, 10);
  if (!Number.isFinite(classId)) {
    notFound();
  }

  const classRecord = await prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
    include: { course: true },
  });

  if (!classRecord) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-2xl px-6 py-16 sm:py-24 text-center">
      <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-500/20 text-3xl">
        ✓
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-4">
        Thank you
      </h1>
      <p className="text-lg text-slate-400 mb-2">
        Your registration for{" "}
        <span className="text-slate-200 font-medium">
          {classRecord.name}
        </span>{" "}
        has been received.
      </p>
      <p className="text-slate-500 text-sm mb-10">
        We will review your admission and follow up with next steps soon.
      </p>
      <div>
        <Link
          href="/#courses"
          className="inline-flex rounded-lg bg-teal-500 px-6 py-3 m-1 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400"
        >
          Back to Courses
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex rounded-lg bg-white px-6 py-3 m-1 text-sm font-semibold text-slate-900 shadow-md shadow-white-500/20 transition-all duration-150 hover:bg-teal-500"
        >
          Go to Dashboard
        </Link>
      </div>
    </section>
  );
}
