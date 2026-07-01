"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {headers} from "next/headers";
import {auth} from "@/lib/auth";
import {ADMIN_PATH, BLOB_ACCESS, BLOB_PAYMENT_ROOT, PAYMENT_METHODS, PAYMENT_STATUS, STUDENT_PATH} from "@/lib/constants";
import type {StudentFormState} from "@/types/students";
import {put} from "@vercel/blob";
import { getAdmissionForPaymentValidation, clearPaymentRequest } from "@/services/admissions.service";
import { createPayment } from "@/services/payments.service";
import { getEffectiveClassPrice } from "@/lib/formatter.utils";
import { sendStudentPaymentSubmittedNotification } from "@/lib/slack-notifications";

function parseFormData(formData: FormData) {
  const admissionId = Number.parseInt(String(formData.get("admissionId") ?? ""), 10);
  const method = String(formData.get("method") ?? "").trim();
  const remarks = String(formData.get("remarks") ?? "").trim();
  const file = formData.get("receipt") as File;

  return { admissionId, method, remarks, file };
}

function validate(
  data: ReturnType<typeof parseFormData>
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  const paymentMethodValues = PAYMENT_METHODS.map((paymentMethod) => paymentMethod.value);

  if (!Number.isFinite(data.admissionId)) {
    errors.admissionId = ["Invalid admission ID."];
  }

  if (!data.method) {
    errors.method = ["Payment method is required."];
  } else if (!paymentMethodValues.includes(data.method)) {
    errors.method = ["Invalid payment method."];
  }

  if (data.method !== "cash" && (!data.file || data.file.size === 0)) {
    errors.receipt = ["Receipt is required for non-cash payments."];
  }

  return errors;
}

async function getRequestOrigin(): Promise<string | null> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");

  if (!host) {
    return null;
  }

  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";

  return `${protocol}://${host}`;
}

export async function submitPayment(
  _: StudentFormState,
  formData: FormData
): Promise<StudentFormState> {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const data = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors, values: { method: data.method, remarks: data.remarks } };
  }

  const { admissionId, method, remarks, file } = data;

  const admission = await getAdmissionForPaymentValidation(admissionId, session.user.studentId);

  if (!admission) {
    notFound();
  }

  let receiptUrl: string | null = null;
  if (file && file.size > 0) {
    const blob = await put(`${BLOB_PAYMENT_ROOT}/${admissionId}-${file.name}`, file, {
      access: BLOB_ACCESS,
      allowOverwrite: true,
    });
    receiptUrl = blob.url;
  }

  const amount = getEffectiveClassPrice(admission.class.price, admission.class.discountPrice);

  const payment = await createPayment({
    admissionId: admission.id,
    amount,
    method,
    receipt: receiptUrl,
    status: PAYMENT_STATUS.PENDING,
    remarks: remarks || null,
  });

  await clearPaymentRequest(admission.id)

  const origin = await getRequestOrigin();
  const receiptRouteUrl = receiptUrl && origin ? `${origin}/api/admin/payments/${payment.id}/receipt` : null;
  const paymentDetailUrl = origin ? `${origin}/${ADMIN_PATH}payments/setup/${payment.id}` : null;

  await sendStudentPaymentSubmittedNotification({
    admissionCode: admission.code,
    studentName: admission.student.name,
    studentEmail: admission.student.email,
    studentPhone: admission.student.phone,
    courseTitle: admission.class.course.title,
    className: admission.class.name,
    classCode: admission.class.code,
    amount,
    method,
    paymentDetailUrl,
    receiptUrl: receiptRouteUrl,
    remarks: remarks || null,
  });

  revalidatePath(`/${STUDENT_PATH}dashboard`);
  revalidatePath(`/${STUDENT_PATH}payments/admissions/${admission.id}`);

  redirect(`/${STUDENT_PATH}payments/admissions/${admission.id}/complete`);
}
