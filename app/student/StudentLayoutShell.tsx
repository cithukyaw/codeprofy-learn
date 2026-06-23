"use client";

import Link from "next/link";
import { useState } from "react";
import type { MenuItem } from "@/types/admin";
import StudentSidebarNav from "./StudentSidebarNav";
import {STUDENT_PATH} from "@/lib/constants";

type StudentLayoutShellProps = {
  studentName: string;
  studentCode: string;
  menuItems: MenuItem[];
  logoutButton: React.ReactNode;
  children: React.ReactNode;
};

export default function StudentLayoutShell({
  studentName,
  studentCode,
  menuItems,
  logoutButton,
  children,
}: StudentLayoutShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-slate-900/95 px-5 py-6 transition-transform duration-300 ease-in-out lg:z-40 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Link href={`/${STUDENT_PATH}settings`} className="mb-8 flex items-center gap-3" onClick={closeSidebar}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500 text-lg font-bold text-slate-950 shadow-lg shadow-teal-500/20">
            {studentName.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{studentName}</p>
            <p className="mt-0.5 text-sm text-slate-400">ID #{studentCode}</p>
          </div>
        </Link>

        <StudentSidebarNav menuItems={menuItems} onNavigate={closeSidebar} />

        <div className="mt-auto">{logoutButton}</div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 px-4 py-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={isSidebarOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:bg-white/5"
            onClick={() => setIsSidebarOpen((open) => !open)}
          >
            {isSidebarOpen ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{studentName}</p>
            <p className="truncate text-xs text-slate-400">{studentCode}</p>
          </div>

          <Link href="/" className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200">
            Home
          </Link>
        </div>
      </header>

      <main className="lg:pl-64">{children}</main>
    </div>
  );
}
