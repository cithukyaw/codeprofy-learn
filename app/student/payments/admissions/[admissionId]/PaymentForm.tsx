"use client";

import {startTransition, useActionState, useState} from "react";
import type {StudentPaymentFormProps} from "@/types/students";
import {formatPrice} from "@/lib/formatter.utils";

export default function PaymentForm({
  action,
  admissionId,
  amount,
  paymentMethods,
  accountInfo,
  qrCodes,
}: StudentPaymentFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [selectedMethod, setSelectedMethod] = useState("");
  const [remarks, setRemarks] = useState("");

  const accountNumber = selectedMethod ? accountInfo[selectedMethod] : "";
  const hasQrCode = selectedMethod ? qrCodes[selectedMethod] : false;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        startTransition(() => {
          formAction(formData);
        });
      }}
      className="mt-6 space-y-5"
    >
      <input type="hidden" name="admissionId" value={admissionId} />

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
          name="method"
          value={selectedMethod}
          onChange={(e) => setSelectedMethod(e.target.value)}
          className={`mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none transition-colors ${state?.errors?.method ? 'border-red-400 bg-red-50 focus:border-red-500' : 'border-white/10 focus:border-amber-300'}`}
        >
          <option value="">-- Select Payment Method --</option>
          {paymentMethods.map((pm) => (
            <option key={pm.value} value={pm.value}>{pm.label}</option>
          ))}
          { Object.keys(accountInfo).length === 0 &&
            <option value="cash">Cash</option>
          }
        </select>
        {state?.errors?.method && (
          <p className="mt-1 text-sm text-red-400">{state.errors.method[0]}</p>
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
          name="receipt"
          type="file"
          accept="image/*,.pdf"
          className={`mt-2 w-full rounded-lg border bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-amber-400 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-950 ${state?.errors?.receipt ? 'border-red-400 bg-red-50 focus:border-red-500' : 'border-white/10 focus:border-amber-300'}`}
        />
        {state?.errors?.receipt && (
          <p className="mt-1 text-sm text-red-400">{state.errors.receipt[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="remarks" className="text-sm font-semibold text-slate-200">
          Remarks
        </label>
        <textarea
          id="remarks"
          name="remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          rows={5}
          placeholder="Add any notes for the admin team"
          className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-amber-300"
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
