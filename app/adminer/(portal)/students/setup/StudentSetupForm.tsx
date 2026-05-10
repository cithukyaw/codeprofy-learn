"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ADMIN_PATH } from "@/lib/constants";
import type { StudentSetupFormProps } from "@/types/students";
import { SubmitButton, FieldError, inputClass, FormErrorBanner } from "@/app/adminer/(portal)/components/FormUI";

export default function StudentSetupForm({ studentData, action }: StudentSetupFormProps) {
  const [state, formAction] = useActionState(action, {});
  const [code, setCode] = useState(studentData.code);
  const [name, setName] = useState(studentData.name ?? "");
  const [phone, setPhone] = useState(studentData.phone ?? "");
  const [active, setActive] = useState(studentData.active);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="studentId" value={studentData.id} />
      <input type="hidden" name="active" value={active.toString()} />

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
                name="email"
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
                name="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="e.g. ABC123"
                className={inputClass(!!state.errors?.code)}
              />
              <p className="mt-1 text-xs text-slate-400">Exactly 6 letters or numbers. Must be unique.</p>
              <FieldError errors={state.errors} field="code" />
            </div>

            <div>
              <label htmlFor="name" className="text-sm font-semibold text-slate-700">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="Student name"
                className={inputClass(!!state.errors?.name)}
              />
              <FieldError errors={state.errors} field="name" />
            </div>

            <div>
              <label htmlFor="phone" className="text-sm font-semibold text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={100}
                placeholder="Phone number"
                className={inputClass(!!state.errors?.phone)}
              />
              <FieldError errors={state.errors} field="phone" />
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
                onClick={() => setActive((v) => !v)}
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
        <SubmitButton noun="Student" isEdit={true} />
      </div>
    </form>
  );
}
