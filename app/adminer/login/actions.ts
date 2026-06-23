"use server";

import { AuthError } from "next-auth";
import { adminSignIn } from "@/lib/admin-auth";
import { ADMIN_PATH } from "@/lib/constants";

export async function adminLogin(
  _prev: unknown,
  formData: FormData
): Promise<{ error?: string } | null> {
  const email      = String(formData.get("email") ?? "").trim();
  const password   = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("callbackUrl") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const safeRedirect =
    redirectTo.startsWith(`/${ADMIN_PATH}`) ? redirectTo : `/${ADMIN_PATH}admissions`;

  try {
    await adminSignIn("credentials", { email, password, redirectTo: safeRedirect });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: err.message ?? "An error occurred." };
    }
    throw err;
  }

  return null;
}
