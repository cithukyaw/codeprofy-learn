'use client';

import Link from "next/link";
import React from "react";

type ActionButtonParam = {
  caption: string;
  link: string;
};

export default function ActionButton({ caption, link }: ActionButtonParam) {
  return (
    <Link
      href={link}
      className="inline-flex items-center justify-center rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
    >
      {caption}
    </Link>
  )
}
