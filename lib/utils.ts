/** Prisma `@db.Time()` fields are `Date` (epoch date + clock time). Avoid string concat with Date — it yields Invalid Date. */
export const formatClassTime = (value: Date | string): string => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return value.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      // timeZone: "UTC",
    });
  }
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(value).trim());
  if (m) {
    const d = new Date(
      Date.UTC(1970, 0, 1, Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : 0)
    );
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      // timeZone: "UTC",
    });
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      //timeZone: "UTC",
    });
}

export const formatTimeRange = (start: Date | null, end: Date | null) => {
  if (!start && !end) return "Time pending";

  const startTime = start ? formatClassTime(start) : "";
  const endTime = end ? formatClassTime(end) : "";

  return [startTime, endTime].filter(Boolean).join(" - ");
}

export const formatDate = (dt: Date | string) => {
  return new Date(dt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export const formatPrice = (price: bigint) => {
  return `${price.toLocaleString()} MMK`
}

export const isUniqueViolation = (e: unknown): boolean => {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code: string }).code === "P2002"
  );
}

export const getClassType = (type: string) => {
  return type === "online" ? "Online Class" : "In-person Class"
}

export const getWeekdays = (weekdays: number[] | null | undefined): string => {
  if (!weekdays?.length) return "Schedule pending";

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return weekdays
    .map((weekday) => DAY_NAMES[weekday])
    .filter(Boolean)
    .join(", ");
}

export const startOfDay = (date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

export const endOfDay = (date: Date) => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
}

export const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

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
}

export const generateCode = (len: number = 6): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < len; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
