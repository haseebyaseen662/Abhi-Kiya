import { PaymentConfigError, BOOKING_PKR, readPayment, trackerSignatureIsValid } from "@/app/api/payments/_lib";
import { confirmPaidTracker, readConfirmedBooking } from "@/lib/booking-confirm.server";

async function confirmedPayload(tracker: string, status: string) {
  await confirmPaidTracker(tracker);
  const booking = await readConfirmedBooking(tracker);
  return {
    verified: true,
    status,
    tracker,
    amountPkr: BOOKING_PKR,
    booking,
  };
}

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
      if (verified) return Response.json(await confirmedPayload(tracker, payment.status));
      return Response.json({
        ...payment,
        verified: false,
        status: payment.status,
        booking: null,
      });
    } catch (error) {
      if (error instanceof PaymentConfigError) throw error;
      if (signatureOk) return Response.json(await confirmedPayload(tracker, "signed"));
      return Response.json({ verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR, booking: null });
    }
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    return Response.json({ verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR, booking: null });
  }
}
