"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ClassType } from "@/generated/prisma/enums";
import { ADMIN_PATH, CLASS_TYPE } from "@/lib/constants";
import { createClass as createClassService, updateClass as updateClassService } from "@/services/classes.service";
import { isUniqueViolation } from "@/lib/utils";
import type { ClassFormState } from "@/types/classes";

const CLASS_TYPES = [CLASS_TYPE.ONLINE, CLASS_TYPE.OFFLINE] as const;

function parseTimeOnly(hhmm: string): Date {
  const normalized = /^\d{2}:\d{2}$/.test(hhmm) ? `${hhmm}:00` : hhmm;
  return new Date(`1970-01-01T${normalized}`);
}

function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function parseFormData(formData: FormData) {
  const courseId = Number.parseInt(String(formData.get("courseId") ?? ""), 10);
  const type = String(formData.get("type") ?? "").trim();
  const batch = Number.parseInt(String(formData.get("batch") ?? ""), 10);
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const startDate = String(formData.get("startDate") ?? "").trim() || null;
  const endDate = String(formData.get("endDate") ?? "").trim() || null;
  const weekdays = formData
    .getAll("weekdays")
    .map((v) => Number.parseInt(String(v), 10))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 6);
  const timeStart = String(formData.get("timeStart") ?? "").trim() || null;
  const timeEnd = String(formData.get("timeEnd") ?? "").trim() || null;
  const priceStr = String(formData.get("price") ?? "").trim();
  const discountPriceStr = String(formData.get("discount_price") ?? "").trim();
  const liveLink = String(formData.get("live_link") ?? "").trim() || null;
  const active = formData.get("active") === "true";

  return {
    courseId,
    type,
    batch,
    code,
    name,
    description,
    startDate,
    endDate,
    weekdays,
    timeStart,
    timeEnd,
    priceStr,
    discountPriceStr,
    liveLink,
    active,
  };
}

function validate(
  data: ReturnType<typeof parseFormData>
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  if (!Number.isFinite(data.courseId)) {
    errors.courseId = ["Please select a course."];
  }
  if (!CLASS_TYPES.includes(data.type as (typeof CLASS_TYPES)[number])) {
    errors.type = ["Please select a class type."];
  }
  if (!Number.isFinite(data.batch) || data.batch < 1) {
    errors.batch = ["Batch must be a positive whole number."];
  }
  if (!data.code) {
    errors.code = ["Class code is required."];
  } else if (data.code.length > 25) {
    errors.code = ["Class code must be at most 25 characters."];
  }
  if (!data.name) {
    errors.name = ["Class name is required."];
  } else if (data.name.length > 255) {
    errors.name = ["Class name must be at most 255 characters."];
  }
  if (!data.priceStr) {
    errors.price = ["Price is required."];
  } else if (!/^\d+$/.test(data.priceStr)) {
    errors.price = ["Price must be a whole number (no decimals)."];
  }
  if (data.discountPriceStr) {
    if (!/^\d+$/.test(data.discountPriceStr)) {
      errors.discount_price = ["Discount price must be a whole number (no decimals)."];
    } else if (/^\d+$/.test(data.priceStr) && BigInt(data.discountPriceStr) >= BigInt(data.priceStr)) {
      errors.discount_price = ["Discount price must be less than the regular price."];
    }
  }
  if (data.startDate && data.endDate) {
    if (new Date(data.startDate) > new Date(data.endDate)) {
      errors.endDate = ["End date must be on or after the start date."];
    }
  }

  return errors;
}

function buildClassPayload(data: ReturnType<typeof parseFormData>) {
  return {
    courseId: data.courseId,
    type: data.type as ClassType,
    batch: data.batch,
    code: data.code,
    name: data.name,
    description: data.description,
    startDate: data.startDate ? parseDateOnly(data.startDate) : null,
    endDate: data.endDate ? parseDateOnly(data.endDate) : null,
    weekdays: data.weekdays,
    timeStart: data.timeStart ? parseTimeOnly(data.timeStart) : null,
    timeEnd: data.timeEnd ? parseTimeOnly(data.timeEnd) : null,
    price: BigInt(data.priceStr),
    discountPrice: data.discountPriceStr ? BigInt(data.discountPriceStr) : null,
    live_link: data.liveLink,
    active: data.active,
  };
}

export async function createClass(
  _: ClassFormState,
  formData: FormData
): Promise<ClassFormState> {
  const data = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    await createClassService(buildClassPayload(data));
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { errors: { code: ["This class code is already taken."] } };
    }
    return { message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/${ADMIN_PATH}classes`);
  redirect(`/${ADMIN_PATH}classes`);
}

export async function updateClass(
  _: ClassFormState,
  formData: FormData
): Promise<ClassFormState> {
  const classId = Number.parseInt(String(formData.get("classId") ?? ""), 10);

  if (!Number.isFinite(classId)) {
    notFound();
  }

  const data = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    await updateClassService(classId, buildClassPayload(data));
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { errors: { code: ["This class code is already taken."] } };
    }
    return { message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/${ADMIN_PATH}classes`);
  revalidatePath(`/${ADMIN_PATH}classes/setup/${classId}`);
  redirect(`/${ADMIN_PATH}classes`);
}
