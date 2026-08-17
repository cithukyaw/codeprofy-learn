import type {PaymentMethod, Weekday} from "@/types/common";

export const APP_NAME: string = 'CodeProfy Learn';
export const ADMIN_PATH: string = (process.env.ADMIN_ROUTE_PATH || 'admin') + '/';
export const STUDENT_PATH: string = 'student/';

export const BLOB_ACCESS = (process.env.BLOB_ACCESS as "public" | "private") || "private";
// Vercel Blob storage root paths
export const BLOB_COURSE_ROOT = 'courses';
export const BLOB_PAYMENT_ROOT = 'payments'

export enum ADMISSION_STATUS {
  PENDING   = 'pending',
  APPROVED  = 'approved',
  CANCELLED = 'cancelled',
  ALL       = 'all'
}

export enum PAYMENT_STATUS {
  PENDING   = 'pending',
  COMPLETED = 'completed',
  REFUNDED  = 'refunded',
  CANCELLED = 'cancelled',
  ALL       = 'all'
}

export const UPCOMING_CLASS: { LIMIT: number; DAYS: number } = {
  LIMIT: 2,
  DAYS: 7
}

export const WEEKDAYS: Weekday[] = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { value: 'kpay', label: "KBZPay" },
  { value: 'wavepay', label: "WavePay" },
  { value: 'ayapay', label: "AYA PAY" },
  { value: 'cbpay', label: "CB Pay" },
  { value: 'ayabank', label: "AYA BANK (Normal)" },
  { value: 'ayabank_cp', label: "AYA BANK (Corporate)" },
  { value: 'cbbank', label: "CB BANK" },
  { value: 'cash', label: "Cash" },
];

export enum CLASS_TYPE {
  ONLINE  = 'online',
  OFFLINE = 'offline'
}
