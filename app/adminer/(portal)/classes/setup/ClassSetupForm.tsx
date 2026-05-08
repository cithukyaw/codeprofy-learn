"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import type { ClassFormState } from "../actions";
import {ADMIN_PATH, WEEKDAYS} from "@/lib/constants";

export type CourseOption = {
  id: number;
  title: string;
};

export type ClassData = {
  id: number;
  courseId: number;
  type: string;
  code: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  weekdays: number[];
  timeStart: string | null;
  timeEnd: string | null;
  price: string;
  live_link: string | null;
  active: boolean;
};

type Props = {
  courses: CourseOption[];
  classData?: ClassData;
  action: (state: ClassFormState, formData: FormData) => Promise<ClassFormState>;
};

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      {pending ? "Saving..." : isEdit ? "Update Class" : "Create Class"}
    </button>
  );
}

function FieldError({
  errors,
  field,
}: {
  errors?: Record<string, string[]>;
  field: string;
}) {
  const msgs = errors?.[field];
  if (!msgs?.length) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      {msgs[0]}
    </p>
  );
}

function inputClass(hasError: boolean): string {
  return `mt-2 w-full rounded-lg border px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-slate-300 bg-white hover:border-slate-400"
  }`;
}

export default function ClassSetupForm({ courses, classData, action }: Props) {
  const [state, formAction] = useActionState(action, {});
  const isEdit = !!classData;

  const [courseId, setCourseId] = useState(
    classData?.courseId.toString() ?? ""
  );
  const [type, setType] = useState(classData?.type ?? "");
  const [code, setCode] = useState(classData?.code ?? "");
  const [name, setName] = useState(classData?.name ?? "");
  const [description, setDescription] = useState(
    classData?.description ?? ""
  );
  const [startDate, setStartDate] = useState(classData?.startDate ?? "");
  const [endDate, setEndDate] = useState(classData?.endDate ?? "");
  const [weekdays, setWeekdays] = useState<number[]>(
    classData?.weekdays ?? []
  );
  const [timeStart, setTimeStart] = useState(classData?.timeStart ?? "");
  const [timeEnd, setTimeEnd] = useState(classData?.timeEnd ?? "");
  const [price, setPrice] = useState(classData?.price ?? "");
  const [liveLink, setLiveLink] = useState(classData?.live_link ?? "");
  const [active, setActive] = useState(classData?.active ?? true);

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b)
    );
  };

  return (
    <form action={formAction} className="space-y-6">
      {isEdit && (
        <input type="hidden" name="classId" value={classData.id} />
      )}
      <input type="hidden" name="active" value={active.toString()} />

      {state.message && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <svg className="mt-0.5 h-5 w-5 shrink-0 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-medium text-red-700">{state.message}</p>
        </div>
      )}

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
                  name="courseId"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className={inputClass(!!state.errors?.courseId)}
                >
                  <option value="">— Select a course —</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id.toString()}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <FieldError errors={state.errors} field="courseId" />
              </div>

              {/* Class Type */}
              <div>
                <label htmlFor="type" className="text-sm font-semibold text-slate-700">
                  Class Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className={inputClass(!!state.errors?.type)}
                >
                  <option value="">— Select type —</option>
                  <option value="online">Online</option>
                  <option value="offline">In-person</option>
                </select>
                <FieldError errors={state.errors} field="type" />
              </div>

              {/* Code */}
              <div>
                <label htmlFor="code" className="text-sm font-semibold text-slate-700">
                  Class Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={25}
                  placeholder="e.g. WDC-001"
                  className={inputClass(!!state.errors?.code)}
                />
                <p className="mt-1 text-xs text-slate-400">Up to 25 characters. Must be unique.</p>
                <FieldError errors={state.errors} field="code" />
              </div>

              {/* Name */}
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-slate-700">
                  Class Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={255}
                  placeholder="e.g. Web Development Batch 1 (Online)"
                  className={inputClass(!!state.errors?.name)}
                />
                <FieldError errors={state.errors} field="name" />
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
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Describe what students can expect from this class..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-950 outline-none transition-colors hover:border-slate-400 focus:border-slate-950"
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

              {/* Live Link */}
              <div>
                <label htmlFor="live_link" className="text-sm font-semibold text-slate-700">
                  Live / Meeting Link
                </label>
                <input
                  type="url"
                  id="live_link"
                  name="live_link"
                  value={liveLink}
                  onChange={(e) => setLiveLink(e.target.value)}
                  maxLength={255}
                  placeholder="https://meet.google.com/..."
                  className={inputClass(false)}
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
                    name="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={inputClass(!!state.errors?.startDate)}
                  />
                  <FieldError errors={state.errors} field="startDate" />
                </div>
                <div>
                  <label htmlFor="endDate" className="text-sm font-semibold text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={inputClass(!!state.errors?.endDate)}
                  />
                  <FieldError errors={state.errors} field="endDate" />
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
                    name="timeStart"
                    value={timeStart}
                    onChange={(e) => setTimeStart(e.target.value)}
                    className={inputClass(false)}
                  />
                </div>
                <div>
                  <label htmlFor="timeEnd" className="text-sm font-semibold text-slate-700">
                    End Time
                  </label>
                  <input
                    type="time"
                    id="timeEnd"
                    name="timeEnd"
                    value={timeEnd}
                    onChange={(e) => setTimeEnd(e.target.value)}
                    className={inputClass(false)}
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
                          name="weekdays"
                          value={value}
                          checked={checked}
                          onChange={() => toggleWeekday(value)}
                          className="h-4 w-4 rounded border-slate-300 accent-slate-950"
                        />
                        <span className="text-sm text-slate-700">{label}</span>
                        {value === 0 && (
                          <span className="ml-auto text-xs text-slate-400">0</span>
                        )}
                        {value === 6 && (
                          <span className="ml-auto text-xs text-slate-400">6</span>
                        )}
                      </label>
                    );
                  })}
                </div>
                <FieldError errors={state.errors} field="weekdays" />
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
      </div>

      {/* Form actions bar */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:px-6">
        <Link
          href={`/${ADMIN_PATH}classes`}
          className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950"
        >
          ← Cancel
        </Link>
        <SubmitButton isEdit={isEdit} />
      </div>
    </form>
  );
}
