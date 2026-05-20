import {CLASS_TYPE} from "@/lib/constants";
import type {ClassTypeKey, NextBatchByCourseAndType} from "@/types/classes";

export function courseTypeBatchKey(courseId: number, type: string): string {
  return `${courseId}:${type}`;
}

export function resolveNextBatch(
  map: NextBatchByCourseAndType | undefined,
  courseId: number,
  type: ClassTypeKey
): number {
  const key = courseTypeBatchKey(courseId, type);
  return map?.[key] ?? 1;
}

export function courseTitleToPrefix(title: string): string {
  return title
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word[0] ?? "").toUpperCase())
    .join("");
}

export function classTypeToCodeSuffix(type: ClassTypeKey): string {
  return type === CLASS_TYPE.ONLINE ? "ON" : "IN";
}

export function classTypeToNameLabel(type: ClassTypeKey): string {
  return type === CLASS_TYPE.ONLINE ? "(Online)" : "(In-person)";
}

export function generateClassCode(
  courseTitle: string,
  type: ClassTypeKey,
  batch: number
): string {
  return `${courseTitleToPrefix(courseTitle)}-${classTypeToCodeSuffix(type)}-${batch}`;
}

export function generateClassName(
  courseTitle: string,
  type: ClassTypeKey,
  batch: number
): string {
  return `${courseTitle} ${classTypeToNameLabel(type)}: Batch ${batch}`;
}
