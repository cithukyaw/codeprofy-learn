"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import prisma from "@/lib/prisma";
import type {PaymentStatus} from "@/generated/prisma/enums";
import {ADMIN_PATH, PAYMENT_STATUS} from "@/lib/constants";

const statuses: PaymentStatus[] = [
  PAYMENT_STATUS.PENDING,
  PAYMENT_STATUS.COMPLETED,
  PAYMENT_STATUS.REFUNDED,
  PAYMENT_STATUS.CANCELLED
] as const;

export async function updatePayment(formData: FormData) {
  const paymentId = Number.parseInt(String(formData.get("paymentId") ?? ""), 10);
  const status = String(formData.get("status") ?? "");
  const adminNotes = String(formData.get("admin_notes") ?? "").trim();

  if (!Number.isFinite(paymentId) || !statuses.includes(status as PaymentStatus)) {
    notFound();
  }

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    include: {
      admission: {
        include: {
          student: true,
        },
      },
    },
  });

  if (!payment) {
    notFound();
  }

  await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: status as PaymentStatus,
      adminNotes: adminNotes || null,
    },
  });

  // Update student record if payment status is completed
  if (status === PAYMENT_STATUS.COMPLETED && payment.admission) {
    await prisma.student.update({
      where: { id: payment.admission.studentId },
      data: { active: true },
    });
  }

  revalidatePath(`/${ADMIN_PATH}payments`);
  revalidatePath(`/${ADMIN_PATH}payments/setup/${paymentId}`);

  redirect(`/${ADMIN_PATH}payments?status=${status}`);
}
