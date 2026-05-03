"use client";

import {useActionState} from "react";
import {submitAdmission} from "./actions";

type AdmissionFormProps = {
  classId: number;
  defaultEmail?: string | null;
  defaultFullName?: string | null;
};

export default function AdmissionForm({
  classId,
  defaultEmail,
  defaultFullName,
}: AdmissionFormProps) {
  const [state, formAction, pending] = useActionState(submitAdmission, null);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="classId" value={classId} />

      {state?.error && (
        <p
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          role="alert"
        >
          {state.error}
        </p>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500"
        >
          Email
        </label>
        <p>{defaultEmail}</p>
      </div>

      <div>
        <label
          htmlFor="fullName"
          className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500"
        >
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          defaultValue={defaultFullName ?? ""}
          className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none transition-colors focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/30"
          placeholder="Your full name"
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500"
        >
          Phone number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          className="w-full rounded-lg border border-white/10 bg-slate-900/60 px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none transition-colors focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/30"
          placeholder="e.g. +95 9 xxx xxx xxx"
          autoFocus
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit registration"}
      </button>
    </form>
  );
}
