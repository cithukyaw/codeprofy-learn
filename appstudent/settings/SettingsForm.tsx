"use client";

import { startTransition, useActionState, useState } from "react";
import type { StudentSettingsFormProps } from "@/types/students";

export default function SettingsForm({ action, code, email, name, phone }: StudentSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [nameValue, setNameValue] = useState(state.values?.name ?? name ?? "");
  const [phoneValue, setPhoneValue] = useState(state.values?.phone ?? phone ?? "");

  const inputClass = (hasError: boolean) =>
    `mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors ${
      hasError
        ? "border-red-400 bg-red-50 focus:border-red-500"
        : "border-white/10 focus:border-amber-300"
    }`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        startTransition(() => {
          formAction(formData);
        });
      }}
      className="mt-6 space-y-5"
    >
      {state.message && (
        <p className="rounded-lg border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm font-semibold text-teal-200">
          {state.message}
        </p>
      )}

      <div>
        <div className="text-sm font-semibold text-slate-200">Student ID</div>
        <div className="mt-1 font-mono text-sm font-semibold text-amber-300">{code}</div>
        <p className="mt-1 text-xs text-slate-500">Your unique student code. This cannot be changed here.</p>
      </div>

      <div>
        <div className="text-sm font-semibold text-slate-200">Email</div>
        <div className="mt-1 text-sm text-slate-300">{email ?? "—"}</div>
        <p className="mt-1 text-xs text-slate-500">Email is linked to your account and cannot be changed here.</p>
      </div>

      <div>
        <label htmlFor="name" className="text-sm font-semibold text-slate-200">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          maxLength={100}
          placeholder="Your name"
          className={inputClass(!!state?.errors?.name)}
        />
        {state?.errors?.name && (
          <p className="mt-1 text-sm text-red-400">{state.errors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="phone" className="text-sm font-semibold text-slate-200">
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          type="text"
          value={phoneValue}
          onChange={(e) => setPhoneValue(e.target.value)}
          maxLength={100}
          placeholder="Your phone number"
          className={inputClass(!!state?.errors?.phone)}
        />
        {state?.errors?.phone && (
          <p className="mt-1 text-sm text-red-400">{state.errors.phone[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300 disabled:opacity-70"
      >
        {pending ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
