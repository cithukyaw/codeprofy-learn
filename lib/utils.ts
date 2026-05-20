import {CLASS_TYPE} from "@/lib/constants";

export const generateCode = (len: number = 6): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < len; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const isUniqueViolation = (e: unknown): boolean => {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code: string }).code === "P2002"
  );
};

export const getClassType = (type: string) => {
  return type === CLASS_TYPE.ONLINE ? "Online Class" : "In-person Class"
}

export const slugify = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Returns just the repository name from a full URL or a bare name/path.
 * Mirrors the client-side helper in CourseSetupForm so the saved value is
 * always consistent regardless of what the browser submits.
 */
export const extractRepoName = (input: string): string => {
  if (!input) return "";
  try {
    const { pathname } = new URL(input);
    const last = pathname.split("/").filter(Boolean).at(-1);
    return last ?? input;
  } catch {
    const parts = input.split("/").filter(Boolean);
    return parts.at(-1) ?? input;
  }
}
