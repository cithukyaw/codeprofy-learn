"use client";

import React from "react";

type TitleParam = {
  title: string;
  subtitle?: string;
  backLink?: React.ReactNode
};

export default function Title({ title, subtitle, backLink }: TitleParam): React.ReactNode {
  return (
    <div className="mb-8">
      { backLink }
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
        {title}
      </h1>
      { subtitle &&
        <p className="mt-2 text-sm text-slate-500">
          {subtitle}
        </p>
      }
    </div>
  )
}
