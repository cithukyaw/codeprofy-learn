"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SidebarNavProps } from "@/types/admin";

type StudentSidebarNavProps = SidebarNavProps & {
  onNavigate?: () => void;
};

export default function StudentSidebarNav({ menuItems, onNavigate }: StudentSidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className="space-y-2">
      {menuItems.map((item) => {
        const isHashLink = item.href.includes("#");
        const isActive =
          !isHashLink &&
          (pathname === item.href || pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              isActive
                ? "bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/15"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
