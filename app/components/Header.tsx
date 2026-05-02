import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt="devgency school"
            width={160}
            height={44}
            priority
            className="h-auto w-auto max-w-[140px] rounded-md"
          />
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-md shadow-teal-500/20 transition-all duration-150 hover:bg-teal-400 hover:-translate-y-px"
          >
            Login / Register
          </Link>
        </nav>
      </div>
    </header>
  );
}
