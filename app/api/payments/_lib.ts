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

type OrderTransaction = {
  tracker?: string;
  amount?: number | string;
  currency?: string;
};

/** Tracker created by `/order/v1/init`. Amount is in rupees, not paisa. */
type OrderBody = {
  data?: {
    token?: string;
    state?: string;
    amount?: number | string;
    currency?: string;
    environment?: string;
    client?: string;
    transaction?: OrderTransaction | null;
  } | null;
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

function currencyIsPkr(currency: string | undefined) {
  return (currency ?? "").trim().toUpperCase() === "PKR";
}

/**
 * Confirm a `/order/v1/init` tracker from `GET /order/v1/{tracker}`.
 * A settled Rs 50 payment needs the matching token, PKR amount, and a capture
 * for that same tracker. TRACKER_STARTED and a missing capture stay unpaid.
 */
export function parseOrderPayment(
  report: OrderBody,
  tracker: string,
  expected: { apiKey: string; environment: "sandbox" | "production" },
) {
  const data = report.data ?? undefined;
  const status = firstText(data?.state);
  const amount = asAmount(data?.amount);
  const transaction = data?.transaction ?? undefined;
  const tokenMatches = data?.token === tracker;
  const clientMatches = data?.client === expected.apiKey;
  const environmentMatches = data?.environment === expected.environment;
  const captureMatches =
    transaction?.tracker === tracker &&
    currencyIsPkr(transaction.currency) &&
    amountIsBooking(asAmount(transaction.amount));
  const paid =
    tokenMatches &&
    clientMatches &&
    environmentMatches &&
    currencyIsPkr(data?.currency) &&
    paymentLooksSettled(status) &&
    amount !== undefined &&
    amountIsBooking(amount) &&
    captureMatches;
  return { status, verified: paid, tracker, amountPkr: BOOKING_PKR };
}

export function inspectOrderPayment(
  report: OrderBody,
  tracker: string,
  expected: { apiKey: string; environment: "sandbox" | "production" },
) {
  const payment = parseOrderPayment(report, tracker, expected);
  return { payment, amount: asAmount(report.data?.amount) ?? null };
}

export type PaymentInspection = {
  payment: ReturnType<typeof parsePaymentReport>;
  amount: number | null;
  requestFailed: boolean;
  httpStatus: number | null;
  failure: PaymentRequestFailure | "unreadable" | null;
  reporterRequestFailed: boolean;
  reporterHttpStatus: number | null;
  reporterFailure: PaymentRequestFailure | "unreadable" | null;
  orderLookupUsed: boolean;
  orderLookupHttpStatus: number | null;
};

function unavailableInspection(
  tracker: string,
  reporter: { httpStatus: number | null; failure: PaymentRequestFailure | "unreadable" | null },
  orderLookupHttpStatus: number | null,
): PaymentInspection {
  return {
    payment: { status: "unavailable", verified: false, tracker, amountPkr: BOOKING_PKR },
    amount: null,
    requestFailed: true,
    httpStatus: reporter.httpStatus,
    failure: reporter.failure,
    reporterRequestFailed: true,
    reporterHttpStatus: reporter.httpStatus,
    reporterFailure: reporter.failure,
    orderLookupUsed: orderLookupHttpStatus != null,
    orderLookupHttpStatus,
  };
}

async function readReporter(keys: Keys, tracker: string) {
  const result = await processorExchange(keys, `/reporter/api/v1/payments/${encodeURIComponent(tracker)}`);
  const report = (result.json ?? {}) as ReporterBody;
  const inspected = inspectPaymentReport(report, tracker);
  return {
    payment: inspected.payment,
    amount: inspected.amount,
    httpStatus: result.httpStatus,
    unreadable: result.json == null,
  };
}

async function readOrderTracker(keys: Keys, tracker: string) {
  const result = await processorExchange(keys, `/order/v1/${encodeURIComponent(tracker)}`);
  const report = (result.json ?? {}) as OrderBody;
  const inspected = inspectOrderPayment(report, tracker, { apiKey: keys.apiKey, environment: keys.environment });
  return {
    payment: inspected.payment,
    amount: inspected.amount,
    httpStatus: result.httpStatus,
    unreadable: result.json == null,
  };
}

export async function readPayment(tracker: string) {
  const inspection = await inspectPayment(tracker);
  if (inspection.requestFailed) {
    throw new PaymentRequestError(undefined, {
      failure: inspection.failure === "unreadable" ? "http" : (inspection.failure ?? "http"),
      httpStatus: inspection.orderLookupHttpStatus ?? inspection.httpStatus,
    });
  }
  return inspection.payment;
}

/**
 * Read payment state for confirmation. The reporter is tried first. Trackers
 * created by `/order/v1/init` can be confirmed from `GET /order/v1/{tracker}`
 * when the reporter read fails. A missing signature is still acceptable only
 * after one of those reads shows a settled Rs 50 payment.
 */
export async function inspectPayment(tracker: string): Promise<PaymentInspection> {
  const keys = paymentKeys();
  let reporterHttpStatus: number | null = null;
  let reporterFailure: PaymentRequestFailure | "unreadable" | null = null;

  try {
    const reporter = await readReporter(keys, tracker);
    if (!reporter.unreadable) {
      return {
        payment: reporter.payment,
        amount: reporter.amount,
        requestFailed: false,
        httpStatus: reporter.httpStatus,
        failure: null,
        reporterRequestFailed: false,
        reporterHttpStatus: reporter.httpStatus,
        reporterFailure: null,
        orderLookupUsed: false,
        orderLookupHttpStatus: null,
      };
    }
    reporterHttpStatus = reporter.httpStatus;
    reporterFailure = "unreadable";
  } catch (error) {
    if (error instanceof PaymentConfigError) throw error;
    if (!(error instanceof PaymentRequestError)) throw error;
    reporterHttpStatus = error.httpStatus;
    reporterFailure = error.failure;
  }

  try {
    const order = await readOrderTracker(keys, tracker);
    if (order.unreadable) {
      return unavailableInspection(tracker, { httpStatus: reporterHttpStatus, failure: reporterFailure }, order.httpStatus);
    }
    return {
      payment: order.payment,
      amount: order.amount,
      requestFailed: false,
      httpStatus: order.httpStatus,
      failure: null,
      reporterRequestFailed: true,
      reporterHttpStatus,
      reporterFailure,
      orderLookupUsed: true,
      orderLookupHttpStatus: order.httpStatus,
    };
  } catch (error) {
    if (error instanceof PaymentConfigError) throw error;
    if (error instanceof PaymentRequestError) {
      return unavailableInspection(
        tracker,
        { httpStatus: reporterHttpStatus, failure: reporterFailure },
        error.httpStatus,
      );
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
  orderLookupUsed: boolean;
  orderLookupHttpStatus: number | null;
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
    orderLookupUsed: input.orderLookupUsed,
    orderLookupHttpStatus: input.orderLookupHttpStatus,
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
