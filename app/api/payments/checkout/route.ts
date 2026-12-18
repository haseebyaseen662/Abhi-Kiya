import { PaymentConfigError, PaymentRequestError, appOrigin, createOrderId, startCheckout } from "@/app/api/payments/_lib";
import { savePendingBooking } from "@/lib/app-actions";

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
    const started = await startCheckout({
      orderId: createOrderId(),
      guideId: visitId || guideId,
      guideName,
      centerName,
      serviceName,
      origin: appOrigin(request),
    });
    if (uuidPattern.test(visitId)) {
      const saved = await savePendingBooking(visitId, started.tracker);
      if (!saved.ok) return Response.json({ error: saved.error }, { status: 403 });
    }
    return Response.json({
      checkoutUrl: started.checkoutUrl,
      tracker: started.tracker,
      orderId: started.orderId,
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
