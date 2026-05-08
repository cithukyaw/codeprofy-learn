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
