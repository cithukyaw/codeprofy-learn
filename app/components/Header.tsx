import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { signOut } from "@/lib/auth";
import {APP_NAME, STUDENT_PATH} from "@/lib/constants";

export default async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt={APP_NAME}
            width={500}
            height={99}
            priority
            className="h-auto w-auto sm:max-w-45 max-w-40 rounded-md"
          />
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-3">
          {session ? (
            <>
              <Link
                href={`/${STUDENT_PATH}dashboard`}
                className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 hover:-translate-y-px"
              >
                Dashboard
              </Link>
              <div className="relative">
                <details className="group relative">
                  <summary className="flex h-10 w-10 list-none cursor-pointer items-center justify-center rounded-full bg-slate-700 transition-all duration-150 hover:bg-slate-600">
                    <svg
                      className="h-5 w-5 text-slate-300"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </summary>
                  <ul className="absolute right-0 top-full z-50 mt-3 hidden w-52 rounded-lg bg-slate-700 p-2 shadow shadow-black/50 group-open:block">
                    <li>
                      <Link
                        href={`/${STUDENT_PATH}settings`}
                        className="block w-full rounded-lg px-3 py-2 text-left text-slate-200 transition-colors duration-150 hover:bg-slate-800"
                      >
                        My Account
                      </Link>
                    </li>
                    <li>
                      <form
                        action={async () => {
                          "use server";
                          await signOut({ redirectTo: "/" });
                        }}
                      >
                        <button
                          type="submit"
                          className="block w-full rounded-lg px-3 py-2 text-left text-slate-200 transition-colors duration-150 hover:bg-slate-800"
                        >
                          Logout
                        </button>
                      </form>
                    </li>
                  </ul>
                </details>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 hover:-translate-y-px"
            >
              Login / Register
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
