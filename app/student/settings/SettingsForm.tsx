"use client";

import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { StudentSettingsFormProps } from "@/types/students";
import { settingsSchema, type SettingsFormValues } from "./settingsSchema";

function buildFormData(values: SettingsFormValues): FormData {
  const formData = new FormData();
  formData.set("name", values.name);
  formData.set("phone", values.phone);
  return formData;
}

function inputClass(hasError: boolean): string {
  return `mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-white/10 focus:border-amber-300"
  }`;
}

export default function SettingsForm({ action, code, email, name, phone }: StudentSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: name ?? "",
      phone: phone ?? "",
    },
  });

  useEffect(() => {
    if (!state.errors) return;

    for (const [field, messages] of Object.entries(state.errors)) {
      if (messages[0]) {
        setError(field as keyof SettingsFormValues, {
          type: "server",
          message: messages[0],
        });
      }
    }
  }, [state.errors, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransition(() => {
      formAction(buildFormData(values));
    });
  });

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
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
          type="text"
          maxLength={100}
          placeholder="Your name"
          className={inputClass(!!errors.name)}
          {...register("name")}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="phone" className="text-sm font-semibold text-slate-200">
          Phone
        </label>
        <input
          id="phone"
          type="text"
          maxLength={100}
          placeholder="Your phone number"
          className={inputClass(!!errors.phone)}
          {...register("phone")}
        />
        {errors.phone && (
          <p className="mt-1 text-sm text-red-400">{errors.phone.message}</p>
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
