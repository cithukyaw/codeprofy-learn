"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import type {PaymentStatus} from "@/generated/prisma/enums";
import {ADMIN_PATH, PAYMENT_STATUS} from "@/lib/constants";
import { getPaymentWithAdmission, updatePayment as updatePaymentService } from "@/services/payments.service";
import { activateStudent } from "@/services/students.service";

const statuses: PaymentStatus[] = [
  PAYMENT_STATUS.PENDING,
  PAYMENT_STATUS.COMPLETED,
  PAYMENT_STATUS.REFUNDED,
  PAYMENT_STATUS.CANCELLED
] as const;

export async function updatePayment(
  _prev: unknown,
  formData: FormData
): Promise<{ error?: string } | null> {
  const paymentId = Number.parseInt(String(formData.get("paymentId") ?? ""), 10);
  const status = String(formData.get("status") ?? "");
  const adminNotes = String(formData.get("admin_notes") ?? "").trim();

  if (!Number.isFinite(paymentId) || !statuses.includes(status as PaymentStatus)) {
    return { error: "Invalid payment or status." };
  }

  const payment = await getPaymentWithAdmission(paymentId);

  if (!payment) {
    return { error: "Payment not found." };
  }

  await updatePaymentService(paymentId, status as PaymentStatus, adminNotes);

  // Update student record if payment status is completed
  if (status === PAYMENT_STATUS.COMPLETED && payment.admission) {
    await activateStudent(payment.admission.studentId);
  }

  revalidatePath(`/${ADMIN_PATH}payments`);
  revalidatePath(`/${ADMIN_PATH}payments/setup/${paymentId}`);

  redirect(`/${ADMIN_PATH}payments?status=${status}`);
}
