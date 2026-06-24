"use client";

import { useActionState, useEffect, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ADMIN_PATH } from "@/lib/constants";
import type { CourseSetupFormProps } from "@/types/courses";
import { FieldError, FormErrorBanner, inputClass, SubmitButton } from "@/app/adminer/(portal)/components/FormUI";
import { extractRepoName, slugify } from "@/lib/utils";
import {
  courseSetupSchema,
  type CourseSetupFormValues,
} from "./courseSetupSchema";

// Quill must run client-side only — SSR is disabled
const QuillEditor = dynamic(() => import("./QuillEditor"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-lg border border-slate-200 bg-slate-50" />
  ),
});

function buildFormData(values: CourseSetupFormValues): FormData {
  const formData = new FormData();

  formData.set("title", values.title);
  formData.set("slug", values.slug);
  formData.set("description", values.description);
  formData.set("outline", values.outline);
  formData.set("duration", values.duration);
  formData.set("price", values.price);
  formData.set("repo", values.repo ? extractRepoName(values.repo) : "");
  formData.set("active", values.active.toString());

  if (values.courseId != null) {
    formData.set("courseId", values.courseId.toString());
  }

  return formData;
}

function toFieldErrors(
  errors: Partial<Record<keyof CourseSetupFormValues, { message?: string }>>
): Record<string, string[]> | undefined {
  const result: Record<string, string[]> = {};

  for (const [field, error] of Object.entries(errors)) {
    if (error?.message) {
      result[field] = [error.message];
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

/* ── Main form ────────────────────────────────────────────────────────────── */

export default function CourseSetupForm({ courseData, action }: CourseSetupFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [, startTransition] = useTransition();
  const isEdit = !!courseData;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<CourseSetupFormValues>({
    resolver: zodResolver(courseSetupSchema),
    defaultValues: {
      title: courseData?.title ?? "",
      slug: courseData?.slug ?? "",
      description: courseData?.description ?? "",
      outline: courseData?.outline ?? "",
      duration: courseData?.duration ?? "",
      price: courseData?.price ?? "",
      repo: courseData?.repo ?? "",
      active: courseData?.active ?? true,
      courseId: courseData?.id,
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const active = watch("active");
  const repo = watch("repo");
  const fieldErrors = toFieldErrors(errors);

  useEffect(() => {
    if (!state.errors) return;

    for (const [field, messages] of Object.entries(state.errors)) {
      if (messages[0]) {
        setError(field as keyof CourseSetupFormValues, {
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
        {/* ── Left column ───────────────────────────────────────────────── */}
        <div className="space-y-6">

          {/* Basic Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Basic Information</h2>

            <div className="mt-5 space-y-4">

              {/* Title */}
              <div>
                <label htmlFor="title" className="text-sm font-semibold text-slate-700">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  maxLength={255}
                  placeholder="e.g. Full-Stack Web Development"
                  className={inputClass(!!errors.title)}
                  {...register("title", {
                    onChange: (e) => {
                      setValue("slug", slugify(e.target.value), { shouldValidate: true });
                    },
                  })}
                />
                <FieldError errors={fieldErrors} field="title" />
              </div>

              {/* Slug */}
              <div>
                <label htmlFor="slug" className="text-sm font-semibold text-slate-700">
                  Slug
                </label>
                <input
                  type="text"
                  id="slug"
                  maxLength={255}
                  placeholder="e.g. full-stack-web-development"
                  className={inputClass(!!errors.slug)}
                  {...register("slug")}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Optional. Auto-generated from title. Lowercase letters, numbers, and hyphens only.
                </p>
                <FieldError errors={fieldErrors} field="slug" />
              </div>

              {/* Duration */}
              <div>
                <label htmlFor="duration" className="text-sm font-semibold text-slate-700">
                  Duration
                </label>
                <input
                  type="text"
                  id="duration"
                  maxLength={100}
                  placeholder="e.g. 8 weeks, 3 months"
                  className={inputClass(!!errors.duration)}
                  {...register("duration")}
                />
                <FieldError errors={fieldErrors} field="duration" />
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Pricing</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional. Leave blank if pricing is not yet decided.
            </p>

            <div className="mt-4">
              <label htmlFor="price" className="text-sm font-semibold text-slate-700">
                Base Price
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
          </section>

          {/* Repository */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Repository</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional. Enter the repository name or paste the full URL — only the name will be saved.
            </p>

            <div className="mt-4">
              <label htmlFor="repo" className="text-sm font-semibold text-slate-700">
                Repository
              </label>
              <input
                type="text"
                id="repo"
                maxLength={255}
                placeholder="course-repo  or  https://github.com/org/course-repo"
                className={inputClass(!!errors.repo)}
                {...register("repo", {
                  onBlur: (e) => {
                    setValue("repo", extractRepoName(e.target.value), { shouldValidate: true });
                  },
                })}
              />
              {repo && (
                <p className="mt-1 text-xs text-slate-400">
                  Will save as: <span className="font-medium text-slate-600">{extractRepoName(repo)}</span>
                </p>
              )}
              <FieldError errors={fieldErrors} field="repo" />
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
                    Active courses are visible and available for class creation.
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

        {/* ── Right column ──────────────────────────────────────────────── */}
        <div className="space-y-6">

          {/* Description */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Description</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional. A short summary shown to prospective students.
            </p>

            <div className="mt-4">
              <textarea
                id="description"
                rows={10}
                placeholder="Describe what this course is about and who it is for…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors hover:border-slate-400 focus:border-slate-950"
                {...register("description")}
              />
            </div>
          </section>

          {/* Course Outline (Quill) */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-950">Course Outline</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional. Detail the topics, modules, and lessons covered.
            </p>

            <div className="mt-4">
              <Controller
                name="outline"
                control={control}
                render={({ field }) => (
                  <QuillEditor
                    value={field.value}
                    onChange={field.onChange}
                    hasError={!!errors.outline}
                  />
                )}
              />
              <FieldError errors={fieldErrors} field="outline" />
            </div>
          </section>
        </div>
      </div>

      {/* Form actions bar */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:px-6">
        <Link
          href={`/${ADMIN_PATH}courses`}
          className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
        >
          ← Cancel
        </Link>
        <SubmitButton noun="Course" isEdit={isEdit} pending={isPending} />
      </div>
    </form>
  );
}
