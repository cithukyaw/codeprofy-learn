import Image from "next/image";
import { signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Sign In - ${APP_NAME}`,
  description: `Sign in to ${APP_NAME} to access courses and learning materials.`,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  const { callbackUrl } = await searchParams;
  const redirectTarget =
    callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/";

  if (session) {
    redirect(redirectTarget);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Animated background blobs */}
      <div className="pointer-events-none absolute -left-[80px] -top-[120px] h-[260px] w-[260px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-teal-500 opacity-35 blur-[80px] [animation-delay:0s] sm:h-[420px] sm:w-[420px]" />
      <div className="pointer-events-none absolute -right-[60px] -bottom-[100px] h-[200px] w-[200px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-indigo-500 opacity-35 blur-[80px] [animation-delay:2.5s] sm:h-[340px] sm:w-[340px]" />
      <div className="pointer-events-none absolute left-[60%] top-1/2 h-[260px] w-[260px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-amber-500 opacity-20 blur-[80px] [animation-delay:5s]" />

      <div className="relative z-10 m-4 w-full max-w-[420px] animate-[cardEnter_0.6s_cubic-bezier(0.16,1,0.3,1)_both] rounded-2xl border border-white/10 bg-slate-800/65 px-6 py-8 shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:rounded-[1.25rem] sm:px-8 sm:py-10">
        {/* Logo */}
        <div className="mb-7 flex justify-center">
          <Image
            src="/logo.png"
            alt={APP_NAME}
            width={500}
            height={99}
            priority
            className="h-auto w-full max-w-[250px] rounded-lg"
          />
        </div>

        {/* Welcome text */}
        <h1 className="m-0 mb-1.5 text-center text-[1.375rem] font-bold tracking-tight text-slate-100 sm:text-[1.625rem]">Welcome back</h1>
        <p className="m-0 mb-7 text-center text-[0.9rem] leading-relaxed text-slate-400">
          Sign in to continue your learning journey
        </p>

        {/* Divider */}
        <div className="mb-6 flex items-center gap-3 before:flex-1 before:h-px before:bg-slate-400/20 before:content-[''] after:flex-1 after:h-px after:bg-slate-400/20 after:content-['']">
          <span className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">continue with</span>
        </div>

        {/* Google sign-in */}
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: redirectTarget });
          }}
        >
          <button type="submit" className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-none bg-slate-50 px-5 py-[0.8rem] text-[0.95rem] font-semibold text-slate-800 shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-px hover:bg-white hover:shadow-[0_4px_14px_rgba(0,0,0,0.15)] active:translate-y-0 active:shadow-[0_1px_3px_rgba(0,0,0,0.12)]" id="google-signin-btn">
            <svg className="shrink-0" viewBox="0 0 24 24" width="22" height="22">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>
        </form>

        {/* Footer note */}
        <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
          By signing in, you agree to our{" "}
          <a href="#" className="text-slate-400 underline underline-offset-2 transition-colors duration-150 hover:text-teal-500">Terms</a> and{" "}
          <a href="#" className="text-slate-400 underline underline-offset-2 transition-colors duration-150 hover:text-teal-500">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}
