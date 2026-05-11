"use server";

import {redirect} from "next/navigation";
import {auth} from "@/lib/auth";
import prisma from "@/lib/prisma";
import {generateCode, isUniqueViolation} from "@/lib/utils";
import type { AdmissionFormState } from "@/types/admissions";

export async function submitAdmission(
  _prev: AdmissionFormState | null,
  formData: FormData,
): Promise<AdmissionFormState | null>
{
  const session = await auth();
  if (!session?.user?.studentId) {
    return {
      error:
        "Your account is not linked to a student profile. Try signing out and signing in again.",
    };
  }

  const classIdRaw = formData.get("classId");
  const classId =
    typeof classIdRaw === "string" ? Number.parseInt(classIdRaw, 10) : NaN;
  if (!Number.isFinite(classId)) {
    return { error: "Invalid class." };
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!fullName || !phone) {
    return { error: "Full name and phone number are required." };
  }

  const classRecord = await prisma.class.findFirst({
    where: {
      id: classId,
      active: true,
      deletedAt: null,
    },
  });
  if (!classRecord) {
    return { error: "This class is not available for registration." };
  }

  try {
    await prisma.$transaction([
      // update students
      prisma.student.update({
        where: { id: session.user.studentId },
        data: { name: fullName, phone },
      }),
      // create admissions
      prisma.admission.create({
        data: {
          studentId: session.user.studentId,
          classId,
          code: generateCode(),
          paymentRequest: true,
        },
      }),
    ]);
  } catch (e) {
    if (isUniqueViolation(e)) {
      redirect(`/admissions/classes/${classId}/complete`);
    }
    throw e;
  }

  redirect(`/admissions/classes/${classId}/complete`);
}
