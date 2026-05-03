"use client";

import { useRouter } from "next/navigation";
import PlusIcon from "@/app/components/icons/PlusIcon";

interface EnrollButtonProps {
  courseId?: number;
  classId?: number;
  isLoggedIn: boolean;
  availableClasses: number;
  variant?: "default" | "full";
}

export default function EnrollButton({
  courseId,
  classId,
  isLoggedIn,
  availableClasses,
  variant = "default",
}: EnrollButtonProps) {
  const router = useRouter();

  const handleEnroll = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    // TODO: Implement enrollment logic
    // This would typically open a modal or redirect to an enrollment page
    if (classId) {
      console.log("Enrolling in class:", classId);
    } else {
      console.log("Enrolling in course:", courseId);
    }
  };

  const isDisabled = availableClasses === 0;
  const buttonText = classId
    ? "Enroll For This Class"
    : (isDisabled ? "No Classes Available" : "Enroll Now");

  if (variant === "full") {
    return (
      <button
        onClick={handleEnroll}
        disabled={isDisabled}
        className={`w-full rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-150 ${
          isDisabled
            ? "bg-slate-700 text-slate-500 cursor-not-allowed"
            : "bg-teal-500 text-slate-900 shadow-md shadow-teal-500/20 hover:bg-teal-400 hover:-translate-y-px"
        }`}
      >
        {buttonText}
      </button>
    );
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={isDisabled}
      className={`inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-150 ${
        isDisabled
          ? "bg-slate-700 text-slate-500 cursor-not-allowed"
          : "bg-teal-500 text-slate-900 shadow-md shadow-teal-500/20 hover:bg-teal-400 hover:-translate-y-px"
      }`}
    >
      <PlusIcon />
      {buttonText}
    </button>
  );
}
