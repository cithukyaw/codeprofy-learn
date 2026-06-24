"use client";

import { useRouter } from "next/navigation";
import PlusIcon from "@/app/components/icons/PlusIcon";
import {STUDENT_PATH} from "@/lib/constants";

interface EnrollButtonProps {
  courseId?: number;
  classId?: number;
  availableClasses: number;
  caption?: string;
  variant?: "default" | "full";
  isEnrolled?: boolean;
}

export default function EnrollButton({
  courseId,
  classId,
  availableClasses,
  caption = "Enroll Now",
  variant = "default",
  isEnrolled = false,
}: EnrollButtonProps) {
  const router = useRouter();

  const handleEnroll = () => {
    if (isEnrolled) {
      router.push(`/${STUDENT_PATH}dashboard`);
      return;
    }

    if (classId) {
      router.push(`/admissions/classes/${classId}`);
      return;
    }

    if (courseId) {
      const element = document.getElementById("available-classes");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const isDisabled = !isEnrolled && availableClasses === 0;
  const buttonText = isEnrolled
    ? "Enrolled!"
    : classId
      ? caption
      : isDisabled
        ? "No Classes Available"
        : caption;

  const buttonColorClass = isDisabled
    ? "bg-slate-700 text-slate-500 cursor-not-allowed"
    : isEnrolled
      ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 hover:bg-amber-300 hover:-translate-y-px"
      : "bg-teal-500 text-slate-900 shadow-md shadow-teal-500/20 hover:bg-teal-400 hover:-translate-y-px";

  if (variant === "full") {
    return (
      <button
        onClick={handleEnroll}
        disabled={isDisabled}
        className={`w-full rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-150 ${buttonColorClass}`}
      >
        {buttonText}
      </button>
    );
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={isDisabled}
      className={`inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-150 ${buttonColorClass}`}
    >
      {!isEnrolled && <PlusIcon />}
      {buttonText}
    </button>
  );
}
