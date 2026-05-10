import type { ReactNode } from "react";

export type MenuItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

export type SidebarNavProps = {
  menuItems: MenuItem[];
};

export type TitleParam = {
  title: string;
  subtitle?: string;
  backLink?: ReactNode;
};

export type ActionButtonParam = {
  caption: string;
  link: string;
};

export type SubmitButtonProps = {
  /** The model noun shown in the button label, e.g. "Class" or "Course". */
  noun: string;
  isEdit: boolean;
};
