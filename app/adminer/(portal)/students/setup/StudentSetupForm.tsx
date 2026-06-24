"use client";

import { useActionState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ADMIN_PATH } from "@/lib/constants";
import type { StudentSetupFormProps } from "@/types/students";
import { SubmitButton, FieldError, inputClass, FormErrorBanner } from "@/app/adminer/(portal)/components/FormUI";
import { studentSetupSchema, type StudentSetupFormValues } from "./studentSetupSchema";

function buildFormData(values: StudentSetupFormValues): FormData {
  const formData = new FormData();

  formData.set("studentId", values.studentId.toString());
  formData.set("code", values.code);
  formData.set("name", values.name);
  formData.set("phone", values.phone ?? "");
  formData.set("active", values.active.toString());

  return formData;
}

function toFieldErrors(
  errors: Partial<Record<keyof StudentSetupFormValues, { message?: string }>>
): Record<string, string[]> | undefined {
  const result: Record<string, string[]> = {};

  for (const [field, error] of Object.entries(errors)) {
    if (error?.message) {
      result[field] = [error.message];
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

export default function StudentSetupForm({ studentData, action }: StudentSetupFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<StudentSetupFormValues>({
    resolver: zodResolver(studentSetupSchema),
    defaultValues: {
      studentId: studentData.id,
      code: studentData.code,
      name: studentData.name ?? "",
      phone: studentData.phone ?? "",
      active: studentData.active,
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const active = watch("active");
  const fieldErrors = toFieldErrors(errors);

  useEffect(() => {
    if (!state.errors) return;

    for (const [field, messages] of Object.entries(state.errors)) {
      if (messages[0]) {
        setError(field as keyof StudentSetupFormValues, {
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
    <form onSubmit={onSubmit} className="space-y-6">
      <FormErrorBanner message={state.message} />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-slate-950">Basic Information</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="email" className="text-sm font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={studentData.email ?? ""}
                readOnly
                aria-readonly="true"
                placeholder="No email recorded"
                className={`${inputClass(false)} cursor-not-allowed bg-slate-50 text-slate-500`}
              />
              <p className="mt-1 text-xs text-slate-400">Email is linked to the student account and cannot be changed here.</p>
            </div>

            <div>
              <label htmlFor="code" className="text-sm font-semibold text-slate-700">
                Student Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="code"
                maxLength={6}
                placeholder="e.g. ABC123"
                className={inputClass(!!errors.code)}
                {...register("code", {
                  onChange: (e) => {
                    setValue("code", e.target.value.toUpperCase());
                  },
                })}
              />
              <p className="mt-1 text-xs text-slate-400">Exactly 6 letters or numbers. Must be unique.</p>
              <FieldError errors={fieldErrors} field="code" />
            </div>

            <div>
              <label htmlFor="name" className="text-sm font-semibold text-slate-700">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                maxLength={100}
                placeholder="Student name"
                className={inputClass(!!errors.name)}
                {...register("name")}
              />
              <FieldError errors={fieldErrors} field="name" />
            </div>

            <div>
              <label htmlFor="phone" className="text-sm font-semibold text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                maxLength={100}
                placeholder="Phone number"
                className={inputClass(!!errors.phone)}
                {...register("phone")}
              />
              <FieldError errors={fieldErrors} field="phone" />
            </div>
          </div>
        </section>

        <section className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-slate-950">Settings</h2>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Active Status</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Inactive students remain in history but can be marked as unavailable for management workflows.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => setValue("active", !active)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 ${
                  active ? "bg-slate-950" : "bg-slate-200"
                }`}
              >
                <span className="sr-only">Toggle active status</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    active ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <p className="mt-3 text-sm font-medium text-slate-500">
              Status: {" "}
              <span className={active ? "text-emerald-600" : "text-slate-400"}>
                {active ? "Active" : "Inactive"}
              </span>
            </p>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:px-6">
        <Link
          href={`/${ADMIN_PATH}students`}
          className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
        >
          ← Cancel
        </Link>
        <SubmitButton noun="Student" isEdit={true} pending={isPending} />
      </div>
    </form>
  );
}
