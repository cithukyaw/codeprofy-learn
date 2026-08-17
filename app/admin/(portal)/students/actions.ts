"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_PATH } from "@/lib/constants";
import { updateStudent as updateStudentService } from "@/services/students.service";
import { isUniqueViolation } from "@/lib/utils";
import type { StudentFormState } from "@/types/students";

function parseFormData(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const active = formData.get("active") === "true";

  return {
    code,
    name,
    phone,
    active,
  };
}

function validate(data: ReturnType<typeof parseFormData>): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  if (!data.code) {
    errors.code = ["Student code is required."];
  } else if (data.code.length !== 6) {
    errors.code = ["Student code must be exactly 6 characters."];
  } else if (!/^[A-Z0-9]+$/.test(data.code)) {
    errors.code = ["Student code can contain only letters and numbers."];
  }

  if (!data.name) {
    errors.name = ["Student name is required."];
  } else if (data.name.length > 100) {
    errors.name = ["Student name must be at most 100 characters."];
  }

  if (data.phone && data.phone.length > 100) {
    errors.phone = ["Phone must be at most 100 characters."];
  }

  return errors;
}

function buildStudentPayload(data: ReturnType<typeof parseFormData>) {
  return {
    code: data.code,
    name: data.name,
    phone: data.phone,
    active: data.active,
  };
}

export async function updateStudent(
  _: StudentFormState,
  formData: FormData
): Promise<StudentFormState> {
  const studentId = Number.parseInt(String(formData.get("studentId") ?? ""), 10);

  if (!Number.isFinite(studentId)) {
    notFound();
  }

  const data = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    await updateStudentService(studentId, buildStudentPayload(data));
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { errors: { code: ["This student code is already taken."] } };
    }
    return { message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/${ADMIN_PATH}students`);
  revalidatePath(`/${ADMIN_PATH}students/setup/${studentId}`);
  redirect(`/${ADMIN_PATH}students`);
}
