import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {APP_NAME, STUDENT_PATH} from "@/lib/constants";
import SettingsForm from "./SettingsForm";
import { updateStudentSettings } from "./actions";

export const metadata: Metadata = {
  title: `Settings - ${APP_NAME}`,
  description: "Update your profile name and phone number.",
};

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/settings");
  }

  const student = await prisma.student.findFirst({
    where: {
      id: session.user.studentId,
      deletedAt: null,
    },
    select: {
      code: true,
      email: true,
      name: true,
      phone: true,
    },
  });

  if (!student) {
    notFound();
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
              Account
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Settings</h1>
          </div>
          <Link
            href={`/${STUDENT_PATH}dashboard`}
            className="inline-flex w-fit items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="mx-auto max-w-2xl">
          <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 sm:p-6">
            <h2 className="text-xl font-bold text-white">Profile</h2>
            <SettingsForm
              action={updateStudentSettings}
              code={student.code}
              email={student.email}
              name={student.name}
              phone={student.phone}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
