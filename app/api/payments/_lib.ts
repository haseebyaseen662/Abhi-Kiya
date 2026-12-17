import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const BOOKING_PKR = 50;
/** Lowest currency unit. Rs 50 is 5,000 paisa. */
export const BOOKING_MINOR = 5000;

const SANDBOX_HOST = "https://sandbox.api.getsafepay.com";
const LIVE_HOST = "https://api.getsafepay.com";

export class PaymentConfigError extends Error {
  constructor() {
    super("Payment checkout is being configured. Please try again shortly.");
  }
}

export class PaymentRequestError extends Error {
  constructor(message = "Payment checkout could not be started. Please try again.") {
    super(message);
  }
}

type Keys = { apiKey: string; secretKey: string; webhookSecret: string; host: string; environment: "sandbox" | "production" };

export function paymentKeys(): Keys {
  const apiKey = process.env.SAFEPAY_API_KEY?.trim() ?? "";
  const secretKey = process.env.SAFEPAY_SECRET_KEY?.trim() ?? "";
  if (!apiKey || !secretKey) throw new PaymentConfigError();
  const environment = process.env.SAFEPAY_ENV?.trim() === "production" ? "production" : "sandbox";
  return {
    apiKey,
    secretKey,
    webhookSecret: process.env.SAFEPAY_WEBHOOK_SECRET?.trim() || secretKey,
    host: environment === "production" ? LIVE_HOST : SANDBOX_HOST,
    environment,
  };
}

export function appOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return "https://abhi-kiya.vercel.app";
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export function createOrderId() {
  return `bk_${randomUUID()}`;
}

type SessionBody = {
  data?: { tracker?: { token?: string } };
};

type ReporterBody = {
  data?: {
    tracker?: {
      token?: string;
      state?: string;
      purchase_totals?: { quote_amount?: { currency?: string; amount?: number } };
    };
  };
  tracker?: { state?: string; token?: string };
  state?: string;
};

async function processorFetch(keys: Keys, path: string, init?: RequestInit) {
  const response = await fetch(`${keys.host}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      "X-SFPY-MERCHANT-SECRET": keys.secretKey,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const text = await response.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      json = null;
    }
  }
  if (!response.ok) throw new PaymentRequestError();
  return json;
}

export async function startCheckout(input: {
  orderId: string;
  guideId: string;
  guideName: string;
  centerName: string;
  serviceName: string;
  origin: string;
}) {
  const keys = paymentKeys();
  const session = (await processorFetch(keys, "/order/payments/v3/", {
    method: "POST",
    body: JSON.stringify({
      merchant_api_key: keys.apiKey,
      intent: "CYBERSOURCE",
      mode: "payment",
      entry_mode: "raw",
      currency: "PKR",
      amount: BOOKING_MINOR,
      include_fees: false,
      metadata: {
        source: "hosted",
        order_id: input.orderId,
        guide_id: input.guideId,
        guide_name: input.guideName,
        center_name: input.centerName,
        service_name: input.serviceName,
      },
    }),
  })) as SessionBody;

  const tracker = session.data?.tracker?.token;
  if (!tracker) throw new PaymentRequestError();

  const passport = (await processorFetch(keys, "/client/passport/v1/token", {
    method: "POST",
    body: JSON.stringify({}),
  })) as { data?: string };

  const tbt = typeof passport.data === "string" ? passport.data : "";
  if (!tbt) throw new PaymentRequestError();

  const redirect = new URL("/app/booking/complete", input.origin);
  redirect.searchParams.set("order_id", input.orderId);
  redirect.searchParams.set("guide_id", input.guideId);

  const cancel = new URL("/app/booking/cancelled", input.origin);
  cancel.searchParams.set("order_id", input.orderId);

  const checkout = new URL("/embedded/", keys.host);
  checkout.searchParams.set("environment", keys.environment);
  checkout.searchParams.set("tracker", tracker);
  checkout.searchParams.set("tbt", tbt);
  checkout.searchParams.set("source", "hosted");
  checkout.searchParams.set("redirect_url", redirect.toString());
  checkout.searchParams.set("cancel_url", cancel.toString());

  return { checkoutUrl: checkout.toString(), tracker, orderId: input.orderId };
}

function amountIsBooking(amount: number | undefined) {
  return amount === BOOKING_MINOR || amount === BOOKING_PKR;
}

export async function readPayment(tracker: string) {
  const keys = paymentKeys();
  const report = (await processorFetch(keys, `/reporter/api/v1/payments/${encodeURIComponent(tracker)}`)) as ReporterBody;
  const state = report.data?.tracker?.state ?? report.tracker?.state ?? report.state ?? "unknown";
  const amount = report.data?.tracker?.purchase_totals?.quote_amount?.amount;
  const paid = state === "TRACKER_ENDED" && (amount === undefined || amountIsBooking(amount));
  return { status: state, verified: paid, tracker, amountPkr: BOOKING_PKR };
}

export function signaturesMatch(expectedHex: string, provided: string) {
  const left = Buffer.from(expectedHex.toLowerCase());
  const right = Buffer.from(provided.trim().toLowerCase());
  if (left.length === 0 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function hmacHex(payload: string, secret: string, algorithm: "sha256" | "sha512") {
  return createHmac(algorithm, secret).update(payload).digest("hex");
}

/** Live webhooks are signed with SHA-512. SHA-256 is accepted for the requested compatibility check. */
export function webhookSignatureIsValid(rawBody: string, signature: string) {
  const keys = paymentKeys();
  const provided = signature.trim();
  return (
    signaturesMatch(hmacHex(rawBody, keys.webhookSecret, "sha512"), provided) ||
    signaturesMatch(hmacHex(rawBody, keys.webhookSecret, "sha256"), provided)
  );
}

export function trackerSignatureIsValid(tracker: string, signature: string) {
  const keys = paymentKeys();
  return signaturesMatch(hmacHex(tracker, keys.webhookSecret, "sha256"), signature);
}
