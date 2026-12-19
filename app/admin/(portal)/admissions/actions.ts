"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import type {AdmissionStatus} from "@/generated/prisma/enums";
import {ADMIN_PATH, ADMISSION_STATUS} from "@/lib/constants";
import {
  getAdmissionById,
  requestPaymentForAdmission,
  updateAdmission as updateAdmissionService
} from "@/services/admissions.service";
import {sendMail} from "@/lib/brevo-mailer";
import {buildAdmissionStatusChangeMail, buildPaymentRequestMail} from "@/lib/mail-templates";
import {getOrigin} from "@/lib/request.utils";

const statuses: AdmissionStatus[] = [
  ADMISSION_STATUS.PENDING,
  ADMISSION_STATUS.APPROVED,
  ADMISSION_STATUS.CANCELLED
] as const;

async function notifyAdmissionStatusChange(admissionId: number) {
  try {
    const admission = await getAdmissionById(admissionId);
    if (!admission?.student.email) return;

    const origin = await getOrigin();
    const { subject, html } = buildAdmissionStatusChangeMail(admission, origin);
    await sendMail({
      to: admission.student.email,
      toName: admission.student.name ?? undefined,
      subject,
      htmlContent: html,
    });
  } catch (error) {
    console.error("Failed to send admission status change email.", error);
  }
}

async function notifyPaymentRequest(admissionId: number) {
  try {
    const admission = await getAdmissionById(admissionId);
    if (!admission?.student.email) return;

    const origin = await getOrigin();
    const { subject, html } = buildPaymentRequestMail(admission, origin);
    await sendMail({
      to: admission.student.email,
      toName: admission.student.name ?? undefined,
      subject,
      htmlContent: html,
    });
  } catch (error) {
    console.error("Failed to send payment request email.", error);
  }
}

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

  await notifyAdmissionStatusChange(admissionId);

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

  await notifyPaymentRequest(admissionId);

  revalidatePath(`/${ADMIN_PATH}admissions`);
  revalidatePath(`/${ADMIN_PATH}admissions/${admissionId}`);

  redirect(`/${ADMIN_PATH}admissions?status=${admission.status}`);
}
