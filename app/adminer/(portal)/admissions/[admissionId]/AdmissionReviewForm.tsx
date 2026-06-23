"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ADMISSION_STATUS } from "@/lib/constants";
import { updateAdmission } from "../actions";
import { SubmitButton } from "@/app/adminer/(portal)/components/FormUI";
import { admissionReviewSchema, type AdmissionReviewFormValues } from "./admissionReviewSchema";

const inputClass = (hasError: boolean): string =>
  `mt-2 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-slate-950 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-slate-300 text-slate-950"
  }`;

type Props = {
  admissionId: number;
  defaultStatus: string;
  defaultRemarks: string | null;
};

export function AdmissionReviewForm({ admissionId, defaultStatus, defaultRemarks }: Props) {
  const [state, formAction, isPending] = useActionState(updateAdmission, {} as Record<string, never>);
  const [, startTransitionLocal] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdmissionReviewFormValues>({
    resolver: zodResolver(admissionReviewSchema),
    defaultValues: {
      admissionId,
      status: defaultStatus as AdmissionReviewFormValues["status"],
      remarks: defaultRemarks ?? "",
    },
  });

  useEffect(() => {
    if (!state?.error) return;
    setError("root", { type: "server", message: state.error });
  }, [state, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransitionLocal(() => {
      const formData = new FormData();
      formData.set("admissionId", values.admissionId.toString());
      formData.set("status", values.status);
      formData.set("remarks", values.remarks ?? "");
      formAction(formData);
    });
  });

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-5">
      {state?.error && (
        <p className="rounded-lg border border-red-400/30 bg-red-50 px-4 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="status" className="text-sm font-semibold text-slate-700">
          Status
        </label>
        <select
          id="status"
          className={inputClass(!!errors.status)}
          {...register("status")}
        >
          <option value={ADMISSION_STATUS.PENDING}>Pending</option>
          <option value={ADMISSION_STATUS.APPROVED}>Approved</option>
          <option value={ADMISSION_STATUS.CANCELLED}>Cancelled</option>
        </select>
      </div>
      <div>
        <label htmlFor="remarks" className="text-sm font-semibold text-slate-700">
          Remarks
        </label>
        <textarea
          id="remarks"
          rows={6}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950"
          {...register("remarks")}
        />
      </div>
      <div className="flex items-stretch flex-col">
        <SubmitButton noun="Admission" isEdit={true} pending={isPending} />
      </div>
    </form>
  );
}
