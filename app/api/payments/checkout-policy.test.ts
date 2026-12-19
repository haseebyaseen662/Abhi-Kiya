import assert from "node:assert/strict";
import test from "node:test";

import { bookingCompleteUrl, buildCheckoutPayUrl, inspectPayment, inspectPaymentReport, nextCheckoutStep, parseOrderPayment, parsePaymentReport, paymentLooksSettled, paymentSessionClosed, paymentVerifyLog } from "./_lib.ts";
import { shouldConvertCheckoutReturn } from "../../../lib/checkout-return.ts";

test("hosted checkout redirects only when webhooks=true and the return URL has no query", () => {
  const redirectUrl = "https://abhi-kiya.vercel.app/app/booking/complete";
  const checkout = new URL(
    buildCheckoutPayUrl({
      host: "https://sandbox.api.getsafepay.com",
      environment: "sandbox",
      tracker: "track_demo",
      orderId: "bk_demo",
      redirectUrl,
      cancelUrl: "https://abhi-kiya.vercel.app/app/booking/cancelled?order_id=bk_demo",
    }),
  );

  assert.equal(checkout.origin + checkout.pathname, "https://sandbox.api.getsafepay.com/checkout/pay");
  assert.equal(checkout.searchParams.get("webhooks"), "true");
  assert.equal(checkout.searchParams.get("source"), "custom");
  assert.equal(checkout.searchParams.get("beacon"), "track_demo");
  assert.equal(checkout.searchParams.get("order_id"), "bk_demo");

  const redirect = new URL(checkout.searchParams.get("redirect_url") ?? "");
  assert.equal(redirect.toString(), redirectUrl);
  assert.equal(redirect.search, "");
});

test("a return link carries the tracker and does not imply the payment is paid", () => {
  const url = new URL(bookingCompleteUrl("https://abhi-kiya.vercel.app", "track_demo"));
  assert.equal(url.pathname, "/app/booking/complete");
  assert.equal(url.searchParams.get("tracker"), "track_demo");
  assert.equal(url.searchParams.get("sig"), null);
});

test("an existing unpaid booking can continue to checkout without a second booking", () => {
  const pending = { paymentState: "pending", tracker: "track_old" };
  assert.equal(nextCheckoutStep(null, null), "create");
  assert.equal(nextCheckoutStep({ paymentState: "paid", tracker: "track_old" }, null), "resume");
  assert.equal(nextCheckoutStep({ paymentState: "paid", tracker: null }, null), "blocked");
  assert.equal(nextCheckoutStep(pending, null), "continue");
  assert.equal(nextCheckoutStep(pending, { verified: true, status: "TRACKER_ENDED" }), "resume");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_ENDED" }), "review");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_STARTED" }), "continue");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_EXPIRED" }), "replace");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_CANCELLED" }), "replace");
  assert.equal(nextCheckoutStep({ paymentState: "pending", tracker: null }, null), "replace");
  assert.equal(nextCheckoutStep({ paymentState: "cancelled", tracker: "track_old" }, null), "blocked");
});

test("a closed unpaid session can start a replacement checkout on the same booking", () => {
  assert.equal(paymentSessionClosed("TRACKER_EXPIRED"), true);
  assert.equal(paymentSessionClosed(" tracker_cancelled "), true);
  assert.equal(paymentSessionClosed("TRACKER_STARTED"), false);
  assert.equal(paymentSessionClosed("TRACKER_ENDED"), false);
});

test("only a settled payment of the booking amount counts as confirmed", () => {
  assert.equal(paymentLooksSettled("TRACKER_ENDED"), true);
  assert.equal(paymentLooksSettled(" tracker_ended "), true);
  assert.equal(paymentLooksSettled("TRACKER_STARTED"), false);
  assert.equal(paymentLooksSettled(""), false);
});

test("a settled reporter payload confirms a Rs 50 booking in either documented shape", () => {
  const flat = parsePaymentReport(
    { data: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: 5000 } } } },
    "track_demo",
  );
  const nested = parsePaymentReport(
    { data: { tracker: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: "50" } } } } },
    "track_demo",
  );
  const started = parsePaymentReport({ data: { state: "TRACKER_STARTED", purchase_totals: { quote_amount: { amount: 5000 } } } }, "track_demo");
  const wrongAmount = parsePaymentReport(
    { data: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: 10000 } } } },
    "track_demo",
  );

  assert.equal(flat.verified, true);
  assert.equal(nested.verified, true);
  assert.equal(started.verified, false);
  assert.equal(wrongAmount.verified, false);
  assert.deepEqual(Object.keys(flat).sort(), ["amountPkr", "status", "tracker", "verified"]);
});

test("confirmation logging records the reporter amount without changing the payment decision", () => {
  const ended = inspectPaymentReport(
    { data: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: 5000 } } } },
    "track_demo",
  );
  const started = inspectPaymentReport(
    { data: { state: "TRACKER_STARTED", purchase_totals: { quote_amount: { amount: "50" } } } },
    "track_demo",
  );
  const missingAmount = inspectPaymentReport({ data: { state: "TRACKER_ENDED" } }, "track_demo");

  assert.equal(ended.payment.verified, true);
  assert.equal(ended.amount, 5000);
  assert.equal(started.payment.verified, false);
  assert.equal(started.amount, 50);
  assert.equal(missingAmount.payment.verified, true);
  assert.equal(missingAmount.amount, null);
});

test("the payment verify log keeps the diagnostic fields and omits secrets", () => {
  const record = paymentVerifyLog({
    tracker: "track_demo",
    signaturePresent: true,
    signatureValid: false,
    safepayRequestFailed: false,
    safepayHttpStatus: 200,
    safepayFailure: null,
    orderLookupUsed: false,
    orderLookupHttpStatus: null,
    state: "TRACKER_STARTED",
    amount: 5000,
    paymentVerified: false,
    verified: false,
  });
  const serialized = JSON.stringify(record);

  assert.equal(record.event, "payment_verify");
  assert.equal(record.state, "TRACKER_STARTED");
  assert.equal(record.amount, 5000);
  assert.equal(record.signaturePresent, true);
  assert.equal(record.signatureValid, false);
  assert.equal(record.safepayRequestFailed, false);
  assert.equal(record.verified, false);
  assert.equal("sig" in record, false);
  assert.equal("signature" in record, false);
  assert.equal(serialized.includes("secret"), false);
  assert.equal(serialized.includes("card"), false);
});

test("a failed reporter read is recorded without treating the payment as settled", async () => {
  const previousApi = process.env.SAFEPAY_API_KEY;
  const previousSecret = process.env.SAFEPAY_SECRET_KEY;
  const previousFetch = globalThis.fetch;
  process.env.SAFEPAY_API_KEY = "sec_test";
  process.env.SAFEPAY_SECRET_KEY = "secret_test";
  globalThis.fetch = (async () => new Response("nope", { status: 401 })) as typeof fetch;

  try {
    const inspection = await inspectPayment("track_demo");
    assert.equal(inspection.requestFailed, true);
    assert.equal(inspection.reporterHttpStatus, 401);
    assert.equal(inspection.reporterFailure, "http");
    assert.equal(inspection.payment.verified, false);
    assert.equal(inspection.payment.status, "unavailable");
    assert.equal(inspection.amount, null);
    assert.equal(inspection.orderLookupUsed, true);
    assert.equal(inspection.orderLookupHttpStatus, 401);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousApi === undefined) delete process.env.SAFEPAY_API_KEY;
    else process.env.SAFEPAY_API_KEY = previousApi;
    if (previousSecret === undefined) delete process.env.SAFEPAY_SECRET_KEY;
    else process.env.SAFEPAY_SECRET_KEY = previousSecret;
  }
});

test("a successful reporter read keeps the same verified decision as the payment parser", async () => {
  const previousApi = process.env.SAFEPAY_API_KEY;
  const previousSecret = process.env.SAFEPAY_SECRET_KEY;
  const previousFetch = globalThis.fetch;
  process.env.SAFEPAY_API_KEY = "sec_test";
  process.env.SAFEPAY_SECRET_KEY = "secret_test";
  const body = { data: { state: "TRACKER_STARTED", purchase_totals: { quote_amount: { amount: 5000 } } } };
  globalThis.fetch = (async () => Response.json(body)) as typeof fetch;

  try {
    const inspection = await inspectPayment("track_demo");
    const parsed = parsePaymentReport(body, "track_demo");
    assert.equal(inspection.requestFailed, false);
    assert.equal(inspection.httpStatus, 200);
    assert.equal(inspection.orderLookupUsed, false);
    assert.deepEqual(inspection.payment, parsed);
    assert.equal(inspection.amount, 5000);
    assert.equal(inspection.payment.verified, false);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousApi === undefined) delete process.env.SAFEPAY_API_KEY;
    else process.env.SAFEPAY_API_KEY = previousApi;
    if (previousSecret === undefined) delete process.env.SAFEPAY_SECRET_KEY;
    else process.env.SAFEPAY_SECRET_KEY = previousSecret;
  }
});

const orderExpect = { apiKey: "sec_test", environment: "sandbox" as const };

function settledOrder(overrides: Record<string, unknown> = {}) {
  return {
    data: {
      token: "track_demo",
      state: "TRACKER_ENDED",
      amount: 50,
      currency: "PKR",
      environment: "sandbox",
      client: "sec_test",
      transaction: { tracker: "track_demo", amount: 50, currency: "PKR" },
      ...overrides,
    },
  };
}

test("an order tracker confirms only a captured Rs 50 payment for that tracker", () => {
  const paid = parseOrderPayment(settledOrder(), "track_demo", orderExpect);
  const started = parseOrderPayment(settledOrder({ state: "TRACKER_STARTED", transaction: null }), "track_demo", orderExpect);
  const wrongAmount = parseOrderPayment(settledOrder({ amount: 100, transaction: { tracker: "track_demo", amount: 100, currency: "PKR" } }), "track_demo", orderExpect);
  const otherTracker = parseOrderPayment(settledOrder({ token: "track_other" }), "track_demo", orderExpect);
  const missingCapture = parseOrderPayment(settledOrder({ transaction: null }), "track_demo", orderExpect);
  const otherClient = parseOrderPayment(settledOrder({ client: "sec_other" }), "track_demo", orderExpect);

  assert.equal(paid.verified, true);
  assert.equal(started.verified, false);
  assert.equal(wrongAmount.verified, false);
  assert.equal(otherTracker.verified, false);
  assert.equal(missingCapture.verified, false);
  assert.equal(otherClient.verified, false);
});

test("a reporter HTTP 500 can still confirm a settled order tracker", async () => {
  const previousApi = process.env.SAFEPAY_API_KEY;
  const previousSecret = process.env.SAFEPAY_SECRET_KEY;
  const previousEnv = process.env.SAFEPAY_ENV;
  const previousFetch = globalThis.fetch;
  process.env.SAFEPAY_API_KEY = "sec_test";
  process.env.SAFEPAY_SECRET_KEY = "secret_test";
  process.env.SAFEPAY_ENV = "sandbox";
  globalThis.fetch = (async (input) => {
    const url = String(input);
    if (url.includes("/reporter/api/v1/payments/")) return new Response("nope", { status: 500 });
    if (url.includes("/order/v1/track_demo")) return Response.json(settledOrder());
    return new Response("missing", { status: 404 });
  }) as typeof fetch;

  try {
    const inspection = await inspectPayment("track_demo");
    assert.equal(inspection.requestFailed, false);
    assert.equal(inspection.reporterRequestFailed, true);
    assert.equal(inspection.reporterHttpStatus, 500);
    assert.equal(inspection.orderLookupUsed, true);
    assert.equal(inspection.orderLookupHttpStatus, 200);
    assert.equal(inspection.payment.status, "TRACKER_ENDED");
    assert.equal(inspection.amount, 50);
    assert.equal(inspection.payment.verified, true);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousApi === undefined) delete process.env.SAFEPAY_API_KEY;
    else process.env.SAFEPAY_API_KEY = previousApi;
    if (previousSecret === undefined) delete process.env.SAFEPAY_SECRET_KEY;
    else process.env.SAFEPAY_SECRET_KEY = previousSecret;
    if (previousEnv === undefined) delete process.env.SAFEPAY_ENV;
    else process.env.SAFEPAY_ENV = previousEnv;
  }
});

test("a reporter HTTP 500 does not confirm an unpaid order tracker", async () => {
  const previousApi = process.env.SAFEPAY_API_KEY;
  const previousSecret = process.env.SAFEPAY_SECRET_KEY;
  const previousEnv = process.env.SAFEPAY_ENV;
  const previousFetch = globalThis.fetch;
  process.env.SAFEPAY_API_KEY = "sec_test";
  process.env.SAFEPAY_SECRET_KEY = "secret_test";
  process.env.SAFEPAY_ENV = "sandbox";
  globalThis.fetch = (async (input) => {
    const url = String(input);
    if (url.includes("/reporter/api/v1/payments/")) return new Response("nope", { status: 500 });
    if (url.includes("/order/v1/track_demo")) {
      return Response.json(settledOrder({ state: "TRACKER_STARTED", transaction: null }));
    }
    return new Response("missing", { status: 404 });
  }) as typeof fetch;

  try {
    const inspection = await inspectPayment("track_demo");
    assert.equal(inspection.requestFailed, false);
    assert.equal(inspection.reporterHttpStatus, 500);
    assert.equal(inspection.orderLookupUsed, true);
    assert.equal(inspection.payment.status, "TRACKER_STARTED");
    assert.equal(inspection.payment.verified, false);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousApi === undefined) delete process.env.SAFEPAY_API_KEY;
    else process.env.SAFEPAY_API_KEY = previousApi;
    if (previousSecret === undefined) delete process.env.SAFEPAY_SECRET_KEY;
    else process.env.SAFEPAY_SECRET_KEY = previousSecret;
    if (previousEnv === undefined) delete process.env.SAFEPAY_ENV;
    else process.env.SAFEPAY_ENV = previousEnv;
  }
});

test("checkout POST returns are converted, and app framework POSTs are left alone", () => {
  const headers = (values: Record<string, string>) => ({
    get(name: string) {
      return values[name.toLowerCase()] ?? null;
    },
  });

  assert.equal(shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({})), true);
  assert.equal(shouldConvertCheckoutReturn("GET", "/app/booking/complete", headers({})), false);
  assert.equal(
    shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({ "next-action": "abc123" })),
    false,
  );
  assert.equal(shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({ rsc: "1" })), false);
});
