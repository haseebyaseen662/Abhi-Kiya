import { PaymentConfigError, BOOKING_PKR, readPayment, trackerSignatureIsValid } from "@/app/api/payments/_lib";
import { confirmPaidTracker } from "@/lib/app-actions";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tracker = url.searchParams.get("tracker")?.trim() ?? "";
  const signature = url.searchParams.get("sig")?.trim() ?? "";
  if (!tracker) {
    return Response.json({ error: "A payment reference is required." }, { status: 400 });
  }

  try {
    const signatureOk = signature ? trackerSignatureIsValid(tracker, signature) : false;
    try {
      const payment = await readPayment(tracker);
      const verified = signatureOk || payment.verified;
      if (verified) await confirmPaidTracker(tracker);
      return Response.json({
        ...payment,
        verified,
        status: payment.status,
      });
    } catch (error) {
      if (error instanceof PaymentConfigError) throw error;
      if (signatureOk) {
        await confirmPaidTracker(tracker);
        return Response.json({ verified: true, status: "signed", tracker, amountPkr: BOOKING_PKR });
      }
      return Response.json({ verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR });
    }
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    return Response.json({ verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR });
  }
}
