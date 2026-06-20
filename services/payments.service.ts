import prisma from "@/lib/prisma";
import {PAYMENT_STATUS} from "@/lib/constants";
import type {PaymentStatus} from "@/generated/prisma/enums";
import {CreatePaymentData} from "@/types/payments";

export async function getPayments(status: PaymentStatus) {
  return prisma.payment.findMany({
    where: {
      deletedAt: null,
      ...(status === PAYMENT_STATUS.ALL.toString() ? {} : { status }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, status: true, amount: true, method: true, receipt: true,
      remarks: true, createdAt: true,
      admission: {
        select: {
          id: true, code: true,
          student: { select: { code: true, name: true, email: true, phone: true } },
          class: {
            select: {
              id: true, code: true, name: true,
              course: { select: { title: true } },
            },
          },
        },
      },
    },
  });
}

export async function getPaymentMeta(paymentId: number) {
  return prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    select: {
      admission: {
        select: {
          student: { select: { name: true } },
          class: { select: { course: { select: { title: true } } } },
        },
      },
    },
  });
}

export async function getPaymentById(paymentId: number) {
  return prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    include: {
      admission: {
        include: {
          student: true,
          class: { include: { course: true } },
        },
      },
    },
  });
}

export async function getPaymentReceipt(paymentId: number) {
  return prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    select: { receipt: true },
  });
}

export async function getPaymentWithAdmission(paymentId: number) {
  return prisma.payment.findFirst({
    where: { id: paymentId, deletedAt: null },
    include: {
      admission: { include: { student: true } },
    },
  });
}

export async function updatePayment(paymentId: number, status: PaymentStatus, adminNotes: string | null) {
  return prisma.payment.update({
    where: { id: paymentId },
    data: { status, adminNotes: adminNotes || null },
  });
}

export async function createPayment(data: CreatePaymentData) {
  return prisma.payment.create({ data });
}
