"use server";

import {redirect} from "next/navigation";
import {auth} from "@/lib/auth";
import prisma from "@/lib/prisma";
import {generateCode, isUniqueViolation} from "@/lib/utils";
import type { AdmissionFormState } from "@/types/admissions";
import { getActiveClassWithActiveCourse } from "@/services/classes.service";
import { sendAdmissionSubmittedNotification } from "@/lib/slack-notifications";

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

  const classRecord = await getActiveClassWithActiveCourse(classId);
  if (!classRecord) {
    return { error: "This class is not available for registration." };
  }

  let admissionCode = "";

  try {
    const admission = await prisma.$transaction(async (tx) => {
      const studentId = session.user.studentId!;
      await tx.student.update({
        where: { id: studentId },
        data: { name: fullName, phone },
      });
      return tx.admission.create({
        data: {
          studentId,
          classId,
          code: generateCode(),
          paymentRequest: true,
        },
      });
    });

    admissionCode = admission.code;
  } catch (e) {
    if (isUniqueViolation(e)) {
      redirect(`/admissions/classes/${classId}/complete`);
    }
    throw e;
  }

  await sendAdmissionSubmittedNotification({
    admissionCode,
    studentName: fullName,
    studentEmail: session.user.email,
    studentPhone: phone,
    courseTitle: classRecord.course.title,
    className: classRecord.name,
    classCode: classRecord.code,
    classType: classRecord.type,
    startDate: classRecord.startDate,
    timeStart: classRecord.timeStart,
    timeEnd: classRecord.timeEnd,
  });

  redirect(`/admissions/classes/${classId}/complete`);
}
