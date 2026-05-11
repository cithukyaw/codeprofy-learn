import type { ReactNode } from "react";

export type LayoutProps = {
  children: ReactNode;
};

export type RootLayoutProps = Readonly<LayoutProps>;

export type Weekday = {
  value: number;
  label: string;
};

export type PaymentMethod = {
  value: string;
  label: string;
};

export type FieldErrorProps = {
  errors?: Record<string, string[]>;
  field: string;
};

export type FormErrorBannerProps = {
  message?: string;
};
