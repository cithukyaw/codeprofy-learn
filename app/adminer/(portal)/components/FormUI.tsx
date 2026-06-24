"use client";

import { useEffect } from "react";
import { useFormStatus } from "react-dom";
import type { SubmitButtonProps } from "@/types/admin";
import {FieldErrorProps, FormErrorBannerProps} from "@/types/common";
import {useTopLoader} from "nextjs-toploader";

/* ── Submit button ────────────────────────────────────────────────────────── */

export function SubmitButton({ noun, isEdit, pending: pendingProp }: SubmitButtonProps) {
  const { pending: formPending } = useFormStatus();
  const pending = pendingProp ?? formPending;
  const loader = useTopLoader();

  useEffect(() => {
    if (pending) {
      loader.start();
    } else {
      loader.done();
    }
  }, [pending, loader]);

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      {pending ? "Saving…" : isEdit ? `Update ${noun}` : `Create ${noun}`}
    </button>
  );
}

/* ── Field-level error message ───────────────────────────────────────────── */

export function FieldError({ errors, field }: FieldErrorProps) {
  const messages = errors?.[field];
  if (!messages?.length) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      {messages[0]}
    </p>
  );
}

/* ── Tailwind class helper for text inputs ───────────────────────────────── */

export function inputClass(hasError: boolean): string {
  return `mt-2 w-full rounded-lg border px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-slate-300 bg-white hover:border-slate-400"
  }`;
}

/* ── Top-of-form error banner ────────────────────────────────────────────── */

export function FormErrorBanner({ message }: FormErrorBannerProps) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
      <svg
        className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
          clipRule="evenodd"
        />
      </svg>
      <p className="text-sm font-medium text-red-700">{message}</p>
    </div>
  );
}
