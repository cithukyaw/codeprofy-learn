export type StudentFormState = {
  errors?: Record<string, string[]>;
  message?: string;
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
