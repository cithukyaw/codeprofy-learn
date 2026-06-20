"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import type { StudentFormState } from "@/types/students";
import {STUDENT_PATH} from "@/lib/constants";
import { isExistingStudent, updateStudent } from "@/services/students.service";

function parseFormData(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  return { name, phone };
}

function validate(data: ReturnType<typeof parseFormData>): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  if (!data.name) {
    errors.name = ["Name is required."];
  } else if (data.name.length > 100) {
    errors.name = ["Name must be at most 100 characters."];
  }

  if (!data.phone) {
    errors.phone = ["Phone is required."];
  } else if (data.phone.length > 100) {
    errors.phone = ["Phone must be at most 100 characters."];
  }

  return errors;
}

export async function updateStudentSettings(
  _: StudentFormState,
  formData: FormData
): Promise<StudentFormState> {
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect("/login?callbackUrl=/settings");
  }

  const data = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors, values: { name: data.name, phone: data.phone } };
  }

  const exists = await isExistingStudent(session.user.studentId);

  if (!exists) {
    notFound();
  }

  await updateStudent(session.user.studentId, { name: data.name, phone: data.phone });

  revalidatePath(`/${STUDENT_PATH}settings`);
  revalidatePath(`/${STUDENT_PATH}dashboard`);

  return { message: "Your profile has been updated." };
}
