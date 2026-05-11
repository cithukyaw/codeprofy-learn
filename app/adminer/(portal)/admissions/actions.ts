"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import prisma from "@/lib/prisma";
import type {AdmissionStatus} from "@/generated/prisma/enums";
import {ADMIN_PATH, ADMISSION_STATUS} from "@/lib/constants";

const statuses: AdmissionStatus[] = [
  ADMISSION_STATUS.PENDING,
  ADMISSION_STATUS.APPROVED,
  ADMISSION_STATUS.CANCELLED
] as const;

// async function requireAdmin() {
//   const session = await auth();
//   if (!session?.user?.id) {
//     redirect(`/login?callbackUrl=/${ADMIN_PATH}admissions`);
//   }
//
//   const admin = await prisma.user.findFirst({
//     where: {
//       id: session.user.id,
//       role: "admin",
//       deletedAt: null,
//     },
//     select: { id: true },
//   });
//
//   if (!admin) {
//     redirect("/dashboard");
//   }
// }

export async function updateAdmission(formData: FormData) {
  // await requireAdmin();

  const admissionId = Number.parseInt(String(formData.get("admissionId") ?? ""), 10);
  const status = String(formData.get("status") ?? "");
  const remarks = String(formData.get("remarks") ?? "").trim();

  if (!Number.isFinite(admissionId) || !statuses.includes(status as AdmissionStatus)) {
    notFound();
  }

  await prisma.admission.update({
    where: { id: admissionId },
    data: {
      status: status as AdmissionStatus,
      remarks: remarks || null,
    },
  });

  revalidatePath(`/${ADMIN_PATH}admissions`);
  revalidatePath(`/${ADMIN_PATH}admissions/${admissionId}`);

  redirect(`/${ADMIN_PATH}admissions?status=${status}`);
}

export async function requestPayment(formData: FormData) {
  const admissionId = Number.parseInt(String(formData.get("admissionId") ?? ""), 10);

  if (!Number.isFinite(admissionId)) {
    notFound();
  }

  const admission = await prisma.admission.update({
    where: { id: admissionId },
    data: {
      paymentRequest: true,
    },
  });

  revalidatePath(`/${ADMIN_PATH}admissions`);
  revalidatePath(`/${ADMIN_PATH}admissions/${admissionId}`);

  redirect(`/${ADMIN_PATH}admissions?status=${admission.status}`);
}
