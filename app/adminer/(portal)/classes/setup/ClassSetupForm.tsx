"use client";

import { useActionState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ADMIN_PATH, CLASS_TYPE, WEEKDAYS } from "@/lib/constants";
import { generateClassCode, generateClassName, resolveNextBatch } from "@/lib/class-naming";
import type { ClassSetupFormProps, ClassTypeKey } from "@/types/classes";
import { FieldError, FormErrorBanner, inputClass, SubmitButton } from "@/app/adminer/(portal)/components/FormUI";
import { classSetupSchema, type ClassSetupFormValues } from "./classSetupSchema";

function isClassType(value: string): value is ClassTypeKey {
  return value === CLASS_TYPE.ONLINE || value === CLASS_TYPE.OFFLINE;
}

function buildFormData(values: ClassSetupFormValues): FormData {
  const formData = new FormData();

  formData.set("courseId", values.courseId.toString());
  formData.set("type", values.type);
  formData.set("batch", values.batch.toString());
  formData.set("code", values.code);
  formData.set("name", values.name);
  formData.set("description", values.description ?? "");
  formData.set("startDate", values.startDate ?? "");
  formData.set("endDate", values.endDate ?? "");
  formData.set("timeStart", values.timeStart ?? "");
  formData.set("timeEnd", values.timeEnd ?? "");
  formData.set("price", values.price);
  formData.set("discount_price", values.discount_price ?? "");
  formData.set("live_link", values.live_link ?? "");
  formData.set("active", values.active.toString());

  (values.weekdays ?? []).forEach((day) => {
    formData.append("weekdays", day.toString());
  });

  if (values.classId != null) {
    formData.set("classId", values.classId.toString());
  }

  return formData;
}

function toFieldErrors(
  errors: Partial<Record<keyof ClassSetupFormValues, { message?: string }>>
): Record<string, string[]> | undefined {
  const result: Record<string, string[]> = {};

  for (const [field, error] of Object.entries(errors)) {
    if (error?.message) {
      result[field] = [error.message];
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

export default function ClassSetupForm({
  courses,
  nextBatchByCourseId,
  classData,
  action,
}: ClassSetupFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [, startTransition] = useTransition();
  const isEdit = !!classData;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<ClassSetupFormValues>({
    resolver: zodResolver(classSetupSchema),
    defaultValues: {
      courseId: classData?.courseId ?? 0,
      type: (classData?.type as ClassTypeKey) ?? "" as ClassTypeKey,
      batch: classData?.batch ?? 1,
      code: classData?.code ?? "",
      name: classData?.name ?? "",
      description: classData?.description ?? "",
      startDate: classData?.startDate ?? "",
      endDate: classData?.endDate ?? "",
      weekdays: classData?.weekdays ?? [],
      timeStart: classData?.timeStart ?? "",
      timeEnd: classData?.timeEnd ?? "",
      price: classData?.price ?? "",
      discount_price: classData?.discount_price ?? "",
      live_link: classData?.live_link ?? "",
      active: classData?.active ?? true,
      classId: classData?.id,
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const active = watch("active");
  const courseId = watch("courseId");
  const type = watch("type");
  const batch = watch("batch");
  const weekdays = watch("weekdays") ?? [];
  const fieldErrors = toFieldErrors(errors);

  /* ── Effects ─────────────────────────────────────────────────────────── */

  useEffect(() => {
    if (!state.errors) return;

    for (const [field, messages] of Object.entries(state.errors)) {
      if (messages[0]) {
        setError(field as keyof ClassSetupFormValues, {
          type: "server",
          message: messages[0],
        });
      }
    }
  }, [state.errors, setError]);

  /* Auto-set batch when course or type changes (create mode only). */
  useEffect(() => {
    if (isEdit) return;
    if (!courseId || !isClassType(type)) return;

    const next = resolveNextBatch(nextBatchByCourseId, courseId, type);
    setValue("batch", next);
  }, [courseId, type, isEdit, nextBatchByCourseId, setValue]);

  /* Auto-generate code & name when course / type / batch changes. */
  useEffect(() => {
    if (isEdit) return;
    if (!courseId || !isClassType(type) || !batch) return;

    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    setValue("code", generateClassCode(course.title, type, batch));
    setValue("name", generateClassName(course.title, type, batch));
  }, [courseId, type, batch, isEdit, courses, setValue]);

  /* ── Handlers ────────────────────────────────────────────────────────── */

  const toggleWeekday = (day: number) => {
    const updated = weekdays.includes(day)
      ? weekdays.filter((d) => d !== day)
      : [...weekdays, day].sort((a, b) => a - b);
    setValue("weekdays", updated);
  };

  const onSubmit = handleSubmit((values) => {
    startTransition(() => {
      formAction(buildFormData(values));
    });
  });

  /* ── Render ──────────────────────────────────────────────────────────── */

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormErrorBanner message={state.message} />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* ── Left column ── */}
        <div className="space-y-6">

          {/* Basic Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Basic Information</h2>

            <div className="mt-5 space-y-4">
              {/* Course */}
              <div>
                <label htmlFor="courseId" className="text-sm font-semibold text-slate-700">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  id="courseId"
                  className={inputClass(!!errors.courseId)}
                  {...register("courseId", { valueAsNumber: true })}
                >
                  <option value={0}>— Select a course —</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <FieldError errors={fieldErrors} field="courseId" />
              </div>

              {/* Class Type */}
              <div>
                <label htmlFor="type" className="text-sm font-semibold text-slate-700">
                  Class Type <span className="text-red-500">*</span>
                </label>
                <select id="type" className={inputClass(!!errors.type)} {...register("type")}>
                  <option value="">— Select type —</option>
                  <option value={CLASS_TYPE.ONLINE}>Online</option>
                  <option value={CLASS_TYPE.OFFLINE}>In-person</option>
                </select>
                <FieldError errors={fieldErrors} field="type" />
              </div>

              {/* Batch */}
              <div>
                <label htmlFor="batch" className="text-sm font-semibold text-slate-700">
                  Batch <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="batch"
                  min={1}
                  step={1}
                  className={inputClass(!!errors.batch)}
                  {...register("batch", { valueAsNumber: true })}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Defaults to the next batch number for the selected course. Updates class code and name.
                </p>
                <FieldError errors={fieldErrors} field="batch" />
              </div>

              {/* Code */}
              <div>
                <label htmlFor="code" className="text-sm font-semibold text-slate-700">
                  Class Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="code"
                  maxLength={25}
                  placeholder="e.g. WDSC-ON-1"
                  className={inputClass(!!errors.code)}
                  {...register("code", {
                    onChange: (e) => {
                      setValue("code", e.target.value.toUpperCase());
                    },
                  })}
                />
                <p className="mt-1 text-xs text-slate-400">Up to 25 characters. Must be unique.</p>
                <FieldError errors={fieldErrors} field="code" />
              </div>

              {/* Name */}
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-slate-700">
                  Class Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  maxLength={255}
                  placeholder="e.g. Web Development Starter Course (Online): Batch 1"
                  className={inputClass(!!errors.name)}
                  {...register("name")}
                />
                <FieldError errors={fieldErrors} field="name" />
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Description</h2>
            <p className="mt-1 text-xs text-slate-500">Optional. Provide details about this specific class.</p>
            <div className="mt-4">
              <textarea
                id="description"
                rows={5}
                placeholder="Describe what students can expect from this class..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors hover:border-slate-400 focus:border-slate-950"
                {...register("description")}
              />
            </div>
          </section>

          {/* Pricing & Links */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Pricing &amp; Links</h2>

            <div className="mt-5 space-y-4">
              {/* Price */}
              <div>
                <label htmlFor="price" className="text-sm font-semibold text-slate-700">
                  Price <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <input
                    type="number"
                    id="price"
                    min="0"
                    step="1"
                    placeholder="0"
                    className={`w-full rounded-lg border py-2.5 pr-16 pl-3 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950 ${
                      errors.price
                        ? "border-red-400 bg-red-50 focus:border-red-500"
                        : "border-slate-300 bg-white hover:border-slate-400"
                    }`}
                    {...register("price")}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    MMK
                  </span>
                </div>
                <FieldError errors={fieldErrors} field="price" />
              </div>

              {/* Discount Price */}
              <div>
                <label htmlFor="discount_price" className="text-sm font-semibold text-slate-700">
                  Discount Price
                </label>
                <div className="relative mt-2">
                  <input
                    type="number"
                    id="discount_price"
                    min="0"
                    step="1"
                    placeholder="Optional"
                    className={`w-full rounded-lg border py-2.5 pr-16 pl-3 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950 ${
                      errors.discount_price
                        ? "border-red-400 bg-red-50 focus:border-red-500"
                        : "border-slate-300 bg-white hover:border-slate-400"
                    }`}
                    {...register("discount_price")}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    MMK
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Optional. Must be less than the regular price. Shown with the original price struck through.
                </p>
                <FieldError errors={fieldErrors} field="discount_price" />
              </div>

              {/* Live Link */}
              <div>
                <label htmlFor="live_link" className="text-sm font-semibold text-slate-700">
                  Live / Meeting Link
                </label>
                <input
                  type="url"
                  id="live_link"
                  maxLength={255}
                  placeholder="https://meet.google.com/..."
                  className={inputClass(false)}
                  {...register("live_link")}
                />
                <p className="mt-1 text-xs text-slate-400">Optional. Used for online classes.</p>
              </div>
            </div>
          </section>
        </div>

        {/* ── Right column ── */}
        <div className="space-y-6">

          {/* Schedule */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Schedule</h2>
            <p className="mt-1 text-xs text-slate-500">All schedule fields are optional.</p>

            <div className="mt-5 space-y-4">
              {/* Date range */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="startDate" className="text-sm font-semibold text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    className={inputClass(!!errors.startDate)}
                    {...register("startDate")}
                  />
                  <FieldError errors={fieldErrors} field="startDate" />
                </div>
                <div>
                  <label htmlFor="endDate" className="text-sm font-semibold text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    className={inputClass(!!errors.endDate)}
                    {...register("endDate")}
                  />
                  <FieldError errors={fieldErrors} field="endDate" />
                </div>
              </div>

              {/* Time range */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="timeStart" className="text-sm font-semibold text-slate-700">
                    Start Time
                  </label>
                  <input
                    type="time"
                    id="timeStart"
                    className={inputClass(false)}
                    {...register("timeStart")}
                  />
                </div>
                <div>
                  <label htmlFor="timeEnd" className="text-sm font-semibold text-slate-700">
                    End Time
                  </label>
                  <input
                    type="time"
                    id="timeEnd"
                    className={inputClass(false)}
                    {...register("timeEnd")}
                  />
                </div>
              </div>

              {/* Weekdays */}
              <div>
                <p className="text-sm font-semibold text-slate-700">Class Days</p>
                <p className="mt-0.5 text-xs text-slate-500">Select the days this class meets each week.</p>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-1">
                  {WEEKDAYS.map(({ value, label }) => {
                    const checked = weekdays.includes(value);
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                          checked
                            ? "border-slate-300 bg-slate-50"
                            : "border-transparent hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          value={value}
                          checked={checked}
                          onChange={() => toggleWeekday(value)}
                          className="h-4 w-4 rounded border-slate-300 accent-slate-950"
                        />
                        <span className="text-sm text-slate-700">{label}</span>
                      </label>
                    );
                  })}
                </div>
                <FieldError errors={fieldErrors} field="weekdays" />
              </div>
            </div>
          </section>

          {/* Settings */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Settings</h2>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Active Status</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Active classes are visible and open for student registration.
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
                Status:{" "}
                <span className={active ? "text-emerald-600" : "text-slate-400"}>
                  {active ? "Active" : "Inactive"}
                </span>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Form actions bar */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:px-6">
        <Link
          href={`/${ADMIN_PATH}classes`}
          className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
        >
          ← Cancel
        </Link>
        <SubmitButton noun="Class" isEdit={isEdit} pending={isPending} />
      </div>
    </form>
  );
}
