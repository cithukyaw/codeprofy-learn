"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";

const today = new Date();

export default function CalendarCard() {
  const [month, setMonth] = useState(today);

  return (
    <div className="relative">
      <DayPicker
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={today}
        showOutsideDays
        fixedWeeks
        classNames={{
          root: "relative w-full",
          months: "w-full",
          month: "w-full",
          month_caption: "mb-5 flex h-8 items-center justify-center px-20 text-sm font-semibold text-slate-200",
          caption_label: "truncate",
          nav: "absolute right-0 top-0 flex gap-2",
          button_previous: "flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/5 hover:text-white",
          button_next: "flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/5 hover:text-white",
          chevron: "h-4 w-4 fill-current",
          month_grid: "w-full border-collapse",
          weekdays: "grid grid-cols-7",
          weekday: "py-2 text-center text-xs font-semibold text-slate-500",
          weeks: "grid gap-1",
          week: "grid grid-cols-7",
          day: "flex h-10 items-center justify-center text-sm text-slate-300",
          day_button: "flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/5",
          outside: "text-slate-700",
          today: "text-teal-300",
          selected: "rounded-lg bg-teal-500 text-slate-950 font-bold",
        }}
      />
    </div>
  );
}
