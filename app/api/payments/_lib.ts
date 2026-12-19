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

export type PaymentRequestFailure = "network" | "timeout" | "http";

export class PaymentRequestError extends Error {
  readonly failure: PaymentRequestFailure;
  readonly httpStatus: number | null;

  constructor(
    message = "Payment checkout could not be started. Please try again.",
    details?: { failure?: PaymentRequestFailure; httpStatus?: number | null },
  ) {
    super(message);
    this.failure = details?.failure ?? "network";
    this.httpStatus = details?.httpStatus ?? null;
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

type InitBody = {
  data?: { token?: string };
};

type QuoteAmount = { currency?: string; amount?: number | string };

type PurchaseTotals = {
  quote_amount?: QuoteAmount;
  base_amount?: QuoteAmount;
};

type ReporterBody = {
  data?: {
    state?: string;
    status?: string;
    amount?: number | string;
    purchase_totals?: PurchaseTotals;
    charge?: { amount?: QuoteAmount; capture?: { totals?: QuoteAmount } };
    tracker?: {
      token?: string;
      state?: string;
      status?: string;
      purchase_totals?: PurchaseTotals;
    };
  };
  tracker?: { state?: string; status?: string; token?: string; purchase_totals?: PurchaseTotals };
  state?: string;
  status?: string;
};

const PAYMENT_FETCH_MS = 8000;

function paymentSignal(existing?: AbortSignal | null) {
  const timeout = AbortSignal.timeout(PAYMENT_FETCH_MS);
  return existing ? AbortSignal.any([existing, timeout]) : timeout;
}

function requestFailure(error: unknown): PaymentRequestFailure {
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) return "timeout";
  return "network";
}

async function processorExchange(keys: Keys, path: string, init?: RequestInit) {
  let response: Response;
  try {
    response = await fetch(`${keys.host}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        "X-SFPY-MERCHANT-SECRET": keys.secretKey,
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
      signal: paymentSignal(init?.signal),
    });
  } catch (error) {
    throw new PaymentRequestError(undefined, { failure: requestFailure(error) });
  }
  const text = await response.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      json = null;
    }
  }
  if (!response.ok) {
    throw new PaymentRequestError(undefined, { failure: "http", httpStatus: response.status });
  }
  return { json, httpStatus: response.status };
}

async function processorFetch(keys: Keys, path: string, init?: RequestInit) {
  const result = await processorExchange(keys, path, init);
  return result.json;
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
  let response: Response;
  try {
    response = await fetch(`${keys.host}/order/v1/init`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client: keys.apiKey,
        amount: BOOKING_PKR,
        currency: "PKR",
        environment: keys.environment,
      }),
      cache: "no-store",
      signal: paymentSignal(),
    });
  } catch {
    throw new PaymentRequestError();
  }
  const session = (await response.json().catch(() => null)) as InitBody | null;
  const tracker = session?.data?.token;
  if (!response.ok || !tracker) {
    console.error("checkout init failed", response.status);
    throw new PaymentRequestError();
  }

  return resumeCheckout({
    tracker,
    orderId: input.orderId,
    guideId: input.guideId,
    origin: input.origin,
  });
}

/** Reopen hosted checkout for an existing tracker. Does not start a new payment session. */
export function resumeCheckout(input: { tracker: string; orderId: string; guideId: string; origin: string }) {
  const keys = paymentKeys();
  const redirectUrl = new URL("/app/booking/complete", input.origin).toString();
  const cancel = new URL("/app/booking/cancelled", input.origin);
  cancel.searchParams.set("order_id", input.orderId);
  cancel.searchParams.set("guide_id", input.guideId);

  const checkoutUrl = buildCheckoutPayUrl({
    host: keys.host,
    environment: keys.environment,
    tracker: input.tracker,
    orderId: input.orderId,
    redirectUrl,
    cancelUrl: cancel.toString(),
  });

  return { checkoutUrl, tracker: input.tracker, orderId: input.orderId };
}

function asAmount(value: number | string | undefined) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function amountIsBooking(amount: number | undefined) {
  return amount === BOOKING_MINOR || amount === BOOKING_PKR;
}

const SETTLED_STATES = new Set(["TRACKER_ENDED", "PAID", "PAYMENT_SUCCEEDED"]);

export function paymentLooksSettled(status: string) {
  return SETTLED_STATES.has(status.trim().toUpperCase());
}

export type CheckoutStep = "create" | "replace" | "continue" | "resume" | "review" | "blocked";

const CLOSED_UNPAID_STATES = new Set(["TRACKER_CANCELLED", "TRACKER_EXPIRED", "TRACKER_VOIDED", "TRACKER_REVERSED"]);

export function paymentSessionClosed(status: string) {
  return CLOSED_UNPAID_STATES.has(status.trim().toUpperCase());
}

/** What a second attempt should do for a seeker and visit. `earlierPayment` is null when the status could not be read. */
export function nextCheckoutStep(
  booking: { paymentState: string; tracker: string | null } | null,
  earlierPayment: { verified: boolean; status: string } | null,
): CheckoutStep {
  if (!booking) return "create";
  const state = booking.paymentState.trim().toLowerCase();
  if (state === "paid") return booking.tracker ? "resume" : "blocked";
  if (state !== "pending") return "blocked";
  if (!booking.tracker) return "replace";
  if (!earlierPayment) return "continue";
  if (earlierPayment.verified) return "resume";
  if (paymentLooksSettled(earlierPayment.status)) return "review";
  if (paymentSessionClosed(earlierPayment.status)) return "replace";
  return "continue";
}

/**
 * Hosted checkout stays on its success screen unless `webhooks=true`
 * (platform sources such as shopify, woocommerce, and magento2 are the other paths).
 * With `webhooks=true` the browser GETs `redirect_url?order_id&tracker` and sends no signature.
 * `redirect_url` must not already contain a query string, because the success screen appends `?`.
 */
export function buildCheckoutPayUrl(input: {
  host: string;
  environment: "sandbox" | "production";
  tracker: string;
  orderId: string;
  redirectUrl: string;
  cancelUrl: string;
}) {
  const params = new URLSearchParams({
    env: input.environment,
    beacon: input.tracker,
    source: "custom",
    order_id: input.orderId,
    webhooks: "true",
    redirect_url: input.redirectUrl,
    cancel_url: input.cancelUrl,
  });
  return `${input.host}/checkout/pay?${params.toString()}`;
}

export function bookingCompleteUrl(origin: string, tracker: string) {
  const url = new URL("/app/booking/complete", origin);
  url.searchParams.set("tracker", tracker);
  return url.toString();
}

function firstText(...values: Array<string | undefined>) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "unknown";
}

function reporterAmount(report: ReporterBody) {
  return asAmount(
    report.data?.purchase_totals?.quote_amount?.amount ??
      report.data?.tracker?.purchase_totals?.quote_amount?.amount ??
      report.tracker?.purchase_totals?.quote_amount?.amount ??
      report.data?.purchase_totals?.base_amount?.amount ??
      report.data?.tracker?.purchase_totals?.base_amount?.amount ??
      report.data?.charge?.capture?.totals?.amount ??
      report.data?.charge?.amount?.amount ??
      report.data?.amount,
  );
}

/** Read the settled state and Rs 50 amount from the known reporter response shapes. */
export function parsePaymentReport(report: ReporterBody, tracker: string) {
  const state = firstText(
    report.data?.state,
    report.data?.tracker?.state,
    report.tracker?.state,
    report.state,
    report.data?.status,
    report.data?.tracker?.status,
    report.tracker?.status,
    report.status,
  );
  const amount = reporterAmount(report);
  const paid = paymentLooksSettled(state) && (amount === undefined || amountIsBooking(amount));
  return { status: state, verified: paid, tracker, amountPkr: BOOKING_PKR };
}

/** Same parse as confirmation, plus the amount the reporter actually returned. */
export function inspectPaymentReport(report: ReporterBody, tracker: string) {
  const payment = parsePaymentReport(report, tracker);
  return { payment, amount: reporterAmount(report) ?? null };
}

export type PaymentInspection = {
  payment: ReturnType<typeof parsePaymentReport>;
  amount: number | null;
  requestFailed: boolean;
  httpStatus: number | null;
  failure: PaymentRequestFailure | "unreadable" | null;
};

export async function readPayment(tracker: string) {
  const keys = paymentKeys();
  const report = (await processorFetch(keys, `/reporter/api/v1/payments/${encodeURIComponent(tracker)}`)) as ReporterBody;
  return parsePaymentReport(report ?? {}, tracker);
}

/** Read the reporter for confirmation logging. Does not change the parsed payment decision. */
export async function inspectPayment(tracker: string): Promise<PaymentInspection> {
  const keys = paymentKeys();
  try {
    const result = await processorExchange(keys, `/reporter/api/v1/payments/${encodeURIComponent(tracker)}`);
    const report = (result.json ?? {}) as ReporterBody;
    const inspected = inspectPaymentReport(report, tracker);
    return {
      payment: inspected.payment,
      amount: inspected.amount,
      requestFailed: false,
      httpStatus: result.httpStatus,
      failure: result.json == null ? "unreadable" : null,
    };
  } catch (error) {
    if (error instanceof PaymentConfigError) throw error;
    if (error instanceof PaymentRequestError) {
      return {
        payment: { status: "unavailable", verified: false, tracker, amountPkr: BOOKING_PKR },
        amount: null,
        requestFailed: true,
        httpStatus: error.httpStatus,
        failure: error.failure,
      };
    }
    throw error;
  }
}

export type PaymentVerifyLog = {
  event: "payment_verify";
  tracker: string;
  signaturePresent: boolean;
  signatureValid: boolean;
  safepayRequestFailed: boolean;
  safepayHttpStatus: number | null;
  safepayFailure: PaymentRequestFailure | "unreadable" | "config" | null;
  state: string | null;
  amount: number | null;
  paymentVerified: boolean | null;
  verified: boolean;
};

/** Diagnostic fields only. Never include secrets, signatures, card data, or personal details. */
export function paymentVerifyLog(input: Omit<PaymentVerifyLog, "event">): PaymentVerifyLog {
  return {
    event: "payment_verify",
    tracker: input.tracker,
    signaturePresent: input.signaturePresent,
    signatureValid: input.signatureValid,
    safepayRequestFailed: input.safepayRequestFailed,
    safepayHttpStatus: input.safepayHttpStatus,
    safepayFailure: input.safepayFailure,
    state: input.state,
    amount: input.amount,
    paymentVerified: input.paymentVerified,
    verified: input.verified,
  };
}

export function writePaymentVerifyLog(input: Omit<PaymentVerifyLog, "event">) {
  console.info(JSON.stringify(paymentVerifyLog(input)));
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
  return signaturesMatch(hmacHex(tracker, keys.secretKey, "sha256"), signature);
}
