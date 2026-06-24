import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { adminAuth } from "@/lib/admin-auth";
import {ADMIN_PATH, APP_NAME} from "@/lib/constants";
import Image from "next/image";
import {AdminLoginForm} from "@/app/adminer/login/AdminLoginForm";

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

  const { callbackUrl } = await searchParams;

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

          <AdminLoginForm callbackUrl={callbackUrl} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          {APP_NAME} &mdash; Admin access only
        </p>
      </div>
    </div>
  );
}
