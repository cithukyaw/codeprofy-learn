"use client";

import { useActionState, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { CourseFormState } from "../actions";
import { ADMIN_PATH } from "@/lib/constants";
import { SubmitButton, FieldError, inputClass, FormErrorBanner } from "@/app/adminer/(portal)/components/FormUI";
import {extractRepoName, slugify} from "@/lib/utils";

// Quill must run client-side only — SSR is disabled
const QuillEditor = dynamic(() => import("./QuillEditor"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-lg border border-slate-200 bg-slate-50" />
  ),
});

export type CourseData = {
  id: number;
  title: string;
  slug: string | null;
  description: string | null;
  outline: string | null;
  duration: string | null;
  price: string | null;
  repo: string | null;
  active: boolean;
};

type Props = {
  courseData?: CourseData;
  action: (state: CourseFormState, formData: FormData) => Promise<CourseFormState>;
};

/* ── Main form ────────────────────────────────────────────────────────────── */

export default function CourseSetupForm({ courseData, action }: Props) {
  const [state, formAction] = useActionState(action, {});
  const isEdit = !!courseData;

  const [title, setTitle]             = useState(courseData?.title       ?? "");
  const [slug, setSlug]               = useState(courseData?.slug        ?? "");
  const [description, setDescription] = useState(courseData?.description ?? "");
  const [outline, setOutline]         = useState(courseData?.outline     ?? "");
  const [duration, setDuration]       = useState(courseData?.duration    ?? "");
  const [price, setPrice]             = useState(courseData?.price       ?? "");
  const [repo, setRepo]               = useState(courseData?.repo        ?? "");
  const [active, setActive]           = useState(courseData?.active      ?? true);

  // Stable callback so QuillEditor doesn't re-initialize unnecessarily
  const handleOutlineChange = useCallback((html: string) => {
    setOutline(html);
  }, []);

  return (
    <form action={formAction} className="space-y-6">
      {/* Hidden fields */}
      {isEdit && (
        <input type="hidden" name="courseId" value={courseData.id} />
      )}
      <input type="hidden" name="active"   value={active.toString()} />
      <input type="hidden" name="outline"  value={outline} />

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
                  name="title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setSlug(slugify(e.target.value));
                  }}
                  maxLength={255}
                  placeholder="e.g. Full-Stack Web Development"
                  className={inputClass(!!state.errors?.title)}
                />
                <FieldError errors={state.errors} field="title" />
              </div>

              {/* Slug */}
              <div>
                <label htmlFor="slug" className="text-sm font-semibold text-slate-700">
                  Slug
                </label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  maxLength={255}
                  placeholder="e.g. full-stack-web-development"
                  className={inputClass(!!state.errors?.slug)}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Optional. Auto-generated from title. Lowercase letters, numbers, and hyphens only.
                </p>
                <FieldError errors={state.errors} field="slug" />
              </div>

              {/* Duration */}
              <div>
                <label htmlFor="duration" className="text-sm font-semibold text-slate-700">
                  Duration
                </label>
                <input
                  type="text"
                  id="duration"
                  name="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  maxLength={100}
                  placeholder="e.g. 8 weeks, 3 months"
                  className={inputClass(!!state.errors?.duration)}
                />
                <FieldError errors={state.errors} field="duration" />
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
                  name="price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  min="0"
                  step="1"
                  placeholder="0"
                  className={`w-full rounded-lg border py-2.5 pr-16 pl-3 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950 ${
                    state.errors?.price
                      ? "border-red-400 bg-red-50 focus:border-red-500"
                      : "border-slate-300 bg-white hover:border-slate-400"
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  MMK
                </span>
              </div>
              <FieldError errors={state.errors} field="price" />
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
                name="repo"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                onBlur={(e) => setRepo(extractRepoName(e.target.value))}
                maxLength={255}
                placeholder="course-repo  or  https://github.com/org/course-repo"
                className={inputClass(!!state.errors?.repo)}
              />
              {repo && (
                <p className="mt-1 text-xs text-slate-400">
                  Will save as: <span className="font-medium text-slate-600">{extractRepoName(repo)}</span>
                </p>
              )}
              <FieldError errors={state.errors} field="repo" />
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
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={10}
                placeholder="Describe what this course is about and who it is for…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors hover:border-slate-400 focus:border-slate-950"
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
              <QuillEditor
                value={outline}
                onChange={handleOutlineChange}
                hasError={!!state.errors?.outline}
              />
              <FieldError errors={state.errors} field="outline" />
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
        <SubmitButton noun="Course" isEdit={isEdit} />
      </div>
    </form>
  );
}
