import {
  PaymentConfigError,
  PaymentRequestError,
  appOrigin,
  bookingCompleteUrl,
  createOrderId,
  nextCheckoutStep,
  readPayment,
  resumeCheckout,
  startCheckout,
  type CheckoutStep,
} from "@/app/api/payments/_lib";
import { findOwnBooking, replacePendingTracker, savePendingBooking, type OwnBooking } from "@/lib/app-actions";
import { confirmPaidTracker } from "@/lib/booking-confirm.server";
import { site } from "@/lib/site";

type CheckoutBody = {
  guideId?: unknown;
  guideName?: unknown;
  centerName?: unknown;
  serviceName?: unknown;
  visitId?: unknown;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

type CheckoutOutcome =
  | { type: "resume"; url: string }
  | { type: "checkout"; url: string; tracker: string; orderId: string }
  | { type: "error"; status: number; error: string };

function stepError(step: CheckoutStep, booking: OwnBooking | null): CheckoutOutcome | null {
  if (step === "blocked") {
    const paid = booking?.paymentState.trim().toLowerCase() === "paid";
    return {
      type: "error",
      status: 409,
      error: paid ? "This checklist is already unlocked. Open Bookings." : "A booking for this visit already exists. Open Bookings.",
    };
  }
  if (step === "review") {
    return {
      type: "error",
      status: 409,
      error: `This payment needs a review before the checklist can be unlocked. Email ${site.email}.`,
    };
  }
  return null;
}

function continueExistingCheckout(input: {
  tracker: string;
  visitId: string;
  origin: string;
}): CheckoutOutcome {
  const resumed = resumeCheckout({
    tracker: input.tracker,
    orderId: createOrderId(),
    guideId: input.visitId,
    origin: input.origin,
  });
  return { type: "checkout", url: resumed.checkoutUrl, tracker: resumed.tracker, orderId: resumed.orderId };
}

async function classifyBooking(booking: OwnBooking | null): Promise<CheckoutStep> {
  const pendingTracker = booking?.paymentState.trim().toLowerCase() === "pending" ? booking.tracker : null;
  if (!pendingTracker) return nextCheckoutStep(booking, null);
  try {
    const payment = await readPayment(pendingTracker);
    if (payment.verified) await confirmPaidTracker(pendingTracker);
    return nextCheckoutStep(booking, payment);
  } catch (error) {
    if (error instanceof PaymentConfigError) throw error;
    return nextCheckoutStep(booking, null);
  }
}

async function openCheckout(input: {
  visitId: string;
  guideName: string;
  centerName: string;
  serviceName: string;
  origin: string;
}): Promise<CheckoutOutcome> {
  const found = uuidPattern.test(input.visitId) ? await findOwnBooking(input.visitId) : { ok: true as const, booking: null };
  if (!found.ok) return { type: "error", status: 403, error: found.error };

  const step = await classifyBooking(found.booking);
  const refused = stepError(step, found.booking);
  if (refused) return refused;
  if (step === "resume") {
    if (!found.booking?.tracker) {
      return { type: "error", status: 409, error: "This checklist is already unlocked. Open Bookings." };
    }
    return { type: "resume", url: bookingCompleteUrl(input.origin, found.booking.tracker) };
  }
  if (step === "continue") {
    if (!found.booking?.tracker) {
      return { type: "error", status: 502, error: "Payment checkout could not be started. Please try again." };
    }
    return continueExistingCheckout({ tracker: found.booking.tracker, visitId: input.visitId, origin: input.origin });
  }

  const started = await startCheckout({
    orderId: createOrderId(),
    guideId: input.visitId,
    guideName: input.guideName,
    centerName: input.centerName,
    serviceName: input.serviceName,
    origin: input.origin,
  });

  if (!uuidPattern.test(input.visitId)) {
    return { type: "checkout", url: started.checkoutUrl, tracker: started.tracker, orderId: started.orderId };
  }

  const bookingId = step === "replace" ? found.booking?.id ?? null : null;
  const saved = bookingId
    ? await replacePendingTracker(bookingId, started.tracker)
    : await savePendingBooking(input.visitId, started.tracker);

  if (!saved.ok && saved.duplicate) {
    const again = await findOwnBooking(input.visitId);
    if (!again.ok) return { type: "error", status: 403, error: again.error };
    const next = await classifyBooking(again.booking);
    const againRefused = stepError(next, again.booking);
    if (againRefused) return againRefused;
    if (next === "resume") {
      if (!again.booking?.tracker) {
        return { type: "error", status: 409, error: "This checklist is already unlocked. Open Bookings." };
      }
      return { type: "resume", url: bookingCompleteUrl(input.origin, again.booking.tracker) };
    }
    if (next === "continue") {
      if (!again.booking?.tracker) {
        return { type: "error", status: 502, error: "Payment checkout could not be started. Please try again." };
      }
      return continueExistingCheckout({ tracker: again.booking.tracker, visitId: input.visitId, origin: input.origin });
    }
    if (next === "replace" && again.booking) {
      const replaced = await replacePendingTracker(again.booking.id, started.tracker);
      if (!replaced.ok) return { type: "error", status: 502, error: replaced.error };
      return { type: "checkout", url: started.checkoutUrl, tracker: started.tracker, orderId: started.orderId };
    }
    return { type: "error", status: 502, error: "Payment checkout could not be started. Please try again." };
  }

  if (!saved.ok) return { type: "error", status: bookingId ? 502 : 403, error: saved.error };
  return { type: "checkout", url: started.checkoutUrl, tracker: started.tracker, orderId: started.orderId };
}

export async function POST(request: Request) {
  let body: CheckoutBody;
  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return Response.json({ error: "The booking details were not valid." }, { status: 400 });
  }

  const guideId = text(body.guideId);
  const guideName = text(body.guideName);
  const centerName = text(body.centerName);
  const serviceName = text(body.serviceName);
  const visitId = text(body.visitId) || (uuidPattern.test(guideId) ? guideId : "");
  if ((!guideId && !visitId) || !guideName || !centerName || !serviceName) {
    return Response.json({ error: "The booking details were not valid." }, { status: 400 });
  }

  try {
    const outcome = await openCheckout({
      visitId: visitId || guideId,
      guideName,
      centerName,
      serviceName,
      origin: appOrigin(request),
    });
    if (outcome.type === "error") return Response.json({ error: outcome.error }, { status: outcome.status });
    if (outcome.type === "resume") return Response.json({ resumeUrl: outcome.url });
    return Response.json({
      checkoutUrl: outcome.url,
      tracker: outcome.tracker,
      orderId: outcome.orderId,
    });
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof PaymentRequestError) {
      return Response.json({ error: error.message }, { status: 502 });
    }
    return Response.json({ error: "Payment checkout could not be started. Please try again." }, { status: 502 });
  }
}
