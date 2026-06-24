import type { ADMISSION_STATUS } from "@/lib/constants";

export type AdmissionFormState = {
  error?: string;
};

export type AdmissionFormProps = {
  classId: number;
  defaultEmail?: string | null;
  defaultFullName?: string | null;
};

export type AdmissionStatusFilter = ADMISSION_STATUS;

export type AdmissionsPageProps = {
  searchParams: Promise<{ status?: string }>;
};

export type AdmissionClassPageProps = {
  params: Promise<{ classId: string }>;
};

export type AdmissionDetailPageProps = {
  params: Promise<{ admissionId: string }>;
};

export type AdmissionReviewFormProps = {
  admissionId: number;
  defaultStatus: string;
  defaultRemarks: string | null;
};
