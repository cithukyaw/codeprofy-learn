import { PAYMENT_METHODS } from "@/lib/constants";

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
};

export const formatTimeRange = (start: Date | null, end: Date | null) => {
  if (!start && !end) return "Time pending";

  const startTime = start ? formatClassTime(start) : "";
  const endTime = end ? formatClassTime(end) : "";

  return [startTime, endTime].filter(Boolean).join(" - ");
};

export const formatDate = (dt: Date | string) => {
  return new Date(dt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
};

export const formatDateTime = (dt: Date | string) => {
  return new Date(dt).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
};

export const formatPrice = (price: bigint) => {
  return `${price.toLocaleString()} MMK`
};

export function hasClassDiscount(
  price: bigint,
  discountPrice?: bigint | null
): discountPrice is bigint {
  return discountPrice != null && discountPrice > BigInt(0) && discountPrice < price;
}

export function getEffectiveClassPrice(
  price: bigint,
  discountPrice?: bigint | null
): bigint {
  return hasClassDiscount(price, discountPrice) ? discountPrice : price;
};

export const formatPaymentMethod = (method: string): string => {
  const paymentMethod = PAYMENT_METHODS.find((pm) => pm.value === method);
  return paymentMethod?.label || method;
};
