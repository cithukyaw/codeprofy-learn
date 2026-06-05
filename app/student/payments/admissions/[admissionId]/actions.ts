"use server";

import {notFound, redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import prisma from "@/lib/prisma";
import {auth} from "@/lib/auth";
import {BLOB_ACCESS, BLOB_PAYMENT_ROOT, PAYMENT_METHODS, PAYMENT_STATUS, STUDENT_PATH} from "@/lib/constants";
import type {StudentFormState} from "@/types/students";
import {put} from "@vercel/blob";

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

  const admission = await prisma.admission.findFirst({
    where: {
      id: admissionId,
      studentId: session.user.studentId,
      deletedAt: null,
      paymentRequest: true,
    },
    select: {
      id: true,
      class: {
        select: {
          price: true,
        },
      },
    },
  });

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

  await prisma.payment.create({
    data: {
      admissionId: admission.id,
      amount: admission.class.price,
      method,
      receipt: receiptUrl,
      status: PAYMENT_STATUS.PENDING,
      remarks: remarks || null,
    }
  });

  await prisma.admission.update({
    where: { id: admission.id },
    data: {
      paymentRequest: false
    }
  })

  revalidatePath(`/${STUDENT_PATH}dashboard`);
  revalidatePath(`/${STUDENT_PATH}payments/admissions/${admission.id}`);

  redirect(`/${STUDENT_PATH}payments/admissions/${admission.id}/complete`);
}
