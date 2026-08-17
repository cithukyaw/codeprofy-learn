"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import type {AdmissionStatus} from "@/generated/prisma/enums";
import {ADMIN_PATH, ADMISSION_STATUS} from "@/lib/constants";
import { updateAdmission as updateAdmissionService, requestPaymentForAdmission } from "@/services/admissions.service";

const statuses: AdmissionStatus[] = [
  ADMISSION_STATUS.PENDING,
  ADMISSION_STATUS.APPROVED,
  ADMISSION_STATUS.CANCELLED
] as const;



export async function updateAdmission(
  _prev: unknown,
  formData: FormData
): Promise<{ error?: string } | null> {
  // await requireAdmin();

  const admissionId = Number.parseInt(String(formData.get("admissionId") ?? ""), 10);
  const status = String(formData.get("status") ?? "");
  const remarks = String(formData.get("remarks") ?? "").trim();

  if (!Number.isFinite(admissionId) || !statuses.includes(status as AdmissionStatus)) {
    return { error: "Invalid admission or status." };
  }

  await updateAdmissionService(admissionId, status as AdmissionStatus, remarks);

  revalidatePath(`/${ADMIN_PATH}admissions`);
  revalidatePath(`/${ADMIN_PATH}admissions/${admissionId}`);

  redirect(`/${ADMIN_PATH}admissions?status=${status}`);
}

export async function requestPayment(formData: FormData) {
  const admissionId = Number.parseInt(String(formData.get("admissionId") ?? ""), 10);

  if (!Number.isFinite(admissionId)) {
    notFound();
  }

  const admission = await requestPaymentForAdmission(admissionId);

  revalidatePath(`/${ADMIN_PATH}admissions`);
  revalidatePath(`/${ADMIN_PATH}admissions/${admissionId}`);

  redirect(`/${ADMIN_PATH}admissions?status=${admission.status}`);
}
