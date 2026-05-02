import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 text-center">
      <div className="mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 mb-6">
          <svg
            className="w-8 h-8 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4v2m0 0v2m0-6v-2m0 0V7a2 2 0 012-2h2.586a1 1 0 00.707-.293l-2.414-2.414a1 1 0 00-1.414 1.414L10.586 7H8a2 2 0 00-2 2v2m0 0H4m0 0v2a2 2 0 002 2h2m0 0v2m0-6V9m0 0H4"
            />
          </svg>
        </div>
      </div>

      <h1 className="text-4xl font-bold text-white mb-3">Course Not Found</h1>
      <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto">
        The course you're looking for doesn't exist or has been removed. Please check the URL or
        browse our available courses.
      </p>

      <Link
        href="/#courses"
        className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 hover:-translate-y-px"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Courses
      </Link>
    </section>
  );
}
