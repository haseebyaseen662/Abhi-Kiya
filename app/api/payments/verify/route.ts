import { PaymentConfigError, BOOKING_PKR, readPayment, trackerSignatureIsValid } from "@/app/api/payments/_lib";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tracker = url.searchParams.get("tracker")?.trim() ?? "";
  const signature = url.searchParams.get("sig")?.trim() ?? "";
  if (!tracker) {
    return Response.json({ error: "A payment reference is required." }, { status: 400 });
  }

  try {
    if (signature && !trackerSignatureIsValid(tracker, signature)) {
      return Response.json({ verified: false, status: "unverified", tracker, amountPkr: BOOKING_PKR });
    }
    const payment = await readPayment(tracker);
    return Response.json(payment);
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    return Response.json({ verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR });
  }
}
