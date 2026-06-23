"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminLoginSchema, type AdminLoginFormValues } from "./loginSchema";
import { adminLogin } from "./actions";

const inputClass = (hasError: boolean): string =>
  `w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none placeholder:text-slate-400 transition-colors focus:ring-2 ${
    hasError
      ? "border-red-400 bg-red-50 text-red-900 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-300 text-slate-900 focus:border-slate-950 focus:ring-slate-950/10"
  }`;

export function AdminLoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction, isPending] = useActionState(adminLogin, {} as Record<string, never>);
  const [, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      callbackUrl: callbackUrl ?? "",
    },
  });

  useEffect(() => {
    if (!state?.error) return;
    setError("root", { type: "server", message: state.error });
  }, [state, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransition(() => {
      const formData = new FormData();
      formData.set("email", values.email);
      formData.set("password", values.password);
      formData.set("callbackUrl", values.callbackUrl ?? "");
      formAction(formData);
    });
  });

  return (
    <form onSubmit={onSubmit}>
      {state?.error && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 fill-current" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-1-9a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0V9Zm1 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd"/>
          </svg>
          {state.error}
        </div>
      )}

      <input type="hidden" value={callbackUrl ?? ""} {...register("callbackUrl")} />

      {/* Email */}
      <div className="mb-4">
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="admin@example.com"
          className={inputClass(!!errors.email)}
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div className="mb-6">
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          className={inputClass(!!errors.password)}
          {...register("password")}
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] disabled:opacity-70"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
          <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z" clipRule="evenodd"/>
          <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-1.07a.75.75 0 1 0-1.004-1.118l-2.5 2.25a.75.75 0 0 0 0 1.118l2.5 2.25a.75.75 0 1 0 1.004-1.118L8.704 10.75H18.25A.75.75 0 0 0 19 10Z" clipRule="evenodd"/>
        </svg>
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
