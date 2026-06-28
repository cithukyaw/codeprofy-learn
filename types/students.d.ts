export type StudentFormState = {
  errors?: Record<string, string[]>;
  message?: string;
  values?: {
    method?: string;
    remarks?: string;
    name?: string;
    phone?: string;
  };
};

export type StudentSettingsFormProps = {
  action: (state: StudentFormState, formData: FormData) => Promise<StudentFormState>;
  code: string;
  email: string | null;
  name: string | null;
  phone: string | null;
};

export type StudentData = {
  id: number;
  email: string | null;
  code: string;
  name: string | null;
  phone: string | null;
  active: boolean;
};

export type StudentSetupFormProps = {
  studentData: StudentData;
  action: (state: StudentFormState, formData: FormData) => Promise<StudentFormState>;
};

export type StudentSetupPageProps = {
  params: Promise<{ studentId: string }>;
};

export type PaymentPageProps = {
  params: Promise<{ admissionId: string }>;
};

export type StudentPaymentFormProps = {
  action: (state: StudentFormState, formData: FormData) => Promise<StudentFormState>;
  admissionId: number;
  price: bigint;
  discountPrice?: bigint | null;
  paymentMethods: { value: string; label: string }[];
  accountInfo: Record<string, string>;
  qrCodes: Record<string, string>;
};
