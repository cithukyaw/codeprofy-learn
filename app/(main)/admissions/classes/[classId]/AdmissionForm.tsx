"use client";

import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submitAdmission } from "./actions";
import type { AdmissionFormProps } from "@/types/admissions";
import { admissionSchema, type AdmissionFormValues } from "./admissionSchema";

function buildFormData(values: AdmissionFormValues): FormData {
  const formData = new FormData();

  formData.set("classId", values.classId.toString());
  formData.set("fullName", values.fullName);
  formData.set("phone", values.phone);

  return formData;
}

const inputClass = (hasError: boolean): string =>
  `w-full rounded-lg border bg-slate-900/60 px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none transition-colors focus:ring-1 ${
    hasError
      ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/30"
      : "border-white/10 focus:border-teal-500/50 focus:ring-teal-500/30"
  }`;

export default function AdmissionForm({
  classId,
  defaultEmail,
  defaultFullName,
}: AdmissionFormProps) {
  const [state, formAction, pending] = useActionState(submitAdmission, null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdmissionFormValues>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      classId,
      fullName: defaultFullName ?? "",
      phone: "",
    },
  });

  useEffect(() => {
    if (state?.error) {
      setError("root", { type: "server", message: state.error });
    }
  }, [state, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransition(() => {
      formAction(buildFormData(values));
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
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
        <p className="text-sm text-slate-300">{defaultEmail}</p>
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
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          className={inputClass(!!errors.fullName)}
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="mt-1 text-sm text-red-400">{errors.fullName.message}</p>
        )}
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
          type="tel"
          autoComplete="tel"
          placeholder="e.g. +95 9 xxx xxx xxx"
          autoFocus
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
        className="w-full rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit registration"}
      </button>
    </form>
  );
}
