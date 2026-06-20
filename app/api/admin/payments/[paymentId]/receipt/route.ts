import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/admin-auth";
import {BLOB_ACCESS} from "@/lib/constants";
import { getPaymentReceipt } from "@/services/payments.service";

type RouteContext = { params: Promise<{ paymentId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await adminAuth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { paymentId: paymentIdParam } = await params;
  const paymentId = Number.parseInt(paymentIdParam, 10);
  if (!Number.isFinite(paymentId)) {
    return NextResponse.json({ error: "Invalid payment ID" }, { status: 400 });
  }

  const payment = await getPaymentReceipt(paymentId);

  if (!payment?.receipt) {
    return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  }

  const blob = await get(payment.receipt, { access: BLOB_ACCESS });
  if (!blob?.stream) {
    return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  }

  return new NextResponse(blob.stream, {
    headers: {
      "Content-Type": blob.blob.contentType ?? "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
