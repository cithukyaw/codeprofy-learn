'use client';

export default function HeroButton() {
  const handleClick = () => {
    document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-semibold px-8 py-3 rounded-full transition-colors duration-200 shadow-lg shadow-teal-500/25"
    >
      Browse Courses
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
}
