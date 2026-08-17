import Link from "next/link";
import { redirect } from "next/navigation";
import { adminAuth, adminSignOut } from "@/lib/admin-auth";
import { ADMIN_PATH } from "@/lib/constants";
import SidebarNav from "./SidebarNav";
import type { LayoutProps } from "@/types/common";

const menuItems = [
  {
    label: "Admissions",
    href: `/${ADMIN_PATH}admissions`,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </svg>
    ),
  },
  {
    label: "Courses",
    href: `/${ADMIN_PATH}courses`,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
      </svg>
    ),
  },
  {
    label: "Classes",
    href: `/${ADMIN_PATH}classes`,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      </svg>
    ),
  },
  {
    label: "Students",
    href: `/${ADMIN_PATH}students`,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7Z" />
      </svg>
    ),
  },
  {
    label: "Payments",
    href: `/${ADMIN_PATH}payments`,
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
];

export default async function AdminLayout({ children }: LayoutProps) {
  const session = await adminAuth();

  if (!session?.user) {
    redirect(`/${ADMIN_PATH}login`);
  }

  const adminName = session.user.name ?? session.user.email ?? "Admin";

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white px-5 py-6 shadow-sm lg:flex lg:flex-col">
        <Link href={`/${ADMIN_PATH}admissions`} className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-lg font-bold text-white shadow-sm">
            A
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-950 uppercase">Admin Portal</p>
            <p className="mt-0.5 truncate text-sm text-slate-500">{adminName}</p>
          </div>
        </Link>

        <SidebarNav menuItems={menuItems} />

        <form
          className="mt-auto"
          action={async () => {
            "use server";
            await adminSignOut({ redirectTo: `/${ADMIN_PATH}login` });
          }}
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m10 17 5-5-5-5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H3" />
            </svg>
            Logout
          </button>
        </form>
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-950 uppercase">Admin Portal</p>
            <p className="text-xs text-slate-500">{adminName}</p>
          </div>
          <Link href="/admissions" className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
            Admissions
          </Link>
        </div>
      </header>

      <main className="lg:pl-64">
        <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
