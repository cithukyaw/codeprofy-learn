export const startOfDay = (date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

export const endOfDay = (date: Date) => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
};

export const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export const getOccurrenceStart = (occurrenceDate: Date, timeStart: Date | null) => {
  if (!timeStart) return startOfDay(occurrenceDate);

  const startsAt = new Date(occurrenceDate);
  startsAt.setHours(
    timeStart.getHours(),
    timeStart.getMinutes(),
    timeStart.getSeconds(),
    timeStart.getMilliseconds()
  );
  return startsAt;
};

export const getWeekdays = (weekdays: number[] | null | undefined): string => {
  if (!weekdays?.length) return "Schedule pending";

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return weekdays
    .map((weekday) => DAY_NAMES[weekday])
    .filter(Boolean)
    .join(", ");
}

export const parseTimeOnly = (hhmm: string): Date => {
  const normalized = /^\d{2}:\d{2}$/.test(hhmm) ? `${hhmm}:00` : hhmm;
  return new Date(`1970-01-01T${normalized}`);
}
