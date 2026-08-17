'use client';

import {useTopLoader} from "nextjs-toploader";

export function PaymentRequestButton () {
  const loader = useTopLoader()

  return (
    <button
      type="submit"
      className="inline-flex w-full items-center justify-center rounded-lg bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600"
      onClick={() => loader.start()}
    >
      Request Payment
    </button>
  )
}
