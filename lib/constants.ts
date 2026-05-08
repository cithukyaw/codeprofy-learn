export const APP_NAME: string = 'DevBanco Learn';

export const ADMIN_PATH: string = 'adminer/';

export enum ADMISSION_STATUS {
  PENDING   = 'pending',
  APPROVED  = 'approved',
  CANCELLED = 'cancelled',
  ALL       = 'all'
}

export const UPCOMING_CLASS: { LIMIT: number; DAYS: number } = {
  LIMIT: 2,
  DAYS: 7
}

export type Weekday = {
  value: number;
  label: string;
};

export const WEEKDAYS: Weekday[] = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];
