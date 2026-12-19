import { PaymentConfigError, webhookSignatureIsValid } from "@/app/api/payments/_lib";
import { confirmPaidTracker } from "@/lib/booking-confirm.server";

type PaymentEvent = {
  type?: string;
  data?: { tracker?: string; state?: string };
};

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-sfpy-signature") ?? "";

  try {
    if (!signature || !webhookSignatureIsValid(rawBody, signature)) {
      return new Response("Invalid signature", { status: 401 });
    }
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    return new Response("Invalid signature", { status: 401 });
  }

  let event: PaymentEvent = {};
  try {
    event = JSON.parse(rawBody) as PaymentEvent;
  } catch {
    event = {};
  }

  if (event.type === "payment.succeeded" && event.data?.tracker) {
    await confirmPaidTracker(event.data.tracker);
  }

  return new Response("OK", { status: 200 });
}
