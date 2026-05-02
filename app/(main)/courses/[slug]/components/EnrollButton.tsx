"use client";

import { useRouter } from "next/navigation";

interface EnrollButtonProps {
  courseId: number;
  isLoggedIn: boolean;
  availableClasses: number;
  variant?: "default" | "full";
}

export default function EnrollButton({
  courseId,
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
    console.log("Enrolling in course:", courseId);
  };

  const isDisabled = availableClasses === 0;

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
        {isDisabled ? "No Classes Available" : "Enroll Now"}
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
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 4v16m8-8H4"
        />
      </svg>
      {isDisabled ? "No Classes Available" : "Enroll Now"}
    </button>
  );
}
