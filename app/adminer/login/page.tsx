import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import type { Metadata } from "next";
import { adminAuth, adminSignIn } from "@/lib/admin-auth";
import {ADMIN_PATH, APP_NAME} from "@/lib/constants";
import Image from "next/image";

export const metadata: Metadata = {
  title: `Admin Login - ${APP_NAME}`,
  description: `Sign in to the ${APP_NAME} admin panel.`,
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const session = await adminAuth();
  if (session) redirect(`/${ADMIN_PATH}admissions`);

  const { error, callbackUrl } = await searchParams;

  // The error param carries the exact message from the AuthError that was thrown.
  const errorMessage = error ? decodeURIComponent(error) : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">

        {/* Brand mark */}
        <div className="mb-8 flex flex-col items-center gap-3">
          {/* Logo */}
          <div className="flex justify-center">
            <Image
              src="/logo_white.png"
              alt={APP_NAME}
              width={500}
              height={99}
              priority
              className="h-auto w-full max-w-[250px] rounded-lg"
            />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-950">Admin Portal</h1>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="mb-1 text-lg font-semibold text-slate-900">Sign in</h2>
          <p className="mb-6 text-sm text-slate-500">Enter your admin credentials to continue.</p>

          {/* Error alert */}
          {errorMessage && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-1-9a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0V9Zm1 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd"/>
              </svg>
              {errorMessage}
            </div>
          )}

          <form
            action={async (formData: FormData) => {
              "use server";
              const email       = formData.get("email")       as string;
              const password    = formData.get("password")    as string;
              const redirectTo  = formData.get("callbackUrl") as string;

              const safeRedirect =
                redirectTo?.startsWith(`/${ADMIN_PATH}`) ? redirectTo : `/${ADMIN_PATH}admissions`;

              try {
                await adminSignIn("credentials", { email, password, redirectTo: safeRedirect });
              } catch (err) {
                if (err instanceof AuthError) {
                  // Pass the error's own message so the page can display it verbatim.
                  const params = new URLSearchParams({
                    error: err.message ?? "An error occurred.",
                  });
                  if (safeRedirect !== `/${ADMIN_PATH}admissions`) {
                    params.set("callbackUrl", safeRedirect);
                  }
                  redirect(`/${ADMIN_PATH}login?${params.toString()}`);
                }
                throw err; // re-throw NEXT_REDIRECT and other non-auth errors
              }
            }}
          >
            {/* Hidden redirect target */}
            <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />

            {/* Email */}
            <div className="mb-4">
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                autoFocus
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10 transition-colors"
              />
            </div>

            {/* Password */}
            <div className="mb-6">
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10 transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98]"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z" clipRule="evenodd"/>
                <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-1.07a.75.75 0 1 0-1.004-1.118l-2.5 2.25a.75.75 0 0 0 0 1.118l2.5 2.25a.75.75 0 1 0 1.004-1.118L8.704 10.75H18.25A.75.75 0 0 0 19 10Z" clipRule="evenodd"/>
              </svg>
              Sign in
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          {APP_NAME} &mdash; Admin access only
        </p>
      </div>
    </div>
  );
}
