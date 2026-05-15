"use client";

import { useActionState } from "react";
import { syncCourseContents } from "@/app/adminer/(portal)/courses/actions";

export default function SyncCourseContentsButton() {
  const [state, formAction, pending] = useActionState(syncCourseContents, null);

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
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
          {pending ? "Syncing…" : "Sync Course Contents"}
        </button>
      </form>
      {state?.message && (
        <p className="max-w-xs text-right text-xs font-medium text-emerald-700">
          {state.message}
        </p>
      )}
      {state?.error && (
        <p className="max-w-xs text-right text-xs font-medium text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
