"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PAYMENT_STATUS } from "@/lib/constants";
import { updatePayment } from "../../actions";
import { paymentReviewSchema, type PaymentReviewFormValues } from "./paymentReviewSchema";

const inputClass = (hasError: boolean): string =>
  `mt-2 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-slate-950 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-slate-300 text-slate-950"
  }`;

type Props = {
  paymentId: number;
  defaultStatus: string;
  defaultAdminNotes: string | null;
};

export function PaymentReviewForm({ paymentId, defaultStatus, defaultAdminNotes }: Props) {
  const [state, formAction, isPending] = useActionState(updatePayment, {} as Record<string, never>);
  const [, startTransitionLocal] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PaymentReviewFormValues>({
    resolver: zodResolver(paymentReviewSchema),
    defaultValues: {
      paymentId,
      status: defaultStatus as PaymentReviewFormValues["status"],
      admin_notes: defaultAdminNotes ?? "",
    },
  });

  useEffect(() => {
    if (!state?.error) return;
    setError("root", { type: "server", message: state.error });
  }, [state, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransitionLocal(() => {
      const formData = new FormData();
      formData.set("paymentId", values.paymentId.toString());
      formData.set("status", values.status);
      formData.set("admin_notes", values.admin_notes ?? "");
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
          <option value={PAYMENT_STATUS.PENDING}>Pending</option>
          <option value={PAYMENT_STATUS.COMPLETED}>Completed</option>
          <option value={PAYMENT_STATUS.REFUNDED}>Refunded</option>
          <option value={PAYMENT_STATUS.CANCELLED}>Cancelled</option>
        </select>
      </div>
      <div>
        <label htmlFor="admin_notes" className="text-sm font-semibold text-slate-700">
          Admin Notes
        </label>
        <textarea
          id="admin_notes"
          rows={6}
          placeholder="Add notes about this payment..."
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition-colors focus:border-slate-950"
          {...register("admin_notes")}
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
      >
        {isPending ? "Updating..." : "Update Payment"}
      </button>
    </form>
  );
}
