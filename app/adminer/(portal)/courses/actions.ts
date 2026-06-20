"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_PATH } from "@/lib/constants";
import { createCourse as createCourseService, updateCourse as updateCourseService } from "@/services/courses.service";
import { extractRepoName } from "@/lib/utils";
import { syncAllCourseContents } from "@/lib/course-sync";
import type { CourseFormState, CourseSyncState } from "@/types/courses";

function parseFormData(formData: FormData) {
  const title       = String(formData.get("title")  ?? "").trim();
  const slug        = String(formData.get("slug") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const outline     = String(formData.get("outline") ?? "").trim() || null;
  const duration    = String(formData.get("duration") ?? "").trim() || null;
  const priceStr    = String(formData.get("price") ?? "").trim();
  const repoRaw     = String(formData.get("repo") ?? "").trim();
  const repo        = repoRaw ? extractRepoName(repoRaw) : null;
  const active      = formData.get("active") === "true";

  return { title, slug, description, outline, duration, priceStr, repo, active };
}

function validate(
  data: ReturnType<typeof parseFormData>
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  if (!data.title) {
    errors.title = ["Course title is required."];
  } else if (data.title.length > 255) {
    errors.title = ["Course title must be at most 255 characters."];
  }

  if (data.slug) {
    if (data.slug.length > 255) {
      errors.slug = ["Slug must be at most 255 characters."];
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      errors.slug = [
        "Slug may only contain lowercase letters, numbers, and hyphens, and must not start or end with a hyphen.",
      ];
    }
  }

  if (data.duration && data.duration.length > 100) {
    errors.duration = ["Duration must be at most 100 characters."];
  }

  if (data.priceStr && !/^\d+$/.test(data.priceStr)) {
    errors.price = ["Price must be a whole number (no decimals)."];
  }

  if (data.repo && data.repo.length > 255) {
    errors.repo = ["Repository URL must be at most 255 characters."];
  }

  return errors;
}

function buildCoursePayload(data: ReturnType<typeof parseFormData>) {
  return {
    title:       data.title,
    slug:        data.slug,
    description: data.description,
    outline:     data.outline,
    duration:    data.duration,
    price:       data.priceStr ? BigInt(data.priceStr) : null,
    repo:        data.repo,
    active:      data.active,
  };
}

export async function createCourse(
  _: CourseFormState,
  formData: FormData
): Promise<CourseFormState> {
  const data   = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    await createCourseService(buildCoursePayload(data));
  } catch {
    return { message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/${ADMIN_PATH}courses`);
  redirect(`/${ADMIN_PATH}courses`);
}

export async function updateCourse(
  _: CourseFormState,
  formData: FormData
): Promise<CourseFormState> {
  const courseId = Number.parseInt(
    String(formData.get("courseId") ?? ""),
    10
  );

  if (!Number.isFinite(courseId)) {
    notFound();
  }

  const data   = parseFormData(formData);
  const errors = validate(data);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    await updateCourseService(courseId, buildCoursePayload(data));
  } catch {
    return { message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/${ADMIN_PATH}courses`);
  revalidatePath(`/${ADMIN_PATH}courses/setup/${courseId}`);

  redirect(`/${ADMIN_PATH}courses`);
}

export async function syncCourseContents(
  _: CourseSyncState | null
): Promise<CourseSyncState> {
  try {
    const { synced } = await syncAllCourseContents();
    revalidatePath("/viewer/courses", "layout");
    return {
      message: `Successfully synced ${synced} course${synced === 1 ? "" : "s"}.`,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to sync course contents.",
    };
  }
}
