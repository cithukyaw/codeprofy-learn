"use client";

import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { StudentPaymentFormProps } from "@/types/students";
import { formatPrice } from "@/lib/formatter.utils";
import { paymentSchema, type PaymentFormValues } from "./paymentSchema";

function buildFormData(values: PaymentFormValues): FormData {
  const formData = new FormData();

  formData.set("admissionId", values.admissionId.toString());
  formData.set("method", values.method);
  formData.set("remarks", values.remarks ?? "");

  if (values.receipt) {
    formData.set("receipt", values.receipt);
  }

  return formData;
}

const inputClass = (hasError: boolean): string =>
  `mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-white/10 focus:border-amber-300"
  }`;

const selectClass = (hasError: boolean): string =>
  `mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none transition-colors ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500"
      : "border-white/10 focus:border-amber-300"
  }`;

export default function PaymentForm({
  action,
  admissionId,
  amount,
  paymentMethods,
  accountInfo,
  qrCodes,
}: StudentPaymentFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      admissionId,
      method: "",
      remarks: "",
    },
  });

  const selectedMethod = watch("method");
  const accountNumber = selectedMethod ? accountInfo[selectedMethod] : "";
  const hasQrCode = selectedMethod ? qrCodes[selectedMethod] : false;

  useEffect(() => {
    if (!state.errors) return;

    for (const [field, messages] of Object.entries(state.errors)) {
      if (messages[0]) {
        setError(field as keyof PaymentFormValues, {
          type: "server",
          message: messages[0],
        });
      }
    }
  }, [state.errors, setError]);

  const onSubmit = handleSubmit((values) => {
    startTransition(() => {
      formAction(buildFormData(values));
    });
  });

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <div>
        <div className="text-sm font-semibold text-slate-200">Amount</div>
        <div className="mt-1 text-lg font-bold text-amber-300">{formatPrice(amount)}</div>
      </div>

      <div>
        <label htmlFor="method" className="text-sm font-semibold text-slate-200">
          Payment method
        </label>
        <select
          id="method"
          className={selectClass(!!errors.method)}
          {...register("method")}
        >
          <option value="">-- Select Payment Method --</option>
          {paymentMethods.map((pm) => (
            <option key={pm.value} value={pm.value}>{pm.label}</option>
          ))}
          { Object.keys(accountInfo).length === 0 &&
            <option value="cash">Cash</option>
          }
        </select>
        {errors.method && (
          <p className="mt-1 text-sm text-red-400">{errors.method.message}</p>
        )}
      </div>

      {selectedMethod && accountNumber && (
        <div className="rounded-lg border border-white/10 bg-slate-800/60 p-4 space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
              Account Number
            </p>
            <p className="text-md font-mono text-amber-300 break-all">{accountNumber}</p>
          </div>
          {hasQrCode && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Scan the QR Code
              </p>
              <img
                src={`/qr/${selectedMethod}.jpg`}
                alt=""
                width={200}
                height={200}
                className="rounded-lg"
              />
            </div>
          )}
          { Object.keys(accountInfo).length > 0 && (
            <div className="text-sm text-slate-400">Please make payment to the above account and upload the receipt screenshot below.</div>
          )}
        </div>
      )}

      <div>
        <label htmlFor="receipt" className="text-sm font-semibold text-slate-200">
          Upload Receipt
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*,.pdf"
          className={`mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-amber-400 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-950 ${errors.receipt ? 'border-red-400 bg-red-50 focus:border-red-500' : 'border-white/10 focus:border-amber-300'}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            setValue("receipt", file ?? undefined, { shouldValidate: !!file });
          }}
        />
        {errors.receipt && (
          <p className="mt-1 text-sm text-red-400">{errors.receipt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="remarks" className="text-sm font-semibold text-slate-200">
          Remarks
        </label>
        <textarea
          id="remarks"
          rows={5}
          placeholder="Add any notes for the admin team"
          className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-amber-300"
          {...register("remarks")}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300"
      >
        {pending ? "Submitting..." : "Submit Payment"}
      </button>
    </form>
  );
}
