import {
  BOOKING_PKR,
  PaymentConfigError,
  inspectPayment,
  trackerSignatureIsValid,
  writePaymentVerifyLog,
} from "@/app/api/payments/_lib";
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

function unavailablePayload(tracker: string) {
  return { verified: false, status: "unavailable", tracker, amountPkr: BOOKING_PKR, booking: null };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tracker = url.searchParams.get("tracker")?.trim() ?? "";
  const signature = url.searchParams.get("sig")?.trim() ?? "";
  if (!tracker) {
    return Response.json({ error: "A payment reference is required." }, { status: 400 });
  }

  const alreadyPaid = await readConfirmedBooking(tracker);
  if (alreadyPaid) {
    return Response.json({
      verified: true,
      status: "paid",
      tracker,
      amountPkr: BOOKING_PKR,
      booking: alreadyPaid,
    });
  }

  const signaturePresent = Boolean(signature);
  let signatureValid = false;

  try {
    signatureValid = signaturePresent ? trackerSignatureIsValid(tracker, signature) : false;
    try {
      const inspection = await inspectPayment(tracker);
      if (inspection.requestFailed) {
        const verified = signatureValid;
        writePaymentVerifyLog({
          tracker,
          signaturePresent,
          signatureValid,
          safepayRequestFailed: true,
          safepayHttpStatus: inspection.reporterHttpStatus,
          safepayFailure: inspection.reporterFailure,
          orderLookupUsed: inspection.orderLookupUsed,
          orderLookupHttpStatus: inspection.orderLookupHttpStatus,
          state: inspection.payment.status,
          amount: inspection.amount,
          paymentVerified: false,
          verified,
        });
        if (signatureValid) return Response.json(await confirmedPayload(tracker, "signed"));
        return Response.json(unavailablePayload(tracker));
      }

      const payment = inspection.payment;
      const verified = signatureValid || payment.verified;
      writePaymentVerifyLog({
        tracker,
        signaturePresent,
        signatureValid,
        safepayRequestFailed: inspection.reporterRequestFailed,
        safepayHttpStatus: inspection.reporterHttpStatus,
        safepayFailure: inspection.reporterFailure,
        orderLookupUsed: inspection.orderLookupUsed,
        orderLookupHttpStatus: inspection.orderLookupHttpStatus,
        state: payment.status,
        amount: inspection.amount,
        paymentVerified: payment.verified,
        verified,
      });
      if (verified) return Response.json(await confirmedPayload(tracker, payment.status));
      return Response.json({
        ...payment,
        verified: false,
        status: payment.status,
        booking: null,
      });
    } catch (error) {
      if (error instanceof PaymentConfigError) throw error;
      writePaymentVerifyLog({
        tracker,
        signaturePresent,
        signatureValid,
        safepayRequestFailed: true,
        safepayHttpStatus: null,
        safepayFailure: "network",
        orderLookupUsed: false,
        orderLookupHttpStatus: null,
        state: "unavailable",
        amount: null,
        paymentVerified: false,
        verified: signatureValid,
      });
      if (signatureValid) return Response.json(await confirmedPayload(tracker, "signed"));
      return Response.json(unavailablePayload(tracker));
    }
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      writePaymentVerifyLog({
        tracker,
        signaturePresent,
        signatureValid,
        safepayRequestFailed: true,
        safepayHttpStatus: null,
        safepayFailure: "config",
        orderLookupUsed: false,
        orderLookupHttpStatus: null,
        state: null,
        amount: null,
        paymentVerified: null,
        verified: false,
      });
      return Response.json({ error: error.message }, { status: 503 });
    }
    return Response.json(unavailablePayload(tracker));
  }
}
